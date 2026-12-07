---
title: Change Logo & App Icon
description: The violet-to-magenta Evento mark, where its SVGs live, how to replace it and regenerate every Android, iOS, web and Admin Panel icon size from your own artwork.
---

The Evento logo appears in two places: **inside the app** (sign-in and sign-up hero, splash, intro, the guest Home header, the Get Started sheet, the official account avatar) and as the **launcher icon** on the home screen, the App Store and the installed web app. The **Admin Panel** uses the same brand files. They all come from the SVGs in `assets/brand/`.

![Evento app icon spec](/docs/evento/images/evento-app-icon.webp "The violet-to-magenta mark, the 1024 px app icon on soft lilac-white, the shipped sizes and where the files live")

## The Evento mark

Since v1.0.1 the mark is a slanted **"E" ribbon in a violet → magenta gradient** with a blush spark. It replaced the earlier gold mark on a dark tile.

| Part | Colours |
|---|---|
| Bars | `#6246EA` (accent) → `#7B5CFA` (primaryDark) → `#C0306A` (blushInk) |
| Spine | `#5638E6` → `#3A21B4` (deeper violet for depth) |
| Spark | `#FFC6B5` → `#FF5C93` (blush) |
| App icon tile | `#FFFFFF` → `#F6F2FF` → `#EDE5FF` (soft lilac-white) with a pale pink glow at the top right |

The same three bar colours are available in code as `kEventoBrandGradient` in `lib/core/brand/evento_logo.dart`. The **"Evento."** wordmark in the sign-in headline ("Get out, Get **Evento.**") is painted with it, so the logo and the wordmark always match. See [Theme, Colours & Fonts](doc:app/change-theme#brand-gradient).

## 1. In-app brand images

The in-app logo lives in `evento_app/assets/brand/` (declared in `pubspec.yaml` under `flutter: assets:`):

| File | Size | Used for |
|---|---|---|
| `evento_mark.svg` | 120 × 120 viewBox, transparent | The mark on its own. `EventoLogo` (auth hero, splash, intro, guest Home header, Get Started sheet), `EventoAvatarLogo` and the previews on **Settings → App Icon Appearance** |
| `evento_icon.svg` | 1024 × 1024 | The full app icon: the mark (scaled ×6 and centred) on the soft lilac-white tile. Source artwork for every launcher icon |
| `evento_icon_1024.png` | 1024 × 1024 | PNG export of `evento_icon.svg`. The master icon and the App Store / Play listing icon |
| `evento_mark_512.png` | 512 × 512, transparent | PNG export of the mark, for marketing and documents |

:::steps
### Design your mark
Use a square SVG (`viewBox="0 0 120 120"`), keep about 14 units of padding on each side, and check it on white (auth card, Get Started sheet) and on the dark admin sidebar.

### Replace the files
Overwrite `evento_mark.svg` and `evento_icon.svg` with your artwork and **keep the file names**. Export `evento_icon_1024.png` and `evento_mark_512.png` again from your design tool.

### Update the brand gradient
Change the colours of `kEventoBrandGradient` in `lib/core/brand/evento_logo.dart` (they point at `AppColors.accent`, `AppColors.primaryDark` and `AppColors.blushInk`) so the wordmark matches your mark.

### Run the app
Hot restart. The sign-in hero, splash and intro now show your mark.
:::

If you only have a PNG, change `SvgPicture.asset('assets/brand/evento_mark.svg', …)` in `lib/core/brand/evento_logo.dart` to `Image.asset('assets/brand/your_mark.png', …)`. The wordmark under the logo is plain text (`EventoLogo.brandName`, set in Bricolage Grotesque). Change the name as described in [Change App Name](doc:app/change-app-name).

## 2. Launcher icons

The icons generated from `evento_icon.svg` are already in the project:

| Platform | Location |
|---|---|
| Android | `android/app/src/main/res/mipmap-mdpi` … `mipmap-xxxhdpi/ic_launcher.png` (48, 72, 96, 144 and 192 px; legacy square icons, no adaptive icon yet) |
| iOS | `ios/Runner/Assets.xcassets/AppIcon.appiconset/` (15 files, up to `Icon-App-1024x1024@1x.png`, listed in `Contents.json`) |
| Web | `web/favicon.png` (32 px), `web/icons/Icon-192.png`, `Icon-512.png`, `Icon-maskable-192.png`, `Icon-maskable-512.png` |
| Web manifest | `web/manifest.json`: `background_color` `#FAF9FD` (Dusk background) and `theme_color` `#7B5CFA` (primaryDark) |

### Regenerate all sizes with tools/gen_icons.js

The package includes the script that produced the shipped icons. It reads `evento_app/assets/brand/evento_icon.svg` and writes every Android, iOS and web size listed above:

```bash title="Terminal"
cd tools
npm install        # once; installs sharp
node gen_icons.js  # prints the number of icons written
```

:::steps
### Replace the source
Put your icon in `evento_app/assets/brand/evento_icon.svg` (1024 × 1024, **no transparency**: Apple rejects transparent icons). Keep your mark inside the centre 66% so launchers that crop to a circle do not cut it.

### Run the script
`node gen_icons.js` overwrites the `mipmap-*` PNGs, every file in `AppIcon.appiconset` and the five web icons.

### Update the web manifest
Set `background_color` and `theme_color` in `evento_app/web/manifest.json` to your background and primary colours.

### Copy to the Admin Panel
The Admin Panel has its own copies: copy `evento_mark.svg`, `evento_icon.svg` and the two PNGs to `evento_admin/assets/brand/`, and the five web icons to `evento_admin/web/` (`favicon.png` and `icons/`). Update `evento_admin/web/manifest.json` too. See [Customise the Admin Panel](doc:admin/customise).
:::

:::tip Transparent PNG backgrounds
`gen_icons.js` flattens every icon onto `#161616` so that no size has an alpha channel. Your SVG should fill the whole square with its own background (as the shipped tile does); otherwise transparent areas turn near-black.
:::

### Or use flutter_launcher_icons

If you prefer the Flutter tool, which can also create an Android **adaptive icon**, add it as a dev dependency:

```yaml title="evento_app/pubspec.yaml"
dev_dependencies:
  flutter_launcher_icons: ^0.14.4

flutter_launcher_icons:
  image_path: "assets/brand/evento_icon_1024.png"
  android: "ic_launcher"
  adaptive_icon_background: "#F6F2FF"
  adaptive_icon_foreground: "assets/brand/app_icon_foreground.png"
  ios: true
  remove_alpha_ios: true
  web:
    generate: true
    image_path: "assets/brand/evento_icon_1024.png"
    background_color: "#FAF9FD"
    theme_color: "#7B5CFA"
```

- `app_icon_foreground.png` is a 1024 × 1024 transparent PNG with only your mark, inside the safe zone below.
- `#F6F2FF` is the lilac-white of the shipped tile; use your own brand colour if you prefer.

Then run:

```bash title="Terminal"
cd evento_app
flutter pub get
dart run flutter_launcher_icons
```

The tool overwrites the `mipmap-*` folders, adds `mipmap-anydpi-v26/ic_launcher.xml`, fills `AppIcon.appiconset` and replaces the web icons. Alternatively, use Android Studio → right-click `res` → **New → Image Asset** for Android and drag your icon into the **AppIcon** set in Xcode for iOS.

## 3. The adaptive icon safe zone (Android)

Android 8 and newer crop the adaptive icon into a circle, squircle or rounded square depending on the phone. Only the centre of the foreground is always visible.

- The foreground canvas is **108 × 108 dp**; only the central **66 × 66 dp** circle is guaranteed to show (about 61%).
- For a 1024 × 1024 foreground image, keep the mark inside a centred circle of about **620 px** diameter, with transparent padding around it.
- The background layer fills the whole shape. Use a solid colour (`adaptive_icon_background`) or a full-bleed image.

Preview the result in Android Studio's Image Asset tool, which draws the safe zone, before you build.

## 4. App Icon Appearance in Settings

**Settings → App Icon Appearance** lets each user pick one of 16 colourways of the mark (Classic, Midnight, Navy, Cream, Gold, Ink, Ocean, Sky, Forest, Mint, Ruby, Blush, Violet, Lavender, Sunset, Mono). The choice is saved to the user's profile as `appIcon`, and the previews use `evento_mark.svg`.

:::warning It does not change the launcher icon yet
The project has no alternate launcher icons, so the home-screen icon stays the same whatever the user picks. To make it switch, add the alternate icons natively (Android `activity-alias` entries, iOS `CFBundleAlternateIcons`) and a plugin that switches them, or hide the row in `lib/features/settings/settings_home_screen.dart` (`Key('settings_app_icon')`).
:::

## 5. Store icons

- **Google Play**: a separate **512 × 512 PNG** (32-bit, up to 1 MB), uploaded in Play Console ([Google Play Listing & Review](doc:app/play-console)).
- **App Store**: taken from the 1024 × 1024 icon in `AppIcon.appiconset` ([iOS Build & App Store](doc:app/ios)).

## 6. Rebuild

```bash title="Terminal"
flutter clean
flutter run
```

Uninstall the previous build if the old icon remains (installed PWAs keep the old icon until they are reinstalled). Launchers and browsers cache icons aggressively; on the web, also clear site data.

**Next:** [Splash & Onboarding →](doc:app/splash-onboarding)
