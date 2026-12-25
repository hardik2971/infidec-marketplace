---
title: Release Build & Keystore
description: Create your upload keystore, add android/key.properties, bump the version, build the signed Android App Bundle and APK, and verify the signature with apksigner.
---

Google Play accepts only **Android App Bundles** (`.aab`) signed with **your** upload key. The app ships as package `com.infidec.voxpilot`, version `1.0.5+6`. Change the package name to your own before the first upload ([Change Package Name](doc:app/change-package-name)).

## How release signing works

Release signing is already wired into `android/app/build.gradle.kts`. Gradle looks for `android/key.properties`:

```kts title="apps/mobile/android/app/build.gradle.kts (excerpt)"
import java.util.Properties

// Release signing (Google Play upload key). android/key.properties is gitignored.
// Without it, release builds fall back to the debug key (fine for testing, rejected by Play).
val keystoreProperties = Properties()
val keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) {
    keystorePropertiesFile.inputStream().use { keystoreProperties.load(it) }
}

android {
    namespace = "com.infidec.voxpilot"
    defaultConfig {
        applicationId = "com.infidec.voxpilot"
        minSdk = 24
        versionCode = flutter.versionCode   // the number after + in pubspec.yaml
        versionName = flutter.versionName   // the part before +
    }

    signingConfigs {
        if (keystorePropertiesFile.exists()) {
            create("release") {
                storeFile = file(keystoreProperties.getProperty("storeFile"))
                storePassword = keystoreProperties.getProperty("storePassword")
                keyAlias = keystoreProperties.getProperty("keyAlias")
                keyPassword = keystoreProperties.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            signingConfig = if (keystorePropertiesFile.exists())
                signingConfigs.getByName("release") else signingConfigs.getByName("debug")
        }
    }
}
```

| Situation | Result |
|---|---|
| `android/key.properties` exists | Release builds are signed with your upload key, ready for Google Play |
| No `key.properties` | Release builds are signed with the **debug** key. They install for testing, but Google Play rejects them. |

You don't need to edit Gradle. Create the keystore and `key.properties` as below. The project compiles for **Java 17**, with `minSdk = 24` and Flutter's default `compileSdk` and `targetSdk`.

## 1. Create the upload keystore (once)

```bash title="Terminal (macOS / Linux)"
keytool -genkeypair -v -keystore ~/keys/upload-keystore.jks \
  -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

On Windows, `keytool` ships with Android Studio's bundled JDK (`jbr`):

```powershell title="PowerShell"
& "$env:ProgramFiles\Android\Android Studio\jbr\bin\keytool.exe" -genkeypair -v `
  -keystore "<path-to-your-keystore>\upload-keystore.jks" `
  -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

`keytool` asks for a store password, a key password, and your name and organisation. These become the certificate owner that Google Play shows.

:::danger Back up the keystore and passwords
Store the `.jks` file and both passwords in a password manager and in a second safe place. If you lose them, you must ask Google Play support to reset the upload key before you can publish updates. Never commit the keystore, e-mail it or include it in a ZIP you share.
:::

## 2. Create `android/key.properties`

Create the file next to `android/build.gradle.kts` (not inside `android/app/`):

```properties title="apps/mobile/android/key.properties"
storePassword=<your-store-password>
keyPassword=<your-key-password>
keyAlias=upload
storeFile=<absolute-path-to>/upload-keystore.jks
```

- `storeFile` is resolved from `android/app/`, so an **absolute path** is simplest. Use forward slashes on Windows too, for example `<path-to-your-keystore>/upload-keystore.jks` (the same placeholder as in `android/key.properties.example`).
- `keyAlias` must match the `-alias` you used with `keytool`.
- `android/.gitignore` already ignores `key.properties`, `**/*.jks` and `**/*.keystore`. Keep it that way.

## 3. Set the version

`version:` in `pubspec.yaml` holds both numbers:

```yaml title="apps/mobile/pubspec.yaml"
version: 1.0.5+6     # versionName 1.0.5, versionCode 6
```

| Part | Becomes | Rule |
|---|---|---|
| Before `+` (`1.0.5`) | Android `versionName`{ios:, iOS `CFBundleShortVersionString`} | What users see. Raise it as you like. |
| After `+` (`6`) | Android `versionCode`{ios:, iOS `CFBundleVersion`} | Must **increase for every upload** to Google Play, even to a testing track. Play refuses a version code it has already seen. |

For the next release use, for example, `1.0.6+7`. You can also override both at build time with `--build-name=1.0.6 --build-number=7`.

The app reads its version from the build (`package_info_plus`, in `lib/core/app_version.dart`), so the **More** tab footer (*VoxPilot for mobile · v1.0.5 (6)*) and **Profile & settings → About → Version** always show what you built. There is no version text to edit in the code.

## 4. Before every release

| Item | Where |
|---|---|
| Server address points to **your** domain | `defaultValue` in `lib/core/api.dart`, or `--dart-define=API_BASE_URL=…` ([Connect to Your Server](doc:app/server-address)) |
| Version raised | `version:` in `pubspec.yaml` and the two version texts above |
| Your package name, app name, icon and splash | [Change Package Name](doc:app/change-package-name) and the pages after it |
| Demo mode off on the production server | Otherwise the sign-in screen offers a one-tap demo login ([Sign-in & Sessions](doc:app/authentication)) |

## 5. Build

```bash title="Terminal"
cd apps/mobile
flutter clean
flutter pub get

# App Bundle for Google Play
flutter build appbundle --release --dart-define=API_BASE_URL=https://your-domain.com

# Universal APK for direct installs (testers, your team)
flutter build apk --release --dart-define=API_BASE_URL=https://your-domain.com
```

| Output | Path (inside `apps/mobile`) |
|---|---|
| App Bundle | `build/app/outputs/bundle/release/app-release.aab` |
| APK | `build/app/outputs/flutter-apk/app-release.apk` |

Leave out `--dart-define` if you changed the default in `api.dart`. Add `--split-per-abi` to the APK command for smaller per-architecture APKs (`app-arm64-v8a-release.apk`, `app-armeabi-v7a-release.apk`, `app-x86_64-release.apk`).

:::mp
### Windows: paths with `&` or spaces

Gradle's `gradlew.bat` fails when the project path contains `&` (the VoxPilot folder name does). A drive letter mapped with `subst` is fine for `flutter run` and `flutter analyze`, but **release builds** from a mapped drive can fail in Gradle with *"parent is null"*. Build from a copy of the app folder in a path without `&` instead:

```powershell title="PowerShell"
robocopy "C:\path\to\VoxPilot - AI Voice Calling Agents, Lead Generation & CRM SaaS Platform\apps\mobile" C:\build\voxpilot_mobile /MIR /XD build .dart_tool
cd C:\build\voxpilot_mobile
flutter pub get
flutter build appbundle --release
flutter build apk --release
```

The bundle and APK are then in `C:\build\voxpilot_mobile\build\app\outputs\…`. Renaming the unpacked folder to a path without `&` works too ([App Prerequisites](doc:app/prerequisites#windows-the-in-the-folder-name)).
:::

## 6. Verify the signature

Check that the APK carries **your** certificate, not the debug one. `apksigner` is in the Android SDK build tools and needs Java; point `JAVA_HOME` at Android Studio's bundled JDK (`jbr`) if Java is not installed separately.

```powershell title="PowerShell"
$env:JAVA_HOME = "$env:ProgramFiles\Android\Android Studio\jbr"
& "$env:LOCALAPPDATA\Android\Sdk\build-tools\<version>\apksigner.bat" verify --print-certs `
  build\app\outputs\flutter-apk\app-release.apk
```

```bash title="Terminal (macOS / Linux)"
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"   # macOS example
"$ANDROID_HOME/build-tools/<version>/apksigner" verify --print-certs \
  build/app/outputs/flutter-apk/app-release.apk
```

The output lists `Signer #1 certificate DN:` with **your** name and organisation, followed by the certificate's SHA-256 digest. If it shows `CN=Android Debug`, `key.properties` was not found or `storeFile` is wrong.

`apksigner` checks APKs only. For the `.aab`, run `keytool -printcert -jarfile build/app/outputs/bundle/release/app-release.aab` (`keytool` is in the same `jbr` `bin` folder). After the first upload, Play Console shows the upload certificate fingerprint under **App integrity**; it must match.

## 7. Test the release build

Install the APK on a real phone (`adb install -r build/app/outputs/flutter-apk/app-release.apk`) and check: sign-in, Home, a call detail with the recording, the Leads pipeline, creating, starting and pausing a campaign, uploading a verification document with the camera, dark mode and the workspace switcher.

Release builds are minified. If a plugin you add works in debug but crashes in release, create `android/app/proguard-rules.pro` with a `-keep` rule for its classes and reference it in the `release` block with `proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")`. The project ships without one because none of its plugins need it.

## Checklist

- [x] Upload keystore created and backed up with its passwords
- [x] `android/key.properties` created and **not** committed
- [x] `version:` raised (version code higher than the last upload) and the in-app version texts updated
- [x] Server address and package name are yours
- [x] `apksigner verify --print-certs` shows your certificate
- [x] Release build tested on a real phone

**Next:** [Google Play Listing & Review →](doc:app/play-console)
