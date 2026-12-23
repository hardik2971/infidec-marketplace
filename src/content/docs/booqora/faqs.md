---
title: FAQs
description: Answers to the most common Booqora questions about Firebase, deployment, the Rental Platform, the Online Store, payments, e-mail, the Mobile App, Google Play and the Marketing Website.
---

## General

### What exactly do I get?
Four parts that share one Firebase project: the **Rental Platform** (Flutter Web, `platform/`), the **Online Store** booking page built into the platform at `/s/<workspace-slug>`, the **Mobile App** for Android (`mobile_app/`) and the **Marketing Website** (Next.js, `website/`). The backend is Firestore, Authentication, Storage and eight Cloud Functions ([Introduction](doc:intro)).

### Do I need a VPS or my own server?
No. Everything runs on Firebase: Hosting serves the platform and the website, and Cloud Functions handle payments and e-mail. You need the **Blaze** (pay-as-you-go) plan because Cloud Functions, Secret Manager and outgoing calls to payment gateways and SMTP require it ([Third-Party Service Costs](doc:admin/third-party-costs)).

### Is Booqora for one business or many?
Many. Every person who signs up on the Rental Platform creates their own **workspace** with its own products, orders, customers, settings and Online Store. You can run it for your own rental business or offer it to other rental businesses.

### Does Booqora include subscription plans or billing of workspaces?
Yes, from v1.0.4, as an option that is off in the package. The platform owner creates free and paid plans, and each rental business pays its plan fee through the owner's Stripe or Razorpay account. Limits on products, team members, the online store and online payments are enforced by the Firestore rules and Cloud Functions. While plans are off, every workspace has all features ([Subscription Plans](doc:admin/subscription-plans)).

## Installation & Firebase

### Which Firebase values do I have to change?
The package ships with placeholders (`your-firebase-project-id`, `YOUR_FIREBASE_API_KEY`, `YOUR_APP_ID`, `your-platform-site`, `your-website-site`). Replace them with your own everywhere: `platform/.firebaserc` and the platform's `lib/firebase_options.dart`, `mobile_app/lib/firebase_options.dart` and `android/app/google-services.json`, and `website/.firebaserc` ([Connect the Code to Your Project](doc:installation/connect-your-project)).

### The functions deploy fails because a secret does not exist
Nothing to do. Payment providers are connected per business in **Settings → Payment providers**; a provider that a business has not connected is never offered to its customers ([Payment Gateways](doc:admin/payment-gateways)).

### The functions deploy times out during discovery
Deploy from a fast local disk and raise the timeout, for example `FUNCTIONS_DISCOVERY_TIMEOUT=60`, then run `firebase deploy --only functions` again ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).

### Can GitHub Actions deploy the functions too?
The sample workflow in this guide analyses and builds the Rental Platform, then deploys **Hosting** (security rules best-effort). Deploy the functions from your own machine with `firebase deploy --only functions` ([Auto-Deploy with GitHub Actions](doc:installation/ci-cd)).

### Why do the Storage rules not check workspace membership?
They check the uploader instead: each file records `uploadedBy` in its metadata, and only that staff member can replace or delete it. Uploads are limited to images and PDFs. This avoids `firestore.exists()` calls, which need extra IAM permissions for the Storage service agent ([Security Rules](doc:api/security-rules)).

### Can I change the Cloud Functions region?
Yes, in three places: `setGlobalOptions({ region })` in `functions/index.js`, and `FirebaseFunctions.instanceFor(region: …)` in `lib/data/payments.dart` of both the platform and the Mobile App. Redeploy the functions and rebuild both clients.

## Rental Platform

### Which sign-in methods are supported?
E-mail and password, with password reset. Enable **Email/Password** in Firebase Authentication. The Mobile App uses the same accounts.

### How do I invite my staff?
From **Settings → Team**. They sign up with the invited e-mail, verify it and accept the invitation. There is no limit on the number of team members ([Team, Roles & Security](doc:admin/team-security)).

### Can I change the wording or language of the platform?
**Settings → Translations** lets each workspace override the default English text. Clearing the overrides restores the defaults ([Documents & Translations](doc:admin/documents-translations)).

### Does Bora use an AI service or API key?
No. Bora is a rule-based assistant that recognises questions and answers with live data from the workspace. There is no external AI provider to configure ([Bora Assistant](doc:admin/assistant)).

## Online Store

### Where is my Online Store?
At `https://<your-platform-domain>/s/<workspace-slug>`. Set it up under **Online store** in the platform ([Online Store Overview](doc:store/overview)).

### Customers cannot place a booking on the Online Store
Check three things:

- The `onlineOrder` Cloud Function is deployed. Browsers cannot create orders themselves, so without it the checkout cannot price or place a booking ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).
- The **Anonymous** provider is enabled in Firebase Authentication. The store starts an anonymous session when a customer books, so they can pay afterwards.
- Your platform domain is listed in **Authentication → Settings → Authorized domains**.

### What happens when a customer books online?
The booking arrives as a draft order in **Orders** with its order number, already priced with tax, discounts and deposit. The customer gets a "We received your booking request" e-mail and the store e-mail from **Settings → General** gets a new-booking notification. Review the order and reserve it ([Customer Booking Flow](doc:store/booking-flow)).

### Can the Online Store overbook my stock?
The store checks availability on the server when the customer opens the checkout and again when they book. Items already reserved or picked up, in downtime, or blocked by buffers cannot be booked, unless the product has **Allow shortage** on. Online bookings arrive as drafts, and drafts do not hold stock, so two customers can book the last unit before you reserve either booking. The **Reserve** check in the platform catches that ([Availability](doc:admin/availability)).

### Do my customers need an account to book?
No. Accounts are optional. Customers can create one at `/s/<workspace-slug>/account` to book faster and see **My orders**. This needs the **Email/Password** provider in Firebase Authentication ([Customer Accounts](doc:store/customer-accounts)).

### Why does the store show a coupon field and tax at checkout?
The checkout is priced on the server by the `onlineOrder` function: tax from each product's tax profile, the customer's discount, coupons, the deposit and any delivery fee. The **Coupons** switch in **Online store → Preferences** is not read in this version, so the coupon field is always shown ([Checkout & Fulfillment](doc:store/checkout)).

## Payments

### Why is PayPal not offered in my store?
Every provider charges in the store currency. PayPal is unavailable when PayPal does not support the store currency, with the reason "PayPal does not support XYZ." ([Payment Gateways](doc:admin/payment-gateways)).

### Settings → Payment providers says "Not configured"
This business has not connected its own account for that provider yet. The owner or an admin opens **Settings → Payment providers**, clicks **Connect account** and saves the keys of the business's own Razorpay, Stripe or PayPal account.

### How do I switch from test to live payments?
In **Settings → Payment providers** click **Update keys** and save the live keys of the business's own account. Razorpay and Stripe are detected as live from the key prefix (`rzp_live_…`, `sk_live_…`); for PayPal choose **Live** when saving.

### Stripe or PayPal fails with "returnUrl is not allowed"
`createPayment` only accepts return URLs that start with an address in `ALLOWED_RETURN` in `functions/index.js`. The package lists `your-platform-site` placeholders and `http://localhost`. Put your own platform domain in the list (a custom domain can also go in `EXTRA_RETURN_ORIGINS` in `functions/.env`) and redeploy the functions ([Payment Flow](doc:api/payment-flow)).

### Does Booqora take a commission?
No. The code adds no fee. Razorpay, Stripe and PayPal charge their own processing fees.

## Email

### Which e-mail service do I need?
Any SMTP server. Set `MAIL_HOST` and `MAIL_PORT` in `functions/.env` (defaults `smtp.gmail.com` and `587`; port `465` uses SSL) and the secrets `MAIL_USERNAME`, `MAIL_PASSWORD` and `MAIL_FROM_ADDRESS`. With Gmail, use an **app password** ([Email (SMTP) & Templates](doc:admin/email-smtp)).

### E-mails are not arriving
Check the Functions logs and the workspace's `emailLog` collection in Firestore: failed sends are stored with `status: "failed"` and the error. For new-booking notifications, also check that **Settings → General** has a store e-mail.

### Can I change "Sent by … via Booqora" at the bottom of e-mails?
That line is the fallback footer in `emailHtml()` in `functions/index.js`, used when the workspace has no `settings.emails.footer` value. Change the text there and redeploy the functions.

## Mobile App & Play Store

### Does the Mobile App need its own backend?
No. It uses the same Firebase project, accounts and data as the Rental Platform, and the same Cloud Functions for payments ([App Prerequisites](doc:app/prerequisites)).

### Can I publish on iOS?
Not with this package. The Mobile App is provided for **Android only**: there is no iOS Firebase app or `GoogleService-Info.plist`, and iOS is not supported. Configuring Flutter's iOS target is possible, but at your own effort ([iOS (Not Included)](doc:app/ios)).

### The release build crashes on launch on Android 16
Keep the pinned `path_provider_android: 2.2.23` in `dependency_overrides` in `pubspec.yaml`. Version 2.3 crashes release builds on Android 16.

### Play rejects the bundle or says it is debug-signed
Create `android/key.properties` pointing at your upload keystore; `build.gradle.kts` signs the release with it. Raise `version:` in `pubspec.yaml` (for example `1.0.3+4` → `1.0.4+5`) for every upload ([Release Build & Keystore](doc:app/deployment)).

### Why can I not publish to production straight away?
New **personal** Google Play developer accounts must run a closed test with at least 12 testers for 14 days first. Organisation accounts are exempt. Google also needs a working demo account under **App content → App access** ([Google Play Listing & Review](doc:app/play-console)).

### Why does the app ask for the camera?
Only for barcode scanning. Frames are processed on the device and not collected ([Barcode Scanning](doc:app/barcode-scanning)).

## Website

### Do I have to use the Marketing Website?
No. It is optional. The Rental Platform and Online Store work without it.

### The Log in and Create your workspace buttons open the wrong address
Set `NEXT_PUBLIC_PLATFORM_URL` in `website/.env.local` or change the default `PLATFORM_URL` in `website/src/lib/site.ts`, update the hard-coded links listed in [Branding, Images & SEO](doc:web/branding-seo), then rebuild and deploy.

### Does the contact form send e-mail?
No. The site is a static export with no backend, so the form opens the visitor's e-mail app with the message addressed to `site.email` ([Website Overview](doc:web/overview)).

## Customisation & Licence

### Can I rename Booqora and use my own brand?
Yes. Change the name, logo, colours and fonts in each part: [Change App Name](doc:app/change-app-name) and [Theme Colours & Fonts](doc:app/change-theme) for the Mobile App, [Website & Branding](doc:store/website) for the Online Store and [Branding, Images & SEO](doc:web/branding-seo) for the Marketing Website.

### Do I have to change the app's package name?
Yes, before your first Play upload. `io.booqora.booqora_mobile` belongs to the published Booqora demo app ([Change Package Name](doc:app/change-package-name)).

### What does my licence allow?
The licence terms are on the product page where you bought Booqora. If you are unsure whether your use is covered, ask us before you launch ([Support](doc:support)).
