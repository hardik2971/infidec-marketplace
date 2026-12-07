---
title: Run the App
description: Install packages, start the Evento app in Chrome, on an emulator or on a phone, and know what works where and how to fix common start-up problems.
---

With Flutter installed and Firebase connected ([Firebase Setup](doc:app/firebase-setup)), you can run the app in debug mode in a few minutes. The same code runs on Android, iOS and the Web.

:::steps
### Get the packages

```bash title="Terminal"
cd evento_app
flutter pub get
```

### Pick a device

```bash title="Terminal"
flutter devices
```

- **Chrome**: always available. Fastest way to try the app.
- **Android emulator**: Android Studio → Device Manager → create a recent Pixel image and start it.
- **Android phone**: enable Developer options and USB debugging, connect the cable and accept the prompt on the phone.
- **iPhone or iOS Simulator**: on a Mac only ([iOS Build & App Store](doc:app/ios)).

### Run

```bash title="Terminal"
flutter run -d chrome           # web
flutter run -d emulator-5554    # an Android emulator
flutter run                     # the only connected device
```

Press <kbd>r</kbd> for hot reload and <kbd>R</kbd> for hot restart. The first Android build downloads Gradle and takes several minutes.
:::

:::tip Phone-width frame on the web
On screens wider than 520 px, `main.dart` shows the app in a centred 430 px column on a dark background, so the layouts match the phone designs. This is intended; the deployed web app behaves the same way.
:::

## First launch

1. The **native launch screen** shows briefly (white on Android in light mode, the default Flutter launch image on iOS; see [Splash & Onboarding](doc:app/splash-onboarding)).
2. The **in-app splash** (route `/`) shows the Evento mark and the line *Get out, Get Evento.* on the dark Dusk background for at least 0.9 seconds while Firebase restores the session.
3. A guest on the first launch sees the **intro carousel** (`/intro`) with three slides: **HOST**, **DISCOVER** and **CONNECT**. **Get Started** opens sign-in; **Browse as guest** goes straight to Home.
4. A new account goes through the **profile setup** wizard (`/setup`) and the preferences step (`/setup/preferences`) before it lands on **Home**.
5. A returning, signed-in user goes straight to **Home**.

![Intro carousel](/docs/evento/images/app-onboarding.webp "Intro carousel on the Dusk backdrop")
![Sign in with demo accounts](/docs/evento/images/app-signin-demo.webp "Sign in, with the demo account panel at the bottom")
![Home](/docs/evento/images/app-home.webp "Home: Events and My Feed")

The intro is shown once per install. The flag is stored in `shared_preferences` under `evento.introSeen`. To see it again, clear the app's storage (on the web: clear site data for `localhost`).

## Try it with demo data

If you loaded the demo data into your project ([Load the Demo Data](doc:installation/demo-data)), the sign-in screen shows a **Try a demo account** panel. Tap **Ava Chen** (host) or **Leo Martinez** (attendee) to fill in the form, then tap **Sign In**. The password for all demo accounts is `Evento@2026`. See [Demo Logins](doc:app/demo-logins) to hide the panel in production.

Guests can browse without an account: Home, event pages, search, city pages and Near Me work signed out. Network, Messages and Profile show a locked placeholder with **Get Started**.

## Where each feature works

| Feature | Chrome | Android emulator | Real phone |
|---|---|---|---|
| Sign in, browse, book, RSVP, chat, host tools | Works | Works | Works |
| Firestore offline cache | Off on the web | Works | Works |
| Phone sign-in (6-digit code) | Works on authorised domains (reCAPTCHA) | Use a **test phone number** from Firebase Authentication | Works with SHA fingerprints added |
| QR scanning (check-in, business cards) | Needs a webcam and HTTPS or `localhost` | Usually no usable camera | Works |
| Photo upload (profile, flyer, posts) | File picker | Gallery of the emulator | Camera and gallery |
| Maps (event page, Near Me, Network map) | Works (OpenStreetMap) | Works | Works |
| Continue with Google | Pop-up, once the provider is enabled | Needs the debug SHA-1/SHA-256 and a fresh `google-services.json` | Same as the emulator; iOS needs the `REVERSED_CLIENT_ID` URL scheme |
| Continue with Apple | Hidden (unless built with `APPLE_WEB=true`) | Hidden | iPhone, iPad and Mac only |

:::tip Test phone numbers
In Firebase console → **Authentication → Sign-in method → Phone → Phone numbers for testing**, add a number and a fixed 6-digit code, for example `+1 650-555-3434` with `123456`. Use a **real area code**: `555` area codes such as `+1 555-555-0100` are rejected by the SMS region policy. The country must also be allowed under **Authentication → Settings → SMS region policy**. Test numbers never send an SMS, work on emulators and do not count against your SMS quota.

To test: choose **Mobile**, pick **United States**, type `650 555 3434`, tap **Sign In**, then type `123456` on "Check your phone".

For automated QA runs you can add `--dart-define=PHONE_TEST_MODE=true`, which skips reCAPTCHA and app verification. Only fictional test numbers work in that mode, so never use it for a build real users get.
:::

## Useful commands

```bash title="Terminal"
flutter clean            # wipe build output after changing package name, icons or splash
flutter pub get
flutter analyze          # static checks; the project is kept free of warnings
flutter run --release    # release-mode run on a connected phone
```

The release build type is currently signed with the **debug** key, so `flutter run --release` works before you create a keystore. Google Play will not accept that signature; set up your own key in [Android Release & Keystore](doc:app/deployment).

## Common problems

| Symptom | Fix |
|---|---|
| `flutter.sdk not set in local.properties` | Run any `flutter` command in `evento_app/` once; Flutter writes `android/local.properties` |
| Every action fails with *NOT_FOUND* or *internal* | The Cloud Functions are not deployed to your project, or `EventoApi.region` does not match their region ([Firebase Setup](doc:app/firebase-setup)) |
| Sign-up works but the app returns to profile setup or shows *Your profile is not set up yet* | `bootstrapUser` failed. Check the function logs in the Firebase console |
| Phone sign-in shows *We couldn't send a code to this number* | Phone provider not enabled, SHA fingerprints missing on Android, or the web domain is not in **Authorized domains** |
| *This sign-in method isn't available on this device yet.* | Google or Apple is not enabled or not configured for this platform ([Google, Apple & Phone Sign-in](doc:app/social-login)) |
| Gradle runs out of memory | Close other apps or lower `-Xmx8G` in `android/gradle.properties` |
| Empty Home with *No Upcoming Events* | Your project has no published events yet. Create one or load the demo data |

**Next:** [Project Structure →](doc:app/project-structure)
