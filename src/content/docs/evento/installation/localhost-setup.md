---
title: Localhost Setup
description: Run the Evento app, the Admin Panel and optionally the Firebase emulators on your own computer while you customise Evento.
---

You can run every part of Evento locally while you customise it. By default the local app and Admin Panel talk to your **real** Firebase project (Firestore, Auth, Storage and the deployed functions). That is the quickest way to see your changes with real data, so use a **staging project** or demo accounts rather than your production users.

## Run the Evento app in the browser

```bash title="Terminal"
cd evento_app
flutter pub get
flutter run -d chrome
```

Flutter opens Chrome on a random `localhost` port. On a wide window the app is shown in a phone-width column, the same as on Hosting. Hot reload (<kbd>r</kbd>) and hot restart (<kbd>R</kbd>) work in the terminal. To keep the same port between runs:

```bash title="Terminal"
flutter run -d chrome --web-port 5000
```

Debug runs show the **Try a demo account** panel (it is on unless you pass `--dart-define=DEMO_LOGINS=false`). The tiles only work if the demo accounts exist in your project ([Load the Demo Data](doc:installation/demo-data)).

Test payments work on localhost too: `createPayment` accepts `http://localhost` and `http://127.0.0.1` as return origins, so Stripe, PayPal or Razorpay send you back to `http://localhost:<port>/?evpay=<pid>` and the app finishes the purchase on `/pay/return`. Use a fixed `--web-port` so the tab you return to is the same app ([Payment Gateways](doc:admin/payment-gateways)).

## Run the Evento app on a phone or emulator

Connect a phone or start an Android emulator or iOS simulator, then:

```bash title="Terminal"
cd evento_app
flutter devices
flutter run -d <device-id>
```

See [Run the App](doc:app/run-the-app) for device setup, and [Google, Apple & Phone Sign-in](doc:app/social-login) for the SHA keys, URL schemes, SMS region policy and test numbers that Google, Apple and phone sign-in need.

## Run the Admin Panel

```bash title="Terminal"
cd evento_admin
flutter pub get
flutter run -d chrome --web-port 5001
```

Sign in with your Super Admin ([Create the Super Admin](doc:installation/super-admin)). `localhost` is an authorised domain in Firebase Authentication by default, so sign-in works without extra setup.

## Before you commit: analyse

Both projects are kept free of analyser warnings. Run this in `evento_app/` and `evento_admin/` before you deploy:

```bash title="Terminal"
flutter analyze
```

And check that the functions still load:

```bash title="Terminal"
cd evento_backend
node -e "require('./functions/index.js')"
```

## Serve a release build locally

To check performance and the exact production behaviour, build a release and serve it with the tiny static server in `tools/serve.js`. It falls back to `index.html` for every path, like Hosting, and disables caching:

```bash title="Terminal"
cd evento_app && flutter build web --release && cd ..
node tools/serve.js evento_app/build/web 8080      # http://localhost:8080

cd evento_admin && flutter build web --release && cd ..
node tools/serve.js evento_admin/build/web 8081    # http://localhost:8081
```

## Optional: the Firebase emulators

The package has **no built-in emulator switch**: the app and the Admin Panel always call your deployed project. If you want to test backend changes without touching real data, run the Local Emulator Suite and point the clients at it temporarily.

:::steps
### Start the emulators
```bash title="Terminal"
cd evento_backend
firebase emulators:start --only auth,firestore,functions,storage
```
The functions are served on port `5001`, Firestore on `8080`, Auth on `9099` and Storage on `9199` (the defaults). Use different ports for `flutter run --web-port` while the emulators run.

### Point the app at them
After `Firebase.initializeApp(...)` in `evento_app/lib/main.dart`, add (for local testing only):

```dart title="evento_app/lib/main.dart (local testing only)"
FirebaseFirestore.instance.useFirestoreEmulator('localhost', 8080);
await FirebaseAuth.instance.useAuthEmulator('localhost', 9099);
FirebaseFunctions.instanceFor(region: 'asia-south1').useFunctionsEmulator('localhost', 5001);
await FirebaseStorage.instance.useStorageEmulator('localhost', 9199);
```

The project README suggests putting this behind a `--dart-define=EMULATOR=true` flag so it can never reach a release build.

### Remove it before you build for production
A release build that still points at `localhost` cannot reach any data.
:::

:::warning The tools always use the live project
`tools/*.js` sign in with your service-account key and call `https://asia-south1-<project>.cloudfunctions.net` directly. They do not use the emulators. Run them only against a project where test data is acceptable.
:::

## Troubleshooting

| Symptom | Fix |
|---|---|
| Blank page, console shows a Firebase `projectId` or API key error | Regenerate `lib/firebase_options.dart` for your project ([Connect the Code](doc:installation/connect-your-project)) |
| *"Missing or insufficient permissions"* | Deploy the Firestore rules ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)) |
| A list stays empty and the console mentions an index | Deploy `firestore.indexes.json` and wait until the indexes show *Enabled* |
| *"Please sign in to continue."* from an action | The callable requires a signed-in user; sign in again |
| Admin Panel shows **Access denied** | The account has no admin claim; run `node tools/set_admin.js <email> <role>` and click **Check again** |
| Admin release build fails at startup with a bare `Error` | Run `flutter clean` in `evento_admin` and build again |
| After paying, the app opens your Hosting site instead of localhost | The return origin was not allowed; check `returnOrigin` in `functions/src/payments.js`. On a phone or emulator the payment page always returns to the hosted web app (`_hostedAppOrigin` in `payment_flow.dart`) |

**Next:** [Testing, Backups & Monitoring →](doc:installation/backups)
