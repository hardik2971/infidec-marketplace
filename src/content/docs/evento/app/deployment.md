---
title: Android Release & Keystore
description: Create your upload keystore, add a release signing config to Evento's build.gradle.kts, set the version and build the signed Android App Bundle and APKs.
---

Google Play accepts only **Android App Bundles** (`.aab`) signed with **your** upload key. Evento's Gradle file is still on the Flutter template default: release builds are signed with the **debug** key so that `flutter run --release` works out of the box. Google Play rejects debug-signed bundles, so you add a release signing config once.

## 1. Create the upload keystore (once)

```bash title="Terminal"
keytool -genkeypair -v -keystore <path-to-your-keystore>/upload-key.jks \
  -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

`keytool` asks for a store password, a key password, your name and your organisation. On Windows, `keytool` is in the `jbr\bin` folder of Android Studio:

```powershell title="PowerShell"
& "<android-studio-folder>\jbr\bin\keytool.exe" -genkeypair -v `
  -keystore <path-to-your-keystore>/upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

:::danger Back up the keystore and passwords
Store the `.jks` file and both passwords in a password manager and in a second safe place. If you lose them, you must ask Google to reset the upload key before you can publish updates, which takes days.
:::

## 2. Create `android/key.properties`

```properties title="evento_app/android/key.properties"
storePassword=<store-password>
keyPassword=<key-password>
keyAlias=upload
storeFile=<path-to-your-keystore>/upload-key.jks
```

`storeFile` is resolved from `android/app/`, so an absolute path is simplest. Use forward slashes on Windows too.

:::warning Never commit it
`evento_app/.gitignore` already ignores `key.properties`, `**/*.keystore` and `**/*.jks`. Keep them out of Git and out of any ZIP you share. The package contains no keystore; create your own.
:::

## 3. Add the release signing config

Replace the `buildTypes` block in `android/app/build.gradle.kts` and load `key.properties` at the top of the file:

```kts title="evento_app/android/app/build.gradle.kts"
import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("kotlin-android")
    id("dev.flutter.flutter-gradle-plugin")
    id("com.google.gms.google-services")
}

val keystoreProperties = Properties().apply {
    val f = rootProject.file("key.properties")
    if (f.exists()) load(FileInputStream(f))
}

android {
    // namespace, compileSdk, defaultConfig … unchanged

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

If `key.properties` is missing, release builds still fall back to the debug key, so teammates without the keystore can run release builds locally.

The project compiles for **Java 17**, uses `minSdk = 23` and Flutter's default `compileSdk` and `targetSdk`. Google Play requires a recent target API level for new apps and updates; upgrading Flutter keeps `flutter.targetSdkVersion` current.

## 4. Add the upload key to Firebase

Get the SHA-1 and SHA-256 of the upload key and add them to your Android app in Firebase (**Project settings → Your apps**). Phone sign-in and Google sign-in need them ([Firebase Setup](doc:app/firebase-setup#sha-fingerprints-android)):

```bash title="Terminal"
keytool -list -v -keystore <path-to-your-keystore>/upload-key.jks -alias upload
```

After the first upload to Google Play, add the **App signing key** fingerprints from Play Console as well ([Google Play Listing & Review](doc:app/play-console)).

:::steps
### Add the upload key
Run the `keytool` command above, copy the **SHA1** and **SHA256** lines, and in Firebase → **Project settings → General → Your apps** → your Android app → **Add fingerprint**, paste each one.

### Add the Play App signing key
After the first upload, open Play Console → **Test and release → Setup → App integrity** → **App signing key certificate** and add its SHA-1 and SHA-256 the same way. Google re-signs every Play build with this key, so it is the one users actually run.

### Download google-services.json again
Replace `android/app/google-services.json` with the new file from the same Firebase screen and rebuild the release.

### Verify
Install the build from the internal testing track and try **Continue with Google** and the **Mobile** method. If the debug build works but the Play build fails, the App signing key fingerprints are missing.
:::

## 5. Set the version

```yaml title="evento_app/pubspec.yaml"
version: 1.0.0+1     # versionName + versionCode
```

Raise the number after `+` for **every** upload, for example `1.0.1+2`. Play refuses a version code it has already seen.

The **App Version** and **Build Version** rows in **Settings** come from `AppInfo` in `lib/features/settings/settings_widgets.dart` (`'1.0.0'` and `'1'`), not from `pubspec.yaml`. Update them together, or read the real values with the `package_info_plus` package.

## 6. Build

App Bundle for Google Play:

```bash title="Terminal"
cd evento_app
flutter clean
flutter pub get
flutter build appbundle --release --dart-define=DEMO_LOGINS=false
# → build/app/outputs/bundle/release/app-release.aab
```

APKs for direct installs (testers, your team):

```bash title="Terminal"
flutter build apk --release --split-per-abi --dart-define=DEMO_LOGINS=false
# → build/app/outputs/flutter-apk/app-arm64-v8a-release.apk
#   build/app/outputs/flutter-apk/app-armeabi-v7a-release.apk
#   build/app/outputs/flutter-apk/app-x86_64-release.apk
```

`arm64-v8a` runs on almost every modern phone; `armeabi-v7a` covers older 32-bit phones. Leave out `--split-per-abi` for one universal APK. `--dart-define=DEMO_LOGINS=false` removes the demo account panel ([Demo Logins](doc:app/demo-logins)).

## 7. Shrinking and plugins

Flutter enables R8 code shrinking for release builds by default. The package has no `proguard-rules.pro`, because none of its plugins need extra rules. If you add a plugin that works in debug but crashes only in release (payment SDKs are common examples), create `android/app/proguard-rules.pro` with the `-keep` rules from the plugin's documentation and reference it in `buildTypes.release` with `proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")`.

## 8. Before you upload

- [ ] Package name, app name, icon and splash are yours
- [ ] `firebase_options.dart` and `google-services.json` point to your Firebase project
- [ ] `AppConfig.webUrl`, the share links and the support e-mail use your domain
- [ ] Demo panel removed with `DEMO_LOGINS=false`
- [ ] `ACCESS_FINE_LOCATION` removed from the manifest unless you added location ([Maps & Location](doc:app/maps-location))
- [ ] Payments: live gateway keys, `PAYMENTS_MODE=live` and the in-app "Test mode" notes updated, or test mode clearly labelled ([Payments](doc:app/payments)); `_hostedAppOrigin` in `payment_flow.dart` points at your web app
- [ ] A test purchase on the phone: the payment page opens in the browser, **Waiting for payment…** turns into **Booking Confirmed!** when you return
- [ ] `version` raised and `AppInfo` updated
- [ ] Release build tested on a real phone: sign-up, phone code, booking, ticket QR, check-in scan, chat, photo upload

**Next:** [Google Play Listing & Review →](doc:app/play-console)
