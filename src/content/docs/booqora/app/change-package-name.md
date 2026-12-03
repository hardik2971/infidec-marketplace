---
title: Change Package Name
description: Give the Booqora Mobile App your own Android application ID before publishing, and re-register the apps in Firebase.
---

The **package name** (Android `applicationId`) uniquely identifies the app in Google Play. The app ships with:

| Platform | Current value | Example of your own |
|---|---|---|
| Android `applicationId` | `io.booqora.booqora_mobile` | `com.yourbrand.rentals` |
| Android `namespace` | `io.booqora.booqora_mobile` | `com.yourbrand.rentals` |

:::danger Choose it once
After the first upload to Google Play the package name can **never** be changed. A different package name is a different app with no reviews, installs or history. Decide before your first upload.
:::

Do this step **before** [Firebase Setup](doc:app/firebase-setup) if you can, so you only register the Firebase apps once.

## 1. Gradle

```kts title="mobile_app/android/app/build.gradle.kts"
android {
    namespace = "com.yourbrand.rentals"
    // …
    defaultConfig {
        applicationId = "com.yourbrand.rentals"
        // …
    }
}
```

`applicationId` is what Google Play sees. `namespace` is the Kotlin/Java package used for generated code (`R`, `BuildConfig`). Changing both keeps things tidy.

## 2. MainActivity

The activity lives in a folder that matches the package:

```text
android/app/src/main/kotlin/io/booqora/booqora_mobile/MainActivity.kt
```

Move it to the matching new folder and update its first line:

```text
android/app/src/main/kotlin/com/yourbrand/rentals/MainActivity.kt
```

```kotlin title="MainActivity.kt"
package com.yourbrand.rentals
```

Delete the empty old folders afterwards. `AndroidManifest.xml` refers to the activity as `.MainActivity`, which is resolved against `namespace`, so the manifest needs no change.

## 3. iOS

The package does not include a configured iOS app, so there is no bundle identifier to change. See [iOS (Not Included)](doc:app/ios).

## 4. Re-register the apps in Firebase

A new package name is a new app as far as Firebase is concerned.

1. Firebase console → **Project settings → Add app** → Android with `com.yourbrand.rentals`.
2. Run `flutterfire configure --project=your-firebase-project-id` again and pick the new apps.
3. Confirm that `lib/firebase_options.dart` and `android/app/google-services.json` show the new IDs.
4. Optionally delete the old app registrations from the Firebase project.

## 5. Other places that mention Booqora

The package name does not appear anywhere else in `lib/`. Brand text and links are covered on other pages:

- App name: [Change App Name](doc:app/change-app-name)
- Platform URL and payment return URL: [Firebase Setup](doc:app/firebase-setup)

## 6. Clean and rebuild

```bash title="Terminal"
cd mobile_app
flutter clean
flutter pub get
flutter run
```

If Android Studio still shows the old package, use **File → Invalidate Caches / Restart**.

## Checklist

- [x] `applicationId` and `namespace` changed
- [x] `MainActivity.kt` moved and its `package` line updated
- [x] New Android app registered in Firebase, config files regenerated
- [x] App installs and signs in after `flutter clean`

**Next:** [Change App Name →](doc:app/change-app-name)
