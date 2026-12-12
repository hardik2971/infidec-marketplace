---
title: Test & Maintenance Tools
description: The Node scripts in tools/ for seeding demo data, granting staff roles, live end-to-end tests, payment and email tests, repairing counters, cleanup, batched deploys and a local static server.
---

The `tools/` folder holds Node.js scripts that work on your Firebase project with the **Admin SDK**, so they bypass the security rules. Several of them also sign in as test users and call your deployed functions, so they exercise the real API. Read what each one touches before you run it against a project with real users.

## Before you run any script

:::steps
### 1. Install the dependencies
```bash title="Terminal"
cd tools && npm install
```
This installs `firebase-admin`, `google-auth-library`, `sharp` and (dev) `playwright`.

### 2. Create your own service-account key
In the Firebase console open **Project settings → Service accounts → Generate new private key** for **your** project. Save the file as `secret/evento-infidec-firebase.json` at the repository root, or change that path at the top of each script and in `tools/fb.js`. The scripts use the project in that key.

### 3. Add your web config
`seed_demo.js`, `live_test.js` and `admin_smoke.js` also read `secret/web-config.json` for your project's web `apiKey` and `projectId` (from **Project settings → Your apps → Web app**). They use it to sign in through the Auth REST API and to call `https://asia-south1-<projectId>.cloudfunctions.net/<function>`.

### 4. Optional: `secret/.env` for the payment and email tests
`payments_smoke.js` and `mail_test.js` read gateway keys and SMTP settings from `secret/.env` (same names as in [Secrets & Environment](doc:installation/environment-configuration), for example `STRIPE_SECRET_KEY=sk_test_...`, `RAZORPAY_KEY_ID=rzp_test_...`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`). Create this file yourself with **test** keys. It is git-ignored with the rest of `secret/`; the scripts read it in-process and never print the values.

### 5. Deploy the backend first
The seed and test scripts call your deployed functions. Deploy functions, rules and indexes before you run them. See [Deploy Functions, Rules & Indexes](doc:installation/backend-deploy).
:::

:::danger Keep the key out of git
The service-account key gives full admin access to your project. Keep `secret/` in `.gitignore` (it already is), never commit it, never put it in the app or the Admin Panel, and never paste it anywhere. If it leaks, delete the key in the Google Cloud console and create a new one.
:::

## Scripts at a glance

| Script | Usage | Touches | Safe on a live project? |
|---|---|---|---|
| `seed_demo.js` | `node tools/seed_demo.js [--clean]` | Creates 21 demo accounts and everything around them | Yes; adds demo data only, `--clean` removes only what it created |
| `seed.js` | `node tools/seed.js [--clean]` | Smaller legacy dataset (`seed: true`) used by the tests | Yes; same pattern |
| `set_admin.js` | see below | Auth custom claims, `users.adminRole`, `adminAudit` | Yes |
| `live_test.js` | `node tools/live_test.js [--clean]` | Bookings, chats, posts on its own test event | Yes; test data tagged `liveTest` |
| `plans_test.js` | `node tools/plans_test.js` | Two throwaway accounts, one event, one host plan; removed at the end. Its lifecycle step also processes plans that are due | Staging or demo project |
| `admin_smoke.js` | `node tools/admin_smoke.js` | Throwaway accounts and fixtures it removes again | Yes |
| `admin_tour.js` | `node tools/admin_tour.js [baseUrl]` | Screenshots; fixtures tagged `adminTour` | Yes |
| `admin_cleanup.js` | `node tools/admin_cleanup.js [--apply]` | Leftovers of the two admin scripts | Yes; dry run by default |
| `payments_smoke.js` | `node tools/payments_smoke.js [--no-ui]` | Test-mode payments on one demo event as `qa.tester`, cleaned up at the end | Test keys only |
| `mail_test.js` | `node tools/mail_test.js [--dry]` | Sends one email per template to your own inbox | Yes |
| `reconcile.js` | `node tools/reconcile.js [--dry]` | Counters, points, duplicate badge notifications | Yes; recomputes from source data |
| `cleanup_demo_noise.js` | `node tools/cleanup_demo_noise.js [--apply]` | QA posts and events, legacy seed event times | Author's dataset only; dry run by default |
| `deploy_*.sh`, `serve.js` | see below | Builds and Hosting / Functions deploys | Yes |

## `seed_demo.js`: demo data

Builds the full demo dataset: 21 US-based accounts (hosts `ava.host`, `marcus.host`, `priya.host`, attendee `leo.demo` and 17 more `@example.com` attendees), 10 AI events (`demo_evt_*`), the organization `demo_org_baaic`, the host plan `demo_plan_insider`, and the activity around them.

- Accounts and profiles are written with the Admin SDK (`demo: true`). **Everything else is done as each signed-in user** through the same callables and Firestore REST writes the app uses: `publishEvent`, `quoteOrder`/`bookEvent` (simulated **Demo card** checkout, so `PAYMENTS_MODE` must be `test` while you seed), `setRsvp`, `reviewRsvp`, `checkIn`, `submitFeedback`, `cancelBooking`, `donate`, `sendCampaign`, roles, connections, follows, org calls, `subscribeHostPlan`, chats, posts, likes and comments. So stats, inventory, notifications, feeds and badges stay consistent.
- **Idempotent**: run it again to top up anything missing. A full run takes about 6 minutes.
- Event dates are relative to the day you seed (2 past, 3 this week, the rest over 7 weeks); orders, RSVPs and check-ins are backdated.
- Every account's password is `Evento@2026`. It does **not** create staff accounts: use `set_admin.js --create`.
- `--clean` removes everything it created, accounts included.

Afterwards, `node tools/reconcile.js --dry` should report *0 change(s)*. See [Load the Demo Data](doc:installation/demo-data).

## `set_admin.js`: staff roles

```bash title="Terminal"
node tools/set_admin.js you@yourdomain.com super_admin                       # grant or change a role
node tools/set_admin.js ops@yourdomain.com moderator --create --name "Mia"   # create the Auth account first
node tools/set_admin.js ops@yourdomain.com --revoke                          # remove console access
node tools/set_admin.js admin.ops@example.com super_admin --demo             # read-only demo account
node tools/set_admin.js --list                                               # list staff accounts
```

Roles: `super_admin`, `admin`, `moderator`, `support`. It sets the claims `{ admin: true, role }`, copies the role to `users/{uid}.adminRole` if the person has an app profile, and writes an `adminAudit` entry with the actor `tools/set_admin.js`. With `--create` the password comes from the `EVENTO_ADMIN_PASSWORD` environment variable, or **`Evento@2026`** if it is not set, so always set your own:

```bash title="Terminal"
EVENTO_ADMIN_PASSWORD='a-long-unique-password' node tools/set_admin.js you@yourdomain.com super_admin --create --name "Your Name"
```

The person must sign out and in again to pick up a change. See [Create the Super Admin](doc:installation/super-admin) and [Admin API & Roles](doc:api/admin-api).

## `live_test.js`: end-to-end test

Signs in as the `seed.js` accounts (`qa.tester`, `maya.host`, `jordan.lee`, so run `node tools/seed.js` first), writes through the **Firestore REST API** so the security rules apply, calls the deployed callables, and checks the results with the Admin SDK. Its 40 steps cover:

- **Rules:** a user cannot raise their own credits or plan, cannot create orders or tickets, must create events as drafts, cannot read other people's tickets or chats, cannot fake a like count; a host can list their own events.
- **Money:** a promo quote, an invalid promo, a paid booking, an idempotent resubmission, the 2-minute duplicate guard, check-in and duplicate scan, cancelling one order of several, a full cancel with stats restored.
- **Flows:** create and publish "Evento Live Test Meetup" (`live_test_meetup`), a free RSVP, analytics, a connection, a chat message and its trigger, a post with like and comment counters, a Founder Pass purchase and cancel, the AI draft and Ask AI.

Results are printed as PASS/FAIL and saved to `tools/live_test_results.json`. `--clean` removes the test event and everything tagged `liveTest: true`. Its bookings use the simulated checkout (`bookEvent` without a gateway), so it needs `PAYMENTS_MODE=test` and nothing is charged. The real gateways are tested by `payments_smoke.js`.

## `plans_test.js`: prepaid plans

Creates two throwaway accounts (`plans.test.a@example.com`, `plans.test.b@example.com`) and runs 12 checks against your deployed functions: an expired Growth plan cannot publish paid tickets and a running one can; AI intros follow the plan's monthly allowance, then purchased credits; renewing extends the plan from its end date; the reminder is sent once; an ended plan returns to the free tier; and an ended paid host-plan subscription becomes `expired`. It needs `PAYMENTS_MODE=test`, removes everything it creates and saves `tools/plans_test_results.json`.

## `payments_smoke.js`: payment gateways (test mode)

Runs against your deployed backend as `qa.tester@example.com` (from `seed.js`) on the demo event `demo_evt_health_nyc` (from `seed_demo.js`):

1. `paymentConfig` lists Stripe and PayPal in USD, and reports Razorpay as unavailable while it charges INR without an FX rate.
2. `createPayment` prices on the server (a fake client amount is ignored) and returns hosted checkout URLs for Stripe and PayPal; `verifyPayment` reports `pending`, and cancelling works.
3. Stripe end to end: buys a ticket, pays Stripe Checkout with the test card `4242 4242 4242 4242` in headless Chromium, `verifyPayment` fulfils (verifying again returns the same order), then `cancelBooking` refunds at Stripe and stats, inventory and points are restored.
4. Razorpay module locally (INR): a payment link is created, read and cancelled (skipped without Razorpay keys).
5. `paymentWebhook`: a bad Stripe signature gets 400, an unknown `pid` is ignored, and Stripe delivered the real event.

`--no-ui` skips the Playwright step. Everything it creates is removed at the end. Results go to `tools/payments_smoke_results.json`. Use **test keys only**: it makes real gateway calls. Its function URL comes from `secret/web-config.json`; the default `returnBase` is the author's app URL, so set `EVENTO_BASE` to your own app origin.

`docs/qa/scripts/payments_e2e.js` does the same purchase through the app UI on a local web build (`EVENTO_BASE=http://localhost:8123 node docs/qa/scripts/payments_e2e.js`): `leo.demo` buys a ticket with Stripe Checkout, returns through `/?evpay` → `/pay/return`, opens the ticket and Payment History, then cancels the booking and checks the Stripe refund. Screenshots go to `docs/qa/payments/`.

## `mail_test.js`: email templates

Sends **one real message of each template** (welcome, booking, receipt, plan notice, donation, refund, campaign) through your SMTP account, redirected to your own sender address (`TEST_EMAIL_TO` is set to `MAIL_FROM_ADDRESS`), so nobody else receives anything. It loads `functions/src/mail.js` directly, so it tests the same templates and the same port and TLS handling as the deployed functions. `--dry` only renders HTML previews to `docs/qa/payments/mail_*.html`. See [Email (SMTP) & Templates](doc:admin/email-smtp).

## `admin_smoke.js` and `admin_tour.js`: Admin Panel tests

`admin_smoke.js` creates a throwaway super admin (`admin.smoke.ops@example.com` with a random password) and calls **every admin callable** over HTTPS, including validation errors and denials for a normal user (`qa.tester`) and a support-role user. It changes only data it creates: throwaway `admin.smoke.*` accounts, the "Admin Smoke Test Event" (`admin_smoke_event`) and fixtures tagged `adminSmoke`, all removed at the end. If `admin.ops@example.com` is a read-only demo account (`--demo`), it also checks that its reads work and its changes are refused. The test broadcast goes to one throwaway account, and `config/app` is restored after its round-trip test. The `adminAudit` entries it writes stay in the log. Results: `tools/admin_smoke_results.json`.

`admin_tour.js` drives the deployed console in Chromium (Playwright, 1440×900) and saves screenshots to `docs/qa/admin/`. Pass your console URL as the first argument; it defaults to the author's. Its fixtures are tagged `adminTour` and removed at the end.

If either script is interrupted, run `node tools/admin_cleanup.js` (dry run) and then `--apply`. It removes only their accounts (`admin.smoke.*`, `admin.tour.*`), fixed fixture IDs, documents tagged `adminSmoke`/`adminTour` and their test broadcasts.

## `reconcile.js`: repair counters

Recomputes the denormalised counters from the source documents:

| Counter | Source |
|---|---|
| `events.stats.going`, `checkins` | RSVPs with `status: 'going'` (and `checkedIn`) |
| `events.stats.ticketsSold`, `revenue`, `tickets[].sold` | Paid ticket orders (held orders still reserve `sold`) |
| `users.stats.connections`, `attended`, `hosted` | Connected connections, checked-in RSVPs, published/cancelled events hosted |
| `users.points` | 50 × first-published events + 10 × paid ticket orders (not host-added) + 2 × posts + 5 × connections |
| Achievement notifications | Duplicates of the same badge are deleted |

```bash title="Terminal"
node tools/reconcile.js --dry   # report drift only
node tools/reconcile.js         # fix it
```

It reads every event, order and user, so on a large project run it off-peak. `eventAnalytics` also self-heals one event's stats whenever a host opens its analytics.

## `cleanup_demo_noise.js`

Written for the author's own project: it deletes posts with a QA marker or tagged `liveTest`/`adminSmoke`, deletes events whose title starts with "QA " (never `demo_` or `seed_` events) with their orders, tickets and event chat, and shifts legacy `seed: true` event times by +10.5 hours once (`tzFixed: true`). A fresh install does not need it. It is a dry run unless you pass `--apply`; run `node tools/reconcile.js` afterwards.

## Deploy scripts

All of them hard-code `--project evento-infidec`. **Replace it with your project ID** (or your alias in `.firebaserc`) before the first run.

| Script | What it does |
|---|---|
| `bash tools/deploy_web.sh` | `flutter build web --release` in `evento_app`, copies the build to `evento_backend/web_dist`, deploys Hosting target `app` |
| `bash tools/deploy_admin.sh` | `flutter pub get` and `flutter build web --release` in `evento_admin`, copies to `admin_dist`, deploys Hosting target `admin` |
| `bash tools/deploy_batches.sh` | Deploys the functions listed in `tools/fn_list.txt` in batches of 15 (`BATCH` to change), waiting 75 s between batches to stay under the per-minute quota |
| `bash tools/deploy_admin_functions.sh [fn …]` | Deploys all `admin*` callables (or the ones you name) in batches of 15, retrying a batch once after a 429 / quota error |

:::warning `fn_list.txt` is not the full list
The shipped `fn_list.txt` holds 78 app functions. It does not include `getMyFeedback`, the payment functions (`paymentConfig`, `createPayment`, `verifyPayment`, `paymentWebhook`) or any `admin*` callable. Regenerate it from the code before using `deploy_batches.sh` (see [Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)), or run `firebase deploy --only functions` (retry if you hit a quota error). After adding a function, add it to `fn_list.txt`.
:::

## `serve.js`: local static server

```bash title="Terminal"
node tools/serve.js evento_app/build/web 8080
```

Serves a Flutter web build at `http://localhost:<port>`, falls back to `index.html` for every route (so deep links work), sends `Cache-Control: no-store`, and refuses paths outside the folder. Use it to check a release build before deploying. See [Localhost Setup](doc:installation/localhost-setup).

## Project setup helpers

`setup_auth.js` (enables e-mail and phone sign-in with a test number), `setup_apps.js` and `probe.js` (Firebase app registration and inspection through `tools/fb.js`), `gen_icons.js` (launcher icons from `evento_app/assets/brand/evento_icon.svg`) and `fix_ios_opts.js` (copies iOS values from `GoogleService-Info.plist` into `firebase_options.dart`) were used to set up the author's project. You can do the same in the Firebase console and with `flutterfire configure`.

**Next:** [Changelog →](doc:changelog)
