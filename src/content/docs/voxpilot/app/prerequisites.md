---
title: App Prerequisites
description: The tools, accounts and running VoxPilot server you need before you build, re-brand and publish the VoxPilot Flutter mobile app for Android{ios: and iOS}.
---

The **VoxPilot mobile app** (`apps/mobile/`) is a native Flutter app for Android{ios: and iOS}. It is built for **workspace users**: owners, admins, campaign managers and the other workspace roles. It talks to the same REST API as the web app (`/api/v1`), so everything done on the phone appears in the web workspace straight away, and the other way round.

:::note Super Admins use the web console
The app has no Super Admin area. If a platform admin without a workspace signs in, the app refuses with *"The mobile app is for workspace users. Platform admins can use the web admin console."* Use the [Super Admin console](doc:superadmin/overview) in the browser instead.
:::

## Set up the server first

The app has no backend of its own. Before you build it, make sure the VoxPilot API is running and reachable from a phone:

- For testing on your PC: [Localhost Setup](doc:installation/localhost-setup) (the API listens on port `4000`).
- For real devices and the stores: [Ubuntu Server Deployment](doc:installation/ubuntu-server) with HTTPS ([Domain, Nginx & SSL](doc:installation/domains-ssl)), optionally behind [Firebase Hosting](doc:installation/firebase-hosting).

You also need at least one workspace and user to sign in with. Locally, `npm run db:seed` creates the demo owner `demo@voxpilot.test` / `Demo@1234`.

## Tools

| Tool | Version | Used for |
|---|---|---|
| Flutter SDK | **3.41** or newer (stable), Dart 3.11 | Everything. `pubspec.yaml` requires `sdk: ^3.11.1` |
| JDK | **17** | Android builds. `build.gradle.kts` compiles for Java 17. Android Studio's bundled JDK (`jbr`) is fine |
| Android Studio | Current stable | Android SDK, emulator and Gradle (Android Gradle Plugin 8.11, Kotlin 2.2) |
| Android SDK | Installed by Android Studio | `minSdk = 24` (Android 7.0); `compileSdk = 36` and `targetSdk = 36` (Android 16) |
{ios:| Xcode + CocoaPods | Current stable, **on a Mac** | iOS builds only (deployment target iOS 13.0) |}
| Git | Any | Optional, for your own version control |

Check the installation:

```bash title="Terminal"
flutter --version
flutter doctor -v
java -version
```

`flutter doctor` should show green ticks for **Flutter**, **Android toolchain** and **Android Studio**.{ios: The **Xcode** line only matters if you build for iOS.}

## Accounts

- [x] A running VoxPilot server with at least one workspace.
- [x] An HTTPS address for that server if you install the app on real phones or publish it.
- [ ] A **Google Play developer account** (one-time USD 25) to publish on Android.
{ios:- [ ] An **Apple Developer Program** membership (USD 99 per year) to publish on the App Store.}

No Firebase project, Google services file or payment SDK is needed. Billing, credit purchases and plan changes happen on the website; the app only shows the balance and usage.

## What is in the folder

```text title="apps/mobile/"
android/              Gradle project (applicationId, signing, launcher icon)
{ios:ios/                  Xcode project (bundle ID, Info.plist)}
assets/brand/         icon.png, icon_fg.png, splash.png (sources for the generators)
lib/
  main.dart           App start, theme mode, splash → onboarding → sign-in → tabs
  core/               api.dart (HTTP client), session.dart (sign-in, roles),
                      theme.dart (colours, fonts), format.dart
  core/web_links.dart "Open on website" links and explainer screens
  features/           One folder per area: auth, onboarding, shell, dashboard,
                      calls, leads, campaigns (incl. campaign_create), agents,
                      voices, forms, knowledge (add_knowledge), verification,
                      analytics, contacts, messaging, more (knowledge list,
                      widgets, numbers, billing, team, notifications, profile)
  widgets/            Shared UI (cards, KPI tiles, skeleton loaders, waveform,
                      pick_file.dart for camera / photos / files)
pubspec.yaml          Packages, launcher icon and native splash config
README.md             Run, build and sign-in notes
```

The main packages are `http`, `flutter_secure_storage`, `shared_preferences`, `provider`, `fl_chart`, `google_fonts`, `just_audio` (call recordings and voice previews), `url_launcher` ("Open on website", checkout), `file_picker` and `image_picker` (verification documents and knowledge files) and `flutter_native_splash`. `flutter_launcher_icons` is a dev dependency.

:::mp
## Windows: the `&` in the folder name

The VoxPilot folder name contains `&` (and spaces), which breaks Gradle's `gradlew.bat` and some Flutter tooling on Windows. Either rename the folder you unpacked, or map a drive letter straight to the app folder before you run any Flutter command:

```powershell title="PowerShell"
subst X: "C:\path\to\VoxPilot - AI Voice Calling Agents, Lead Generation & CRM SaaS Platform\apps\mobile"
X:
flutter pub get
```

Work from `X:\` for `flutter run` and `flutter build`. When you are done, switch to another drive and remove the mapping with `subst X: /D`. A mapping also disappears when you sign out of Windows, so run `subst` again after a restart. Any free drive letter works.
:::

## Hardware

- A Windows, macOS or Linux machine with at least 8 GB RAM (16 GB recommended). `android/gradle.properties` allows Gradle up to 8 GB of heap.
- An Android phone or emulator. A real phone is best for checking recordings and the live call view.
{ios:- A Mac only if you ship to iOS.}

**Next:** [Run the App →](doc:app/run-the-app)
