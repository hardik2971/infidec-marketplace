---
title: Change App Name
description: Change the name shown under the app icon on Android and iOS, the browser tab and install name on the Web, and the Evento text inside the app and server messages.
---

The name **Evento** appears in four kinds of places: the **launcher label** under the icon, the **web app name** (browser tab and installed web app), **text inside the app** (splash, intro, plan names, help texts) and **messages written by the server** (notifications). The store listing names are separate and are set in Play Console and App Store Connect.

Keep the launcher name short. Android launchers cut names longer than about 12 characters, and iOS shows about 12 to 14 characters under the icon.

## 1. Android launcher label

```xml title="evento_app/android/app/src/main/AndroidManifest.xml"
<application
    android:label="YourBrand"
    android:name="${applicationName}"
    android:icon="@mipmap/ic_launcher">
```

## 2. iOS display name

```xml title="evento_app/ios/Runner/Info.plist"
<key>CFBundleDisplayName</key>
<string>YourBrand</string>
<key>CFBundleName</key>
<string>YourBrand</string>
```

`CFBundleDisplayName` is the name under the icon. `CFBundleName` is the short bundle name (maximum 15 characters). You can also edit the display name in Xcode under **Runner → General → Identity → Display Name**.

## 3. Web

| File | What to change |
|---|---|
| `web/index.html` | `<title>Evento</title>`, `apple-mobile-web-app-title`, the `description` meta tag, and `aria-label="Loading Evento"` / `alt="Evento"` in the loading splash |
| `web/manifest.json` | `name`, `short_name` and `description` (shown when the web app is installed) |
| `web/privacy.html`, `web/terms.html` | Page titles, the product name and the support e-mail in the legal text |

## 4. Flutter app title and config

```dart title="evento_app/lib/main.dart"
MaterialApp.router(
  title: 'YourBrand',
  // …
)
```

Android uses this title in the recent-apps screen and the web build uses it as the tab title after start-up.

```dart title="evento_app/lib/core/config/app_config.dart"
static const appName = 'YourBrand';
static const supportEmail = 'support@yourbrand.com';
```

## 5. Text inside the app

Search `lib/` for the brand name to find every visible occurrence:

```bash title="Terminal"
cd evento_app
grep -rn "Evento" lib --include=*.dart
```

The ones users see first:

| File | What |
|---|---|
| `lib/core/brand/evento_logo.dart` | `EventoLogo.brandName = 'Evento'`, the wordmark under the logo on the splash and the Get Started sheet |
| `lib/features/auth/screens/intro_screen.dart` | The name next to the logo at the top of the intro carousel |
| `lib/features/auth/screens/splash_screen.dart` | The tagline *Get out, Get Evento.* |
| `lib/core/config/plans.dart` | Plan names such as **Evento Member** and plan feature texts |
| `lib/features/plans/paywall_copy.dart` | Paywall texts ("Upgrade to Evento Member …") |
| `lib/features/settings/support_screen.dart` | FAQ answers and the support e-mail subject |
| `lib/features/settings/settings_home_screen.dart` | **Evento Plan** row and the invite text |
| `lib/features/home/popups.dart`, `lib/features/home/screens/compose_post_screen.dart` | Share texts ("Join me on Evento …") |
| `lib/features/home/screens/search_screen.dart` | *Search Evento* empty state |
| `lib/features/settings/permissions_screen.dart` | Permission explanations |

About 90 Dart files mention Evento in a user-facing string, mostly in help texts. Change what fits your brand; none of these affect how the app works.

:::note Keep the code names
Do not rename Dart identifiers such as `EventoApi`, `EventoLogo` or `EventoLinks`, Firestore collection names, field names or widget keys while you rebrand. They are not visible to users, and renaming them breaks the link to the backend and the automated tests.
:::

## 6. Server messages

Some notifications are written by the Cloud Functions, for example *Welcome back to Evento.* and *… was unpublished by Evento*. The plan names are also defined on the server in `functions/src/plans.js` (`Evento Member`). Search the backend and redeploy the functions after you change them:

```bash title="Terminal"
grep -rn "Evento" evento_backend/functions/src
```

## 7. Rebuild

```bash title="Terminal"
flutter clean
flutter run
```

Uninstall the old build first if the launcher still shows the previous name. Some launchers cache labels.

## Checklist

- [ ] `android:label` in `AndroidManifest.xml`
- [ ] `CFBundleDisplayName` and `CFBundleName` in `Info.plist`
- [ ] `web/index.html`, `web/manifest.json` and the legal pages
- [ ] `title` in `lib/main.dart`, `appName` and `supportEmail` in `app_config.dart`
- [ ] Visible "Evento" texts in `lib/` and in `functions/src`
- [ ] Store listing names in Play Console and App Store Connect

**Next:** [Change Logo & App Icon →](doc:app/change-app-logo)
