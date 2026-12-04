---
title: Change App Name
description: Rename the VoxPilot mobile app on the home screen, in the task switcher and inside every screen, including the splash wordmark, onboarding header and messages.
---

The name **VoxPilot** appears in three kinds of places: the label under the launcher icon, the app title the operating system uses, and the text inside the Flutter screens. Change all three so your brand is consistent.

## 1. Home-screen label

### Android

```xml title="apps/mobile/android/app/src/main/AndroidManifest.xml"
<application
    android:label="YourBrand"
    android:name="${applicationName}"
    android:icon="@mipmap/ic_launcher">
```

### iOS

```xml title="apps/mobile/ios/Runner/Info.plist"
<key>CFBundleDisplayName</key>
<string>YourBrand</string>
```

`CFBundleDisplayName` is the name under the icon. `CFBundleName` (`voxpilot_mobile`) is an internal short name; you can set it to your brand too, but keep it under 16 characters.

Keep the home-screen name short: around 12 characters fit under an icon on most phones without being cut off.

## 2. App title

```dart title="apps/mobile/lib/main.dart"
return MaterialApp(
  title: 'YourBrand',
  // …
);
```

Android uses this title in the recent-apps screen.

## 3. Text inside the app

| Where | File | Text to change |
|---|---|---|
| Splash wordmark | `lib/features/onboarding/splash_screen.dart` | `'VoxPilot'` and the tagline `'AI voice agents · Leads · CRM'` |
| Onboarding header | `lib/features/onboarding/onboarding_screen.dart` | `'VoxPilot'` next to the logo |
| Sign-in screen | `lib/features/auth/login_screen.dart` | `'New to VoxPilot?'`, `'Welcome back'`, `'Sign in to manage your AI agents, calls and leads.'`, `'Encrypted sign-in · GDPR & TCPA-ready'` |
| More tab footer | `lib/features/more/more_screen.dart` | `'VoxPilot for mobile · v1.0.2'` |
| Billing screen | `lib/features/more/modules.dart` | `'Opens secure checkout on the VoxPilot website…'` |
| Business verification | `lib/features/verification/verification_screen.dart` | `'…sent to the VoxPilot team…'` and `'The VoxPilot team is checking your details.'` |
| iOS permission texts | `ios/Runner/Info.plist` | `NSCameraUsageDescription` and `NSPhotoLibraryUsageDescription` ("VoxPilot uses the camera…", "VoxPilot lets you choose a photo…") |
| Sign-out dialog | `lib/features/more/profile_screen.dart` | `'You’ll need to sign in again to use VoxPilot on this device.'` |
| Network errors | `lib/core/api.dart` | `'Can’t reach VoxPilot…'` and `'VoxPilot is temporarily unavailable…'` |

Find any you missed with a search:

```bash title="Terminal"
cd apps/mobile
grep -rn "VoxPilot" lib/
```

Class names such as `VoxPilotApp`, `VpColors` and `VpTheme` are code identifiers. Users never see them, so leave them as they are.

:::note The package name stays
`name: voxpilot_mobile` in `pubspec.yaml` is the Dart package name. It is not shown to users and is independent of the store listing. Leave it unchanged; renaming it only creates extra work. The store identity is the application ID ([Change Package Name](doc:app/change-package-name)).
:::

## 4. Version text

The app shows the version in two hard-coded places: the More tab footer (`v1.0.2` in `more_screen.dart`) and **Profile & settings → About → Version** (`'1.0.0'` in `profile_screen.dart`, which the shipped code has not updated). They do not read `pubspec.yaml`, so update them together with `version:` for each release ([Release Build & Keystore](doc:app/deployment)).

## 5. Rebuild

```bash title="Terminal"
flutter clean
flutter run
```

Launcher labels are cached by some Android launchers. If the old name still shows, uninstall the app and install it again.

## Checklist

- [x] `android:label` and `CFBundleDisplayName` changed
- [x] `MaterialApp` title changed
- [x] Splash, onboarding, sign-in, More and error texts updated
- [x] `grep -rn "VoxPilot" lib/` shows only class names

**Next:** [Change Logo & App Icon →](doc:app/change-app-logo)
