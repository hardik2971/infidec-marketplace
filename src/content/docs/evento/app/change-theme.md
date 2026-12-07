---
title: Theme, Colours & Fonts (Dusk)
description: Re-colour the Evento app by editing the Dusk tokens in app_colors.dart, change the Bricolage Grotesque and Plus Jakarta Sans fonts, and find the few colours set outside the theme.
---

Evento's look is called **Dusk**: pastel peach, lilac and violet skies above a deep aubergine night. Every screen takes its colours, fonts, radii and motion from two files, so a re-brand is mostly a matter of changing tokens, not screens.

![Dusk design system](/docs/evento/images/evento-design-system.webp "Dusk palette, pastel family and type scale")

| What | File |
|---|---|
| Colours and gradients | `lib/core/theme/app_colors.dart` (`AppColors`) |
| Type scale, radii, motion, `ThemeData` | `lib/core/theme/app_theme.dart` (`AppText`, `AppTheme`) |
| Shared widgets | `lib/core/widgets/` |
| Design rules | `docs/design/DESIGN_SYSTEM.md` in the package |

## Brand colours

```dart title="lib/core/theme/app_colors.dart"
static const primary = Color(0xFFC4B2FF);     // lilac: primary button fill (ink text)
static const primaryDark = Color(0xFF7B5CFA); // vivid violet: progress, switches, focus, active icons
static const accent = Color(0xFF6246EA);      // readable violet: links, selected labels
static const accentSoft = Color(0xFFF1ECFF);  // selected chip / soft highlight background
static const ink = Color(0xFF1E1A2E);         // headings, dark surfaces, text on pastels
```

| Token | Default | Used for |
|---|---|---|
| `primary` | `#C4B2FF` lilac | `EvButton` fill, `ElevatedButton` theme, `primaryContainer` |
| `primaryDark` | `#7B5CFA` | Theme seed and `colorScheme.primary`: progress, switches, focus rings |
| `accent` | `#6246EA` | `colorScheme.secondary`, links, selected tab labels, floating field labels |
| `accentSoft` | `#F1ECFF` | Selected bottom-tab pill, soft highlights |
| `ink` | `#1E1A2E` | Text, `EvDarkButton`, splash and intro background |
| `background` | `#FAF9FD` | Every `Scaffold` (theme default) |
| `surface` | white | Cards and sheets |
| `textMuted` / `textHint` | `#6C6880` / `#A29EB3` | Secondary text and hints |
| `border` / `divider` | `#E4E0EE` / `#EFECF5` | Hairlines |
| `success` / `danger` / `warning` / `info` | `#23A574` / `#E0475B` / `#F0A030` / `#4F84F0` | Status only |

### Pastel family

Category tiles, stat cards, avatar fallbacks and icon badges rotate through six pastels, each with a darker partner for icons and text on top of it:

| Pastel | Background | Partner (`*Ink`) |
|---|---|---|
| lilac | `#E9E2FF` | `#5B3FD6` |
| peach | `#FFE3D8` | `#C2532F` |
| mint | `#D5F2E5` | `#1E7F5A` |
| sky | `#DCEBFF` | `#2F64C8` |
| butter | `#FFF2C7` | `#946A00` |
| blush | `#FFDDEA` | `#C0306A` |

Screens call `AppColors.pastel(i)`, which returns `[background, partner]` from the `pastels` list. Change the six pairs to re-tint every tile at once.

### Gradients

| Gradient | Colours | Used for |
|---|---|---|
| `goldGradient` (alias `duskGradient`) | `#FFD3C2` → `#D7C6FF` → `#A78DFF` | `EvGradientButton` (one hero action per screen), the **+** Host button, the DEMO badge |
| `heroWash` | `#F1EAFF` → `#FFEDE6` → `#FAF9FD` | Soft tops of Home, profile and plan pages |
| `nightGradient`, `darkGradient` | `#2C2450` / `#3B3060` → `#1E1A2E` | Splash, intro, QR and ticket heroes, swipe deck |

The name `goldGradient` is kept for compatibility from an earlier gold theme; it is the peach-lilac-violet Dusk gradient now.

### Brand gradient

The logo has its own, stronger gradient. It is defined once, next to the logo widget:

```dart title="lib/core/brand/evento_logo.dart"
/// Brand gradient shared by the "E" mark and the "Evento." wordmark
/// (readable violet → vivid violet → blush ink).
const kEventoBrandGradient = LinearGradient(colors: [AppColors.accent, AppColors.primaryDark, AppColors.blushInk]);
```

| Token | Colours | Used for |
|---|---|---|
| `kEventoBrandGradient` | `#6246EA` → `#7B5CFA` → `#C0306A` | The "Evento." wordmark in the sign-in and sign-up headline (`GradientWordmark`). The same colours are baked into `assets/brand/evento_mark.svg` and `evento_icon.svg` |
| `kAuthCtaGradient` (`lib/features/auth/widgets/auth_common.dart`) | `accent` → `primaryDark` → a mix of `primaryDark` and `blushInk` | The gradient **Sign In** / **Create My Account** / **Verify** buttons on the auth screens |

Because both use `AppColors`, changing `accent`, `primaryDark` or `blushInk` re-tints the wordmark and the auth buttons. The SVG logo files have fixed colours, so update them separately ([Change Logo & App Icon](doc:app/change-app-logo)).

:::tip Keep contrast
The theme follows two rules: text on `primary` or any pastel is `ink` (or the pastel's partner), and text on `ink`, `primaryDark`, `accent`, `danger` or `success` is white. If you pick a darker `primary`, switch the button text to white in `elevatedButtonTheme` (`foregroundColor`) and in `AppText.button`, and check contrast with a tool such as the WebAIM contrast checker (4.5:1 for normal text).
:::

## Colours set outside the tokens

A few colours are not read from `AppColors`. Update them when you re-brand:

| File | Value | What |
|---|---|---|
| `lib/main.dart` | `Color(0xFF0F0F0F)` | Backdrop around the 430 px phone column on wide web screens |
| `web/index.html` | `#1E1A2E`, `#2C2450`, `#C4B2FF`, `#FFD9CC`, `#7B5CFA` | Web loading splash ([Splash & Onboarding](doc:app/splash-onboarding)) |
| `web/manifest.json` | `background_color: #FAF9FD`, `theme_color: #7B5CFA` | Installed web app splash and browser toolbar (Dusk `background` and `primaryDark`). The Admin Panel has the same values in `evento_admin/web/manifest.json` |
| `lib/features/settings/app_icon_screen.dart` | 16 colourways | App Icon Appearance previews |
| `assets/brand/*.svg`, `assets/illustrations/*.svg` | Fixed fills | Logo (violet → magenta mark) and illustrations ([Change Logo & App Icon](doc:app/change-app-logo), [Illustrations](doc:app/illustrations)) |
| Native launch screens | White | See [Splash & Onboarding](doc:app/splash-onboarding) |

The app has a single light theme (`AppTheme.light`); there is no dark mode.

## Fonts

| Role | Font | Styles |
|---|---|---|
| Display and headings | **Bricolage Grotesque** | `AppText.display` 34, `h1` 26, `h2` 21, `h3` 18, `number` |
| Body and UI | **Plus Jakarta Sans** | `title` 15, `body` 14, `label` 14, `small` 12, `tiny` 11, `overline` 11, `button` 15, `link` 14 |
| Logo wordmark | Manrope | `EventoLogo` in `lib/core/brand/evento_logo.dart` |

Fonts come from the `google_fonts` package. To swap them, change the two base styles in `app_theme.dart`:

```dart title="lib/core/theme/app_theme.dart"
static TextStyle get _base => GoogleFonts.inter(color: AppColors.text);       // body / UI
static TextStyle get _display => GoogleFonts.poppins(color: AppColors.text);  // headings
```

Also change `GoogleFonts.plusJakartaSansTextTheme(...)` in `AppTheme.light`, which styles Material widgets that do not use `AppText`. Any family on [fonts.google.com](https://fonts.google.com) works with its camelCase method name.

### Runtime fetching

By default `google_fonts` downloads each font on first use and caches it on the device. The first launch without internet falls back to the system font. To bundle the fonts instead:

1. Download the `.ttf` files and put them in `assets/google_fonts/`.
2. Add `- assets/google_fonts/` under `flutter: assets:` in `pubspec.yaml`.
3. In `main()`, before `runApp`, add `GoogleFonts.config.allowRuntimeFetching = false;`.

Check each font's licence (the three default fonts are under the SIL Open Font License).

## Shape and motion

`AppTheme` also holds the radii (`radiusSm` 10, `radius` 14 for buttons and inputs, `radiusLg` 20 for cards, `radiusXl` 28 for sheets and hero cards), `pagePadding` (20 px) and the motion tokens (`fast` 160 ms, `medium` 280 ms, `slow` 450 ms, `ease` = `Curves.easeOutCubic`). Change them here, not in screens.

## Rules when you edit screens

- No raw hex colours in feature code; use a token, or add one to `AppColors`.
- At most one `EvGradientButton` per screen.
- Cards use `AppTheme.card()` (white, 20 radius, hairline border, `softShadow`).
- Keep every widget `Key(...)` and every button label; automated tests use them.

**Next:** [Illustrations →](doc:app/illustrations)
