---
title: Theme Colours & Fonts
description: Change the VoxPilot mobile app brand palette, light and dark themes, gradients and fonts in lib/core/theme.dart, and control the default appearance mode.
---

All colours and fonts are defined in one file, `lib/core/theme.dart`. It holds the brand palette (`VpColors`) and builds the light and dark Material 3 themes (`VpTheme.light()` and `VpTheme.dark()`). The palette is kept in step with the web app's Tailwind `brand-*` and `ink-*` colours, so both look the same out of the box.

![Home in the default theme](/docs/voxpilot/images/app-dashboard.webp "Home tab in the light theme")

## Brand palette

```dart title="apps/mobile/lib/core/theme.dart"
class VpColors {
  static const brand50 = Color(0xFFF5F3FF);
  // …
  static const brand500 = Color(0xFF8B5CF6);
  static const brand600 = Color(0xFF7C3AED);
  static const brand700 = Color(0xFF6D28D9);   // primary in the light theme
  // … brand800, brand900

  static const ink50 = Color(0xFFF6F5FB);      // light background
  // … ink100 – ink900
  static const ink950 = Color(0xFF0B0A14);     // dark background
```

| Group | Used for |
|---|---|
| `brand50` – `brand900` | Primary buttons, selected tabs, links, highlights. `brand700` is the light primary, `brand400` the dark primary |
| `ink50` – `ink950` | Backgrounds, text and borders (a cool grey with a hint of purple) |
| `green`, `amber`, `red`, `blue`, `pink` and their `*Soft` versions | Status pills, KPI tiles and charts (qualified, warnings, errors and so on) |
| `heroGradient` | The profile card on **More** and other hero cards |
| `nightGradient` | Splash and sign-in header background |

To re-brand, replace the ten `brand*` values with your own scale from 50 (lightest) to 900 (darkest). Tools such as a Tailwind colour generator give you a full scale from one hex value. If you change the website colour in Super Admin, use the same base colour here ([Branding, Images & SEO](doc:web/branding-seo)).

Also update the hard-coded colours outside `theme.dart`:

- the adaptive icon background and splash colour in `pubspec.yaml` ([Change Logo & App Icon](doc:app/change-app-logo), [Splash & Onboarding](doc:app/splash-onboarding));
- the `LogoMark` gradient in `lib/features/onboarding/illustrations.dart`;
- the three gradient colours of each onboarding page in `onboarding_screen.dart`;
- the More tab tile colours in `lib/features/more/more_screen.dart` (one colour per module).

## Light and dark themes

`VpTheme.light()` and `VpTheme.dark()` start from `ColorScheme.fromSeed` and then set the important roles explicitly:

| Role | Light | Dark |
|---|---|---|
| `primary` | `brand700` | `brand400` |
| `secondary` | `brand500` | `brand300` |
| Background | `ink50` | `ink950` |
| `surface` (cards, sheets) | white | `#16132A` |
| `outline` | `ink200` | `#2E2A47` |
| `error` | `red` | `#F87171` |

The shared `_build()` method sets the look of app bars, cards (18 px radius), inputs and buttons (14 px radius), chips, the bottom navigation bar (68 px high), bottom sheets and snack bars. Change a radius or height there and every screen follows.

## Appearance mode

Users choose **System**, **Light** or **Dark** under **More → Profile → Appearance**. The choice is saved on the device (`vp_theme` in `SharedPreferences`) and applied immediately. New installs follow the system setting.

To make dark the default for new installs, change the fallback in `lib/main.dart`:

```dart title="apps/mobile/lib/main.dart"
ThemePref(this._prefs) : mode = ThemeMode.values[(_prefs.getInt('vp_theme') ?? 2).clamp(0, 2)];
// 0 = system, 1 = light, 2 = dark
```

The splash, onboarding and sign-in screens use fixed colours and look the same in both modes. The sign-in screen always uses the light theme.

## Fonts

The app uses two Google Fonts through the `google_fonts` package, the same pair as the website:

| Font | Used for |
|---|---|
| **Plus Jakarta Sans** (700–800) | Display, headline and large title styles |
| **Inter** | Body text, labels and small titles |

To change them, edit `_text()` in `theme.dart`, for example replace `GoogleFonts.interTextTheme` with `GoogleFonts.robotoTextTheme` and `GoogleFonts.plusJakartaSans` with `GoogleFonts.poppins`.

:::note Fonts download on first use
`main.dart` sets `GoogleFonts.config.allowRuntimeFetching = true`, so the font files are downloaded from Google the first time they are needed and cached on the device. Without a connection on the very first launch, the system font is shown until the download succeeds. To ship the fonts inside the app instead, download the `.ttf` files, add them to an `assets/fonts/` folder listed under `flutter: assets:` in `pubspec.yaml`, and `google_fonts` uses the bundled files automatically.
:::

## Check your changes

Hot restart (<kbd>R</kbd>) after editing `theme.dart`, then check both modes: Home, a call detail, the Leads pipeline and the **More** grid. Look for text with too little contrast on cards and status pills.

**Next:** [App Features Tour →](doc:app/features-tour)
