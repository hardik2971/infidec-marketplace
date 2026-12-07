---
title: Requirements
description: Accounts, tools, versions and package contents you need before installing Evento's Firebase backend, Flutter app and Admin Panel.
---

## Accounts

- [x] A **Google account** that will own the Firebase project
- [x] A **billing account** (card) to enable the Firebase **Blaze** plan
- [ ] Optional: a **domain name** for the app and the Admin Panel
- [ ] Optional: a **Google AI Studio** API key for Gemini ([AI Features](doc:app/ai-features))
- [ ] For paid events: a **Stripe**, **PayPal** (developer app) and/or **Razorpay** account. Test keys are enough to start ([Payment Gateways](doc:admin/payment-gateways))
- [ ] For email: an **SMTP** account, such as a Gmail or Google Workspace mailbox with an app password, or a transactional email service ([Email (SMTP) & Templates](doc:admin/email-smtp))
- [ ] Optional: a **Google Cloud** OAuth consent screen and an **Apple Developer** account for Google and Apple sign-in ([Google, Apple & Phone Sign-in](doc:app/social-login))
- [ ] Optional: a **Google Play Console** account (Android) and an **Apple Developer Program** membership (iOS)

See [Third-Party Service Costs](doc:admin/third-party-costs) for what each of these costs.

## Tools on your computer

| Tool | Version | Used for | Check with |
|---|---|---|---|
| **Flutter SDK** | 3.41 or newer (Dart `^3.11.1`) | The Evento app and the Admin Panel | `flutter --version` |
| **Node.js** | 22 | Cloud Functions (`"engines": { "node": "22" }`, runtime `nodejs22`), Firebase CLI and the scripts in `tools/` | `node -v` |
| **Firebase CLI** | 14 or newer | Deploying functions, rules, indexes and hosting | `firebase --version` |
| **FlutterFire CLI** | Latest | Generating `firebase_options.dart` for your project | `flutterfire --version` |
| **Java JDK** | 17 | Android builds (bundled with Android Studio) | `java -version` |
| **Android Studio** | Latest | Android SDK, emulator, `keytool` | – |
| **Xcode** (Mac only) | Latest stable, with CocoaPods | iOS builds (deployment target iOS 13.0) | `xcodebuild -version` |
| **Bash** | Any | The optional deploy scripts in `tools/*.sh` (Git Bash or WSL on Windows) | `bash --version` |
| **Google Cloud CLI** | Latest, optional | Firestore backups and bucket CORS | `gcloud --version` |
| **Git** | Any | Version control for your customised copy | `git --version` |

Install the Firebase and FlutterFire CLIs and log in:

```bash title="Terminal"
npm install -g firebase-tools
firebase login
dart pub global activate flutterfire_cli
```

Enable Flutter web support once and check your setup:

```bash title="Terminal"
flutter config --enable-web
flutter doctor
```

:::note Operating system
Every step works on Windows, macOS and Linux, except iOS builds, which need a Mac. Commands in these docs use a POSIX shell; on Windows, use Git Bash for the `tools/*.sh` scripts, or run the equivalent commands shown on each page in PowerShell.
:::

## Mobile app targets

| Platform | Identifier | Minimums |
|---|---|---|
| Android | `com.evento.app` (`applicationId` and `namespace`) | minSdk 23, Java 17; compile and target SDK follow your Flutter version |
| iOS | `com.evento.app` (bundle ID) | iOS 13.0 |
| Web | – | Any modern browser; on wide screens the app is shown in a phone-width column |

Change the identifier before your first store upload ([Change Package Name](doc:app/change-package-name)).

## Package contents

```text title="Evento/"
README.md                          Setup, test accounts, demo data, admin panel, test mode, payments and email
evento_app/                        Flutter app for Android, iOS and Web (com.evento.app)
  lib/                             app/ (router, paths), core/ (theme, widgets, config), data/, features/
  android/  ios/  web/             platform folders; web/privacy.html and web/terms.html
  assets/                          brand/, images/, illustrations/
evento_admin/                      Flutter Web Admin Panel
  lib/                             app/module_registry.dart, features/<module>/, data/api.dart
evento_backend/                    Everything Firebase deploys
  firebase.json · .firebaserc      functions, firestore, storage, hosting targets "app" and "admin"
  firestore.rules · firestore.indexes.json · storage.rules
  functions/                       index.js, package.json, src/*.js (admin, ai, business, chat, common,
                                   events, matching, plans, triggers, users)
tools/                             Node scripts: set_admin.js, seed_demo.js, live_test.js, admin_smoke.js,
                                   reconcile.js, cleanup_demo_noise.js, serve.js, deploy_*.sh
docs/                              flows/ walkthroughs, design/DESIGN_SYSTEM.md, QA reports
```

Install the tools' dependencies once (`firebase-admin`, `google-auth-library`; `playwright` is only used by the visual tour script):

```bash title="Terminal"
cd tools
npm install
```

:::danger Do not ship secrets
The scripts in `tools/` sign in to your project with a **service-account key** that you create yourself and keep in a `secret/` folder at the package root ([Secrets & Environment](doc:installation/environment-configuration)). The package's `.gitignore` already excludes `secret/`, `.env` files and `functions/.env*`. Never commit the key, keystores, `key.properties` or a file with real API keys, and never put the service-account key inside the app or the Admin Panel.
:::

**Next:** [Create the Firebase Project →](doc:installation/firebase-project)
