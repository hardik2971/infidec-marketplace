---
title: Third-Party Service Costs
description: Evento is a one-time purchase. The external services it runs on or connects to (Firebase, Stripe, PayPal, Razorpay, SMTP email, Gemini, SMS, app stores, a domain) are billed by their providers.
---

Evento is a one-time purchase. The **external services it runs on or connects to are not included** and their costs are **not covered by the purchase price**. Their providers bill you directly. Nothing on this page is charged by Infidec: you open every account in your own name, with your own billing details, so you keep full control.

:::note Prices change
The figures below are typical list prices at the time of writing and are only a guide. Always check the provider's current pricing page for your country and currency before you launch.
:::

## What is required and what is optional

| Service | Needed for | Can you launch without it? |
|---|---|---|
| **Firebase (Blaze plan)** | Backend, database, sign-in, file storage, hosting, Cloud Functions, the 15-minute scheduler | **No**, Evento runs on Firebase |
| **Stripe**, **PayPal** and/or **Razorpay** | Charging real money for tickets, plans, credits, host subscriptions and donations | Only for free events. Test keys cost nothing; live keys charge per transaction. At least one gateway is needed to sell anything |
| **SMTP email account** (Gmail / Google Workspace, or a transactional email service) | Welcome, booking with QR, receipts, donation, refund and campaign emails | Yes, but no email is sent: every attempt is logged as `not-configured` |
| **Google Secret Manager** | Storing the gateway keys and SMTP login | Needed as soon as you deploy the payment and email functions |
| **Google Gemini API** | AI event drafts, descriptions, intros and Ask AI | Yes, a built-in template generator answers instead |
| **SMS provider** (e.g. Twilio) | Delivering host SMS campaigns | Yes, SMS campaigns are delivered in-app until you add one |
| **Stripe Connect** (not built) | Paying hosts out automatically | Yes, host payouts run in test mode; money collected stays in your gateway account and you settle with hosts yourself |
| **Phone sign-in SMS** | Sign-in and sign-up with a mobile number and a 6-digit code | Yes, e-mail sign-in works without it |
| **Domain name** | Your own app and console addresses | Yes, the free `*.web.app` addresses work |
| **Google Play developer account** | Publishing the Android app | Only if you skip Android |
| **Apple Developer Program** | Publishing the iOS app | Only if you skip iOS |
| **Map tiles** | Event maps and Near Me map view | Yes, OpenStreetMap tiles need no key (see the note below) |

## Firebase

Evento needs the **Blaze (pay-as-you-go)** plan because it deploys Cloud Functions (126 in all: 72 app callables, 43 admin callables, a payment webhook, 9 Firestore triggers and a scheduled function) and uses Secret Manager. Blaze still includes the free quota; you pay only above it.

| Product | Free quota (approx.) | What drives the bill |
|---|---|---|
| **Cloud Firestore** | 50,000 reads and 20,000 writes per day, 1 GiB stored | Home and feed loads, event pages, chats, notifications, feed fan-out and counters written by triggers |
| **Cloud Functions** | 2 million invocations per month | Every booking, RSVP, connection, chat action, admin action and trigger. Each function uses 256 MiB memory |
| **Cloud Scheduler** | 3 jobs per billing account free | The `reminders` function (every 15 minutes) uses one job |
| **Authentication** | E-mail/password and social sign-in are free for normal volumes | Phone sign-in sends an SMS per code and is billed per message, by country |
| **Cloud Storage** | About 5 GB stored on the default bucket | Profile photos, event covers, post media, chat media (images and videos up to 25 MB) |
| **Hosting** | 10 GB stored, about 360 MB per day of transfer | The Flutter web app and the Admin Panel |
| **Secret Manager** | A few active secret versions and 10,000 accesses per month | Six secrets; each function instance reads the ones it declares when it starts. Usually a few cents a month at most |

Cloud Functions also use **Cloud Build** and **Artifact Registry** when you deploy. With over a hundred functions, old container images build up quickly; accept the clean-up policy Firebase offers on the first deploy.

:::warning Set a budget alert on day one
In Google Cloud Console → **Billing → Budgets & alerts**, create a monthly budget with alerts at 50 %, 90 % and 100 %. Alerts do not stop spending, but they warn you quickly if something is wrong.
:::

## Payment gateways

Evento takes payments through **Stripe Checkout**, **PayPal** and **Razorpay Payment Links** ([Payment Gateways](doc:admin/payment-gateways)). Test keys and sandbox accounts are free. With live keys, each provider charges **per successful transaction**, usually a percentage of the amount plus a small fixed fee, with different rates for international cards, currency conversion, wallets and UPI. There is no monthly fee for the standard plans. Check the current pricing page of each provider for your country; rates differ a lot between regions.

| Provider | What to check |
|---|---|
| Stripe | Card rate for your country, international card and currency conversion surcharges, dispute fee |
| PayPal | Checkout rate, cross-border fee, fixed fee per currency |
| Razorpay | Domestic rate for UPI, cards and netbanking; international card rate |

Refunds: providers generally do **not** return their original processing fee when you refund, so every cancelled booking costs you that fee. Evento's own **platform fee** on paid tickets (10 % + $0.99 for Explorer, 8 % + $0.99 for Evento Member, 6 % + $0.99 for Founder Pass) is revenue for you, not a cost. Host payouts are not automated (they need Stripe Connect, which has its own fees).

## Email (SMTP)

Evento sends email through any SMTP account ([Email (SMTP) & Templates](doc:admin/email-smtp)):

| Option | Cost | Limits |
|---|---|---|
| Gmail with an app password | Free | About **500 recipients a day**; fine for testing and small events |
| Google Workspace mailbox | Per-user monthly subscription | About 2,000 messages a day per user |
| Transactional email service (SMTP relay) | Free tiers, then billed per thousand emails | Much higher volumes, better deliverability, your own domain with SPF/DKIM |

Booking, receipt and refund emails are one per order; email **campaigns** are one per recipient, so they drive volume.

## Google Gemini (optional)

Without a key, AI features use a deterministic template generator and cost nothing. With `GEMINI_API_KEY` set, `generateEventDraft`, `generateDescription`, `askAiEvents` and `aiIntro` call the Gemini API (default model `gemini-2.0-flash`). Google bills per token above the free tier; a short draft or intro uses very few tokens. See [AI Features (Gemini)](doc:app/ai-features).

## Email and SMS campaigns

Hosts get monthly allowances by plan (Growth: 25,000 e-mails and 5,000 SMS; Enterprise: 50,000 and 10,000) and can buy packs. **Email** campaigns go out through your SMTP account, so make sure its daily limit and price fit these allowances (a free Gmail account cannot send 25,000 emails a month). **SMS** campaigns are delivered in-app until you connect Twilio or similar in `sendCampaign`, which bills per message. Make sure the prices you charge hosts for packs cover your provider costs.

## Maps

Event maps and the Near Me map use **OpenStreetMap** tiles from `tile.openstreetmap.org`, with no API key and no bill. The OpenStreetMap tile servers have a fair-use policy and are not meant for heavy commercial traffic. For a busy installation, switch to a commercial tile provider or Google Maps, which are billed per map load. See [Maps & Location](doc:app/maps-location).

## Google Play

A one-time **US$25** registration fee per developer account. New personal accounts must run a closed test with a minimum number of testers for a set period before production access; check the current rule in the Play Console. See [Google Play Listing & Review](doc:app/play-console).

## Apple App Store

The **Apple Developer Program** costs **US$99 per year** (or the local equivalent), and you need a **Mac** with Xcode to build and upload the iOS app. See [iOS Build & App Store](doc:app/ios).

## Domain name

A `.com` domain typically costs roughly US$10–20 per year from any registrar. Firebase Hosting provides the **SSL certificate free** for custom domains. See [Custom Domains & SSL](doc:installation/domains).

**Next:** [Installation Overview →](doc:installation/overview)
