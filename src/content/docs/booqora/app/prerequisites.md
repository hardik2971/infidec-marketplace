---
title: App Prerequisites
description: The tools, accounts and backend you need before you build and publish the Booqora Mobile App for Android.
---

The **Mobile App** (`mobile_app/`) is a Flutter app for **Android** (iOS is not included, see [iOS (Not Included)](doc:app/ios)). It is the pocket version of the Rental Platform: same Firebase project, same Firestore data, same Cloud Functions. A business signs in with the same account on the web and on the phone and sees the same orders, products and customers.

:::note Set up the platform first
The app has no backend of its own. Create the Firebase project and deploy the Rental Platform, Cloud Functions and security rules **before** you build the app. Follow [Installation Overview](doc:installation/overview) up to [Build & Deploy to Hosting](doc:installation/hosting).
:::

## Tools

| Tool | Version | Used for |
|---|---|---|
| Flutter SDK | **3.41 or newer** within Flutter 3.x (stable channel) | Everything. `pubspec.yaml` requires Dart `sdk: ^3.11.1` (`>=3.11.1 <4.0.0`) |
| JDK | **17** | Android builds. `build.gradle.kts` compiles for Java 17. Android Studio's bundled JDK (`jbr`) is fine |
| Android Studio | Current stable | Android SDK, emulator, Gradle (Android Gradle Plugin 8.11, Kotlin 2.3) |
| Android SDK | Android 16 (API 36) platform and build tools | Builds use Flutter's defaults: `compileSdk` 36, `targetSdk` 36, `minSdk` 24 |
| FlutterFire CLI | Latest | Generating `firebase_options.dart` for your project |
| Firebase CLI | 15.x | Logging in for `flutterfire configure` |
| Git | Any | Optional, for your own version control |

Check the installation:

```bash title="Terminal"
flutter --version
flutter doctor -v
java -version
```

`flutter doctor` should show green ticks for **Flutter**, **Android toolchain** and **Android Studio**. You can ignore the **Xcode** line.

Install the FlutterFire CLI once:

```bash title="Terminal"
dart pub global activate flutterfire_cli
firebase login
```

## Accounts

- [x] A **Firebase project** with Authentication (Email/Password), Firestore, Storage and Functions enabled. This is the project you created in [Create the Firebase Project](doc:installation/firebase-project).
- [x] The **Cloud Functions** deployed (`paymentConfig`, `createPayment`, `verifyPayment`, `sendEmail`). The app calls them for online payments and emails. See [Deploy Functions, Rules & Indexes](doc:installation/backend-deploy).
- [x] The **Rental Platform** hosted on your domain. The app opens payment return pages and store links on it.
- [ ] A **Google Play developer account** (one-time USD 25) for publishing on Android.
- [ ] A payment provider account (Razorpay, Stripe or PayPal) if you want to collect online payments from the app. Keys live on the server, not in the app ([Payment Gateways](doc:admin/payment-gateways)).

## What is in the folder

```text title="mobile_app/"
android/              Gradle project (applicationId, signing, R8 rules)
assets/brand/         Logo, app icon and splash images
lib/
  main.dart           Firebase init, theme, router
  firebase_options.dart
  core/               router.dart, theme.dart, browser.dart, format.dart
  data/               Firestore layer shared with the platform
  features/           One folder per module (home, orders, inventory …)
  widgets/            Shared UI (tab shell, sheets, inputs, animations)
pubspec.yaml          Packages, splash config, dependency overrides
```

The `lib/data/` folder (schema, database helpers, rental pricing, session, payments client) mirrors the Rental Platform, so the two apps always agree on field names and pricing rules.

## Hardware

- A Windows, macOS or Linux machine with at least 8 GB RAM (16 GB recommended). `android/gradle.properties` gives Gradle up to 8 GB of heap.
- A **real Android phone** for camera testing. The barcode scanner needs a physical camera; most emulators cannot provide one.

**Next:** [Firebase Setup →](doc:app/firebase-setup)
