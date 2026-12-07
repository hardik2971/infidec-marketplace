---
title: Installation Overview
description: The complete Evento installation on one page, from an empty Google account to a live backend, web app, Admin Panel, Super Admin and demo data.
---

This section installs Evento **from scratch** in your own Firebase project. Follow the pages in order; each one ends with a link to the next. Plan for two to three hours for the backend, the web app and the Admin Panel (the first functions deploy alone takes a while), and another half day per store for the mobile app.

![Installation roadmap](/docs/evento/images/evento-install-roadmap.webp "The installation in order: Firebase project, connect, deploy backend, hosting, Super Admin, demo data, go live")

:::warning Use your own Firebase project
The download is configured for the author's demo project **`evento-infidec`**: it is in `evento_backend/.firebaserc`, both `firebase_options.dart` files, `google-services.json`, `GoogleService-Info.plist`, a few hard-coded web addresses (including the payment return origins and the email footer) and the `--project evento-infidec` flag of the deploy scripts. You **must** replace all of them with your own project before the first deploy, otherwise your deploys and test accounts go nowhere (or fail with permission errors). [Connect the Code to Your Project](doc:installation/connect-your-project) has the full list.
:::

## The pieces you will deploy

| Piece | Deployed to | Built from |
|---|---|---|
| Cloud Functions (72 app callables, 43 `admin*` callables, the `paymentWebhook` HTTPS endpoint, 9 triggers, the `reminders` scheduler) | Cloud Functions v2, Node 22, `asia-south1` | `evento_backend/functions/` (`index.js` + `src/*.js`) |
| Payment gateway and SMTP secrets | Secret Manager | You, with `firebase functions:secrets:set` |
| Firestore rules and 40 composite indexes | Cloud Firestore | `evento_backend/firestore.rules`, `firestore.indexes.json` |
| Storage rules | Cloud Storage | `evento_backend/storage.rules` |
| Evento web app | Hosting target `app` | `evento_app/` → `build/web` → copied to `evento_backend/web_dist` |
| Admin Panel | Hosting target `admin` | `evento_admin/` → `build/web` → copied to `evento_backend/admin_dist` |
| Mobile app (Android, iOS) | Google Play, App Store | `evento_app/` |
| Super Admin and demo data | Firebase Auth and Firestore | `tools/set_admin.js`, `tools/seed_demo.js` |

Everything Firebase deploys is declared in **one** `evento_backend/firebase.json`. You run every `firebase` command from `evento_backend/`.

## Step by step

:::steps
### Requirements
Install Flutter 3.41+, Node.js 22, Firebase CLI 14+, the FlutterFire CLI and Java 17 (Xcode for iOS). See [Requirements](doc:installation/requirements).

### Create the Firebase project
Blaze plan, Firestore, Authentication (Email/Password, optionally Phone and social providers), Storage and a second Hosting site for the Admin Panel. See [Create the Firebase Project](doc:installation/firebase-project).

### Connect the code
Replace the project ID and Hosting sites in `.firebaserc`, run `flutterfire configure` in both apps, and replace the hard-coded addresses. See [Connect the Code to Your Project](doc:installation/connect-your-project).

### Secrets and environment
Create your service-account key for the tools, store the payment gateway and SMTP secrets in Secret Manager (test keys first), fill `functions/.env`, and optionally set `GEMINI_API_KEY`. See [Secrets & Environment](doc:installation/environment-configuration), [Payment Gateways](doc:admin/payment-gateways) and [Email (SMTP) & Templates](doc:admin/email-smtp).

### Deploy the backend
Rules, indexes, Storage rules and all 126 functions (the first deploy runs into the per-minute deploy quota and takes a while). See [Deploy Functions, Rules & Indexes](doc:installation/backend-deploy).

### Build and deploy the web front ends
The Evento web app (target `app`) and the Admin Panel (target `admin`). See [Build & Deploy to Hosting](doc:installation/hosting).

### Create the Super Admin
`node tools/set_admin.js you@yourcompany.com super_admin --create`. See [Create the Super Admin](doc:installation/super-admin).

### Load the demo data (optional)
`node tools/seed_demo.js` creates 21 accounts and 10 events. See [Load the Demo Data](doc:installation/demo-data).

### Go live
[Custom domains](doc:installation/domains), the [Setup Guide](doc:installation/setup-guide) and [testing, backups and monitoring](doc:installation/backups).

### Mobile app
Re-brand, build and publish. Start at [App Prerequisites](doc:app/prerequisites).
:::

## Commands at a glance

```bash title="Terminal"
# Backend (from evento_backend/)
cd evento_backend
firebase use your-firebase-project-id
(cd functions && npm install)
firebase deploy --only firestore:rules,firestore:indexes,storage
firebase deploy --only functions

# Evento web app → Hosting target "app"
cd ../evento_app
flutter pub get
flutter build web --release --dart-define=DEMO_LOGINS=false
rm -rf ../evento_backend/web_dist && cp -r build/web ../evento_backend/web_dist

# Admin Panel → Hosting target "admin"
cd ../evento_admin
flutter pub get
flutter build web --release --dart-define=DEMO_LOGINS=false
rm -rf ../evento_backend/admin_dist && cp -r build/web ../evento_backend/admin_dist

cd ../evento_backend
firebase deploy --only hosting:app,hosting:admin

# Super Admin and demo data (from the package root)
cd ..
(cd tools && npm install)
node tools/set_admin.js you@yourcompany.com super_admin --create
node tools/seed_demo.js
```

:::tip Helper scripts
`tools/deploy_web.sh`, `tools/deploy_admin.sh`, `tools/deploy_batches.sh` and `tools/deploy_admin_functions.sh` wrap these commands (Bash). They hard-code `--project evento-infidec`, so change that flag to your project ID before you use them. The shipped `fn_list.txt` read by `deploy_batches.sh` omits `getMyFeedback` and every `admin*` callable, so use `firebase deploy --only functions` for the first install ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)). All scripts are described in [Test & Maintenance Tools](doc:api/tools).
:::

:::tip Test locally first
You can run the app and the Admin Panel on your computer against your new project before deploying any hosting. See [Localhost Setup](doc:installation/localhost-setup).
:::

**Next:** [Requirements →](doc:installation/requirements)
