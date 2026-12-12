---
title: Introduction
description: Evento is a ready-to-launch event discovery, ticketing and professional networking platform with a Flutter app, a Flutter Web Admin Panel and a Firebase backend.
---

Welcome to the **Evento** documentation. Evento is a platform for evenings out and professional meetups. **Attendees** discover events near them, RSVP or buy tickets, keep a QR ticket on their phone, connect with the people they meet, get AI-matched with others at the same event and chat in direct, group and event chats. **Hosts** create events by hand or with AI, sell ticket tiers with promo codes, approve guests, check people in by QR code, send campaigns and sell their own subscription plans. Your **operations team** runs the platform from a separate **Admin Panel** with role-based access and a full audit log.

This guide takes you from the downloaded package to a live platform. You create your own Firebase project, connect the code to it, deploy the backend, publish the web app and the Admin Panel, create your Super Admin and, if you like, load the demo data. Then you re-brand the Flutter app and publish it on Google Play and the App Store.

![Evento app and Admin Panel](/docs/evento/images/evento-hero.webp "The Evento app for attendees and hosts, and the Admin Panel for your team")

:::note Version
This guide covers **Evento v1.0.0** (Mobile App build `1.0.0+1`, Admin Panel build `2.0.0+2`). See the [Changelog](doc:changelog).
:::

## What is included

| Part | Technology | Folder | What it does |
|---|---|---|---|
| **Backend** | Firebase: Cloud Functions v2 (JavaScript, Node 22, region `asia-south1`), Firestore, Storage, Authentication, Hosting | `evento_backend/` (`functions/src/*.js`, `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `firebase.json`) | 72 app callables, 43 admin callables, the `paymentWebhook` HTTPS endpoint, 9 Firestore triggers and a 15-minute scheduler. Takes payments through Stripe, PayPal and Razorpay and sends email over SMTP. Owns money, tickets, counters, plans, connections and memberships |
| **Evento app** | Flutter 3.41 (Dart 3.11), Riverpod, go_router | `evento_app/` (`com.evento.app`) | The attendee and host app for **Android, iOS and the Web**: discover, book, tickets, network, matching, messages, feed, hosting tools, plans and organizations |
| **Admin Panel** | Flutter Web, Riverpod, go_router, fl_chart | `evento_admin/` | The operations console: 19 modules from Dashboard to Audit Log, four staff roles |
| **Tools** | Node.js scripts (Firebase Admin SDK) | `tools/` | Create admins (`set_admin.js`), load demo data (`seed_demo.js`), end-to-end tests (`live_test.js`, `admin_smoke.js`), data repair (`reconcile.js`) and deploy scripts |
| **Docs** | Markdown | `docs/` | Screen-flow walkthroughs, the Dusk design system and QA reports |

## Technical requirements

| Requirement | Version |
|---|---|
| **Flutter SDK** | Flutter 3.41+ (Dart `^3.11.1`) |
| **Node.js** | Node.js 22 for Cloud Functions (`"engines": { "node": "22" }`) and the tools |
| **Firebase** | **Blaze (pay-as-you-go) plan**, required for Cloud Functions and the scheduler |
| **Firebase CLI** | 14 or newer |
| **Android** | minSdk 23, Java 17 (compile and target SDK follow your Flutter version) |
| **iOS** | iOS 13.0+, Xcode on a Mac |

Full list: [Requirements](doc:installation/requirements).

## Your own Firebase project

The package is configured for the author's Firebase project **`evento-infidec`**, which runs the live demo. Your installation must use **your own** project: you replace the project ID in `evento_backend/.firebaserc`, regenerate `firebase_options.dart` in both Flutter apps with `flutterfire configure`, replace `google-services.json` and `GoogleService-Info.plist`, map the Hosting targets `app` and `admin` to your own sites, and change a few hard-coded web addresses. Never use the author's project or keys. See [Connect the Code to Your Project](doc:installation/connect-your-project).

## Test mode and what you switch on later

Evento ships with real payment gateways and email wired in, set up with **test** keys, so you can try every flow without moving money. A few integrations are still simulated:

| Area | In the package | To go live |
|---|---|---|
| Payments | **Stripe Checkout**, **PayPal** and **Razorpay** hosted pages with test keys; server-side pricing, verification, webhook and provider refunds. `PAYMENTS_MODE=test` also offers a simulated **Demo card** | Live keys, `PAYMENTS_MODE=live` and live webhooks ([Payment Gateways](doc:admin/payment-gateways)) |
| Plan renewals | Prepaid periods: reminder 3 days before the end, one-tap renewal, automatic move to the free plan | Optional: provider subscriptions for automatic charges |
| Host payouts | `connectPayouts` marks hosts as connected instantly; money settles in your gateway account | Stripe Connect (Express accounts and transfers) |
| Email | SMTP (nodemailer): welcome, booking with QR, receipts, donation, refund and Email campaigns | Your own SMTP account ([Email (SMTP) & Templates](doc:admin/email-smtp)) |
| AI | A built-in template generator writes event drafts, descriptions, intros and Ask AI answers | Set `GEMINI_API_KEY` and redeploy ([AI Features](doc:app/ai-features)) |
| SMS campaigns | Allowances are tracked; SMS is delivered **in-app** only | Add Twilio in `sendCampaign` |
| Push notifications | In-app notification centre (Firestore) | Add Firebase Cloud Messaging ([Push Notifications](doc:app/push-notifications)) |
| Identity verification | Auto-approved on upload | Connect a KYC provider in `submitVerification` |
| Maps | OpenStreetMap tiles, no key | Optional: Google Maps / Places ([Maps & Location](doc:app/maps-location)) |
| Phone, Google and Apple sign-in | Wired in the app (Apple on iOS and macOS by default) | Enable each provider, add your SHA keys and allow your SMS countries in Firebase ([Google, Apple & Phone Sign-in](doc:app/social-login)) |

:::warning Not included in the purchase price
Firebase usage, a payment gateway, an AI API, email and SMS providers, app store accounts and domains are billed by their providers. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

## Use of AI tools

AI coding assistants were used to help write and refactor parts of the source code and this documentation. All code was reviewed, tested and integrated by the author. The in-app AI features work without any AI key (template generator); they use **Google Gemini** only when you add your own `GEMINI_API_KEY`.

## How Evento is put together

Evento has **no server for you to maintain**. Everything runs in one Firebase project that you own.

![Evento architecture](/docs/evento/images/evento-architecture.webp "The Evento app and Admin Panel talk to one Firebase project: Auth, Firestore, Storage, Cloud Functions and Hosting")

- The **Evento app** reads Firestore directly where the [security rules](doc:api/security-rules) allow it (profiles, events, posts, chats). Anything that involves money, inventory, counters or another person goes through a **callable function** via `EventoApi.call(name, data)`. The rules block client writes to orders, tickets, RSVPs, plans, credits, connections and memberships, so these are **server-owned**.
- **Payments** go through `createPayment` and `verifyPayment` (`payments.js`): the server prices the purchase, opens a Stripe, PayPal or Razorpay hosted page and books the order only after the gateway confirms the money. **Email** is sent from Cloud Functions over your SMTP account (`mail.js`).
- The **Admin Panel** never writes Firestore directly. Every change goes through an `admin*` callable that checks the caller's role, validates the input and writes an `adminAudit` entry with actor, target, reason and before/after values.
- **Triggers** in `triggers.js` fan out the feed, keep like and comment counters, update chat last-message and unread counts, maintain the city index and award badges. The `reminders` scheduler runs **every 15 minutes** and sends Network Sync reminders, 1-hour event reminders and scheduled campaigns.
- **Prices** live in `evento_app/lib/core/config/plans.dart` and are mirrored in `functions/src/plans.js`. The server's `quoteOrder` is the source of truth for every total.
- Staff roles are **Firebase Auth custom claims** `{ admin: true, role }` with four roles: `support`, `moderator`, `admin` and `super_admin`. See [Admin API & Roles](doc:api/admin-api).
- Two **Firebase Hosting** sites serve the web app (target `app`) and the Admin Panel (target `admin`).

## Key features

- **Sign-in**: one Sign In | Sign Up card with e-mail and password, mobile number and SMS code (country picker), **Continue with Google** and **Continue with Apple**.
- **Discover**: a redesigned Home with your next event as a ticket (or a Featured carousel), categories, Happening this week, city pages, **Near Me** list and map view, search with **Ask AI**, and a community feed with posts, likes and comments.
- **Events**: paid ticket tiers, free RSVPs, private events with approval, required pre-event questions, multi-day events with an agenda and speakers, recurring events, virtual events and fundraisers with donations.
- **Tickets**: checkout with promo codes and a platform fee, payment through Stripe, PayPal or Razorpay (UPI) on a hosted page, QR tickets, a confirmation email with the QR codes and receipt, cancellations with automatic refunds to the original payment method, feedback after the event.
- **Networking**: connection requests, follows, QR business card exchange, AI matching with swipes, **Network Syncs** (meetups), AI intros and verification badges.
- **Messages**: direct messages, group chats with invite links and event chats.
- **Hosting**: create manually in four steps or **with AI**, manage sales, guests, check-in by QR, promo codes, email/SMS campaigns, co-host roles, approvals and a post-event summary.
- **Plans**: attendee plans (Explorer, Evento Member, Founder Pass), host plans (Community, Growth, Enterprise), credit packs, and **host-sold subscription plans**.
- **Organizations** with members, roles, followers and event proposals.
- **Profile** with stats, achievements, a leaderboard, insights and your QR code.
- **Admin Panel** with 19 modules, four roles, broadcasts and an audit log.
- **Dusk design system**: pastel lilac, peach, mint, butter, sky and blush on deep ink, with Bricolage Grotesque and Plus Jakarta Sans, and a violet-to-magenta "E" logo.

## The recommended path

:::steps
### Read the requirements
Check [Requirements](doc:installation/requirements) and [Third-Party Service Costs](doc:admin/third-party-costs) so every account is ready.

### Create Firebase and connect the code
[Create the Firebase project](doc:installation/firebase-project), then [connect the code to it](doc:installation/connect-your-project).

### Deploy the backend
[Secrets & Environment](doc:installation/environment-configuration) → [Deploy functions, rules and indexes](doc:installation/backend-deploy).

### Publish the web app and Admin Panel
[Build & deploy to Hosting](doc:installation/hosting) → [Create the Super Admin](doc:installation/super-admin) → [Load the demo data](doc:installation/demo-data) → [Setup Guide](doc:installation/setup-guide).

### Re-brand and publish the mobile app
[App Prerequisites](doc:app/prerequisites) → [Android Release & Keystore](doc:app/deployment) → [Google Play](doc:app/play-console) and [iOS Build & App Store](doc:app/ios).
:::

## Where to go next

:::cards
- [Admin Panel Overview](doc:admin/overview) What the Admin Panel manages and how staff roles work.
- [Demo Instructions](doc:admin/demo-instructions) Live demo links, demo logins and a 15-minute tour.
- [Installation Overview](doc:installation/overview) The full install, step by step.
- [FAQs](doc:faqs) Quick answers to common setup questions.
:::
