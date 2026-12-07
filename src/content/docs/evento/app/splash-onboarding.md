---
title: Splash & Onboarding
description: How Evento starts, from the native launch screen and the web loading splash to the animated Dusk splash, the three-slide intro and the profile setup, and how to re-brand each step.
---

Evento starts in four stages. The first is drawn by the operating system or the browser, the rest are Flutter screens in `lib/features/auth/`:

| Stage | Where it comes from | Shown |
|---|---|---|
| Native launch screen | Android `launch_background.xml`, iOS `LaunchScreen.storyboard` | For a split second while Flutter starts |
| Web loading splash | `web/index.html` (`#ev-splash`) | Until Flutter draws its first frame |
| In-app splash `/` | `screens/splash_screen.dart` | At least 0.9 s, while the session is restored |
| Intro carousel `/intro` | `screens/intro_screen.dart` | Once per install, for guests |

After sign-up, new users also go through **profile setup** (`/setup`) and **preferences** (`/setup/preferences`).

## Native launch screen

The native launch screens are still the Flutter defaults:

- **Android**: a plain white background (`android/app/src/main/res/drawable/launch_background.xml`, and the theme background colour on API 21+), black in dark mode (`values-night/styles.xml`). There is no logo.
- **iOS**: a white `LaunchScreen.storyboard` with an empty placeholder `LaunchImage`.

Because the in-app splash is dark, a white flash before it is visible on slower phones. The cleanest fix is `flutter_native_splash`, which is not in the package yet:

```yaml title="evento_app/pubspec.yaml"
dev_dependencies:
  flutter_native_splash: ^2.4.6

flutter_native_splash:
  color: "#1E1A2E"
  image: assets/brand/evento_mark_512.png
  android_12:
    color: "#1E1A2E"
    image: assets/brand/splash_android12.png
  web: false
```

```bash title="Terminal"
dart run flutter_native_splash:create
```

`#1E1A2E` is the Dusk `ink` colour, the same as the in-app splash. `web: false` keeps the custom web splash described below. `splash_android12.png` is a file you create: Android 12 and newer crop the splash icon into a circle, so use a 1152 × 1152 transparent PNG with the mark inside the central 768 px.

:::note Android 12 and newer
Android 12+ always shows a system splash with the launcher icon, whatever you put in `launch_background.xml`. The `android_12` block controls its colour and icon.
:::

## Web loading splash

`web/index.html` paints a branded splash instantly, before the Flutter engine has loaded: the Dusk night gradient (`#2C2450` → `#1E1A2E`) with lilac and peach glows, `icons/Icon-192.png` with a soft pulse, and a sliding lilac-to-peach progress bar. A small script removes it on Flutter's `flutter-first-frame` event, and it respects `prefers-reduced-motion`.

To re-brand it, edit the `<style>` block and the `<div id="ev-splash">` in `web/index.html`. Keep the `id` and the script, or the splash will stay on screen.

## In-app splash

![Intro carousel](/docs/evento/images/app-onboarding.webp "Intro carousel on the Dusk backdrop")
![Sign up](/docs/evento/images/app-signup.webp "Sign up after Get Started")

`SplashScreen` shows the `EventoLogo` with wordmark on the **DuskBackdrop** (night gradient, pastel glows and faint stars), the tagline *Get out, Get Evento.* and a thin lilac progress bar. Meanwhile it decides where to go:

| Situation | Destination |
|---|---|
| Signed in, profile complete | `/home` |
| Signed in, profile not complete | `/setup` (the server document is created with `bootstrapUser` if it is missing) |
| Guest, first launch | `/intro` |
| Guest who has seen the intro | `/home` (guests may browse) |

Change the tagline in `splash_screen.dart` and the backdrop colours in `lib/features/auth/widgets/dusk_backdrop.dart`. The backdrop uses theme tokens, so changing `AppColors` changes it too.

## Intro carousel

Three slides, each with an eyebrow, a headline, an illustration on a glowing stage and two floating chips:

| Eyebrow | Headline | Illustration | Chips |
|---|---|---|---|
| HOST | Host and Share Channels, Groups, and Events. | `EvArt.host` | Channels, Groups |
| DISCOVER | Find Events and Get Tickets with Ease. | `EvArt.discover` | Near you, Get Ticket |
| CONNECT | Grow Your Connections and Networks in Your Area! | `EvArt.network` | Network, Say hi |

Buttons: **Skip** (jumps to the last slide), **Next**, **Get Started** on the last slide (opens `/sign-in`) and **Browse as guest** (opens `/home`). Both finish buttons store `evento.introSeen = true` in `shared_preferences`, so the intro does not show again.

To change the texts, edit `_titles` and `_slides` in `intro_screen.dart`. To change the pictures, pass another `EvArt` constant or add your own SVG ([Illustrations](doc:app/illustrations)). The carousel is fixed at three pages (`itemCount: 3` and `_page < 2`); update those numbers if you add or remove a slide.

## Profile setup and preferences

New accounts land on **Setup Your Profile** (`/setup`), a short wizard that collects the photo (**Upload photo**), title, **First Name**, **Last Name**, **Birthday**, **Gender**, **Account Type**, **City/Location** with **Incognito Mode**, and optional **College/University**, **Company**, **Job Title** and **About me**. Then **Preferences** (`/setup/preferences`, three steps: vibes, people and hobbies) personalises Home. Users can **Skip** preferences.

The router keeps a signed-in user on `/setup` until the profile is marked `onboarded`. See [Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding) for the user's view of these steps.

## Test it again

- **Android/iOS**: clear the app's storage, or uninstall and reinstall.
- **Web**: DevTools → Application → **Clear site data**.

**Next:** [Theme, Colours & Fonts (Dusk) →](doc:app/change-theme)
