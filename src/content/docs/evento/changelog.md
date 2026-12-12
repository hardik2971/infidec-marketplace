---
title: Changelog
description: Release history of Evento, the event discovery, ticketing and professional networking platform.
---

## v1.0.1 — 6 December 2026

A design and sign-in update for the Evento app and the Admin Panel, plus **real payment gateways and SMTP email** in the backend. No Firestore migration is needed: existing orders keep working, and new collections (`payments`, `mailLog`) are created on first use. The `version` lines in `pubspec.yaml` are unchanged (`1.0.0+1` and `2.0.0+2`), so raise them before you publish this update to the stores.

**New logo and icons**

- New Evento mark: a violet → magenta "E" (`#6246EA` → `#7B5CFA` → `#C0306A`) with a blush spark, replacing the gold mark. The app icon is the mark on a soft lilac-white tile ([Change Logo & App Icon](doc:app/change-app-logo)).
- `kEventoBrandGradient` in `lib/core/brand/evento_logo.dart` shares the logo colours with the "Evento." wordmark ([Theme, Colours & Fonts](doc:app/change-theme#brand-gradient)).
- All launcher icons regenerated from `assets/brand/*.svg`: Android mipmaps, the iOS AppIcon set, the web favicon, `Icon-192`, `Icon-512` and the maskable icons. Web manifest colours are now `background_color #FAF9FD` and `theme_color #7B5CFA`. The Admin Panel uses the same brand assets.

**Redesigned sign-in and sign-up**

- One card with a **Sign In** | **Sign Up** switch, an **Email** | **Mobile** method switch, a gradient primary button, "or continue with" and **Continue with Google** (plus **Continue with Apple** where available). In sign-in mode the demo panel sits below the card. On desktop the card is centred and 460 px wide ([Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding)).

**Phone sign-in improvements**

- Country picker with the United States and India pinned and a default country from the device locale; E.164 numbers; length checks per country.
- Friendlier errors, including "SMS sign-in isn't available for this region yet." when a country is blocked by the Firebase SMS region policy.
- A 30-second resend countdown that reuses the resend token, **Paste code** and SMS autofill, and a fresh invisible reCAPTCHA for every send on the web. New phone users go through profile setup.
- New `--dart-define=PHONE_TEST_MODE=true` for QA builds only ([Google, Apple & Phone Sign-in](doc:app/social-login)).

**Sign-in providers**

- **Facebook sign-in removed.** Disable the Facebook provider in Firebase if you enabled it.
- **Google**: pop-up on the web, the provider flow on Android and iOS. Needs your SHA-1 and SHA-256 keys (debug, upload and Play App signing), a fresh `google-services.json` and `GoogleService-Info.plist`, the `REVERSED_CLIENT_ID` URL scheme and a published OAuth consent screen.
- **Apple**: shown on iOS and macOS only, unless you build with `--dart-define=APPLE_WEB=true`. `ios/Runner/Runner.entitlements` now includes `com.apple.developer.applesignin`.

**Redesigned Home**

- New header with greeting, avatar ring, account switcher and bell (logo and **Sign in** pill for guests); a dark **Events** | **My Feed** switch; location chip, date and the "Search events, people, places" bar with an AI button.
- **Your Next Event** ticket card with a countdown, **View Ticket** and **Event Details**, or a **Featured** carousel of the most-viewed public events when there are no plans.
- **Host Your First Event!** for people who have not hosted, **Browse Events** | **My Upcoming Events**, **Explore by category** pills that filter and scroll to the city list, **Happening this week**, trending **Public events** with view counts, skeleton loaders, and a restyled **My Feed** with a composer card and "Latest from the community" ([Home & Discover Events](doc:guide/home-discover)).

**Payments: Stripe, PayPal and Razorpay (test mode)**

- New `payments.js` module with four functions: `paymentConfig`, `createPayment`, `verifyPayment` and the `paymentWebhook` HTTPS endpoint (126 functions in total). Gateway clients are in `gateways.js` (REST, no SDKs) and provider refunds in `refunds.js` ([Booking & Payment Flow](doc:api/payment-flow)).
- Tickets, donations, Evento plans, credit packs and host-plan subscriptions are paid on a hosted page: **Stripe Checkout** (cards, Apple Pay, Google Pay), **PayPal** and **Razorpay Payment Links** (UPI). The server prices every purchase; client amounts are never trusted.
- The gateway returns to `/?evpay=<id>`, which opens the new **Payment** screen (`/pay/return`). `verifyPayment` checks the payment, amount and currency with the gateway and fulfils the order exactly once through the existing booking, donation, plan, credits and subscription code. On phones the app shows **Waiting for payment…** while the page is open in the browser ([Tickets, Checkout & Refunds](doc:guide/tickets-checkout)).
- If a paid order can no longer be fulfilled (sold out, price changed, event cancelled), the payment is refunded automatically.
- Cancelling a booking, cancelling an event and refunds from the Admin Panel now refund gateway orders at the provider, idempotently, before the order is changed.
- `paymentWebhook` is a safety net for closed browsers (Stripe signature checked; PayPal and Razorpay events re-checked with the provider).
- `PAYMENTS_MODE=test` keeps the simulated **Demo card** option for demos and QA; `live` refuses simulated paid checkouts. Razorpay (INR) is hidden for USD prices unless `PAYMENTS_FX_USD_INR` or `RAZORPAY_CURRENCY=USD` is set. Approval-required events and host payouts are still simulated.
- Orders carry `payment` (provider, transaction, card brand and last 4), and Payment History shows "Paid with VISA •••• 4242 via Stripe" and the refund status ([Payment Gateways](doc:admin/payment-gateways)).

**Email over SMTP**

- New `mail.js` (nodemailer) with branded Dusk templates: welcome, booking confirmation with QR codes and receipt, plan / credits / subscription receipts, donation thank-you, refund, and the **Email** channel of host campaigns (including scheduled ones).
- Sending never blocks a payment or booking. Every attempt is logged in `mailLog`; orders get `emailStatus` / `refundEmailStatus`. Addresses at `example.com` and other reserved test domains are skipped, and `TEST_EMAIL_TO` redirects all mail to one inbox for testing ([Email (SMTP) & Templates](doc:admin/email-smtp)).
- Secrets in Secret Manager (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD`); other settings in `functions/.env` (see `functions/.env.example`). New tools: `tools/payments_smoke.js` and `tools/mail_test.js`.

**Prepaid plans, enforced on the server**

- Evento plans and paid host-plan subscriptions now end on their end date. Every limit (events, attendees, paid tickets, campaigns, connection requests, swipes, AI intros, ticket fee, subscriber-only events) uses the plan in force at that moment.
- New `lifecycle.js`, run by the `reminders` scheduler: one reminder 3 days before the end (in-app and email), then the move to the free plan, or `expired` for a subscription.
- **Renew** buttons on Evento Plan, the paywall, My Subscriptions and the host plan page. Renewing extends the current end date.
- AI intros are now counted: 5 a month on Evento Member, unlimited on Founder Pass, then purchased credits. Plans no longer add intro credits on purchase.
- Plan cards, the comparison table and paywall texts now list only features that exist in this version.
- App and Admin Panel wording changed from "Renews" to "Active until" and "Paid until"; nothing says that plans renew automatically.
- New composite index on `subscriptions` (`status`, `renewsAt`), more protected `users` fields in the rules, and `tools/plans_test.js` ([Renewals and expiry](doc:guide/plans-credits#renewals-and-expiry)).

**Read-only demo staff**

- New `--demo` option in `tools/set_admin.js` sets the claim `demo: true`. Demo staff accounts can open every screen of their role, but every admin callable that changes data refuses them, and the console shows a "Live demo · read-only" banner ([Demo Instructions](doc:admin/demo-instructions)).
- `tools/admin_smoke.js` now creates and deletes its own throwaway super admin instead of signing in as `admin.ops@example.com`.

**Upgrading from v1.0.0**

1. Replace `evento_app/` and `evento_admin/` with the new versions, keeping your own `firebase_options.dart`, `google-services.json`, `GoogleService-Info.plist`, package name, `Info.plist` URL schemes and brand files.
2. In Firebase → **Authentication**: disable Facebook, enable Google and Apple if you want them, and set the **SMS region policy** ([Create the Firebase Project](doc:installation/firebase-project)).
3. Add your SHA keys and refresh the config files ([Connect the Code](doc:installation/connect-your-project)).
4. Create the payment and mail secrets, copy `functions/.env.example` to `functions/.env` and fill it in, then run `npm install` in `evento_backend/functions` (new dependencies `nodemailer` and `qrcode`) and deploy the rules, the indexes and all functions ([Payment Gateways](doc:admin/payment-gateways), [Email (SMTP) & Templates](doc:admin/email-smtp)).
5. Register the `paymentWebhook` URL in the Stripe, PayPal and Razorpay dashboards.
6. Rebuild and redeploy the web app and the Admin Panel ([Build & Deploy to Hosting](doc:installation/hosting)), and publish new mobile builds.

## v1.0.0 — 6 December 2026

First release of Evento: the Evento app for Android, iOS and the Web, the Admin Panel, the Firebase backend, the demo dataset and the test tools. Mobile App build `1.0.0+1`, Admin Panel build `2.0.0+2`.

**Backend (Firebase)**

- Cloud Functions v2 in JavaScript (Node 22, `asia-south1`, 256 MiB): about 69 app callables in `users.js`, `events.js`, `matching.js`, `chat.js` and `business.js`, 43 admin callables in `admin.js`, 9 Firestore triggers and the `reminders` scheduler (every 15 minutes) ([Cloud Functions Reference](doc:api/cloud-functions)).
- **Server-owned data**: money, inventory, counters, plans, credits, connections, memberships, RSVPs, orders and tickets are written only by functions; the Firestore rules block client writes to all of them ([Security Rules](doc:api/security-rules)).
- Server-side pricing with `quoteOrder` as the source of truth, promo codes, platform fees by attendee plan and idempotent checkout.
- Triggers for feed fan-out, like and comment counters, chat last-message and unread counts, the city index and badges.
- 40 composite Firestore indexes and Storage rules for images and videos up to 25 MB.
- **Test mode** for payments, payouts, email/SMS campaigns (in-app delivery), push (in-app notification centre) and identity verification (auto-approved). Optional **Google Gemini** for AI features through `GEMINI_API_KEY`, with a template generator as fallback.

**Evento app (Flutter: Android, iOS, Web)**

- Sign-up and sign-in with e-mail, phone (6-digit code), Google, Apple and Facebook; a 3-slide intro, a 4-step profile wizard and preferences (vibes, people, hobbies).
- Home with city pages, **Near Me** (list and OpenStreetMap map), My Upcoming, search with **Ask AI**, notifications and a community feed with posts, likes and comments.
- Event pages with ticket tiers, free RSVPs, private events with approval, pre-event questions, multi-day agendas and speakers, recurring and virtual events, fundraisers with donations, event chat and feedback.
- Checkout with promo codes and saved test cards, QR tickets, cancellations and refunds.
- Networking: connections, follows, QR business card, AI matching with swipes, **Network Syncs**, AI intros and verification.
- Messages: direct, group (with invite links) and event chats.
- Hosting: a 4-step create wizard and **Create with AI**, Manage Event with sales, guests, check-in by QR, promo codes, campaigns, co-host roles, requests and a post-event summary.
- Plans: attendee plans (Explorer, Evento Member, Founder Pass), host plans (Community, Growth, Enterprise), credit packs and host-sold subscription plans; organizations with members, followers and event proposals.
- Profile with stats, achievements, leaderboard, insights and QR code; Settings for account, payments, notifications and privacy.
- **Try a demo account** panel on the sign-in screen, hidden with `--dart-define=DEMO_LOGINS=false` ([Demo Logins](doc:app/demo-logins)).

**Dusk redesign**

- New **Dusk** design system across the app and the Admin Panel: pastel lilac, peach, mint, butter, sky and blush with partner ink colours, ink `#1E1A2E`, primary lilac `#C4B2FF`, vivid accent `#7B5CFA` and readable accent `#6246EA`, dusk gradients, and the Bricolage Grotesque and Plus Jakarta Sans typefaces ([Theme, Colours & Fonts (Dusk)](doc:app/change-theme)).
- A matching SVG illustration set for empty states, onboarding and locked screens ([Illustrations](doc:app/illustrations)).

**Admin Panel (Flutter Web)**

- 19 modules in five sections: Dashboard; Users, Events, Orders & Payments, Tickets & Check-ins; Hosts & Payouts, Organizations, Plans & Subscriptions, Campaigns, Promo Codes; Community (Posts), Reports & Moderation, Networking, Messaging; Notifications & Broadcast, Content & Config, Admin Team & Roles, Audit Log and Settings ([Admin Panel Overview](doc:admin/overview)).
- Four roles as Firebase Auth custom claims (`support`, `moderator`, `admin`, `super_admin`), checked in the console and again in every callable ([Admin Team & Roles](doc:admin/team-roles)).
- Every change goes through an audited callable with actor, target, reason and before/after values ([Audit Log](doc:admin/audit-log)).
- Broadcast composer with lock-screen preview and audience count; *SEND ALL* confirmation for everyone.
- Staff invites that create the account and return a one-time setup link.

**Demo data and tools**

- `tools/seed_demo.js`: 21 US-based accounts, 10 AI events, an organization, a host plan with subscribers and all their activity, created through the real callables; `--clean` removes it ([Load the Demo Data](doc:installation/demo-data)).
- `tools/set_admin.js` for staff roles, `tools/live_test.js` and `tools/admin_smoke.js` for end-to-end tests, `tools/reconcile.js` for counter repair, clean-up scripts and Bash deploy scripts ([Test & Maintenance Tools](doc:api/tools)).

## Updating an existing installation

1. Back up Firestore ([Testing, Backups & Monitoring](doc:installation/backups)) and commit your own changes in Git.
2. Merge the new release into your copy, keeping your `.firebaserc`, both `firebase_options.dart` files, `google-services.json`, `GoogleService-Info.plist`, `functions/.env`, the `secret/` folder, `android/key.properties`, your brand assets and your changed addresses (`APP_URL`, `AppConfig.webUrl`).
3. If prices changed, merge `evento_app/lib/core/config/plans.dart` and `functions/src/plans.js` together.
4. Deploy rules, indexes and functions from `evento_backend/`: `firebase deploy --only firestore,storage,functions --project your-firebase-project-id` ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).
5. Rebuild and deploy the web app and the Admin Panel ([Build & Deploy to Hosting](doc:installation/hosting)).
6. Raise `version:` in `evento_app/pubspec.yaml`, build new Android and iOS releases and upload them ([Android Release & Keystore](doc:app/deployment), [iOS Build & App Store](doc:app/ios)).
7. Run `node tools/reconcile.js --dry` on a staging project to confirm the counters still match.
