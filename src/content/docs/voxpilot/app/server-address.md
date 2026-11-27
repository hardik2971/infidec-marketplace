---
title: Connect to Your Server
description: Point the VoxPilot mobile app at your own API with API_BASE_URL, change the default in api.dart, switch servers on a phone and understand how Firebase Hosting fits in.
---

The app is a client of your VoxPilot server. Every request goes to `<server address>/api/v1/…`, exactly like the web app. This page explains where that address comes from and how to change it.

## Where the address comes from

The app picks the server address in this order:

| Priority | Source | Set by |
|---|---|---|
| 1 | Address saved on the device | Long-pressing the logo on the sign-in screen |
| 2 | `API_BASE_URL` | `--dart-define` when you run or build |
| 3 | Default in `lib/core/api.dart` | The source code |

```dart title="apps/mobile/lib/core/api.dart"
/// Default server: the hosted web app (Firebase Hosting proxies /api to the VoxPilot server).
/// Override at build time: flutter run --dart-define=API_BASE_URL=http://10.0.2.2:4000
const kDefaultBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: 'https://voxpilot-infidec.web.app');
```

The shipped default is the author's live demo site. **Change it before you publish**, so a fresh install talks to your server even if nobody passes `--dart-define`.

## Option A: change the default (recommended for releases)

Edit the `defaultValue` in `lib/core/api.dart`:

```dart title="apps/mobile/lib/core/api.dart"
const kDefaultBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: 'https://your-domain.com');
```

Use the same public HTTPS origin that serves your web app (the value of `APP_URL` on the server). Do not add `/api/v1` or a trailing path.

## Option B: pass it at build time

```bash title="Terminal"
flutter build appbundle --release --dart-define=API_BASE_URL=https://your-domain.com
flutter build ipa --release --dart-define=API_BASE_URL=https://your-domain.com
```

The value is compiled into the app. If you use this option, pass it on **every** build, or a build without it falls back to the default in `api.dart`.

## Option C: change it on the phone

![Sign-in screen](/docs/voxpilot/images/app-login.webp "Long-press the logo at the top of the sign-in screen")

1. Open the app and go to the sign-in screen (sign out first if needed).
2. **Long-press the VoxPilot logo** above *Welcome back*.
3. In the *Server address* dialog, enter the origin, for example `https://your-domain.com`, and tap **Save**.
4. Sign in.

The address is stored on the device in secure storage and survives app restarts. Save the dialog **empty** to go back to the built-in default. The current address is shown under **More → Profile → About → Server**.

This is handy for testers and for agencies that run several VoxPilot installations, but end users rarely need it.

## Which address to use

| Your setup | Address for the app |
|---|---|
| Local API, Android emulator | `http://10.0.2.2:4000` |
| Local API, phone on the same Wi-Fi | `http://<your-pc-lan-ip>:4000` |
| Ubuntu server with Nginx and SSL | `https://your-domain.com` |
| Web app on Firebase Hosting with the `voxpilotProxy` function | `https://<your-project>.web.app` or your custom Hosting domain |

### Behind Firebase Hosting

With the optional [Firebase Hosting](doc:installation/firebase-hosting) layout, the browser and the app both talk to the Hosting domain. Hosting serves the static web files and the `voxpilotProxy` Cloud Function forwards everything else, including `/api/v1`, to your Ubuntu server.

Firebase Hosting only forwards a cookie named `__session`, so when `FIREBASE_PROXY_SECRET` is set on the server, the refresh cookie is renamed from `vp_rt` to `__session`. The app recognises both names, so no app change is needed ([Sign-in & Sessions](doc:app/authentication)).

:::warning Use HTTPS in production
Sign-in sends the password and receives a long-lived refresh cookie. Plain `http://` addresses are fine for local testing only. Publish the app with an `https://` address.
:::

## Checklist

- [x] `defaultValue` in `api.dart` points to your domain
- [x] The address opens your web app in a phone browser
- [x] Sign-in works on a phone that is **not** on your office network
- [x] **More → Profile → About → Server** shows the expected address

**Next:** [Sign-in & Sessions →](doc:app/authentication)
