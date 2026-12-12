---
title: Deploy Functions, Rules & Indexes
description: Install the Cloud Functions dependencies and deploy Evento's Firestore rules, 38 indexes, Storage rules and 126 functions (including the payment and email functions and their secrets) to your project, in batches to avoid the deploy quota.
---

With the project connected, deploy the backend from `evento_backend/`. Everything here is declared in `evento_backend/firebase.json`.

## 1. Install the function dependencies

```bash title="Terminal"
cd evento_backend/functions
npm install
cd ..
```

The functions are plain JavaScript (CommonJS), so there is **no build step**. Dependencies: `firebase-admin`, `firebase-functions` (v2 API), `nodemailer` (SMTP email) and `qrcode` (ticket QR codes in the booking email). The payment gateways are called over REST with Node's built-in `fetch`, so there is no Stripe, PayPal or Razorpay SDK to install. `index.js` loads every module in `src/` and exports each function; names that start with `_` are internal helpers and are not deployed.

Quick check that the code loads:

```bash title="Terminal"
node -e "console.log(Object.keys(require('./functions/index.js')).length + ' functions')"
```

## 2. Deploy the security rules and indexes

```bash title="Terminal"
firebase deploy --only firestore:rules,firestore:indexes,storage --project your-firebase-project-id
```

| File | What it does |
|---|---|
| `firestore.rules` | Server-owned data: clients cannot write orders, tickets, RSVPs, plans, credits, connections, memberships or counters. Users edit only their own profile fields; hosts edit their own events (but not admin fields such as `featured`); chat members post messages unless the chat is locked; staff with the `admin` claim can read `adminAudit`, `broadcasts`, `verifications` and `adminInvites`. See [Security Rules](doc:api/security-rules) |
| `firestore.indexes.json` | **38** composite indexes for the event, feed, order, ticket, chat and admin queries |
| `storage.rules` | Signed-in users upload images and videos under 25 MB to their own areas (`users/`, `posts/`, `events/`, `chats/`, `orgs/`); media is readable by link, chat media only by signed-in users, and `verification/` uploads only by staff |

Deploy the rules **before** you open the app. Without them, Firestore's production-mode default denies every request. Indexes take a few minutes to build; until they are ready, some lists show an empty state or an index error in the browser console.

## 3. Store the secrets and `functions/.env`

Before the first functions deploy, create the six Secret Manager secrets (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD`) and copy `functions/.env.example` to `functions/.env`. Every function that charges, refunds or sends email declares these secrets, and a deploy fails if a declared secret does not exist. Use a blank value for a provider you do not use. See [Secrets & Environment](doc:installation/environment-configuration).

```bash title="Terminal"
firebase functions:secrets:set STRIPE_SECRET_KEY --data-file ./stripe_key.txt --project your-firebase-project-id
# …repeat for the other five, then:
cp functions/.env.example functions/.env
```

The first `secrets:set` enables the **Secret Manager API** (billing must be on, which the Blaze plan already requires). The deploy grants the functions' service account access to the secrets it declares.

## 4. Deploy the functions

Evento has **126** functions:

| Module | Functions |
|---|---|
| `users.js` (13) | `bootstrapUser`, usernames, contact details, connections, follows, `trackView`, `profileInsights`, `blockUser`, `deleteAccount` |
| `events.js` (24) | `publishEvent`, recurrences, `quoteOrder`, `bookEvent`, `setRsvp`, `cancelBooking`, `reviewRsvp`, `checkIn`, `donate`, `eventAnalytics`, feedback, `sendCampaign`, co-host roles, AI drafting and Ask AI, host intros |
| `matching.js` (9) | `matchSuggestions`, `swipe`, `rewindSwipe`, `aiIntro`, `submitVerification`, Network Syncs |
| `chat.js` (7) | Direct, group and event chats, invite links |
| `business.js` (16) | Evento plans, credits, payouts (test), host plans and subscriptions, organizations, sharing |
| `admin.js` (43) | Every `admin*` callable used by the Admin Panel |
| `payments.js` (4) | `paymentConfig`, `createPayment`, `verifyPayment` and the HTTPS endpoint `paymentWebhook` |
| `triggers.js` (10) | 9 Firestore triggers (messages, posts, likes, comments, events, users) and the `reminders` scheduler (every 15 minutes, UTC) |

All run in **`asia-south1`** with **256 MiB** memory and CORS enabled (`onCall()` in `src/common.js`), on runtime **Node.js 22** (`firebase.json` → `"runtime": "nodejs22"`). The timeout is 60 seconds, except `verifyPayment`, `paymentWebhook`, `cancelBooking` and `adminRefundOrder` (120 s) and `cancelEvent`, `adminUpdateEvent`, `sendCampaign` and `reminders` (300 s).

These functions declare secrets and must be redeployed after you change a secret value: `paymentConfig`, `createPayment`, `verifyPayment`, `paymentWebhook`, `cancelEvent`, `cancelBooking`, `adminRefundOrder`, `adminUpdateEvent` (payment and SMTP secrets) and `bootstrapUser`, `bookEvent`, `setRsvp`, `donate`, `sendCampaign`, `purchasePlan`, `buyCredits`, `subscribeHostPlan`, `reminders` (SMTP secrets). A change to `functions/.env` also needs a redeploy of the functions that read it:

```bash title="Terminal"
firebase deploy --only functions:paymentConfig,functions:createPayment,functions:verifyPayment,functions:paymentWebhook,functions:cancelEvent,functions:cancelBooking,functions:adminRefundOrder,functions:adminUpdateEvent --project your-firebase-project-id
firebase deploy --only functions:bootstrapUser,functions:bookEvent,functions:setRsvp,functions:donate,functions:sendCampaign,functions:purchasePlan,functions:buyCredits,functions:subscribeHostPlan,functions:reminders --project your-firebase-project-id
```

`paymentWebhook` is a public HTTPS endpoint at `https://asia-south1-your-firebase-project-id.cloudfunctions.net/paymentWebhook`. Register it with each provider as described in [Payment Gateways](doc:admin/payment-gateways).

### The deploy quota

Creating over a hundred functions at once runs into Google's **per-minute deploy quota** (*"HTTP Error: 429, Quota exceeded for quota metric 'Per project mutation requests'"*). The Firebase CLI waits and retries by itself, so the simplest first install is one command:

```bash title="Terminal"
firebase deploy --only functions --project your-firebase-project-id
```

It can take 15–30 minutes. If it ends with a list of failed functions, run the same command again; only the missing ones are created.

### Optional: deploy in batches of 15

The Bash scripts in `tools/` deploy in batches with a pause in between, which avoids most 429 errors:

:::warning The shipped `fn_list.txt` is incomplete
`tools/deploy_batches.sh` reads the function names from `tools/fn_list.txt`. If your copy has that file, it predates the Admin Panel and the payment gateways: it omits `getMyFeedback`, `paymentConfig`, `createPayment`, `verifyPayment`, `paymentWebhook` and **every** `admin*` callable. Regenerate it as shown below, or deploy the admin callables afterwards with `tools/deploy_admin_functions.sh`.
:::

:::steps
### Point the scripts at your project
In `tools/deploy_batches.sh` and `tools/deploy_admin_functions.sh`, change `--project evento-infidec` to `--project your-firebase-project-id`. Both scripts hard-code it.

### Write the function list
Generate `tools/fn_list.txt` (git-ignored) from the code so it lists all 126 functions:

```bash title="Terminal"
cd evento_backend
node -e "console.log(Object.keys(require('./functions/index.js')).join(' '))" > ../tools/fn_list.txt
```

### Deploy in batches
```bash title="Terminal"
cd ..
bash tools/deploy_batches.sh
```
The script deploys 15 functions at a time and waits 75 seconds between batches. With 126 functions, expect about 15 minutes. It prints `ALLDONE` at the end.
:::

To deploy only the admin callables later, use `bash tools/deploy_admin_functions.sh` (all `admin*` functions) or `bash tools/deploy_admin_functions.sh adminSendBroadcast adminUpdateConfig` (just these). To deploy a few functions by hand:

```bash title="Terminal"
firebase deploy --only functions:bookEvent,functions:quoteOrder --project your-firebase-project-id
```

On Windows without Bash, use the single `firebase deploy --only functions` command above. Every function and its options are listed in the [Cloud Functions Reference](doc:api/cloud-functions); the scripts are described in [Test & Maintenance Tools](doc:api/tools).

The first deploy asks to enable APIs (Cloud Functions, Cloud Build, Artifact Registry, Eventarc, Cloud Run, Cloud Scheduler, Pub/Sub); answer **yes**. Accept the clean-up policy for old container images.

:::note Deploy functions from your own computer
Use your own `firebase login`. If `GOOGLE_APPLICATION_CREDENTIALS` points at a service account in your shell, unset it first so the CLI uses your login. The service-account key in `secret/` is only for the Node scripts.
:::

## Everything in one command

Once the functions exist, later updates are small and fit within the quota:

```bash title="Terminal"
firebase deploy --only functions,firestore:rules,firestore:indexes,storage --project your-firebase-project-id
```

## Check the deploy

```bash title="Terminal"
firebase functions:list --project your-firebase-project-id
firebase functions:log --project your-firebase-project-id
```

You should see 126 functions in `asia-south1`. In the console, **Firestore → Rules** and **Storage → Rules** show the new rules with today's date, and **Firestore → Indexes** lists the composite indexes as *Enabled* once they are built.

:::tip Run the end-to-end test
After [loading the seed accounts](doc:installation/demo-data), `node tools/live_test.js` checks rules, pricing, booking, check-in, refunds, connections, chat, feed triggers, plans and AI against your deployed backend. With test keys in place, `node tools/payments_smoke.js` tests the gateways end to end and `node tools/mail_test.js` sends one email of each template to your own inbox ([Test & Maintenance Tools](doc:api/tools)). See [Testing, Backups & Monitoring](doc:installation/backups).
:::

**Next:** [Build & Deploy to Hosting →](doc:installation/hosting)
