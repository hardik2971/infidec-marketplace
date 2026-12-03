---
title: Connect the Code to Your Project
description: Point the Booqora Rental Platform, Mobile App, Cloud Functions and Marketing Website at your own Firebase project and Hosting sites.
---

The package ships with **placeholders** instead of a real Firebase project: the project ID **`your-firebase-project-id`**, the Rental Platform Hosting site **`your-platform-site`**, the Marketing Website site **`your-website-site`**, and `YOUR_FIREBASE_API_KEY` / `YOUR_APP_ID` in the Firebase options files. It does not connect to the author's servers. This page replaces every placeholder with your own values. Do it once, before the first deploy.

:::note What is and is not secret
The values in `firebase_options.dart` and `google-services.json` are **public identifiers**, not secrets. Access is enforced by the security rules. Secret keys (payments, SMTP) never go in these files; see [Secrets & Environment](doc:installation/environment-configuration).
:::

## 1. Select your project in `.firebaserc`

Edit `platform/.firebaserc`. Replace the placeholder project ID and map the `platform` Hosting target to the site you created in [Create the Firebase Project](doc:installation/firebase-project#6-create-the-hosting-sites):

```json title="platform/.firebaserc"
{
  "projects": {
    "default": "your-firebase-project-id"
  },
  "targets": {
    "your-firebase-project-id": {
      "hosting": {
        "platform": ["your-platform-site"]
      }
    }
  }
}
```

Or let the CLI write it for you:

```bash title="Terminal"
cd platform
firebase use --add                     # pick your project, alias "default"
firebase target:apply hosting platform your-platform-site
```

Do the same in `website/.firebaserc`, mapping the `website` target to the site that will serve the Marketing Website:

```bash title="Terminal"
cd website
firebase use --add
firebase target:apply hosting website your-website-site
```

## 2. Generate `firebase_options.dart` for the platform

The Rental Platform is web-only. Its `lib/firebase_options.dart` contains a single `web` configuration. Regenerate it for your project:

```bash title="Terminal"
cd platform
flutterfire configure --project=your-firebase-project-id --platforms=web
```

When asked, choose an existing web app or let the CLI create one. The command overwrites `lib/firebase_options.dart`; `main.dart` already calls `Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform)`, so nothing else changes.

You can also copy the values by hand from **Project settings → Your apps → Web app → SDK setup and configuration** into the `FirebaseOptions(...)` block: `apiKey`, `appId`, `messagingSenderId`, `projectId`, `authDomain` and `storageBucket`.

## 3. Configure the Mobile App

Change the package name **first** ([Change Package Name](doc:app/change-package-name)), then run FlutterFire in the app folder:

```bash title="Terminal"
cd mobile_app
flutterfire configure --project=your-firebase-project-id --platforms=android,web
```

This registers the Android app (and a web app, used only for in-browser previews) if they do not exist yet, and rewrites:

| File | What it holds |
|---|---|
| `mobile_app/lib/firebase_options.dart` | `android` and `web` options; the app initialises Firebase from this file |
| `mobile_app/android/app/google-services.json` | Android client config |

More detail in [Mobile App → Firebase Setup](doc:app/firebase-setup).

## 4. Replace the hard-coded web addresses

A few places hold the public address of the platform or website as a placeholder (`your-platform-site`, `your-website-site`). Change them to your platform address (your `*.web.app` site now, or your custom domain later):

| File | What to change |
|---|---|
| `platform/functions/index.js` | `ALLOWED_RETURN`: the origins allowed as Stripe/PayPal return URLs. Replace `your-platform-site` in `https://your-platform-site.web.app` and `https://your-platform-site.firebaseapp.com` with your site ID. Add a custom domain to the list or to `EXTRA_RETURN_ORIGINS` in `functions/.env`; keep `http://localhost` for local testing |
| `mobile_app/lib/core/browser.dart` | `Browser.origin`: used for store links, product share links and calendar links in the app |
| `mobile_app/lib/data/payments.dart` | `Payments.returnUrl`: `https://<your-platform-domain>/pay/return` |
| `website/src/lib/site.ts` | `PLATFORM_URL` (log-in, sign-up and privacy links; or set `NEXT_PUBLIC_PLATFORM_URL` in `.env.local`) and the default `url` (or set `NEXT_PUBLIC_SITE_URL`) |
| `website/scripts/postbuild-seo.mjs` | The default `SITE` (used for `sitemap.xml` and `robots.txt`) unless you set `NEXT_PUBLIC_SITE_URL` |
| `website/src/app/not-found.tsx`, `src/app/page.tsx`, `src/components/ui-kit.tsx` | Display links and mock-up URLs that show the platform address |
| `.github/workflows/deploy.yml` (only if you add the sample workflow) | `--project`, `projectId` and the environment `url`. See [Auto-Deploy with GitHub Actions](doc:installation/ci-cd) |

The Rental Platform itself builds its links from the browser's current address (`window.location.origin`), so it needs no change.

:::warning Forgetting `ALLOWED_RETURN` breaks Stripe and PayPal
`createPayment` rejects any `returnUrl` that does not start with an allowed origin, with the error *"returnUrl is not allowed"*. Razorpay is unaffected because it does not redirect.
:::

## 5. Check for leftovers

Search the source for placeholders you have not replaced yet. Ignore `build/`, `out/`, `node_modules/` and `.dart_tool/`:

```bash title="Terminal"
grep -rn "your-firebase-project-id\|your-platform-site\|your-website-site\|YOUR_FIREBASE_API_KEY\|YOUR_APP_ID" \
  --exclude-dir={node_modules,build,out,.dart_tool,.git} .
```

Nothing should remain except comments.

## 6. Leave the demo login card off

The sign-in screens of the Rental Platform and the Mobile App, and the Online Store's customer sign-in, contain a **demo login card** that shows a demo e-mail and password and fills the form in one tap. It is set in `platform/lib/widgets/demo_login.dart` and `mobile_app/lib/widgets/demo_login.dart` and is **switched off** in the package (`DemoAccounts.enabled = false`, placeholder `@example.com` addresses), so nothing is shown.

Keep it off for a real business. Switch it on only for a public demo of your own; see [Run your own public demo](doc:admin/demo-instructions#run-your-own-public-demo).

**Next:** [Secrets & Environment →](doc:installation/environment-configuration)
