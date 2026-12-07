---
title: Change Package Name
description: Give the Evento app your own Android application ID and iOS bundle identifier before publishing, then re-register the apps in Firebase.
---

The **package name** (Android `applicationId`) and the **bundle identifier** (iOS) identify your app in Google Play and the App Store. The app ships with:

| Platform | Current value | Where | Example of your own |
|---|---|---|---|
| Android `applicationId` | `com.evento.app` | `android/app/build.gradle.kts` | `com.yourbrand.events` |
| Android `namespace` | `com.evento.app` | `android/app/build.gradle.kts` | `com.yourbrand.events` |
| iOS bundle ID | `com.evento.app` | `ios/Runner.xcodeproj/project.pbxproj` | `com.yourbrand.events` |
| iOS test target | `com.evento.app.RunnerTests` | same file | `com.yourbrand.events.RunnerTests` |

:::danger Choose it once
After the first upload to Google Play or App Store Connect, the ID can **never** be changed. A different ID is a different app with no reviews, installs or history. Do not publish with `com.evento.app`; it is the template's ID, not yours.
:::

Do this **before** [Firebase Setup](doc:app/firebase-setup), so you register the Firebase apps only once.

## 1. Android: Gradle

```kts title="evento_app/android/app/build.gradle.kts"
android {
    namespace = "com.yourbrand.events"
    // …
    defaultConfig {
        applicationId = "com.yourbrand.events"
        minSdk = 23
        targetSdk = flutter.targetSdkVersion
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }
}
```

`applicationId` is what Google Play sees. `namespace` is the Kotlin/Java package used for generated code (`R`, `BuildConfig`). Change both.

## 2. Android: MainActivity

The activity lives in a folder that matches the package:

```text
android/app/src/main/kotlin/com/evento/app/MainActivity.kt
```

Move it to the matching new folder and update its first line:

```text
android/app/src/main/kotlin/com/yourbrand/events/MainActivity.kt
```

```kotlin title="MainActivity.kt"
package com.yourbrand.events

import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity()
```

Delete the empty `com/evento/app` folders afterwards. `AndroidManifest.xml` refers to the activity as `.MainActivity`, which resolves against `namespace`, so the manifest needs no change.

## 3. iOS: bundle identifier

On a Mac, open `ios/Runner.xcworkspace` in Xcode → **Runner** target → **Signing & Capabilities** → **Bundle Identifier** and enter your ID. Do the same for the **RunnerTests** target (`<your-id>.RunnerTests`).

Without Xcode, replace the value in `ios/Runner.xcodeproj/project.pbxproj`. It appears in the Debug, Release and Profile configurations of both targets:

```text title="ios/Runner.xcodeproj/project.pbxproj"
PRODUCT_BUNDLE_IDENTIFIER = com.yourbrand.events;
PRODUCT_BUNDLE_IDENTIFIER = com.yourbrand.events.RunnerTests;
```

`Info.plist` reads the bundle ID from `$(PRODUCT_BUNDLE_IDENTIFIER)`, so it needs no change.

## 4. Map tile user agent

The OpenStreetMap layers identify the app to the tile server with `userAgentPackageName`. Set it to your package name in all four places:

| File | Current value |
|---|---|
| `lib/features/home/screens/near_me_screen.dart` | `com.evento.app` |
| `lib/features/network/network_tab.dart` | `com.evento.app` |
| `lib/features/events/screens/event_detail_screen.dart` | `app.evento` |
| `lib/features/orgs/widgets/org_events_section.dart` | `app.evento` |

See [Maps & Location](doc:app/maps-location) for why this matters.

## 5. Re-register the apps in Firebase

A new ID is a new app for Firebase.

1. Firebase console → **Project settings → Add app**: Android with your package name, iOS with your bundle ID.
2. Add your SHA-1 and SHA-256 fingerprints to the new Android app ([Firebase Setup](doc:app/firebase-setup#sha-fingerprints-android)).
3. Run `flutterfire configure --project=<your-project-id> --platforms=android,ios,web` again and choose the new apps.
4. Check that `lib/firebase_options.dart` shows `iosBundleId: '<your-id>'` and that `android/app/google-services.json` lists your package name. The Android build fails with *No matching client found for package name* if it does not.
5. Optionally delete the old app registrations from the Firebase project.

If you use Google, Apple or phone sign-in, update their settings for the new IDs too: new SHA fingerprints and `google-services.json` for the new package, a new `GoogleService-Info.plist` and URL schemes for the new bundle ID, and Sign in with Apple on the new App ID ([Google, Apple & Phone Sign-in](doc:app/social-login)).

## 6. Clean and rebuild

```bash title="Terminal"
cd evento_app
flutter clean
flutter pub get
flutter run
```

If Android Studio still shows the old package, use **File → Invalidate Caches / Restart**.

## Checklist

- [ ] `applicationId` and `namespace` changed in `build.gradle.kts`
- [ ] `MainActivity.kt` moved and its `package` line updated
- [ ] iOS bundle ID changed for Runner and RunnerTests
- [ ] `userAgentPackageName` updated in the four map files
- [ ] New Android and iOS apps registered in Firebase, config files regenerated
- [ ] App installs, signs in and loads events after `flutter clean`

**Next:** [Change App Name →](doc:app/change-app-name)
