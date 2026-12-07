---
title: Support
description: How to get help with Evento, what support covers and how to report an issue with the backend, the app or the Admin Panel.
---

## Before you contact us

1. Search this guide (the filter box above the contents, or <kbd>Ctrl</kbd> + <kbd>F</kbd> in your browser) and read the [FAQs](doc:faqs).
2. Read the **Functions logs** in the Firebase console (or `firebase functions:log --project your-firebase-project-id`). Every callable returns a readable error message; unexpected errors are logged there with their details.
3. For Admin Panel problems, check the **Audit Log** to see what was changed, by whom and when, and confirm the account's role with `node tools/set_admin.js --list`.
4. Run `node tools/reconcile.js --dry` if numbers look wrong (event stats, ticket counts, profile stats). It shows any drift in the counters without changing anything.
5. Check the browser console (web app, Admin Panel) or the `flutter run` output (mobile app), and the troubleshooting tables in [Localhost Setup](doc:installation/localhost-setup) and [Run the App](doc:app/run-the-app).

## Contact

| Channel | Details |
|---|---|
| E-mail | [contact@infidec.com](mailto:contact@infidec.com) |
| Phone / WhatsApp | [+91 81289 74378](https://wa.me/918128974378) |
| Contact form | [infidec.com contact page](https://infidec.com/contact-us?product=evento) |
| Hours | Monday – Friday, 9:00 AM – 6:00 PM IST |

We reply within **1–2 business days**.

## What to include

- Your **order ID / purchase e-mail**
- Which part: backend (Cloud Functions, rules, indexes), Evento app (Android, iOS or Web), Admin Panel or a script in `tools/`, and the version
- What you did, what you expected and what happened, with the account's role if it is an Admin Panel issue
- Screenshots and the exact error text (Functions log, browser console, `flutter run`, `flutter build` or script output)

### Issue checklist

- [ ] I am on the latest release ([Changelog](doc:changelog))
- [ ] I searched the docs and the [FAQs](doc:faqs)
- [ ] I replaced `evento-infidec` with my own project in `.firebaserc`, both `firebase_options.dart` files, `google-services.json`, `GoogleService-Info.plist`, `APP_URL` and the deploy scripts
- [ ] Rules, indexes and all functions are deployed to my project
- [ ] I can reproduce the problem and have the steps written down
- [ ] I attached screenshots and the exact error text, with keys and passwords removed

:::warning Never send secrets
Do not send your service-account key (`secret/*.json`), passwords, API keys, `functions/.env`, keystores or `key.properties`. If we need access, we will ask for a temporary account.
:::

## What support covers

| Included | Not included |
|---|---|
| Help installing and configuring the product as documented | Custom features or design changes |
| Fixing bugs in the original code | Problems caused by modified code |
| Answering questions about how features work | Third-party service issues (Google, Firebase billing, Stripe, PayPal, Razorpay, Gemini, SMTP and SMS providers), and gateway account approval |
| Updates and bug-fix releases | Host payouts (Stripe Connect), manual-capture payments for approval events, push, SMS delivery or KYC (described in these docs, built by you or as a paid service) |
| | Google Play and Apple developer account issues and store rejections caused by your listing or content |

## Installation service

Prefer us to do it for you? Our team can create the Firebase project, deploy the backend, publish the web app and the Admin Panel on your domain, create your Super Admin, re-brand and build the mobile app and publish it on Google Play and the App Store. See [Installation](https://infidec.com/installation).
