---
title: Backend Overview
description: How Evento's Firebase backend is organised: Firestore under security rules, 126 Cloud Functions for money, inventory, payments, email and moderation, Storage, Hosting and a scheduler.
---

Evento's backend is **Firebase only**. There is no REST server to host. The Flutter app (Android, iOS, Web) and the Flutter Web Admin Panel talk to Firebase directly through the FlutterFire SDKs. Everything that involves money, inventory, counters, plans, credits, connections, memberships, RSVPs, orders, tickets or staff actions runs in Cloud Functions, and the security rules stop clients from writing those documents themselves.

![Evento Firebase architecture](/docs/evento/images/evento-architecture.webp "The app and the Admin Panel call Cloud Functions and read Firestore under the security rules")

## The building blocks

| Service | What Evento uses it for | Defined in |
|---|---|---|
| **Firebase Authentication** | Attendee and host accounts (e-mail/password, phone, Google, Apple); staff accounts with the custom claims `{ admin: true, role }` | Firebase console, `tools/set_admin.js` |
| **Cloud Firestore** | All data: users, events, orders, tickets, chats, posts, plans, organizations, moderation and the admin audit log | `firestore.rules`, `firestore.indexes.json` |
| **Cloud Storage** | Profile photos, event flyers, post and chat media, organization logos, verification uploads | `storage.rules` |
| **Cloud Functions v2** | 115 callable functions (72 for the app, 43 for the Admin Panel), 1 HTTPS payment webhook, 9 Firestore triggers and 1 scheduled job, on **Node.js 22** in **`asia-south1`** | `evento_backend/functions/` |
| **Secret Manager** | Payment gateway secrets and the SMTP login (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD`) | `functions/src/secrets.js` |
| **Cloud Scheduler** | Runs `reminders` every 15 minutes (UTC) | `functions/src/triggers.js` |
| **Firebase Hosting** | Two targets: `app` (Flutter web app, folder `web_dist`) and `admin` (Admin Panel, folder `admin_dist`) | `firebase.json`, `.firebaserc` |

The Admin Panel hosting target also sends `X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY` and `Referrer-Policy: strict-origin-when-cross-origin` on every response. Both targets rewrite every path to `/index.html` and cache `js`, `css` and `wasm` files for one hour.

## The functions at a glance

| File | Functions | Responsibility |
|---|---|---|
| `users.js` | 13 callables | Profile bootstrap, usernames, connections, follows, views and insights, block, delete account |
| `events.js` | 24 callables | Publish, recurrences, quote, book, RSVP, cancel, promo codes, check-in, donations, analytics, feedback, campaigns, co-host roles, AI drafting and search, host intros |
| `chat.js` | 7 callables | Direct, group and event chats, invite links, leave, manage members |
| `business.js` | 16 callables | Evento plans and credits, payouts (test), host plans and subscriptions, organizations, sharing |
| `matching.js` | 9 callables | Suggestions, swipes, matches, verification, AI intros, Network Syncs |
| `triggers.js` | 9 triggers + `reminders` | Chat summaries and unread counts, feed fan-out, like and comment counters, city index, badges, reminders and scheduled campaigns |
| `admin.js` | 43 callables | The Admin Panel API, guarded by staff role. See [Admin API & Roles](doc:api/admin-api) |
| `payments.js` | 3 callables + `paymentWebhook` | Hosted checkout with Stripe, PayPal and Razorpay: `paymentConfig`, `createPayment`, `verifyPayment`, and the provider webhook. See [Booking & Payment Flow](doc:api/payment-flow) |

`gateways.js` (provider REST clients), `refunds.js` (provider refunds), `mail.js` (SMTP email and templates), `secrets.js` (Secret Manager parameters), `plans.js`, `ai.js`, `matching_core.js` and `common.js` are shared helpers and export no functions. The full list is in the [Cloud Functions Reference](doc:api/cloud-functions).

`functions/index.js` loads the eight modules and exports every value that is a deployable function. Names starting with `_` (shared cores such as `_cancelBookingCore`) are skipped, and a duplicate name stops the deploy with *"Duplicate function name"*.

## How a request flows

| Action | Path |
|---|---|
| Browse events | App → Firestore query on `events` (`status == 'published'`) → rules allow published events |
| Create an event | App writes `events/{id}` with `status: 'draft'` (rules) → `publishEvent` checks plan limits and publishes |
| Buy tickets | App → `quoteOrder` (price) → `createPayment` (server price, hosted page) → provider → `/?evpay=<pid>` → `verifyPayment` → `bookCore` (transaction: order, tickets, inventory, RSVP, stats) → booking email. `paymentWebhook` is the safety net. See [Booking & Payment Flow](doc:api/payment-flow) |
| Free RSVP | App → `setRsvp` → RSVP, free order and ticket |
| Check in | Host scans `evento:ticket:<ticketId>` → `checkIn` → ticket `used`, RSVP `checkedIn` |
| Send a chat message | App writes `chats/{chatId}/messages` (rules) → `onMessageCreated` updates `lastMessage` and `unread` |
| Post to the feed | App writes `posts/{id}` (rules) → `onPostCreated` fans it out to `users/{uid}/feed` |
| Staff action | Admin Panel → `admin*` callable → role check → change → `adminAudit` entry |

## Calling a function

The app calls every function through `EventoApi.call(name, data)` in `evento_app/lib/data/api.dart`; the Admin Panel uses `AdminApi` in `evento_admin/lib/data/api.dart`. Both use `FirebaseFunctions.instanceFor(region: 'asia-south1')` with a 60-second timeout and turn errors into an `ApiException(code, message)`, so the server's message is shown to the user as-is.

On the server, every callable is created with the `onCall` wrapper in `functions/src/common.js`:

```js title="functions/src/common.js"
function onCall(handler, { auth = true, secrets = [], timeoutSeconds = 60, memory = '256MiB' } = {}) {
  const opts = { region: REGION, cors: true, memory, timeoutSeconds };
  if (secrets && secrets.length) opts.secrets = secrets;
  return _onCall(opts, async (req) => {
  if (auth && !req.auth) throw new HttpsError('unauthenticated', 'Please sign in to continue.');
  ...
});
```

Sign-in is required unless a function is created with `{ auth: false }` (only `trackView`, `validatePromo`, `quoteOrder`, `askAiEvents` and `paymentConfig`). Functions that charge, refund or send email declare their Secret Manager secrets through the `secrets` option. Validation errors are thrown as `HttpsError` with a readable message; any other error becomes `internal`.

## Shared helpers (`common.js`)

| Helper | What it does |
|---|---|
| `need(cond, code, message)` / `fail(...)` | Throw an `HttpsError` |
| `mustUser(uid)`, `mustEvent(id)` | Load a profile or event, or fail with *"Your profile is not set up yet."* / *"Event not found."* |
| `isHost(ev, uid)`, `mustHost(ev, uid)` | Caller is `hostId` or in `hostIds`, otherwise *"Only the event host can do this."* |
| `notify(uid, n)` | Writes `users/{uid}/notifications`. Skips the write if the user switched off in-app notifications for that category (`notificationPrefs[category].inApp == false`). A fixed `n.id` writes the notification once |
| `addPoints(uid, pts)` | Increments the networking score `users/{uid}.points` |
| `snippet(user)` | `{ uid, name, photoUrl, username, verified }`, copied into orders, chats, connections and posts |

## Pricing lives in two places

`functions/src/plans.js` mirrors `evento_app/lib/core/config/plans.dart`: plan prices, credit packs, SMS and e-mail allowances, Community plan limits and the attendee ticket fee. The server's `quoteOrder` is the source of truth for totals. **Change both files together**, then redeploy the functions and rebuild the app.

## What is test mode or not wired yet

| Area | As shipped | To go live |
|---|---|---|
| Payments | Real gateways in **test mode**: Stripe Checkout, PayPal (sandbox) and Razorpay Payment Links through `createPayment` / `verifyPayment` / `paymentWebhook`, with provider refunds. `PAYMENTS_MODE=test` also keeps the simulated **Demo card** (`testMode: true` orders). Approval-required events still hold a simulated payment | Live keys, `PAYMENTS_MODE=live`, live webhooks. See [Payment Gateways](doc:admin/payment-gateways) |
| Host payouts | `connectPayouts` marks hosts connected (`payouts.mode: 'test'`); money stays in your gateway account | Stripe Connect (not built) |
| Email | SMTP via nodemailer: welcome, booking with QR, receipts, donation, refund and the campaign **email** channel. See [Email (SMTP) & Templates](doc:admin/email-smtp) | Set your SMTP account |
| SMS campaigns | Allowance and overage are tracked; delivered as in-app notifications (`delivery: 'in_app'`) | Add Twilio or similar in `sendCampaign` |
| Push notifications | In-app notification centre only (Firestore) | Add `firebase_messaging` and FCM tokens, send from `notify()` in `common.js`. See [Push Notifications](doc:app/push-notifications) |
| AI | Deterministic template generator | Set `GEMINI_API_KEY`. See [AI Features (Gemini)](doc:app/ai-features) |
| Identity verification | `submitVerification` auto-approves well-formed submissions | Connect a KYC provider in `submitVerification` |

## Your own project

The package ships configured for the author's project `evento-infidec`. Replace it before you deploy anything:

| Where | What to change |
|---|---|
| `evento_backend/.firebaserc` | `projects.default` and the hosting `targets` (`app`, `admin`) for your project and site IDs |
| `evento_app/lib/firebase_options.dart`, `evento_admin/lib/firebase_options.dart` | Run `flutterfire configure` for your project |
| `functions/src/common.js` | `APP_URL` (event links, email links, fallback payment return URL) |
| `functions/src/payments.js` | The allowed return origins in `returnOrigin` (`https://evento-infidec.web.app`, `https://evento-infidec.firebaseapp.com`) |
| `evento_app/lib/features/payments/payment_flow.dart` | `_hostedAppOrigin`, the web app the payment page returns to on mobile |
| `functions/.env` and Secret Manager | Your own gateway keys and SMTP login. See [Secrets & Environment](doc:installation/environment-configuration) |
| `tools/*.sh` | The hard-coded `--project evento-infidec` |
| `secret/` | Your own service-account key and web config for the Node tools. See [Test & Maintenance Tools](doc:api/tools) |

Keep Firestore in or near `asia-south1`, or change `REGION` in `common.js` and `region` in both `api.dart` files together. See [Connect the Code to Your Project](doc:installation/connect-your-project).

**Next:** [Data Model (Firestore) →](doc:api/data-model)
