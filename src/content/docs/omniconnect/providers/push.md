---
title: Push Notifications (Web, FCM, APNs)
description: Generate VAPID keys for browser push, and configure FCM HTTP v1 and APNs token auth for a mobile app you build, so OmniConnect can alert team members on any device.
---

OmniConnect alerts team members about new messages, chats assigned to them or their team, incoming calls, template decisions and account events. Inside the platform these appear in the **Notifications** centre in real time. **Push notifications** deliver the same alerts when the tab is in the background or closed, through three transports:

| Transport | Delivers to | Configured with |
|---|---|---|
| **Web Push (VAPID)** | Browsers (Chrome, Edge, Firefox, Safari) on desktop and Android, installed web apps on iOS | `VAPID_*` on the API + `NEXT_PUBLIC_VAPID_PUBLIC_KEY` on the platform |
| **FCM HTTP v1** | An Android app you build | `FCM_*` on the API |
| **APNs** (token auth) | An iOS app you build | `APNS_*` on the API |

**Each transport is skipped when it is not configured** (a debug log line, no error), and any one of them is enough. The package includes no mobile app; FCM and APNs are there for a mobile app you build against the API. Users choose which events notify them, and switch **Push notifications** on or off, under **Settings → Notifications**; the API applies those choices before it sends a push. See [Notification Preferences & Push](doc:admin/notification-settings).

![Notifications](/docs/omniconnect/images/platform-notifications.webp "The Notifications centre; push delivers the same alerts outside the tab")

## 1. Web Push (VAPID)

### Generate the keys

VAPID keys are a P-256 key pair encoded as base64url. Generate them once with the `web-push` tool (Node.js required):

```bash
npx web-push generate-vapid-keys
```

```text
=======================================
Public Key:
BNx...(87 characters)
Private Key:
k3P...(43 characters)
=======================================
```

:::danger Generate them once
Browser subscriptions are tied to the public key. If you replace the keys later, every existing subscription stops working and each user has to click **Turn on for this device** again.
:::

### Set the API variables

```bash title="/var/www/omniconnect-api/shared/.env"
VAPID_PUBLIC_KEY=BNx...
VAPID_PRIVATE_KEY=k3P...
VAPID_SUBJECT=mailto:support@example.com
PUSH_ACTION_SECRET=a-long-random-string
```

| Variable | What it does |
|---|---|
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Sign every push request. Web Push is off until both are set |
| `VAPID_SUBJECT` | Contact the push services can reach you on: a `mailto:` address or your website URL. Default `mailto:support@example.com`; change it to your own |
| `PUSH_ACTION_SECRET` | Signs the token behind the **mark as read** action on a notification (`POST /api/v1/push/actions/mark-read`). Empty = `APP_KEY` is used |

### Set the platform variable

```bash title="platform/.env.production.local"
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BNx...
```

It must be **the same public key** as `VAPID_PUBLIC_KEY`. Delete `.next`, rebuild the platform and restart it (`pm2 restart omniconnect-platform`) or redeploy it, and run `php8.3 artisan optimize` on the API.

### Turn it on in the browser

:::steps
### Open notification settings
Each user opens **Settings → Notifications**. The **Browser notifications** card shows *Not set up*, *Allowed* or *Blocked* for this device.

### Turn on for this device
Click **Turn on for this device** and allow notifications when the browser asks. The browser registers the platform's service worker (`/sw.js`) and sends its subscription to the API.

### Send a test
Click **Send a test**. A *Test notification* with the body *Push notifications are working.* should appear.
:::

If the platform was built without `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, the card shows *Browser push isn't configured for this workspace yet. Ask your administrator to set the push key.* If the API keys are missing, **Send a test** returns *Web push is not configured on the server (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY).*

:::note Browser requirements
Web Push needs HTTPS. On iPhone and iPad it works only after the user adds the platform to the Home Screen (iOS 16.4 or later). If the user blocked notifications, they must allow them again in the browser's site settings.
:::

Subscriptions that the push service reports as gone (`404`/`410`) are deactivated automatically.

### Marketing Website visitor notifications

The same VAPID keys also power optional push notifications for anonymous Marketing Website visitors (`/api/v1/landing-notifications/*`). Your team sends a broadcast with `POST /api/v1/landing-notifications/send` and the header `x-landing-push-secret` equal to `LANDING_PUSH_ADMIN_SECRET`. Leave that variable empty if you do not use it.

## 2. Android: FCM HTTP v1

For an Android app you build. The app registers its FCM token with `POST /api/v1/push/subscribe` and `{"provider": "fcm", "platform": "android", "token": "<fcm-token>", "device_id": "<stable-device-id>"}`.

:::steps
### Create or open a Firebase project
At [console.firebase.google.com](https://console.firebase.google.com) open the project your Android app uses (`your-firebase-project-id`). Add the Android app there if you have not.

### Check the API is enabled
Under **Project settings → Cloud Messaging**, make sure **Firebase Cloud Messaging API (V1)** is enabled. The legacy server key is not used.

### Create a service account key
Under **Project settings → Service accounts** click **Generate new private key** and download the JSON file. Keep it secret.

### Put it on the server
Copy the file to the server outside the web root, for example `/var/www/omniconnect-api/shared/fcm-service-account.json`, owned by `www-data` with mode `640`.
:::

Then choose **one** of the two ways to configure it:

```bash title="/var/www/omniconnect-api/shared/.env (file path or raw JSON)"
FCM_CREDENTIALS=/var/www/omniconnect-api/shared/fcm-service-account.json
```

```bash title="/var/www/omniconnect-api/shared/.env (three fields)"
FCM_PROJECT_ID=your-firebase-project-id
FCM_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-firebase-project-id.iam.gserviceaccount.com
FCM_PRIVATE_KEY="<the private_key value from the service-account JSON, copied as it is>"
```

`FCM_CREDENTIALS` accepts a file path or the JSON itself on one line. The three individual fields override values from the JSON. In `FCM_PRIVATE_KEY`, paste the `private_key` value from the JSON file as it is, with its line breaks written as `\n`; the API restores them. Invalid or unregistered tokens (`UNREGISTERED`, `SENDER_ID_MISMATCH`) are deactivated automatically.

## 3. iOS: APNs token authentication

For an iOS app you build. The app registers its APNs device token with `POST /api/v1/push/subscribe` and `{"provider": "apns", "platform": "ios", "token": "<apns-device-token>", "device_id": "<stable-device-id>"}`.

:::steps
### Create an APNs key
In the [Apple Developer account](https://developer.apple.com/account) go to **Certificates, Identifiers & Profiles → Keys** and click **+**. Name the key, tick **Apple Push Notifications service (APNs)**, and click **Continue → Register**.

### Download it
Download the `.p8` file (Apple lets you download it only once) and note the **Key ID**.

### Note your Team ID and bundle ID
Your **Team ID** is shown under **Membership details**. The **bundle ID** is your app's identifier (for example `com.yourcompany.omniconnect`), which must have the Push Notifications capability.
:::

```bash title="/var/www/omniconnect-api/shared/.env"
APNS_KEY_ID=ABC123DEFG
APNS_TEAM_ID=TEAM123456
APNS_PRIVATE_KEY=/var/www/omniconnect-api/shared/AuthKey_ABC123DEFG.p8
APNS_BUNDLE_ID=com.yourcompany.omniconnect
APNS_PRODUCTION=true
```

| Variable | What it does |
|---|---|
| `APNS_KEY_ID`, `APNS_TEAM_ID` | Identify the key; used to sign the provider token |
| `APNS_PRIVATE_KEY` | The `.p8` contents (PEM text with `\n` escapes) or a path to the file |
| `APNS_BUNDLE_ID` | Your app's bundle ID (the APNs topic) |
| `APNS_PRODUCTION` | `true` = `api.push.apple.com` for TestFlight and App Store builds; empty or `false` = the sandbox for debug builds |

All four of key ID, team ID, private key and bundle ID must be set, otherwise APNs is skipped. Tokens Apple reports as unregistered (`410`) are deactivated.

:::tip Debug vs release builds
A device token from a debug build only works with the sandbox, and a TestFlight/App Store token only with production. If iOS pushes silently fail, check `APNS_PRODUCTION` against the build you are testing.
:::

## Applying changes

```bash
cd /var/www/omniconnect-api/current
sudo -u www-data -H php8.3 artisan optimize
sudo systemctl restart omniconnect-queue
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| **Turn on for this device** missing | `NEXT_PUBLIC_VAPID_PUBLIC_KEY` not in the deployed build. Set it, delete `.next`, rebuild. |
| Subscribing works but **Send a test** fails | The platform and API public keys differ, or `VAPID_PRIVATE_KEY` does not belong to that public key. |
| *This browser is not subscribed to push notifications yet.* | Click **Turn on for this device** first on this browser. |
| No pushes on Android/iOS, no errors | The transport is not configured, so it is skipped; check `api/storage/logs/laravel.log` with `LOG_LEVEL=debug` for *FCM push skipped* or *APNs push skipped*. |
| *FCM_CREDENTIALS is neither a readable file nor valid JSON.* | Wrong path, missing read permission for `www-data`, or JSON broken across lines. |

## Related

:::cards
- [Notification Preferences & Push](doc:admin/notification-settings) What users choose to be notified about.
- [Notifications](doc:admin/notifications) The in-app notifications centre.
- [WhatsApp Business Calling](doc:providers/calling) Incoming calls trigger notifications.
- [Environment Configuration](doc:installation/environment-configuration) All API and platform variables.
:::
