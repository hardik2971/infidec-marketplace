---
title: Notification Preferences & Push
description: Choose which OmniConnect alerts reach you in the app, by e-mail or as browser push notifications, turn on Web Push for a device and send yourself a test.
---

**Settings → Notifications** (`/settings/notifications`) is where each member decides which alerts reach them and where. It belongs to **Your account**, so every member can open it whatever their role, and the choices apply only to that member.

The page has two cards: **Alerts** (what you are alerted about, and on which channel) and **Browser notifications** (Web Push on the current device). Alerts you receive in the app are listed in the [Notifications](doc:admin/notifications) centre.

![Notifications](/docs/omniconnect/images/platform-notifications.webp "The notifications centre where in-app alerts appear")

## Alerts

The **Alerts** card is a table: one row per kind of alert, one switch per channel.

| Alert | Default |
|---|---|
| New message in an unassigned chat | In app |
| A conversation is assigned to me | In app |
| Someone mentions me in a note | In app |
| A campaign finishes sending | In app |
| A new order or payment arrives | In app |
| I miss a WhatsApp call | In app |
| A template is approved or rejected | In app |

| Channel | Where the alert goes |
|---|---|
| **In app** | The bell and the Notifications centre in the platform |
| **Email** | Your sign-in e-mail address (needs SMTP on the server) |
| **Browser** | A push notification on every device where you turned on browser notifications |

Below the table, **Play a sound** plays a sound when a new message arrives while OmniConnect is open. Click **Save preferences** to store your choices.

:::tip Keep it quiet
Operators usually need *A conversation is assigned to me* on every channel and little else. Managers often prefer e-mail for campaign and template results.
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
- [E-mail (SMTP)](doc:providers/email-smtp) Needed for e-mail alerts.
- [Profile & Security (2FA)](doc:admin/security) Your profile and sign-in protection.
:::
