---
title: Push Notifications
description: How Evento's in-app notification centre works today and a step-by-step guide to adding real push notifications with firebase_messaging and FCM, sent from notify() in the Cloud Functions.
---

Evento has a full **in-app notification centre**, but it does **not send push notifications yet**. The `firebase_messaging` package is not included, no device tokens are stored and the server does not call Firebase Cloud Messaging (FCM). Users see new notifications when they open the app.

This page explains what exists and how to add push in about a day of work.

![Notifications](/docs/evento/images/app-notifications.webp "The in-app notification centre")

## What exists today

| Piece | Where | What it does |
|---|---|---|
| `notify(uid, n)` | `evento_backend/functions/src/common.js` | Writes `users/{uid}/notifications/{id}` with `type`, `title`, `body`, `category`, `data`, `actor`, `imageUrl`, `read`, `createdAt` |
| Callers | Every function module, the `reminders` scheduler (every 15 min) and `adminSendBroadcast` | Tickets sold, RSVPs and requests, connection requests, matches, Sync reminders, 1-hour event reminders, plans, badges, admin broadcasts |
| Notification centre | `/notifications` (`lib/features/home/screens/notifications_screen.dart`) | Live list with filters and inline actions; tapping opens the target from `notificationTarget()` |
| Preferences | **Settings → Notifications** (`notification_settings_screen.dart`) | Saves `notificationPrefs = { enabled, items: { <category>: { push, email, sms } } }` on the user |
| Permissions screen | **Settings → Permissions** | Saves a preference only (`permissionPrefs`); it does not ask the OS for permission |

:::note Preferences are saved but not enforced yet
`notify()` checks `prefs[category].inApp`, while the app saves `items[category].push / email / sms`. So the toggles in Settings do not change what is delivered today. The server code below reads the app's format.
:::

Because every notification already goes through `notify()`, adding push there covers the whole app, including admin broadcasts, in one place.

## Add push notifications

:::steps
### Add the package

```bash title="Terminal"
cd evento_app
flutter pub add firebase_messaging
```

### Android

Android 13 and newer need the `POST_NOTIFICATIONS` runtime permission. `firebase_messaging` merges it into the manifest; check that the merged manifest contains it, or add it to `android/app/src/main/AndroidManifest.xml`:

```xml title="AndroidManifest.xml"
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
```

### iOS

1. Apple Developer → **Keys** → create an **APNs** key (.p8). Firebase console → **Project settings → Cloud Messaging → Apple app configuration** → upload it with the Key ID and Team ID.
2. Xcode → **Runner → Signing & Capabilities** → add **Push Notifications** and **Background Modes** with **Remote notifications** ticked.
3. Test on a real iPhone; the iOS Simulator only supports pushes in limited cases.

### Web

Create `web/firebase-messaging-sw.js` with your web Firebase config (the same values as `firebase_options.dart`), and generate a **Web Push certificate** (VAPID key) under **Project settings → Cloud Messaging**. Pass it to `getToken(vapidKey: …)` on the web.

### Store device tokens privately

User documents are publicly readable (`allow read: if true` in `firestore.rules`), so do **not** put tokens on `users/{uid}`. Use a private subcollection and add a rule inside `match /users/{userId}`:

```text title="evento_backend/firestore.rules"
match /devices/{token} {
  allow read, write: if isMe(userId);
}
```

Deploy the rules: `firebase deploy --only firestore:rules`.

### Register the device in the app

Create a small service, for example `lib/core/push.dart`, and call `Push.register(uid)` after sign-in (for example when `uidProvider` becomes non-null in `AppShell`):

```dart title="lib/core/push.dart"
class Push {
  static Future<void> register(String uid) async {
    final fm = FirebaseMessaging.instance;
    final perm = await fm.requestPermission();
    if (perm.authorizationStatus == AuthorizationStatus.denied) return;
    final token = await fm.getToken(vapidKey: kIsWeb ? '<your-vapid-key>' : null);
    if (token != null) await _save(uid, token);
    fm.onTokenRefresh.listen((t) => _save(uid, t));
  }

  static Future<void> _save(String uid, String token) =>
      FirebaseFirestore.instance.collection('users').doc(uid).collection('devices').doc(token).set({
        'platform': kIsWeb ? 'web' : defaultTargetPlatform.name,
        'updatedAt': FieldValue.serverTimestamp(),
      });
}
```

Before `signOut()` (Settings and Profile), delete the device document and call `FirebaseMessaging.instance.deleteToken()`, so a shared phone stops receiving the previous user's pushes.

### Open the right screen on tap

Listen to `FirebaseMessaging.onMessageOpenedApp` and check `getInitialMessage()` at start-up. Read `notificationId` from `message.data` (added on the server below), load `users/{uid}/notifications/{notificationId}`, build `AppNotification.fromDoc(doc)` and navigate with `notificationTarget(n)` from `notifications_screen.dart`. That reuses exactly the routing of the notification centre.

### Send from notify()

In `functions/src/common.js`, after the notification document is written, send to the user's devices:

```js title="evento_backend/functions/src/common.js (inside notify)"
const { getMessaging } = require('firebase-admin/messaging');

const ref = n.id ? coll.doc(n.id) : coll.doc();
await ref.set({ /* … existing fields … */ });

const p = (u && u.notificationPrefs) || {};
const appCat = { account: 'general', events: 'attending', network: 'networking', social: 'networking', orgs: 'invitations' }[cat] || cat;
const pushOn = p.enabled !== false && !(p.items && p.items[appCat] && p.items[appCat].push === false);
if (pushOn) {
  const devs = await db.collection('users').doc(uid).collection('devices').get();
  const tokens = devs.docs.map((d) => d.id);
  if (tokens.length) {
    const res = await getMessaging().sendEachForMulticast({
      tokens,
      notification: { title: n.title || 'Evento', body: n.body || '', ...(n.imageUrl ? { imageUrl: n.imageUrl } : {}) },
      data: { notificationId: ref.id, type: String(n.type || 'general') },
    });
    // Remove tokens FCM no longer accepts.
    res.responses.forEach((r, i) => {
      const code = r.error && r.error.code;
      if (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-registration-token') devs.docs[i].ref.delete();
    });
  }
}
```

FCM `data` values must be strings. The `appCat` map translates the server's categories (`account`, `events`, `network`, `social`, `orgs`) to the six categories in **Settings → Notifications** (`general`, `hosting`, `invitations`, `attending`, `subscriptions`, `networking`). Redeploy the functions.
:::

## Things to decide

- **Chat messages.** New chat messages do **not** go through `notify()`; the `onMessageCreated` trigger in `triggers.js` only updates the last message and unread counts. To push new messages, send to the other members' devices from that trigger, and skip chats a user has muted.
- **Foreground messages.** On Android, FCM does not show a banner while the app is open. Show an in-app snack from `FirebaseMessaging.onMessage` (the notification centre already updates live).
- **Broadcasts.** **Notifications & Broadcast** in the Admin Panel sends through `notify()` in batches of 100, so large broadcasts become large pushes ([Notifications & Broadcast](doc:admin/broadcast)).
- **E-mail and SMS channels.** Email already goes out over SMTP for the welcome, booking, receipt, donation, refund and campaign emails, and respects the **Email** toggles in **Settings → Notifications** (receipts and refunds are always sent) ([Email (SMTP) & Templates](doc:admin/email-smtp)). `notify()` itself only writes the in-app notification. SMS needs a provider such as Twilio, added in `sendCampaign`.

## Checklist

- [ ] `firebase_messaging` added; Android permission, iOS capabilities and APNs key in place
- [ ] Private `devices` subcollection with its rule deployed
- [ ] Token saved after sign-in and removed on sign-out
- [ ] `notify()` sends with FCM, respects `notificationPrefs` and prunes dead tokens
- [ ] Tapping a push opens the same screen as the notification centre
- [ ] Tested on a real Android phone, a real iPhone and the web

Related: [Notifications](doc:guide/notifications), [Cloud Functions Reference](doc:api/cloud-functions).

**Next:** [Maps & Location →](doc:app/maps-location)
