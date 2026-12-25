---
title: Run the App
description: Install the packages, point the VoxPilot mobile app at your server with API_BASE_URL and run it on an Android emulator{ios:,}{cc: or} a real phone{ios: or an iPhone} in debug mode.
---

This page gets the app running on an emulator or phone against your own VoxPilot server. Complete the [App Prerequisites](doc:app/prerequisites) first.

## 1. Start the API

The app needs a reachable API. For local development, start VoxPilot from the project root:

```bash title="Terminal"
npm run dev          # API on http://localhost:4000, web on http://localhost:5173
```

See [Localhost Setup](doc:installation/localhost-setup) if this is the first run. Seed the demo data (`npm run db:seed`) so you have an account to sign in with.

## 2. Install the packages

```bash title="Terminal"
cd apps/mobile
flutter pub get
```

{mp:On Windows, run this from a drive letter mapped with `subst` to `apps\mobile`, for example `X:` ([App Prerequisites](doc:app/prerequisites#windows-the-in-the-folder-name)).}

## 3. Choose the server and run

The server address is a build-time setting called `API_BASE_URL`. Without it, the app uses the default in `lib/core/api.dart`, which is the author's demo site.

| Where the app runs | Command |
|---|---|
| Android emulator, API on your PC | `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:4000` |
{ios:| iOS simulator, API on your Mac | `flutter run --dart-define=API_BASE_URL=http://localhost:4000` |}
| Real phone on the same Wi-Fi | `flutter run --dart-define=API_BASE_URL=http://<your-pc-lan-ip>:4000` |
| Any device, deployed server | `flutter run --dart-define=API_BASE_URL=https://your-domain.com` |

`10.0.2.2` is how the Android emulator reaches `localhost` on the host PC. A real phone cannot use `localhost` or `10.0.2.2`; use your PC's network address and allow port `4000` through the firewall.

Pass only the site origin, without `/api/v1`. The app adds `/api/v1` to every request itself. See [Connect to Your Server](doc:app/server-address) for all the ways to set the address.

:::tip Change the server without rebuilding
On the sign-in screen, **long-press the VoxPilot logo** to open the *Server address* dialog. The address you save there is stored on the device and wins over `API_BASE_URL` until you clear it.
:::

## 4. Sign in

![Sign-in screen](/docs/voxpilot/images/app-login.webp "The sign-in screen")
![Sign-in filled](/docs/voxpilot/images/app-login-filled.webp "Signing in with the demo owner")

On the first launch you see the animated splash and the four onboarding pages ([Splash & Onboarding](doc:app/splash-onboarding)). Tap **Get started** (or **Skip**) to reach the sign-in screen, then sign in with a workspace user, for example the local demo owner `demo@voxpilot.test` / `Demo@1234`.

After signing in you land on the **Home** tab. The bottom bar has **Home**, **Calls**, **Leads**, **Campaigns** and **More** ([App Features Tour](doc:app/features-tour)).

## Useful commands

```bash title="Terminal"
flutter devices                      # list connected phones and emulators
flutter run -d <device-id>           # run on a specific device
flutter run --release                # release mode on a connected phone
flutter analyze                      # static analysis
flutter clean && flutter pub get     # fix most odd build errors
```

While `flutter run` is active, press <kbd>r</kbd> for hot reload, <kbd>R</kbd> for hot restart and <kbd>q</kbd> to quit.

## Common problems

| Problem | Fix |
|---|---|
| *Can't reach VoxPilot. Check your internet connection.* | The address is wrong or the API is not running. Check it on **More → Profile → About → Server**, then long-press the logo on the sign-in screen to fix it |
| *The server took too long to respond.* | Requests time out after 30 seconds. Check the firewall, VPN or a sleeping server |
| *VoxPilot is temporarily unavailable.* | The server or proxy returned 502/503. Check `pm2` logs on the server ([Updates, Backups & Monitoring](doc:installation/backups)) |
| *The mobile app is for workspace users.* | You signed in as a Super Admin with no workspace. Use a workspace account |
| *This sign-in step isn't supported in the app yet.* | The server asked for an extra sign-in step the app cannot show. Sign in on the website |
| Gradle fails on Windows with odd path errors | The project path contains `&`. Map a drive with `subst` or rename the folder |

**Next:** [Connect to Your Server →](doc:app/server-address)
