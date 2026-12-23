---
title: Changelog
description: Release history of Booqora.
---

## v1.0.4 — 23 December 2026

Mobile App build `1.0.4+6`.

- **Optional subscription plans.** The platform owner creates free and paid plans with monthly and yearly prices and limits on products, team members, the online store and online payments. Plan fees are paid through the owner's own Stripe or Razorpay account, separate from each business's booking payments. Subscriptions are off in the package ([Subscription Plans](doc:admin/subscription-plans)).
- **Limits enforced on the server.** Product and team counters in `usage/{workspaceId}` are checked by the Firestore rules; `onlineOrder`, `paymentConfig` and `createPayment` check the online store and online payments. A workspace whose plan has ended becomes read-only; nothing is deleted.
- **Platform admin** (`/platform`), for the platform owner only: Income, Plans, Workspaces (plan, status, dates, payment method, payments and billing history; complimentary access, trials, end access) and Billing settings. The role is granted only by `functions/scripts/set-platform-admin.mjs`.
- **Settings → Plan & billing** for workspace owners: plan, usage, checkout, cancel and invoices, plus banners for trials, failed payments and read-only workspaces. Hidden for the platform owner.
- **New Cloud Functions**: `billing`, `platformBilling`, `stripeBillingWebhook`, `razorpayBillingWebhook`, `billingDaily`, `onWorkspaceCreated` and `onBillingChanged`.
- **Mobile App** shows the plan status and follows the plan counters. It has no in-app purchases.
- **Marketing Website**: new `/pricing` page that reads the plans live.
- Verification and password-reset e-mails are sent by Firebase Authentication directly.
- App pages are never cached by Firebase Hosting, so each deploy shows at once.

:::warning Updating from v1.0.3
Deploy the Firestore rules, the functions and the platform together (`firebase deploy --only firestore:rules,functions,hosting --project your-firebase-project-id`), and release Mobile App `1.0.4+6` at the same time: older app versions cannot add or delete products under the new rules. Subscriptions stay off until you switch them on; when you do, existing workspaces get complimentary access.
:::

## v1.0.3 — 16 December 2026

Mobile App build `1.0.3+4`.

- **Each business uses its own payment accounts.** Owners and admins connect their own Razorpay, Stripe and PayPal accounts in *Settings → Payment providers* (Rental Platform and Mobile App). The new `paymentAccount` Cloud Function tests the keys with the provider and stores them server-only in `paymentAccounts/{workspaceId}`; `paymentConfig`, `createPayment` and `verifyPayment` now use the keys of the workspace being paid, so customer payments go directly to that business ([Payment Gateways](doc:admin/payment-gateways)).
- **No more platform-wide payment secrets.** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `STRIPE_SECRET_KEY`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` and the `RAZORPAY_CURRENCY`, `PAYPAL_ENV`, `PAYPAL_CURRENCY` options are gone; only the three SMTP secrets remain ([Secrets & Environment](doc:installation/environment-configuration)). Every provider charges in the store currency.
- **Firestore rules**: new `paymentAccounts/{wid}` match that denies all client access ([Security Rules](doc:api/security-rules)).
- **Firestore rules**: a pending team invite (`invites/{email}`) can only be updated by an admin of the workspace that sent it, and its `workspaceId` can no longer change, so another workspace cannot take over someone else's invitation ([Security Rules](doc:api/security-rules)). Inviting an e-mail that already has a pending invitation from another workspace now shows a clear message.
- **Team invites need a verified e-mail address.** The Firestore rules now require `email_verified` wherever an invite is matched by e-mail (reading, accepting and deleting it), so registering an invited address first no longer gives access to the workspace. Sign-up sends a verification e-mail, and the onboarding page of the Rental Platform and the Mobile App asks invited users to verify before they can see and accept the invitation ([Team, Roles & Security](doc:admin/team-security)).
- **Onboarding**: creating or joining a workspace no longer sometimes stays on the onboarding page until it is reloaded.
- **Subscription plans removed.** The Starter / Pro / Business plans, prices, the 14-day trial, the trial banner and the seat limits were removed from the Rental Platform, the Mobile App and the Marketing Website (including the `/pricing` page). *Settings → Account and billing* is now *Settings → Account* ([Account](doc:admin/account)). There is no limit on team members.

:::warning Updating from v1.0.2
Deploy the functions and the Firestore rules together (`firebase deploy --only firestore,functions --project your-firebase-project-id`), then deploy the platform and the website. After the update, each business must connect its own payment accounts in *Settings → Payment providers*; until then online payments are not offered. You can delete the old payment secrets from Secret Manager.
:::

## v1.0.2 — 3 December 2026

Mobile App build `1.0.2+3`.

- **Demo login card** on the sign-in screens of the Rental Platform and the Mobile App and on the Online Store customer sign-in. Switched off in the package ([Run your own public demo](doc:admin/demo-instructions#run-your-own-public-demo)).
- **Mobile calendar** shows early pickups from the actual pickup time.
- **Bulk products** show their quantity.
- **Rental-only fields** are hidden for sales items and services.
- **Product store links** use slugs.
- **Server-priced online orders**: the new `onlineOrder` Cloud Function quotes and places Online Store bookings, with tax per product tax profile, coupons (including one per customer), the customer's discount, deposits, the delivery fee, an availability check, the pickup location, the customer's note and an order number. The checkout shows the full summary and a coupon field before booking ([The Booking Flow](doc:store/booking-flow)).
- **Online Store customer accounts**: customers can sign up, sign in, reset their password, verify their e-mail and see **My orders**, through the new `storeAccount` Cloud Function ([Customer Accounts](doc:store/customer-accounts)).
- **Sold items leave stock at pickup**: the new `onOrderStatus` trigger lowers the stock of sales items at pickup, restocks them on undo or cancel, and records `pickedUpAt` and `returnedAt` ([Availability](doc:admin/availability)).
- **Firestore rules**: browsers can no longer create orders directly ([Security Rules](doc:api/security-rules#orders)).

:::warning Updating from v1.0.0
Deploy the functions and the Firestore rules together (`firebase deploy --only firestore,functions --project your-firebase-project-id`), then deploy the platform. The Online Store of v1.0.2 cannot take bookings until `onlineOrder` is deployed. Keep the **Email/Password** and **Anonymous** sign-in providers enabled.
:::

## v1.0.0 — 23 November 2026

First release of Booqora: the Rental Platform, the Online Store, the Mobile App, the Marketing Website and the Firebase backend.

**Backend (Firebase)**

- Cloud Functions v2 in JavaScript (Node 22, `asia-south1`): `paymentConfig`, `createPayment`, `verifyPayment` and `sendEmail` (callable) and the `onOnlineOrder` Firestore trigger ([Cloud Functions Reference](doc:api/cloud-functions)).
- SMTP credentials stored as Secret Manager secrets (`MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`); `MAIL_HOST` and `MAIL_PORT` in `functions/.env`.
- Server-side payment verification with idempotent recording on the order, test / live mode detection and per-store currency checks.
- Branded HTML e-mails with an `emailLog` per workspace.
- Firestore security rules and indexes; Storage rules based on uploader metadata ([Security Rules](doc:api/security-rules)).

**Rental Platform (Flutter Web)**

- E-mail sign-up, login and password reset, workspace onboarding and a step-by-step setup guide.
- Dashboard, orders with the reserve → pick up → return flow, rental calendar, customers, coupons.
- Inventory: products, trackable stock items with their own identifiers, bundles, collections, pricing structures, downtime, live availability including late returns and shortages.
- Quotes, contracts, invoices and packing slips as branded documents.
- Reports: performance, fulfilment, products, availability, customers, coupons and activity.
- Settings: general, rental, pricing, taxes, locations, custom fields, documents, e-mails, payment providers, team, translations, security and account.
- App Store (integrations catalogue) and **Bora**, a rule-based assistant that answers from live workspace data.

**Online Store**

- Public booking page at `/s/<workspace-slug>` with rental dates, cart, checkout, online payment and optional terms acceptance. Bookings arrive as draft orders that staff reserve.
- Online payments with Razorpay, Stripe and PayPal and a payment return page (`/pay/return`).
- Booking confirmation e-mails to the customer and the store.

**Mobile App (Flutter, Android)**

- Package `io.booqora.booqora_mobile`, version `1.0.0+1`, same Firebase project and data as the platform.
- Native splash, four-page onboarding, intro and sign-in; Home, Orders, Inventory and More tabs with a centre quick-create button.
- Native Razorpay checkout, Stripe payment links, camera barcode scanning, PDF invoices with share and print, calendar agenda and documents.
- Release signing and Google Play listing guidance ([Google Play Listing & Review](doc:app/play-console)).

**Marketing Website (Next.js)**

- Next.js 16, Tailwind CSS 4 static export on Firebase Hosting: home, 11 feature pages, 6 industry pages, pricing, integrations, mobile app, about, contact and three rental guides.
- Metadata, JSON-LD, generated `sitemap.xml` and `robots.txt`, and login / sign-up links to the platform ([Website Overview](doc:web/overview)).

**Tooling**

- A sample GitHub Actions workflow that analyses, builds and deploys the Rental Platform to Firebase Hosting on every push to `main` ([Auto-Deploy with GitHub Actions](doc:installation/ci-cd)).

### Milestones

| Date | Milestone |
|---|---|
| 17 November 2026 | Rental Platform (Flutter Web + Firebase) and the CI deploy workflow |
| 18 November 2026 | Payments (Razorpay, Stripe, PayPal) and e-mail via Cloud Functions |
| 19 November 2026 | Mobile App for Android and the privacy policy page |
| 20 November 2026 | Marketing Website |
| 23 November 2026 | v1.0.0 released |

## Updating an existing installation

1. Back up Firestore ([Backups & Monitoring](doc:installation/backups)) and commit your own changes in Git.
2. Merge the new release into your copy, keeping your `firebase_options.dart`, `google-services.json`, `.firebaserc` files, `functions/.env`, `android/key.properties` and brand assets.
3. Deploy rules, indexes and functions from `platform/`: `firebase deploy --only firestore,storage,functions --project your-firebase-project-id` ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).
4. Rebuild and deploy the Rental Platform ([Build & Deploy to Hosting](doc:installation/hosting)) and the Marketing Website ([Build & Deploy](doc:web/deployment)).
5. Raise the Mobile App version in `pubspec.yaml`, build a new bundle and upload it to Play ([Release Build & Keystore](doc:app/deployment)).
