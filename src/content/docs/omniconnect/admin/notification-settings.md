---
title: Notification Preferences & Push
description: Choose how OmniConnect alerts reach you: the bell, push and sound, per-event chat alerts, muted alert types, WhatsApp call availability and Web Push setup.
---

**Settings → Notifications** (`/settings/notifications`) is where each member decides which alerts reach them and where. It belongs to **Your account**, so every member can open it whatever their role, and the choices apply only to that member.

*Stay on top of conversations without drowning in alerts.* The page has these cards: **Where alerts reach you**, **WhatsApp calls** (only for members who can answer calls), **Chat alerts**, **Alert types** and **Browser notifications**. Everything is on by default. Click **Save preferences** to store the first four cards; the choices are applied by the server, so they hold on every browser and device you use. Alerts you receive in the app are listed in the [Notifications](doc:admin/notifications) centre.

![Notifications](/docs/omniconnect/images/platform-notifications.webp "The notifications centre where in-app alerts appear")

## Where alerts reach you

| Switch | What it does |
|---|---|
| **Notification bell** | *Alerts inside OmniConnect.* When off, no new alerts reach your bell or the Notifications centre. |
| **Push notifications** | *On every browser and phone where you turned them on.* When off, you get no push notifications anywhere. |
| **Play a sound with push notifications** | *Otherwise they arrive silently.* |

## WhatsApp calls

*How incoming customer calls reach you in OmniConnect.* This card appears only for members who can answer calls (owners, administrators and operators).

| Switch | What it does |
|---|---|
| **Available to take calls** | *When off, new incoming calls don't ring for you. Other available teammates still get them.* |
| **Ringtone for incoming calls** | *Play a ring in this browser while a call waits. Otherwise only the call card appears.* Greyed out while you are not available. |

An inbound call rings only the owners, administrators and operators who are available. See [WhatsApp Calling](doc:admin/calling#incoming-calls).

## Chat alerts

*Which chat events send a push notification, and whether it makes a sound.* Each event has a **Push** and a **Sound** switch:

| Event |
|---|
| A new chat starts |
| A customer sends a message in my chats |
| A conversation is assigned to me |
| A conversation is assigned to my team |
| A message arrives in a chat assigned to me |

The table is greyed out while **Push notifications** is off, and an event's **Sound** switch is greyed out while its **Push** is off or **Play a sound with push notifications** is off.

## Alert types

*Turn a type off to keep it out of your bell and off your devices.* Switch off any of these types to mute it:

- Conversations and assignments
- WhatsApp calls
- Template approvals
- Orders
- Payments
- Campaigns
- Automations
- Appointments
- Account and system

**WhatsApp calls** also covers incoming phone calls and voicemails on your phone lines. New leads, support ticket answers and AI notices belong to **Account and system**. Chat alerts cover chats on every channel, not only WhatsApp.

A muted type is filtered out on the server: it does not appear in your bell or Notifications centre, including alerts sent to the whole workspace, and it is not pushed to your devices.

:::tip Keep it quiet
Operators usually need *A conversation is assigned to me* with push and sound, and little else. Managers who only check results can mute **Conversations and assignments** and keep **Campaigns** and **Template approvals**.
:::

## Browser notifications (Web Push)

Browser notifications reach you even when the OmniConnect tab is in the background. They are set up per browser and device.

The card shows a status badge:

| Badge | Meaning |
|---|---|
| **Not set up** | You have not been asked for permission in this browser yet |
| **Allowed** | Permission granted |
| **Blocked** | You or the browser denied permission |
| **Not supported** | This browser has no Web Push support |

### Turn them on

:::steps
### Click Turn on for this device
In **Browser notifications**, click **Turn on for this device**.

### Allow notifications
Your browser asks for permission. Click **Allow**. OmniConnect registers its service worker (`/sw.js`), subscribes the browser and stores the subscription for your account. A toast confirms **Browser notifications are on**.

### Send a test
Click **Send a test**. You should receive *Test notification: Push notifications are working.* within a few seconds.
:::

**Turn off** unsubscribes this browser; your other devices keep receiving notifications.

### If it does not work

| Message or symptom | Fix |
|---|---|
| *Browser push isn't configured for this workspace yet.* | The platform has no `NEXT_PUBLIC_VAPID_PUBLIC_KEY`. The operator must set it ([Push Notifications](doc:providers/push)). |
| *Web push is not configured on the server* | The API has no `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` |
| *This browser is not subscribed to push notifications yet.* | Click **Turn on for this device** first |
| *Notifications are blocked.* | Allow notifications for the platform's site in the browser's site settings, then try again |
| No notification arrives | Check the operating system's notification settings and Focus or Do Not Disturb mode |

:::note For the platform operator
Web Push uses a VAPID key pair. Put the public key in the API (`VAPID_PUBLIC_KEY`) **and** the platform (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`), the private key only in the API (`VAPID_PRIVATE_KEY`), and set `VAPID_SUBJECT` to a `mailto:` address. Browsers require HTTPS for push, except on `localhost`. Mobile push (FCM for Android, APNs for iOS) is supported by the API for a mobile app you build yourself. See [Push Notifications (Web, FCM, APNs)](doc:providers/push).
:::

## Related

:::cards
- [Notifications](doc:admin/notifications) The notifications centre: read, filter and clear alerts.
- [Push Notifications (Web, FCM, APNs)](doc:providers/push) Generate VAPID keys and configure push.
- [WhatsApp Calling](doc:admin/calling) Who is rung for incoming calls.
- [Profile & Security (2FA)](doc:admin/security) Your profile and sign-in protection.
:::
