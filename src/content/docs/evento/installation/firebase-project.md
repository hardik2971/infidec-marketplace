---
title: Create the Firebase Project
description: Create your own Firebase project on the Blaze plan and enable Firestore, Authentication, Storage and the two Hosting sites Evento uses for the app and the Admin Panel.
---

Every part of Evento connects to **one Firebase project that you own**: the backend, the Evento app on every platform and the Admin Panel. This page creates it and turns on the services Evento uses. Allow about 20 minutes.

## 1. Create the project

:::steps
### Open the Firebase console
Go to [console.firebase.google.com](https://console.firebase.google.com) and sign in with the Google account that should own the platform.

### Add project
Click **Create a project** and enter a name. Note the **Project ID** shown under the name (for example `myevents-1a2b3`). These docs call it `your-firebase-project-id`.

### Google Analytics
Optional; Evento does not use it.

### Finish
Click **Create project** and wait for the dashboard.
:::

## 2. Upgrade to the Blaze plan

Cloud Functions, the scheduled `reminders` function and outgoing calls (for example to Gemini) need the **Blaze** plan.

1. Click **Upgrade** in the bottom-left of the console.
2. Choose **Blaze** and link a Cloud Billing account.
3. Create a **budget alert** (Google Cloud Console → Billing → Budgets & alerts).

## 3. Create the Firestore database

1. **Build → Firestore Database → Create database**.
2. Choose **Standard edition**, **Native mode**, database ID `(default)`.
3. Location **`asia-south1 (Mumbai)`**, where Evento's functions run. If most of your users are elsewhere, pick a closer region and change the functions region too (see below).
4. Start in **production mode**; Evento's rules are deployed later.

:::warning The location is permanent
Keep Firestore and the functions in the same region. If you choose another region, change `asia-south1` in every place it is written:

- `evento_backend/functions/src/common.js`: `const REGION = 'asia-south1';` (used by every callable, trigger and the scheduler)
- `evento_app/lib/data/api.dart`: `static const region = 'asia-south1';`
- `evento_admin/lib/data/api.dart`: `static const region = 'asia-south1';`
- `evento_admin/lib/features/settings/settings_page.dart`: the *Functions region* shown on the Settings page (display only)
- `tools/seed_demo.js`, `tools/live_test.js`, `tools/admin_smoke.js`: the callable base URL `https://asia-south1-<project>.cloudfunctions.net`
:::

## 4. Enable Authentication

**Build → Authentication → Get started**. Evento uses up to four sign-in methods:

| Provider | Needed? | Used by |
|---|---|---|
| **Email/Password** | **Required** | App sign-up and sign-in, **Forgot Password?**, the Admin Panel, and every script in `tools/` (they sign in through the Auth REST API) |
| **Phone** | Recommended | The **Mobile** method on Sign In and Sign Up (6-digit SMS code), and changing the phone number in **Settings → Account** |
| **Google** | Recommended | **Continue with Google** on every platform |
| **Apple** | Required on iOS if Google is on | **Continue with Apple**, shown on iPhone, iPad and Mac |

Facebook is no longer used (removed in v1.0.1); leave it disabled.

:::steps
### Enable Email/Password
**Sign-in method → Add new provider → Email/Password** → turn on **Email/Password** (leave *Email link* off) → **Save**.

### Enable Phone
**Add new provider → Phone** → **Enable** → **Save**.

### Add test phone numbers
Open the **Phone** provider again → **Phone numbers for testing** → add a number with a fixed code, for example `+1 650-555-3434` → `123456` → **Save**. Test numbers never send an SMS and cost nothing. Use a **real area code**: numbers with a `555` area code (such as `+1 555-555-0100`) are rejected by the SMS region policy below.

### Set the SMS region policy
**Settings** tab → **SMS region policy** → choose **Allow** → select the countries you serve (the author's demo project allows **India** and **United States**) → **Save**. An **Allow** list with no countries blocks every SMS, and the app then shows "SMS sign-in isn't available for this region yet."

### Enable Google
**Add new provider → Google** → **Enable** → choose the **Project support email** → **Save**. Then publish the OAuth consent screen in Google Cloud and add your Android SHA keys ([Google, Apple & Phone Sign-in](doc:app/social-login#google)).

### Enable Apple
**Add new provider → Apple** → **Enable** → **Save**. For iOS this is all Firebase needs. The Services ID, Team ID and key fields are only for Apple sign-in on the web or Android ([Apple setup](doc:app/social-login#apple)).

### Check the authorized domains
**Settings** tab → **Authorized domains**: `localhost`, `your-firebase-project-id.web.app` and `your-firebase-project-id.firebaseapp.com` are listed by default. Click **Add domain** for your Admin Panel site (for example `your-admin-site.web.app`, see step 6) and every custom domain you use later. Google and Apple pop-ups and the phone reCAPTCHA only work on these domains.
:::

:::tip Verify
Open the app on `localhost`, choose **Mobile**, enter your test number and tap **Sign In**. You should reach "Check your phone" and be signed in with the fixed code, without any SMS.
:::

:::note Password reset e-mails
**Forgot password** in the app and the one-time setup link that **Admin Team & Roles** creates for new staff both use Firebase's own password-reset e-mail. Customise the sender name and text under **Authentication → Templates**.
:::

## 5. Enable Cloud Storage

**Build → Storage → Get started**, same location as Firestore, **production mode**. The bucket is `your-firebase-project-id.firebasestorage.app`. Evento stores media under `users/{uid}/…`, `posts/{uid}/…`, `events/{eventId}/…`, `chats/{chatId}/…` and `orgs/{orgId}/…` (images and videos up to 25 MB), and private verification uploads under `verification/{uid}/…`, readable only by staff.

:::tip If images do not show on the web
Flutter Web may load images with a cross-origin request. If uploaded photos show a broken-image icon in the web app or the Admin Panel while the image URL opens fine in a new tab, give the bucket a CORS policy that allows `GET`:

```json title="cors.json"
[{ "origin": ["*"], "method": ["GET", "HEAD"], "maxAgeSeconds": 3600 }]
```

```bash title="Terminal"
gcloud storage buckets update gs://your-firebase-project-id.firebasestorage.app --cors-file=cors.json
```
:::

## 6. Create the Hosting sites

Evento uses two Hosting sites. Site IDs are **globally unique**, so choose your own. This guide calls the second one `your-admin-site`.

| Site | Serves | Hosting target | Example site ID |
|---|---|---|---|
| Default site | Evento web app | `app` | `your-firebase-project-id` (created automatically) |
| Second site | Admin Panel | `admin` | `your-admin-site` (for example `myevents-admin`) |

Create the second site in **Build → Hosting → Add another site**, or with the CLI:

```bash title="Terminal"
firebase hosting:sites:create your-admin-site --project your-firebase-project-id
```

## 7. Register the apps

You need a **Web** app (shared by the Evento web app and the Admin Panel), plus an **Android** and an **iOS** app if you publish the mobile app. The easiest way is to let the FlutterFire CLI create them in [Connect the Code](doc:installation/connect-your-project). If you prefer the console, use **Project settings → Your apps → Add app**:

| Platform | Identifier in the source | Change it? |
|---|---|---|
| Web | `Evento Web` (nickname only) | Any name |
| Android | `com.evento.app` | Use your own, see [Change Package Name](doc:app/change-package-name) |
| iOS | `com.evento.app` | Use your own bundle ID |

## 8. Final check

Before moving on, confirm:

- [x] Plan shows **Blaze**
- [x] Firestore exists, in the region you will use for the functions
- [x] **Email/Password** sign-in is enabled, plus Phone, Google and Apple if you use them
- [x] **SMS region policy** allows your countries, and a test phone number with a real area code exists
- [x] Storage bucket exists
- [x] A second Hosting site exists for the Admin Panel

**Next:** [Connect the Code to Your Project →](doc:installation/connect-your-project)
