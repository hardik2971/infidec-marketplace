---
title: Web Build
description: Build the Evento app for the browser, deploy it to Firebase Hosting target app with your own project and site, hide the demo logins and fix the web-specific settings.
---

The same Flutter code that runs on phones is published as a **web app** on Firebase Hosting. Attendees can browse events, buy tickets, chat and host from any browser, and every share link (`/event/:id`, `/u/:uid`, `/org/:id`, `/plan/:id`, `/post/:id`, `/join/:code`) opens in it.

The demo runs at `https://evento-infidec.web.app`. Your build goes to **your** project and domain.

## How it is set up

| Piece | Value |
|---|---|
| Hosting config | `evento_backend/firebase.json`, hosting target **`app`**, public folder `web_dist`, every path rewritten to `/index.html`, `max-age=3600` cache for `.js`, `.css` and `.wasm` |
| Target mapping | `evento_backend/.firebaserc` maps target `app` to the site `evento-infidec` and target `admin` to `evento-infidec-admin` |
| Deploy script | `tools/deploy_web.sh`: `flutter build web --release`, copies `evento_app/build/web` to `evento_backend/web_dist`, then `firebase deploy --only hosting:app --project evento-infidec` |
| Router | `GoRouter.optionURLReflectsImperativeAPIs = true` in `main.dart`, so the browser URL follows every screen |
| Layout | A centred 430 px phone column on screens wider than 520 px |
| Offline cache | Firestore persistence is on for Android and iOS only, not on the web |

`web_dist` and `admin_dist` are build output and are git-ignored.

:::steps
### Point the project at your Firebase project

```bash title="Terminal"
cd evento_backend
firebase use --add                     # choose your project, alias it "default"
firebase target:apply hosting app <your-app-site-id>
firebase target:apply hosting admin <your-admin-site-id>
```

Create the two Hosting sites first in Firebase console → **Hosting → Add another site** (the default site has the same ID as your project). This rewrites `.firebaserc`; see [Connect the Code to Your Project](doc:installation/connect-your-project).

### Edit the deploy script

Change the last line of `tools/deploy_web.sh` to your project, and decide about the demo panel:

```bash title="tools/deploy_web.sh"
cd "$root/evento_app" && flutter build web --release --dart-define=DEMO_LOGINS=false
rm -rf "$root/evento_backend/web_dist" && cp -r "$root/evento_app/build/web" "$root/evento_backend/web_dist"
cd "$root/evento_backend" && firebase deploy --only hosting:app --project <your-project-id> --non-interactive
```

Leave out `--dart-define=DEMO_LOGINS=false` only for a public demo site ([Demo Logins](doc:app/demo-logins)).

### Build and deploy

```bash title="Terminal (Git Bash, macOS or Linux)"
bash tools/deploy_web.sh
```

On Windows, run it from **Git Bash** or WSL. Or run the three steps by hand from PowerShell:

```powershell title="PowerShell"
cd evento_app; flutter build web --release --dart-define=DEMO_LOGINS=false
Remove-Item -Recurse -Force ..\evento_backend\web_dist -ErrorAction SilentlyContinue
Copy-Item -Recurse build\web ..\evento_backend\web_dist
cd ..\evento_backend; firebase deploy --only hosting:app --project <your-project-id>
```

### Authorise the domain

Firebase console → **Authentication → Settings → Authorized domains**: add your Hosting domain and any custom domain. Phone sign-in (invisible reCAPTCHA) and the Google pop-up only work on authorised domains. **Continue with Apple** is hidden on the web unless you build with `--dart-define=APPLE_WEB=true` after the Apple Services ID setup ([Google, Apple & Phone Sign-in](doc:app/social-login#apple)).
:::

## Before the first public deploy

- [ ] `AppConfig.webUrl` and the hard-coded links point to your domain ([Firebase Setup](doc:app/firebase-setup))
- [ ] `web/index.html`: `<title>`, description, `apple-mobile-web-app-title` and the loading splash use your brand ([Change App Name](doc:app/change-app-name))
- [ ] `web/manifest.json`: `name`, `short_name`, `description`, and `background_color` / `theme_color` set to your colours (the package ships `#FAF9FD` / `#7B5CFA`)
- [ ] `web/favicon.png` and `web/icons/*` replaced ([Change Logo & App Icon](doc:app/change-app-logo))
- [ ] `web/privacy.html` and `web/terms.html` replaced with your approved legal text. Both say *Draft for review* and mention the demo support address
- [ ] Demo panel off for production

## Custom domain

Firebase console → **Hosting** → your app site → **Add custom domain**, then add the DNS records it shows. SSL is issued automatically. Afterwards update `AppConfig.webUrl`, `APP_URL` in `functions/src/common.js` and the authorised domains. See [Custom Domains & SSL](doc:installation/domains).

## Web-specific behaviour

| Feature | On the web |
|---|---|
| Phone sign-in | Invisible reCAPTCHA; works on authorised domains |
| Social sign-in | Pop-up window; allow pop-ups for your domain |
| QR scanning (check-in, add to network) | Uses the webcam through `mobile_scanner`; needs HTTPS and camera permission |
| Photos | File picker instead of camera and gallery |
| Create with AI voice input | Not available; the app suggests typing instead |
| Push notifications | Not included ([Push Notifications](doc:app/push-notifications)) |
| App Icon Appearance | Saved for the mobile app only (*Saved. Your icon will be used in the Evento mobile app.*) |

## Caching and updates

Flutter's web build uses a service worker and versioned files. After a deploy, users get the new version on their next visit or refresh; `.js`, `.css` and `.wasm` files are cached for one hour. If testers report an old version, ask them to reload twice or clear site data.

## Test locally before deploying

```bash title="Terminal"
cd evento_app
flutter run -d chrome --dart-define=DEMO_LOGINS=false
# or serve a release build
flutter build web --release
cd build/web && npx serve -s .
```

`-s` serves `index.html` for every path, like the Hosting rewrite, so deep links such as `/event/<id>` work.

Related: [Build & Deploy to Hosting](doc:installation/hosting), [Localhost Setup](doc:installation/localhost-setup).

**Next:** [Android Release & Keystore →](doc:app/deployment)
