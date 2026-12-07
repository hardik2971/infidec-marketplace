---
title: FAQs
description: Answers to common Evento questions about Firebase, deployment, regions, payments, Gemini AI, demo logins, admin roles, the mobile app, notifications, maps and campaigns.
---

## General

### What exactly do I get?
Three parts that share one Firebase project: the **Evento app** (Flutter, `evento_app/`) for Android, iOS and the Web, the **Admin Panel** (Flutter Web, `evento_admin/`) and the **backend** (`evento_backend/`: Firestore, Authentication, Storage, Hosting and 126 Cloud Functions). Node scripts in `tools/` create admins, load demo data and test the installation ([Introduction](doc:intro)).

### Do I need a VPS or my own server?
No. Everything runs on Firebase: Hosting serves the web app and the Admin Panel, and Cloud Functions hold the business logic. You need the **Blaze** (pay-as-you-go) plan because Cloud Functions and the 15-minute `reminders` scheduler require it ([Third-Party Service Costs](doc:admin/third-party-costs)).

### What is the difference between the web app and the mobile app?
They are the **same Flutter code** (`evento_app/`). The web build is deployed to Hosting target `app` and shows the app in a phone-width column on wide screens; the Android and iOS builds go to the stores. Accounts and data are shared, so a user can switch between them freely.

## Installation & Firebase

### Which Firebase values do I have to change?
The package is configured for the author's demo project `evento-infidec`. Replace it in `evento_backend/.firebaserc` (project and the `app` / `admin` Hosting targets), both `firebase_options.dart` files (run `flutterfire configure`), `google-services.json`, `GoogleService-Info.plist`, `APP_URL` in `functions/src/common.js`, `AppConfig.webUrl` and the share links in the app, and `--project` in `tools/*.sh` ([Connect the Code to Your Project](doc:installation/connect-your-project)).

### Can I change the Cloud Functions region from `asia-south1`?
Yes. Change `REGION` in `functions/src/common.js`, `region` in `evento_app/lib/data/api.dart` and `evento_admin/lib/data/api.dart`, and the base URL in `tools/seed_demo.js`, `live_test.js` and `admin_smoke.js`. Keep the functions in the same region as your Firestore database, then redeploy the functions and rebuild both apps ([Create the Firebase Project](doc:installation/firebase-project#3-create-the-firestore-database)).

### The functions deploy fails with "429, Quota exceeded"
Creating 126 functions at once exceeds Google's per-minute deploy quota. The CLI retries on its own; if some functions still fail, run `firebase deploy --only functions` again. You can also deploy in batches of 15 with `tools/deploy_batches.sh` after regenerating `tools/fn_list.txt` ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy#the-deploy-quota)).

### The app shows "Missing or insufficient permissions" or "permission-denied"
Deploy the rules (`firebase deploy --only firestore:rules,firestore:indexes,storage`) and check that both `firebase_options.dart` files point at your project. Remember that many writes are **server-owned** (orders, tickets, RSVPs, connections, plans, counters): if you add a feature that writes these collections from the app, the rules will reject it by design; do it in a callable instead ([Security Rules](doc:api/security-rules)).

### A list stays empty and the browser console mentions an index
Deploy `firestore.indexes.json` (40 composite indexes) and wait until they show *Enabled* in **Firestore → Indexes**.

### Images do not load on the web, but the URL opens in a new tab
Give your Storage bucket a CORS policy that allows `GET` ([Create the Firebase Project](doc:installation/firebase-project#5-enable-cloud-storage)).

## Admin Panel & roles

### How do I get into the Admin Panel the first time?
Run `node tools/set_admin.js you@yourcompany.com super_admin --create` with `EVENTO_ADMIN_PASSWORD` set, then sign in at `/sign-in` ([Create the Super Admin](doc:installation/super-admin)).

### Which admin roles are there?
`support` (read-only), `moderator` (users, posts, reports, chats, orgs, events), `admin` (refunds, cancellations, plans, credits, promo codes, broadcasts, config) and `super_admin` (staff and roles). Each includes the ones below it. Roles are Firebase Auth custom claims `{ admin: true, role }`, checked in the console and again in every callable ([Admin Team & Roles](doc:admin/team-roles)).

### I changed someone's role but nothing happened
Claims are read from the sign-in token. The person should sign out and in again, or click **Check again** on the Access denied page; otherwise the token refreshes within an hour.

### Can an admin edit Firestore directly from the console?
No. The Admin Panel never writes Firestore directly. Every change goes through an `admin*` callable that checks the role, validates the input and writes an audit entry ([Audit Log](doc:admin/audit-log)).

## Demo

### How do I hide the demo logins?
Build the app and the Admin Panel with `--dart-define=DEMO_LOGINS=false`. The **Try a demo account** panel is on by default ([Demo Instructions](doc:admin/demo-instructions#switch-the-demo-panels-off-for-production)).

### How do I delete the demo data?
Run `node tools/seed_demo.js --clean`. It removes the 21 demo accounts and everything they created, without touching your own data. The smaller test dataset is removed with `node tools/seed.js --clean` ([Load the Demo Data](doc:installation/demo-data#removing-the-demo-data)).

## Payments

### Are payments real?
Yes. Tickets, donations, plans, credit packs and host-plan subscriptions are paid through **Stripe Checkout**, **PayPal** or **Razorpay Payment Links** on the gateway's hosted page. The server prices each purchase, verifies the payment with the gateway and only then creates the order; refunds go back through the gateway. The package is set up with **test** keys, so no real money moves until you switch to live keys ([Payments](doc:app/payments), [Payment Gateways](doc:admin/payment-gateways)). Host payouts are still simulated: money settles in your gateway account and `connectPayouts` marks hosts as connected without Stripe Connect.

### My card wasn't charged, or checkout still says "Test mode"
That is expected with test keys. A Stripe key that starts with `sk_test_…`, a PayPal app with `PAYPAL_ENV=sandbox` or a Razorpay key `rzp_test_…` is a test gateway: pay with `4242 4242 4242 4242` (any future date, any CVC) or a sandbox buyer, and nothing is charged. Check also that the order was not paid with **Demo card**, the simulated option offered while `PAYMENTS_MODE=test` (those orders have `testMode: true`). To take real money: store live keys in Secret Manager, set `PAYPAL_ENV=live` and `PAYMENTS_MODE=live` in `functions/.env`, register live webhooks and redeploy. The "Test mode — sandbox payment" labels in the app are fixed text; remove them in the app before you launch ([Payment Gateways](doc:admin/payment-gateways)).

### Do I need the payment webhook?
Strongly recommended. The app confirms each payment itself when the buyer returns (`verifyPayment`), but if the buyer closes the browser after paying, only the webhook finishes the order. Register `https://<region>-<your-project-id>.cloudfunctions.net/paymentWebhook` in Stripe (`checkout.session.completed`, `checkout.session.async_payment_succeeded`), PayPal (`CHECKOUT.ORDER.APPROVED`, `PAYMENT.CAPTURE.COMPLETED`) and Razorpay (`payment_link.paid`), and store the Stripe signing secret as `STRIPE_WEBHOOK_SECRET`. The webhook can never create an order on its own: it always re-checks the payment with the gateway.

### Why is UPI / Razorpay not shown at checkout?
Evento prices everything in USD and Razorpay charges INR by default (`RAZORPAY_CURRENCY=INR`). The server never converts currencies silently, so it hides Razorpay for USD orders. Either set a fixed rate, for example `PAYMENTS_FX_USD_INR=84`, in `functions/.env` (the tile then says "charged in INR"), or set `RAZORPAY_CURRENCY=USD` if your Razorpay account accepts international payments. Also check that both `RAZORPAY_KEY_ID` and the `RAZORPAY_KEY_SECRET` secret are set. Any gateway without keys is hidden the same way.

### Does Evento take a commission?
The platform fee on paid tickets (10 %, 8 % or 6 % + $0.99, depending on the attendee's plan) is calculated by `quoteOrder` and is **your** revenue once you collect real payments. Change it in `plans.dart` and `plans.js` together.

## AI, notifications, maps and campaigns

### Do I need a Gemini API key?
No. Without one, AI event drafts, descriptions, intros and Ask AI use a built-in template generator. To use **Google Gemini**, put `GEMINI_API_KEY=...` in `evento_backend/functions/.env` and redeploy. `firebase functions:secrets:set GEMINI_API_KEY` alone does **not** work, because a function only sees the secrets it declares and `GEMINI_API_KEY` is not declared; if you prefer Secret Manager, also add `defineSecret('GEMINI_API_KEY')` to `functions/src/secrets.js` and pass it in the `secrets` option of the AI callables ([Secrets & Environment](doc:installation/environment-configuration#3-functionsenv)).

### Do push notifications work on phones?
Notifications are delivered to the **in-app notification centre** (`users/{uid}/notifications`), respecting each user's preferences. Lock-screen push needs `firebase_messaging`, FCM tokens and a send call in `notify()` in `functions/src/common.js` ([Push Notifications](doc:app/push-notifications)). Admin broadcasts use the same `notify()`.

### Are email and SMS campaigns sent?
**Email** campaigns are sent as real emails over your SMTP account (plus an in-app notification). **SMS** campaigns are counted against the allowance but delivered in-app only; add Twilio in `sendCampaign` to send real SMS ([Promo Codes & Campaigns](doc:guide/promos-campaigns)).

### Emails are not arriving
Look up the message in the `mailLog` collection (Firestore console), or the `emailStatus` field on the order:

| Status | Meaning |
|---|---|
| `sent` | Your SMTP server accepted it. Check the spam folder and your domain's SPF/DKIM records |
| `sent-test-override` | Sent, but to the `TEST_EMAIL_TO` inbox instead of the customer. Remove `TEST_EMAIL_TO` from `functions/.env` |
| `skipped-example` | The address is at `example.com` or another reserved test domain (all demo accounts). Test with a real address |
| `skipped-prefs` | The user turned off that email in Settings → Notifications (receipts are always sent) |
| `no-address` | The account has no valid email (for example a phone-only sign-up) |
| `not-configured` | `MAIL_HOST`, `MAIL_USERNAME` or `MAIL_PASSWORD` is missing, or the function was deployed before the secrets existed. Set them and redeploy |
| `failed` | The SMTP server refused; the `error` field says why. With Gmail this is usually a normal password instead of an **app password**, or the wrong port / `MAIL_SCHEME` (587 with STARTTLS, or 465 with SSL) |

Run `node tools/mail_test.js` to send one of each template to your own inbox ([Email (SMTP) & Templates](doc:admin/email-smtp)).

### How many emails can I send with Gmail?
A personal Gmail account sends about **500 emails a day** (Google Workspace about 2,000), and bulk campaigns from Gmail are likely to land in spam. Use Gmail for testing, then switch `MAIL_HOST` and the credentials to a transactional provider such as Amazon SES, SendGrid, Mailgun, Postmark or Brevo for production, with SPF and DKIM set up for your domain.

### Do maps need a Google Maps key?
No. Event maps and **Near Me** use OpenStreetMap tiles without a key. For heavy traffic, switch to a commercial tile provider or Google Maps / Places ([Maps & Location](doc:app/maps-location)).

### Is identity verification real?
No. Verification uploads are stored privately (`verification/{uid}/…`, staff-only) and **approved automatically**. Connect a KYC provider in `submitVerification` for real checks.

## Mobile app & stores

### Can I publish on iOS?
Yes. The app is configured for iOS (bundle ID `com.evento.app`, iOS 13.0). Before submitting, register your own bundle ID, run `flutterfire configure`, and add the usage descriptions Apple requires to `ios/Runner/Info.plist`, at least `NSCameraUsageDescription` (QR scanning) and `NSPhotoLibraryUsageDescription` (photo uploads), which the package does not include yet. You need a Mac with Xcode ([iOS Build & App Store](doc:app/ios)).

### Do I have to change the package name?
Yes, before your first store upload. `com.evento.app` is used by the author's builds ([Change Package Name](doc:app/change-package-name)).

### Google or Apple sign-in shows an error
Each provider must be enabled in **Authentication → Sign-in method**, with the SHA-1 and SHA-256 fingerprints for Android and the `REVERSED_CLIENT_ID` URL scheme for iOS. The message "This sign-in method isn't available on this device yet." means the provider is not configured for that platform ([Google, Apple & Phone Sign-in](doc:app/social-login)).

### The phone code never arrives
Check these in order. Is **Phone** enabled in **Authentication → Sign-in method**? Is the user's country allowed under **Authentication → Settings → SMS region policy**? An **Allow** list with no countries blocks every SMS, and the app then says "SMS sign-in isn't available for this region yet. Please sign in with email." On Android, are your SHA-1 and SHA-256 keys in Firebase? On iOS, is the APNs key uploaded? For tests, use a test number with a real area code, for example `+1 650-555-3434` → `123456`; `555` area codes are rejected ([Google, Apple & Phone Sign-in](doc:app/social-login#phone-mobile-number)).

### Google sign-in fails on Android
Almost always a missing SHA fingerprint. Add the SHA-1 and SHA-256 of your debug key, your upload key and the Play **App signing key** to the Android app in Firebase, download `google-services.json` again and rebuild. Also check that the OAuth consent screen in Google Cloud is **In production**, not **Testing** ([Google, Apple & Phone Sign-in](doc:app/social-login#google)).

### Why is there no Continue with Apple on Android or the web?
By design. Evento shows Apple on iPhone, iPad and Mac only, where Apple requires it next to Google. Apple sign-in on Android and the web needs an Apple **Services ID**, a key and your Team ID in Firebase. After you set those up, build with `--dart-define=APPLE_WEB=true` to show the button everywhere ([Apple setup](doc:app/social-login#apple)).

### Why was Facebook sign-in removed?
Facebook Login needs its own Meta developer app, business verification and an app review, on top of the Firebase setup. Version 1.0.1 removed the button and concentrates on e-mail, phone, Google and Apple. If you used Facebook on v1.0.0, disable the provider in Firebase; those users can reset their password if their account has an e-mail address ([Changelog](doc:changelog)).

## Customisation & licence

### Can I rename Evento and use my own brand?
Yes. Change the name, icon, colours and fonts ([Change App Name](doc:app/change-app-name), [Change Logo & App Icon](doc:app/change-app-logo), [Theme, Colours & Fonts (Dusk)](doc:app/change-theme)), and the Admin Panel's brand assets ([Customise the Admin Panel](doc:admin/customise)).

### What does my licence allow?
The licence terms are on the product page where you bought Evento. If you are unsure whether your use is covered, ask us before you launch ([Support](doc:support)).
