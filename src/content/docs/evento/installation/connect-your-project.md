---
title: Connect the Code to Your Project
description: Point Evento's backend, Flutter app, Admin Panel and tools at your own Firebase project and Hosting sites instead of the author's evento-infidec demo project.
---

The package is configured for the author's demo project **`evento-infidec`** (web app `evento-infidec.web.app`, Admin Panel `evento-infidec-admin.web.app`). This page replaces every reference with your own project. Do it once, before the first deploy. If you skip a file, that part of Evento keeps talking to the demo project, or fails with *permission denied*.

:::note What is and is not secret
The values in `firebase_options.dart`, `google-services.json` and `GoogleService-Info.plist` are **public identifiers**, not secrets. Access is enforced by `firestore.rules`, `storage.rules` and the server-side checks in Cloud Functions. Real secrets (the service-account key, API keys) never go in these files; see [Secrets & Environment](doc:installation/environment-configuration).
:::

## 1. Select your project in `.firebaserc`

`evento_backend/.firebaserc` sets the default project and maps the two Hosting targets to sites. Replace the project ID and the site IDs with the ones you created in [Create the Firebase Project](doc:installation/firebase-project):

```json title="evento_backend/.firebaserc"
{
  "projects": { "default": "your-firebase-project-id" },
  "targets": {
    "your-firebase-project-id": {
      "hosting": {
        "app": ["your-firebase-project-id"],
        "admin": ["your-admin-site"]
      }
    }
  }
}
```

Or let the CLI write it for you:

```bash title="Terminal"
cd evento_backend
firebase use --add                                   # pick your project, alias "default"
firebase target:apply hosting app your-firebase-project-id
firebase target:apply hosting admin your-admin-site
```

Do **not** rename the targets `app` and `admin`: `firebase.json` uses them to know that `web_dist` is the web app and `admin_dist` is the Admin Panel.

## 2. Configure the Evento app

Change the package name **first** if you plan to publish ([Change Package Name](doc:app/change-package-name)), then run FlutterFire in the app folder:

```bash title="Terminal"
cd evento_app
flutterfire configure --project=your-firebase-project-id --platforms=android,ios,web
```

This registers the apps if they do not exist yet and rewrites:

| File | What it holds |
|---|---|
| `evento_app/lib/firebase_options.dart` | `web`, `android` and `ios` options; `main.dart` calls `Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform)` |
| `evento_app/android/app/google-services.json` | Android client config |
| `evento_app/ios/Runner/GoogleService-Info.plist` | iOS client config |

More detail in [Mobile App → Firebase Setup](doc:app/firebase-setup).

### Android and iOS keys for Google and phone sign-in

Google sign-in and phone codes on Android check the certificate that signed the app, and on iOS they return to the app through URL schemes. `flutterfire configure` does not do this part for you.

:::steps
### Get your SHA-1 and SHA-256
In `evento_app/android`, run `./gradlew signingReport` and copy the **SHA1** and **SHA-256** of the `debug` variant. Do the same later for your upload key (`keytool -list -v -keystore upload-keystore.jks -alias upload`) and copy the **App signing key certificate** from Play Console → **Test and release → Setup → App integrity** once the app is on Google Play.

### Add them to Firebase
Firebase console → **Project settings → General → Your apps** → the Android app → **Add fingerprint**. Add each SHA-1 and SHA-256 (debug, upload and Play App signing).

### Download google-services.json again
On the same screen, click **google-services.json** and replace `evento_app/android/app/google-services.json`. The new file contains the OAuth client that Google sign-in needs. Rerunning `flutterfire configure` does the same.

### Download GoogleService-Info.plist again
Firebase → the iOS app → **GoogleService-Info.plist**, replace `evento_app/ios/Runner/GoogleService-Info.plist`. Check that it contains `CLIENT_ID` and `REVERSED_CLIENT_ID`. If not, enable the Google provider first ([Create the Firebase Project](doc:installation/firebase-project)) and download it again.

### Update the URL schemes in Info.plist
Open `evento_app/ios/Runner/Info.plist` → `CFBundleURLTypes`. Replace the value of `google-reversed-client-id` with **your** `REVERSED_CLIENT_ID`, and the value of `firebase-encoded-app-id` with your iOS app's **Encoded App ID** (Firebase → **Project settings → Your apps → iOS app**). Both still hold the author's values.
:::

:::tip Verify
Run the app on an Android device and an iPhone, tap **Continue with Google** and finish the account picker. If Android shows an error right after you choose the account, a SHA key is missing or `google-services.json` is old. See [Google, Apple & Phone Sign-in](doc:app/social-login) for Apple and the SMS settings.
:::

## 3. Configure the Admin Panel

The Admin Panel is web-only and uses the same web app as the Evento app:

```bash title="Terminal"
cd evento_admin
flutterfire configure --project=your-firebase-project-id --platforms=web
```

Choose the **same web app** you used for the Evento app. `main.dart` calls `Firebase.initializeApp(options: DefaultFirebaseOptions.web)`, which the generated file provides. You can also copy `apiKey`, `appId`, `messagingSenderId`, `projectId`, `authDomain` and `storageBucket` by hand from **Project settings → Your apps → Web app**.

## 4. Replace the hard-coded addresses

Some links are built from the demo address `https://evento-infidec.web.app`. Change them to your web app address (your `*.web.app` site now, or your custom domain later, see [Custom Domains & SSL](doc:installation/domains)):

| File | What to change |
|---|---|
| `evento_backend/functions/src/common.js` | `APP_URL`, used for event links in notifications, campaigns and emails, and as the fallback payment return address |
| `evento_backend/functions/src/payments.js` | `returnOrigin`: the list of app origins a payment may return to (`https://evento-infidec.web.app`, `https://evento-infidec.firebaseapp.com`; `localhost` stays allowed). Put your Hosting domains and any custom domain here, or payments return to `APP_URL` |
| `evento_backend/functions/src/mail.js` | The footer link text `evento-infidec.web.app` in `layout()` (the link itself uses `APP_URL`) |
| `evento_app/lib/features/payments/payment_flow.dart` | `_hostedAppOrigin`: on Android and iOS the payment page returns to this web app, which confirms the payment |
| `evento_app/lib/core/config/app_config.dart` | `webUrl` (terms, privacy, event, profile, org, plan and chat-invite links) and `supportEmail` |
| `evento_app/lib/features/events/event_providers.dart`, `home/home_providers.dart`, `home/popups.dart`, `home/screens/compose_post_screen.dart`, `home/screens/notifications_screen.dart`, `home/widgets/post_card.dart`, `host_create/preview_step.dart`, `host_manage/host_common.dart`, `messages/msg_providers.dart`, `orgs/org_common.dart`, `profile/profile_common.dart` | Share links for events, posts, chat invites, orgs and profiles |
| `evento_app/web/privacy.html`, `evento_app/web/terms.html` | The contact address. Both pages are **drafts**: replace them with your approved legal text |
| `evento_admin/lib/core/widgets/admin_scaffold.dart` | The `Live · evento-infidec` label in the sidebar |
| `evento_admin/lib/features/settings/settings_page.dart` | The *Console URL* shown under environment info |
| `tools/deploy_web.sh`, `deploy_admin.sh`, `deploy_batches.sh`, `deploy_admin_functions.sh` | `--project evento-infidec` → `--project your-firebase-project-id` |

## 5. Prepare the tools

The Node scripts in `tools/` (`set_admin.js`, `seed_demo.js`, `live_test.js`, `admin_smoke.js`, `reconcile.js` and the clean-up scripts) read two files from a `secret/` folder at the package root:

| File | What it is | Where it comes from |
|---|---|---|
| `secret/evento-infidec-firebase.json` | **Your** service-account key (the scripts use this exact file name) | Create it in [Secrets & Environment](doc:installation/environment-configuration) |
| `secret/web-config.json` | Your web app's Firebase config as JSON (`apiKey`, `projectId`, `appId`, …). `seed_demo.js`, `live_test.js` and `admin_smoke.js` use it to sign in as test users and call the functions | **Project settings → Your apps → Web app → SDK setup and configuration → Config**, saved as JSON |

```json title="secret/web-config.json"
{
  "apiKey": "<your-web-api-key>",
  "authDomain": "your-firebase-project-id.firebaseapp.com",
  "projectId": "your-firebase-project-id",
  "storageBucket": "your-firebase-project-id.firebasestorage.app",
  "messagingSenderId": "<your-sender-id>",
  "appId": "<your-web-app-id>"
}
```

If you prefer a different key file name, search `tools/*.js` for `evento-infidec-firebase.json` and change it everywhere.

## 6. Check for leftovers

Search the source for the demo project ID. Ignore `build/`, `node_modules/` and `.dart_tool/`:

```bash title="Terminal"
grep -rn "evento-infidec" \
  --exclude-dir={node_modules,build,.dart_tool,.git,web_dist,admin_dist,secret} .
```

Nothing should remain except comments and the key file name in `tools/*.js` (if you kept it).

## 7. Decide about the demo login panels

Both sign-in screens show a **Try a demo account** panel for the `@example.com` demo accounts. It is **on by default** and switched off at build time with `--dart-define=DEMO_LOGINS=false`. Keep it off for a real platform; see [Demo Instructions](doc:admin/demo-instructions#switch-the-demo-panels-off-for-production).

**Next:** [Secrets & Environment →](doc:installation/environment-configuration)
