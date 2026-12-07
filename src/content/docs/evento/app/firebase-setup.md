---
title: Firebase Setup
description: Connect the Evento app to your own Firebase project with flutterfire configure, replace the platform config files and point every link at your own web domain.
---

The Evento app reads and writes your Firebase project directly. It signs users in with **Firebase Authentication**, streams data from **Cloud Firestore** (with the offline cache on for Android and iOS), uploads photos to **Cloud Storage** and calls the **Cloud Functions** through `EventoApi` in `lib/data/api.dart`.

:::warning The package points at the author's demo project
`lib/firebase_options.dart`, `android/app/google-services.json` and `ios/Runner/GoogleService-Info.plist` ship configured for the demo project `evento-infidec`. Replace all three with your own project **before** you run or publish the app. Otherwise your users sign up in someone else's project, and your builds stop working when the demo project changes.
:::

## Files that hold the Firebase config

| File | Platform | Created by |
|---|---|---|
| `lib/firebase_options.dart` | All (Android, iOS, Web) | `flutterfire configure` |
| `android/app/google-services.json` | Android | Firebase console or `flutterfire configure` |
| `ios/Runner/GoogleService-Info.plist` | iOS | Firebase console or `flutterfire configure` |

`lib/main.dart` calls `Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform)`, so **`firebase_options.dart` is the file that really matters**. The Android build also applies the `com.google.gms.google-services` Gradle plugin, which reads `google-services.json`. Keep all three in sync.

The Firebase client config is public by design. Security comes from `firestore.rules`, `storage.rules` and the checks inside each Cloud Function, not from hiding these values. The **service-account key** is a different thing: it is only used by the Node scripts in `tools/`, never goes into the app, and must never be committed ([Secrets & Environment](doc:installation/environment-configuration)).

:::steps
### Decide the package name first

If you plan to change `com.evento.app` to your own ID, do that **first** ([Change Package Name](doc:app/change-package-name)). Firebase registers apps by package name and bundle ID, so changing it later means registering the apps again.

### Register the apps in Firebase

Firebase console → your project → **Project settings → General → Add app**:

- **Android**: your package name (default `com.evento.app`).
- **iOS**: your bundle ID (default `com.evento.app`).
- **Web**: any nickname, for example `Evento Web`.

### Run flutterfire configure

```bash title="Terminal"
cd evento_app
firebase login
flutterfire configure --project=<your-project-id> --platforms=android,ios,web
```

Choose the apps you just registered. The CLI rewrites `lib/firebase_options.dart` and writes `android/app/google-services.json` and `ios/Runner/GoogleService-Info.plist`.

### Check the result

Open `lib/firebase_options.dart`. The `projectId` of the `web`, `android` and `ios` entries must be your project ID, and `authDomain` (web) must be `<your-project-id>.firebaseapp.com`. Search the project for the old ID:

```bash title="Terminal"
grep -rn "evento-infidec" lib android ios web
```

The only matches left should be the web links in the next step.

### Point the links at your web domain

The app builds share links, event links and legal links from your **web app address**. Most of them come from one file:

```dart title="lib/core/config/app_config.dart"
class AppConfig {
  static const appName = 'Evento';
  static const webUrl = 'https://<your-web-domain>';
  static const termsUrl = '$webUrl/terms.html';
  static const privacyUrl = '$webUrl/privacy.html';
  static const supportEmail = 'support@<your-domain>';
  // eventUrl, userUrl, orgUrl, planUrl, joinChatUrl are built from webUrl
  static const paymentsTestMode = true; // not read by checkout; see below
}
```

`paymentsTestMode` is a leftover flag: the checkout asks the server (`paymentConfig`) which gateways exist and whether the Demo card is allowed. The payment return address on Android and iOS is `_hostedAppOrigin` in `lib/features/payments/payment_flow.dart`; set it to your web app address too ([Payment Gateways](doc:admin/payment-gateways)).

A few screens still build links with the full demo URL. Replace `https://evento-infidec.web.app` with your domain (or with `AppConfig.webUrl`) in:

| File | Link |
|---|---|
| `lib/features/events/event_providers.dart` | `eventLink()` for calendar and share |
| `lib/features/home/home_providers.dart` | `eventShareLink()` |
| `lib/features/host_create/preview_step.dart` | `eventLink()` after publishing |
| `lib/features/home/popups.dart` | "Invite a friend" share text |
| `lib/features/home/screens/compose_post_screen.dart`, `lib/features/home/widgets/post_card.dart` | Post links |
| `lib/features/home/screens/notifications_screen.dart` | Calendar details link |
| `lib/features/host_manage/host_common.dart`, `lib/features/messages/msg_providers.dart`, `lib/features/orgs/org_common.dart`, `lib/features/profile/profile_common.dart` | Host, chat invite, organization and profile links |
| `web/privacy.html`, `web/terms.html` | Domain mentioned in the legal pages |

The server builds links too: `APP_URL` in `evento_backend/functions/src/common.js`. Change it there and redeploy the functions ([Connect the Code to Your Project](doc:installation/connect-your-project)).

### Check the Functions region

`EventoApi.region` in `lib/data/api.dart` is `asia-south1`, the same as `REGION` in `functions/src/common.js`. If you deploy the functions to another region, change both. A mismatch shows up as `NOT_FOUND` errors on every action.
:::

## What must be enabled in Firebase

These are set up during the backend installation. The app depends on them:

- [x] **Authentication → Sign-in method**: **Email/Password**, plus **Phone**, **Google** and **Apple** for the Mobile method and the **Continue with Google** / **Continue with Apple** buttons ([Google, Apple & Phone Sign-in](doc:app/social-login)).
- [x] **Authentication → Settings → SMS region policy**: **Allow** with the countries you serve. An empty Allow list blocks every SMS code.
- [x] **Authentication → Settings → Authorized domains**: your web domain and `<your-project-id>.web.app`. Phone sign-in and the Google and Apple pop-ups on the web fail on domains that are not listed.
- [x] **Firestore** created, with `firestore.rules` and `firestore.indexes.json` deployed.
- [x] **Storage** created, with `storage.rules` deployed (profile photos, event flyers, post media).
- [x] **Cloud Functions** deployed in the same region as `EventoApi.region`.

## SHA fingerprints (Android)

Add the **SHA-1** and **SHA-256** fingerprints of your signing keys to the Android app in Firebase (**Project settings → Your apps → Android → Add fingerprint**):

- Your **debug** key, for local testing.
- Your **upload** key ([Android Release & Keystore](doc:app/deployment)).
- The **App signing key** from Play Console → **Test and release → Setup → App integrity**, once the app is on Google Play.

Phone sign-in uses them to verify the app (without them Firebase falls back to a reCAPTCHA page or rejects the request), and Google sign-in needs them on Android. Get the debug fingerprint with:

```bash title="Terminal"
cd evento_app/android
./gradlew signingReport
```

Download `google-services.json` again after adding fingerprints, or run `flutterfire configure` again. For iOS, also download `GoogleService-Info.plist` again and put its `REVERSED_CLIENT_ID` in the `google-reversed-client-id` URL scheme in `Info.plist` ([iOS Build & App Store](doc:app/ios)).

## Test the connection

```bash title="Terminal"
flutter pub get
flutter run -d chrome
```

Create an account with email and password. The user should appear in Firebase **Authentication → Users**, and a `users/{uid}` document should appear in Firestore. The `bootstrapUser` callable creates that document; if it is missing, the functions are not deployed or the region does not match.

To fill the app with realistic events, people and chats, load the demo data into your project ([Load the Demo Data](doc:installation/demo-data)).

**Next:** [Run the App →](doc:app/run-the-app)
