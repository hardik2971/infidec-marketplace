---
title: Change Package Name
description: Replace com.infidec.voxpilot with your own Android application ID{ios: and iOS bundle identifier} before the first store upload, then clean and rebuild the app.
---

The **package name** (Android `applicationId`){ios: and the **bundle identifier** (iOS)} uniquely identif{ios:y}{cc:ies} the app in Google Play{ios: and the App Store}. The app ships with these IDs (version `1.0.5+6`):

| Platform | Current value | Example of your own |
|---|---|---|
| Android `applicationId` | `com.infidec.voxpilot` | `com.yourbrand.voice` |
| Android `namespace` | `com.infidec.voxpilot` | `com.yourbrand.voice` |
{ios:| iOS bundle ID | `com.infidec.voxpilot` (tests: `com.infidec.voxpilot.RunnerTests`) | `com.yourbrand.voice` |}

:::danger Choose it once
After the first upload to Google Play the package name can **never** be changed. A different package name is a different app with no reviews, installs or history.{ios: The same applies to the bundle ID once an app exists in App Store Connect.} Decide before your first upload.
:::

Use a reverse domain you control, in lower case, with letters, digits and underscores only. Android allows underscores{ios:; iOS bundle IDs use letters, digits, dots and hyphens}.

## 1. Gradle

```kts title="apps/mobile/android/app/build.gradle.kts"
android {
    namespace = "com.yourbrand.voice"
    // …
    defaultConfig {
        applicationId = "com.yourbrand.voice"
        minSdk = 24
        // …
    }
}
```

`applicationId` is what Google Play sees. `namespace` is the Kotlin/Java package used for generated code (`R`, `BuildConfig`). Changing both keeps things tidy.

## 2. MainActivity

The activity lives in a folder that matches the package:

```text
android/app/src/main/kotlin/com/infidec/voxpilot/MainActivity.kt
```

Move it to the matching new folder and update its first line:

```text
android/app/src/main/kotlin/com/yourbrand/voice/MainActivity.kt
```

```kotlin title="MainActivity.kt"
package com.yourbrand.voice

import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity()
```

Delete the empty old folders afterwards. `AndroidManifest.xml` refers to the activity as `.MainActivity`, which is resolved against `namespace`, so the manifest needs no change.

:::ios
## 3. iOS bundle identifier

On a Mac, open `ios/Runner.xcworkspace` in Xcode → **Runner** target → **Signing & Capabilities** → **Bundle Identifier**.

Without Xcode, replace the value in `ios/Runner.xcodeproj/project.pbxproj`. It appears for Debug, Release and Profile, plus the test target:

```text title="ios/Runner.xcodeproj/project.pbxproj"
PRODUCT_BUNDLE_IDENTIFIER = com.yourbrand.voice;
PRODUCT_BUNDLE_IDENTIFIER = com.yourbrand.voice.RunnerTests;
```
:::

## {ios:4}{cc:3}. Nothing else to re-register

The VoxPilot app does not use Firebase, Google services files, push certificates or deep-link domains, so there is nothing to register again after the rename. Sign-in, the API, recordings, the camera and file pickers (verification documents, knowledge uploads) and "Open on website" links keep working with any package name.

The upload keystore is not tied to the package name either; you can sign the renamed app with the key from [Release Build & Keystore](doc:app/deployment). A renamed app is a **new** listing in Google Play, so start its version code from any value you like.

The package name does not appear in `lib/`. Brand text, logo and colours are covered on the next pages:

- App name: [Change App Name](doc:app/change-app-name)
- Logo and icons: [Change Logo & App Icon](doc:app/change-app-logo)
- Server address: [Connect to Your Server](doc:app/server-address)

## {ios:5}{cc:4}. Clean and rebuild

```bash title="Terminal"
cd apps/mobile
flutter clean
flutter pub get
flutter run
```

If Android Studio still shows the old package, use **File → Invalidate Caches / Restart**. Uninstall the old build from the test phone: Android treats the renamed app as a separate app, so both icons would appear side by side.

## Checklist

- [x] `applicationId` and `namespace` changed
- [x] `MainActivity.kt` moved and its `package` line updated
{ios:- [x] iOS `PRODUCT_BUNDLE_IDENTIFIER` changed for every build configuration}
- [x] Old build uninstalled from test phones
- [x] App installs and signs in after `flutter clean`

**Next:** [Change App Name →](doc:app/change-app-name)
