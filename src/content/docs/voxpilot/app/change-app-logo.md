---
title: Change Logo & App Icon
description: Replace the VoxPilot launcher icon with flutter_launcher_icons, including the Android adaptive icon, and swap the in-app logo mark that is drawn in code.
---

The app has two separate logos:

| Logo | Where it shows | Source |
|---|---|---|
| **Launcher icon** | Home screen, app drawer, settings, store builds | `assets/brand/icon.png` and `assets/brand/icon_fg.png`, generated with `flutter_launcher_icons` |
| **In-app logo mark** | Splash, onboarding header, sign-in screen | `LogoMark` widget, drawn in code in `lib/features/onboarding/illustrations.dart` |

The native launch screen uses a third image, `assets/brand/splash.png` ([Splash & Onboarding](doc:app/splash-onboarding)).

## 1. Prepare the images

| File | Size | Notes |
|---|---|---|
| `assets/brand/icon.png` | 1024 × 1024 PNG | Full icon with its background. Used for {ios:iOS and for }Android versions without adaptive icons |
| `assets/brand/icon_fg.png` | 1024 × 1024 PNG, transparent | Foreground of the Android adaptive icon. Keep the artwork inside the central 66% |
| `assets/brand/splash.png` | Square PNG, transparent | Native splash image |

Android launchers crop adaptive icons into circles, squircles or rounded squares. Anything outside the central safe zone can be cut off, which is why the foreground needs generous padding.

## 2. Configure the generator

The configuration is in `pubspec.yaml`:

:::mp
```yaml title="apps/mobile/pubspec.yaml"
flutter_launcher_icons:
  android: true
  ios: true
  image_path: assets/brand/icon.png
  remove_alpha_ios: true
  adaptive_icon_background: "#6D28D9"
  adaptive_icon_foreground: assets/brand/icon_fg.png
  min_sdk_android: 24
```
:::

:::cc
```yaml title="apps/mobile/pubspec.yaml"
flutter_launcher_icons:
  android: true
  ios: false
  image_path: assets/brand/icon.png
  adaptive_icon_background: "#6D28D9"
  adaptive_icon_foreground: assets/brand/icon_fg.png
  min_sdk_android: 24
```
:::

| Key | What it does |
|---|---|
| `image_path` | Source for the {ios:iOS icon set and the }classic Android mipmaps |
{ios:| `remove_alpha_ios` | Flattens transparency. **Keep it `true`**: App Store Connect rejects icons with an alpha channel |}
| `adaptive_icon_background` | Background colour of the Android adaptive icon. Use your brand colour |
| `adaptive_icon_foreground` | Foreground layer of the adaptive icon |
| `min_sdk_android` | Matches `minSdk = 24` in Gradle |

## 3. Generate the icons

```bash title="Terminal"
cd apps/mobile
dart run flutter_launcher_icons
```

This rewrites the Android `mipmap-*` folders, `mipmap-anydpi-v26/ic_launcher.xml`, the `ic_launcher_background` colour in `res/values/colors.xml`{ios: and the iOS `AppIcon.appiconset`}. Run it again every time you change the images.

Then rebuild. Launchers cache icons, so uninstall the old build first if the new icon does not appear.

## 4. The in-app logo mark

The logo on the splash, onboarding and sign-in screens is **not an image file**. `LogoMark` draws a rounded square with a purple gradient and a white sparkle:

```dart title="apps/mobile/lib/features/onboarding/illustrations.dart"
class LogoMark extends StatelessWidget {
  const LogoMark({super.key, this.size = 84});
  final double size;
  @override
  Widget build(BuildContext context) => Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(size * 0.3),
          gradient: const LinearGradient(/* … */ colors: [Color(0xFFA78BFA), VpColors.brand600, VpColors.brand800]),
          // …
        ),
        child: CustomPaint(painter: _SparklePainter()),
      );
}
```

You have two options:

- **Keep the shape, change the colours.** Edit the gradient colours here and the `VpColors.brand*` values ([Theme Colours & Fonts](doc:app/change-theme)).
- **Use your own logo file.** Add it to the assets and return an image from `LogoMark`.

For the second option, register the file in `pubspec.yaml` (the project has no `assets:` list yet):

```yaml title="apps/mobile/pubspec.yaml"
flutter:
  uses-material-design: true
  assets:
    - assets/brand/logo.png
```

Then replace the body of `LogoMark.build`:

```dart title="illustrations.dart"
@override
Widget build(BuildContext context) =>
    Image.asset('assets/brand/logo.png', width: size, height: size, fit: BoxFit.contain);
```

Every screen that uses `LogoMark` picks up the change. Keep the long-press on the sign-in logo working: it is attached by the sign-in screen, not by `LogoMark`, so it needs no change.

:::tip Match the website
The web app uses the same brand. Its logo files live in the `brand/` folder and `apps/web/public/` ([Branding, Images & SEO](doc:web/branding-seo)). Exporting the app icon from the same artwork keeps the website, the app and the store listing consistent.
:::

## Checklist

- [x] `icon.png`, `icon_fg.png` and `splash.png` replaced
- [x] `adaptive_icon_background` set to your colour
- [x] `dart run flutter_launcher_icons` run without errors
- [x] `LogoMark` recoloured or replaced with your image
- [x] Icon checked on a real phone with round and square launcher shapes

**Next:** [Splash & Onboarding →](doc:app/splash-onboarding)
