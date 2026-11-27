---
title: Release Build & Keystore
description: Create your own upload keystore, add release signing to build.gradle.kts, set the version and server address, and build the signed Android App Bundle and APKs.
---

Google Play accepts only **Android App Bundles** (`.aab`) signed with **your** upload key.

:::warning Release builds are debug-signed out of the box
The project ships without a release signing configuration. `android/app/build.gradle.kts` signs release builds with the **debug** key so that `flutter run --release` works:

```kts
buildTypes {
    release {
        // TODO: Add your own signing config for the release build.
        // Signing with the debug keys for now, so `flutter run --release` works.
        signingConfig = signingConfigs.getByName("debug")
    }
}
```

Debug-signed builds install fine for testing, but Google Play rejects them. Follow steps 1 to 3 to create your own keystore and sign with it.
:::

## 1. Create the upload keystore (once)

```bash title="Terminal"
keytool -genkeypair -v -keystore ~/keys/yourbrand-upload.jks \
  -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

`keytool` asks for a store password, a key password and your name and organisation. On Windows, `keytool` is in Android Studio's JDK:

```powershell title="PowerShell"
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkeypair -v `
  -keystore C:\Users\you\keys\yourbrand-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

:::danger Back up the keystore and passwords
Store the `.jks` file and both passwords in a password manager and in a second safe place. If you lose them you must ask Google to reset the upload key before you can publish updates, which takes days.
:::

## 2. Create `android/key.properties`

```properties title="apps/mobile/android/key.properties"
storePassword=<store-password>
keyPassword=<key-password>
keyAlias=upload
storeFile=C:/Users/you/keys/yourbrand-upload.jks
```

`storeFile` is resolved from `android/app/`, so an absolute path is simplest. Use forward slashes on Windows too.

`android/.gitignore` already lists `key.properties`, `**/*.jks` and `**/*.keystore`. Keep them out of Git and out of any ZIP you share.

## 3. Add release signing to Gradle

Edit `android/app/build.gradle.kts`. Add the imports at the very top, load the file, create a `release` signing config and use it:

```kts title="apps/mobile/android/app/build.gradle.kts"
import java.io.FileInputStream
import java.util.Properties

plugins {
    // … unchanged
}

val keystoreProperties = Properties().apply {
    val f = rootProject.file("key.properties")
    if (f.exists()) load(FileInputStream(f))
}

android {
    // … namespace, compileSdk, defaultConfig unchanged

    signingConfigs {
        create("release") {
            if (keystoreProperties.isNotEmpty()) {
                keyAlias = keystoreProperties["keyAlias"] as String
                keyPassword = keystoreProperties["keyPassword"] as String
                storeFile = file(keystoreProperties["storeFile"] as String)
                storePassword = keystoreProperties["storePassword"] as String
            }
        }
    }

    buildTypes {
        release {
            signingConfig = if (keystoreProperties.isNotEmpty())
                signingConfigs.getByName("release") else signingConfigs.getByName("debug")
        }
    }
}
```

With this, a machine that has `key.properties` produces properly signed builds, and a machine without it still falls back to the debug key for local testing.

The project compiles for **Java 17**, with `minSdk = 24` and Flutter's default `compileSdk` and `targetSdk`.

## 4. Before every release

| Item | Where |
|---|---|
| Server address points to **your** domain | `defaultValue` in `lib/core/api.dart`, or `--dart-define=API_BASE_URL=…` ([Connect to Your Server](doc:app/server-address)) |
| Version raised | `version:` in `pubspec.yaml` |
| Version text in the app | `'VoxPilot for mobile · v1.0.0'` in `more_screen.dart` and `'1.0.0'` in `profile_screen.dart` |
| Your package name, app name, icon and splash | [Change Package Name](doc:app/change-package-name) and the pages after it |

```yaml title="apps/mobile/pubspec.yaml"
version: 1.0.0+1     # versionName + versionCode
```

Raise the number after `+` for **every** upload, for example `1.0.1+2`. Play refuses a bundle whose version code it has seen before.

## 5. Build

App Bundle for Google Play:

```bash title="Terminal"
cd apps/mobile
flutter clean
flutter pub get
flutter build appbundle --release --dart-define=API_BASE_URL=https://your-domain.com
# → build/app/outputs/bundle/release/app-release.aab
```

APKs for direct installs (testers, your team):

```bash title="Terminal"
flutter build apk --release --split-per-abi --dart-define=API_BASE_URL=https://your-domain.com
# → build/app/outputs/flutter-apk/app-arm64-v8a-release.apk
#   build/app/outputs/flutter-apk/app-armeabi-v7a-release.apk
#   build/app/outputs/flutter-apk/app-x86_64-release.apk
```

Leave out `--dart-define` if you changed the default in `api.dart`. Split APKs are much smaller than one universal APK; run `flutter build apk --release` without `--split-per-abi` for a single APK that runs everywhere.

On Windows, build from the `subst` drive ([App Prerequisites](doc:app/prerequisites#windows-the-in-the-folder-name)).

## 6. Verify the signature

```bash title="Terminal"
keytool -printcert -jarfile build/app/outputs/bundle/release/app-release.aab
```

The owner must be **your** name and organisation, not `CN=Android Debug`. If you see the debug certificate, `key.properties` was not found.

## 7. Test the release build

Install the APK on a real phone and check: sign-in, the Home tab, a call detail with the recording, the Leads pipeline, starting and pausing a campaign, dark mode and the workspace switcher. Release builds are minified; if a plugin you added works in debug but crashes in release, create `android/app/proguard-rules.pro` with a `-keep` rule for its classes and reference it in the `release` block with `proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")`. The project ships without one because none of its plugins need it.

## Checklist

- [x] Upload key created and backed up
- [x] `key.properties` created and **not** committed
- [x] Gradle signs release builds with the release config
- [x] `keytool -printcert` shows your certificate
- [x] Server address and version updated
- [x] Release build tested on a real phone

**Next:** [Google Play Listing & Review →](doc:app/play-console)
