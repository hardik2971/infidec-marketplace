---
title: Firebase Setup
description: Connect the Booqora Mobile App to your own Firebase project with flutterfire configure, replace the platform config files and point the app at your platform URL.
---

The Mobile App uses the **same Firebase project as the Rental Platform**. It signs in with Firebase Authentication (email and password), reads and writes Firestore, uploads images to Storage and calls the Cloud Functions in region `asia-south1`.

:::warning Connect your own project
The package ships with placeholder values (`your-firebase-project-id`, `YOUR_FIREBASE_API_KEY`, `YOUR_APP_ID`) and does not connect to any existing backend. You must point it at **your** project before you run or publish the app, otherwise Firebase cannot start and every sign-in fails.
:::

## Files that hold the Firebase config

| File | Platform | Created by |
|---|---|---|
| `lib/firebase_options.dart` | All | `flutterfire configure` |
| `android/app/google-services.json` | Android | Firebase console or `flutterfire configure` |

`lib/main.dart` initialises Firebase with `DefaultFirebaseOptions.currentPlatform`, so **`firebase_options.dart` is the file that really matters**. Replace `google-services.json` as well so both describe the same project.

:::steps
### Register the apps in Firebase

Firebase console → your project → **Project settings → General → Add app**:

- **Android**: package name `io.booqora.booqora_mobile` (or your own, see [Change Package Name](doc:app/change-package-name)).

Download `google-services.json` when asked.

If you plan to change the package name, do that **first** and register the new IDs. It saves registering the apps twice.

### Run flutterfire configure

```bash title="Terminal"
cd mobile_app
firebase login
flutterfire configure --project=your-firebase-project-id --platforms=android
```

Choose the Android app you registered. The CLI rewrites `lib/firebase_options.dart` and writes `android/app/google-services.json`.

The shipped `firebase_options.dart` also has a `web` entry. It is only used if you preview the mobile UI in a browser. Add `web` to `--platforms` if you want to keep that.

### Check the platform files

Make sure `android/app/google-services.json` and `lib/firebase_options.dart` now contain your real project ID and that no `YOUR_…` placeholder is left.

### Point the app at your platform URL

Two constants hold the public address of the Rental Platform. Change both to your hosting domain:

```dart title="lib/core/browser.dart"
static const origin = 'https://<your-platform-domain>';
```

```dart title="lib/data/payments.dart"
static const returnUrl = 'https://<your-platform-domain>/pay/return';
```

`origin` builds the Online Store link shown under **More → View online store** and **Share store link** (`<origin>/s/<workspace-slug>`). `returnUrl` is where Stripe and PayPal send the customer after paying; the platform's return page verifies the payment on the server.

### Check the Functions region

`lib/data/payments.dart` calls the functions with `FirebaseFunctions.instanceFor(region: 'asia-south1')`. If you deployed the functions to a different region, change it here too.
:::

## What must already be enabled

These are done during the platform installation. The app depends on them:

- [x] **Authentication → Email/Password** enabled.
- [x] **Firestore** created, with the rules and indexes from the platform deployed.
- [x] **Storage** created, with the platform's `storage.rules` deployed (product photos and logos).
- [x] **Cloud Functions** deployed with your payment and SMTP secrets ([Secrets & Environment](doc:installation/environment-configuration)).

There is no separate mobile backend, no extra rules file and no app-only collection. A workspace created in the app is identical to one created on the web.

## SHA fingerprints

The app signs in with email and password only, so Firebase does not need SHA-1 or SHA-256 fingerprints for the app to work. You can still add your upload key and the Play **App signing** key fingerprints to the Android app in Firebase. You will need them if you later add Google Sign-In or App Check.

## Test the connection

```bash title="Terminal"
flutter pub get
flutter run
```

Create an account on the phone. The new user should appear in Firebase **Authentication → Users**, and after the workspace step a new workspace document appears in Firestore. Sign in to the Rental Platform with the same account and you should see the same workspace.

**Next:** [Run the App →](doc:app/run-the-app)
