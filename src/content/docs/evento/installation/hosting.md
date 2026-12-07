---
title: Build & Deploy to Hosting
description: Build the Evento web app and the Admin Panel as Flutter Web releases, copy them to web_dist and admin_dist, and deploy both to their Firebase Hosting targets.
---

Evento has two web front ends, each on its own Firebase Hosting site. Both are deployed from `evento_backend/`, whose `firebase.json` serves them from two folders:

| Front end | Hosting target | Built in | Copied to (git-ignored) |
|---|---|---|---|
| **Evento web app** (attendees and hosts) | `app` | `evento_app/build/web` | `evento_backend/web_dist` |
| **Admin Panel** | `admin` | `evento_admin/build/web` | `evento_backend/admin_dist` |

Make sure you have mapped both targets to your own sites in [Connect the Code](doc:installation/connect-your-project#1-select-your-project-in-firebaserc).

## 1. Build the Evento web app

```bash title="Terminal"
cd evento_app
flutter pub get
flutter analyze                                        # optional, should report no issues
flutter build web --release --dart-define=DEMO_LOGINS=false
```

Leave out `--dart-define=DEMO_LOGINS=false` only if you want the demo account panel on your sign-in page ([Demo Instructions](doc:admin/demo-instructions)). The build includes everything in `web/`, so `privacy.html` and `terms.html` are published at `/privacy.html` and `/terms.html`. Both are **drafts**: replace them with your approved legal text first.

On wide screens the web app is shown in a phone-width column, so it looks like the mobile app.

## 2. Build the Admin Panel

```bash title="Terminal"
cd ../evento_admin
flutter pub get
flutter build web --release --dart-define=DEMO_LOGINS=false
```

:::warning After adding a web plugin, run `flutter clean`
If you add a plugin to `evento_admin`, run `flutter clean` once before building. A stale plugin registrant makes the release build fail at startup with a bare `Error`.
:::

## 3. Copy the builds and deploy

```bash title="macOS / Linux / Git Bash"
cd ..
rm -rf evento_backend/web_dist   && cp -r evento_app/build/web   evento_backend/web_dist
rm -rf evento_backend/admin_dist && cp -r evento_admin/build/web evento_backend/admin_dist
cd evento_backend
firebase deploy --only hosting:app,hosting:admin --project your-firebase-project-id
```

```powershell title="Windows PowerShell"
Remove-Item -Recurse -Force evento_backend\web_dist, evento_backend\admin_dist -ErrorAction SilentlyContinue
Copy-Item -Recurse evento_app\build\web evento_backend\web_dist
Copy-Item -Recurse evento_admin\build\web evento_backend\admin_dist
cd evento_backend
firebase deploy --only hosting:app,hosting:admin --project your-firebase-project-id
```

The web app is now live at `https://your-firebase-project-id.web.app` and the Admin Panel at `https://your-admin-site.web.app`.

### The helper scripts

The same steps are wrapped in two Bash scripts. Change `--project evento-infidec` in both to your project first:

| Script | What it does |
|---|---|
| `bash tools/deploy_web.sh` | `flutter build web --release` in `evento_app`, copies to `web_dist`, deploys `hosting:app` |
| `bash tools/deploy_admin.sh` | `flutter pub get` and `flutter build web --release` in `evento_admin`, copies to `admin_dist`, deploys `hosting:admin` |

The scripts build **without** `DEMO_LOGINS=false`. For production, add `--dart-define=DEMO_LOGINS=false` to their `flutter build web` line.

## What `firebase.json` configures

| Setting | `app` | `admin` |
|---|---|---|
| `public` | `web_dist` | `admin_dist` |
| `rewrites` | `**` → `/index.html` (single-page app) | same |
| Cache | `js`, `css`, `wasm`: `max-age=3600` | same |
| Extra headers | – | `X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` |

The Admin Panel is kept out of search engines and cannot be framed by other sites. The one-hour cache means users get a new release within the hour without clearing their browser cache.

## 4. Check the result

- [ ] `https://your-firebase-project-id.web.app` shows the Evento intro and **Sign In**
- [ ] You can create an account with **Sign Up** (e-mail and password) and finish the profile setup
- [ ] `https://your-admin-site.web.app` shows **ADMIN CONSOLE · Welcome back**
- [ ] Signing in to the Admin Panel with that new app account shows **Access denied** (correct: it has no admin role yet)

:::warning A blank page or "permission denied" after sign-in
Check that you deployed the Firestore rules ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy#2-deploy-the-security-rules-and-indexes)) and the functions, and that both `firebase_options.dart` files point at your project. A wrong `projectId` signs users into one project and reads data from another.
:::

## Rolling back

Every deploy is a release. In **Hosting → your site → Release history**, choose an earlier release and click **Rollback** to restore it instantly.

**Next:** [Create the Super Admin →](doc:installation/super-admin)
