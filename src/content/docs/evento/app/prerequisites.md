---
title: App Prerequisites
description: The tools, accounts and backend you need before you build, re-brand and publish the Evento Flutter app for Android, iOS and the Web.
---

The **Evento app** (`evento_app/`) is one Flutter project that builds for **Android**, **iOS** and the **Web**. Attendees use it to discover events, book tickets, network and chat; hosts use the same app to create events, sell tickets, check guests in and run campaigns. There is no separate host app.

The app has no server of its own. It talks directly to your Firebase project: Firebase Authentication, Cloud Firestore, Cloud Storage and 72 callable Cloud Functions in region `asia-south1`. Payments open the provider's hosted checkout page in the browser, so the app contains no payment SDK and never handles card numbers.

![Evento architecture](/docs/evento/images/evento-architecture.webp "The app, the Admin Panel and the Firebase backend")

:::note Set up the backend first
Create your Firebase project and deploy the Cloud Functions, Firestore rules, indexes and Storage rules **before** you build the app. Follow [Installation Overview](doc:installation/overview) up to [Deploy Functions, Rules & Indexes](doc:installation/backend-deploy). Without the functions, sign-up, booking, RSVPs, connections and almost every other action fail with an error.
:::

## Tools

| Tool | Version | Used for |
|---|---|---|
| Flutter SDK | **3.41 or newer** (stable channel) | Everything. `pubspec.yaml` requires Dart `sdk: ^3.11.1` |
| JDK | **17** | Android builds. `android/app/build.gradle.kts` compiles for Java 17. Android Studio's bundled JDK (`jbr`) is fine |
| Android Studio | Current stable | Android SDK, emulator, Gradle 8.14, Android Gradle Plugin 8.11.1, Kotlin 2.2.20 |
| Android SDK | Flutter's default platform | `compileSdk` and `targetSdk` follow Flutter's defaults; `minSdk` is **23** (Android 6.0) |
| Xcode + CocoaPods | Current stable, on a Mac | iOS builds only ([iOS Build & App Store](doc:app/ios)) |
| Chrome | Any current version | `flutter run -d chrome` and the web build |
| Node.js | **22** | Firebase CLI and the backend tools |
| Firebase CLI | **14 or newer** (`npm i -g firebase-tools`) | `flutterfire configure`, Hosting deploys |
| FlutterFire CLI | Latest | Generates `lib/firebase_options.dart` for your project |

Check the installation:

```bash title="Terminal"
flutter --version
flutter doctor -v
java -version
firebase --version
```

`flutter doctor` should show green ticks for **Flutter**, **Android toolchain**, **Chrome** and, on a Mac, **Xcode**.

Install the FlutterFire CLI once and sign in to Firebase:

```bash title="Terminal"
dart pub global activate flutterfire_cli
firebase login
```

## Accounts

- [x] A **Firebase project on the Blaze plan** with Authentication, Firestore, Storage and Functions, created in [Create the Firebase Project](doc:installation/firebase-project).
- [x] The **Cloud Functions, rules and indexes deployed** to that project ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).
- [x] **Email/Password** and **Phone** sign-in enabled in Firebase Authentication, with your countries allowed in the **SMS region policy**. Google and Apple are optional but recommended ([Google, Apple & Phone Sign-in](doc:app/social-login)).
- [ ] A **Google Play developer account** (one-time USD 25) to publish on Android.
- [ ] An **Apple Developer Program** membership (USD 99 per year) to publish on the App Store.
- [ ] A **Stripe**, **PayPal** and/or **Razorpay** account for paid tickets, plans and donations. The package runs on test keys until you add live ones ([Payment Gateways](doc:admin/payment-gateways)).
- [ ] An **SMTP** account (for example Gmail with an app password) so booking, receipt and refund emails go out ([Email (SMTP) & Templates](doc:admin/email-smtp)).
- [ ] A **Gemini API key** if you want the AI features to use Google Gemini instead of the built-in template writer ([AI Features](doc:app/ai-features)).

## Packages the app uses

All packages are declared in `evento_app/pubspec.yaml` (app version `1.0.0+1`):

| Area | Packages |
|---|---|
| Firebase | `firebase_core` ^5.1.0, `firebase_auth` ^7.0.1, `cloud_firestore` ^7.1.0, `firebase_storage` ^14.0.1, `cloud_functions` ^7.0.1 |
| State and navigation | `flutter_riverpod` ^2.6.1, `go_router` ^17.5.0 |
| UI and motion | `google_fonts` ^8.2.1, `flutter_svg` ^2.3.4, `flutter_animate` ^4.5.2, `animations` ^2.2.0, `cached_network_image` ^3.4.1, `flutter_card_swiper` ^7.2.0 |
| Camera and QR | `image_picker` ^1.2.4, `mobile_scanner` ^7.5.0, `qr_flutter` ^4.1.0 |
| Maps | `flutter_map` ^8.4.0, `latlong2` ^0.10.1 (OpenStreetMap tiles, no API key) |
| Utilities | `share_plus`, `url_launcher` (also opens the hosted payment pages), `shared_preferences`, `intl`, `timeago`, `uuid`, `cupertino_icons` |

There is **no** `firebase_messaging`, `google_maps_flutter`, `flutter_launcher_icons` or `flutter_native_splash` in the package, and no payment SDK is needed: Stripe, PayPal and Razorpay run on their hosted pages ([Payments](doc:app/payments)). The pages for push notifications, maps, icons and splash explain how to add them.

## What is in the folder

```text title="evento_app/"
android/            Gradle project (namespace and applicationId com.evento.app)
ios/                Xcode project (bundle ID com.evento.app)
web/                index.html with the branded loading splash, manifest.json, icons, privacy.html, terms.html
assets/
  brand/            evento_icon.svg, evento_icon_1024.png, evento_mark.svg, evento_mark_512.png
  illustrations/    20 SVG illustrations (EvArt)
lib/
  main.dart         Firebase init, Firestore offline cache, theme, router
  firebase_options.dart
  app/              router.dart, paths.dart, shell.dart (bottom navigation)
  core/             config, theme, widgets, brand, utils
  data/             api.dart, models, repositories, providers.dart
  features/         auth, home, events, host_create, host_manage, network,
                    matching, messages, profile, plans, orgs, settings
pubspec.yaml
```

See [Project Structure](doc:app/project-structure) for what each folder does.

## Hardware

- Windows, macOS or Linux with at least 8 GB RAM (16 GB recommended). `android/gradle.properties` gives Gradle up to 8 GB of heap (`-Xmx8G`).
- A **real Android phone** for camera features: ticket check-in and business-card QR scanning use `mobile_scanner`, which needs a physical camera.
- A **Mac with Xcode** for iOS builds. iOS apps cannot be built or signed on Windows or Linux.

**Next:** [Firebase Setup →](doc:app/firebase-setup)
