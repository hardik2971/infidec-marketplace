---
title: Payment Gateways
description: Connect Stripe, PayPal and Razorpay to Evento with Secret Manager and functions/.env, register the webhook, test with sandbox cards and switch to live mode.
---

Evento takes real payments through three hosted checkout pages: **Stripe Checkout**, **PayPal** (Orders v2) and **Razorpay Payment Links**. The app never sees a card number or a secret key. Cloud Functions price every purchase, open the provider's page and check the result with the provider before they write an order. The package is set up with **test keys**, so no real money moves until you add live keys.

![Evento architecture](/docs/evento/images/evento-architecture.webp "Gateways and SMTP are connected from Cloud Functions; payouts, push, AI and KYC are still to connect")

## How payments work

The same flow handles all five kinds of purchase: event **tickets**, **donations**, Evento **plans**, **credit** packs and **host-plan** subscriptions.

:::steps
### The app asks for a payment
The attendee picks a method (**Card**, **PayPal** or **UPI**) and taps **Continue to pay $…**. The app calls `createPayment({ purpose, provider, … })`. The server works out the price itself (the same quote as `quoteOrder`, or the plan, pack or host-plan price), runs the usual checks, writes `payments/{pid}` with `status: 'pending'` and returns the provider's hosted page URL.

### The buyer pays on the provider's page
On the web the tab goes to Stripe, PayPal or Razorpay. On Android and iOS the page opens in the browser and the app shows **Waiting for payment…**.

### The provider sends the buyer back
The return address is `<your app>/?evpay=<pid>`. The app routes it to `/pay/return`, which calls `verifyPayment`.

### The server confirms and fulfils once
`verifyPayment` asks the provider for the payment (and captures PayPal orders), checks that the amount and currency match what it priced, and then runs the normal booking code once: `bookCore`, `donateCore`, `purchasePlanCore`, `buyCreditsCore` or `subscribeCore`. The order is written with `testMode: false` and a `payment` block (provider, transaction ID, card brand and last 4 digits). The receipt email goes out.

### The webhook is a safety net
If the buyer closes the browser before returning, `paymentWebhook` gets the provider's event and runs the same check. It always asks the provider again, so a forged webhook cannot create an order.
:::

If the purchase can't be completed after the money was taken (the last ticket sold, the price changed, the event was cancelled, the buyer already has the plan), the server **refunds the payment automatically** and the app says so. Cancellations and admin refunds also go back through the provider. See [Booking & Payment Flow](doc:api/payment-flow) for every step and field.

![Payment method picker](/docs/evento/images/app-pay-methods.webp "Checkout with Card (Stripe), PayPal and the Demo card in test mode")
![Stripe Checkout](/docs/evento/images/app-stripe-checkout.webp "Stripe Checkout in sandbox mode")
![Payment Success](/docs/evento/images/app-pay-success.webp "Back in the app: Booking Confirmed!")

## Test mode and live mode

Two separate things decide whether money is real:

| Setting | Values | Effect |
|---|---|---|
| The provider keys | Stripe: a test (`sk_test_…`) or live secret key. PayPal: `PAYPAL_ENV=sandbox` / `live`. Razorpay: `rzp_test_…` / `rzp_live_…` key ID | Test keys charge nothing. The order, the receipt and the email say *(test mode)* |
| `PAYMENTS_MODE` in `functions/.env` | `test` (default) or `live` | `test` also offers the simulated **Demo card**, which writes orders with `testMode: true` without contacting any provider. `live` hides it and the server refuses every paid order that does not come through a gateway |

:::warning Keep PAYMENTS_MODE=test while you seed or run demos
`tools/seed_demo.js`, `tools/live_test.js` and the demo accounts use the simulated checkout. With `PAYMENTS_MODE=live` they fail with *"Choose a payment method to continue."* Switch to `live` only on the production project.
:::

What is still simulated in this release:

- **Events that need approval.** The request screen uses the Demo card checkout and holds the payment in Firestore; the card is never authorised (manual capture is not built). With `PAYMENTS_MODE=live`, paid tickets on approval events cannot be booked.
- **Host payouts.** `connectPayouts` only marks the host as connected (`payouts.mode: 'test'`). Ticket money settles in **your** Stripe, PayPal or Razorpay account; paying hosts out (Stripe Connect) is a separate project. See [Hosts & Payouts](doc:admin/hosts).

Plans and host-plan subscriptions are **prepaid**: one payment covers one period. The person is reminded 3 days before it ends and renews with a new payment; otherwise the plan ends on time. Nothing is charged automatically ([Renewals and expiry](doc:guide/plans-credits#renewals-and-expiry)).

## Before you start

- The **Blaze** plan on your Firebase project and the **Secret Manager API** enabled (the CLI offers to enable it the first time you set a secret).
- Firebase CLI signed in to your project, and the backend deployed once ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).
- Your own web app address. The return page must be on your domain, so change these constants first:

| File | Constant | Set it to |
|---|---|---|
| `evento_backend/functions/src/payments.js` | `returnOrigin()` allowlist: `https://evento-infidec.web.app`, `https://evento-infidec.firebaseapp.com` | Your Hosting URLs and custom domain (localhost stays allowed) |
| `evento_backend/functions/src/common.js` | `APP_URL` | Your web app URL (fallback return address and email links) |
| `evento_app/lib/features/payments/payment_flow.dart` | `_hostedAppOrigin` | Your web app URL. Android and iOS return there after paying |

A return address outside the allowlist is replaced with `APP_URL`, so a mistake sends buyers to the wrong site rather than failing.

## Store a secret

Secret values go into **Google Secret Manager**. Pass them with `--data-file` so they never appear in your shell history. Every example uses `your-project-id`.

```bash title="Terminal (bash)"
cd evento_backend
printf '%s' 'sk_test_...' | firebase functions:secrets:set STRIPE_SECRET_KEY --data-file=- --project your-project-id
```

```powershell title="Terminal (PowerShell)"
Set-Content -NoNewline -Path key.txt -Value 'sk_test_...'
firebase functions:secrets:set STRIPE_SECRET_KEY --data-file=key.txt --project your-project-id
Remove-Item key.txt
```

The functions declare six secrets: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET`, `MAIL_USERNAME` and `MAIL_PASSWORD`. **All six must exist before you deploy**, even for a provider you don't use. Every value is trimmed, so set an unused one to a blank line and the provider stays switched off:

```bash title="Terminal"
echo "" | firebase functions:secrets:set RAZORPAY_KEY_SECRET --data-file=- --project your-project-id
```

Non-secret settings go in `evento_backend/functions/.env` (git-ignored). Copy `functions/.env.example` to `functions/.env` to start. After changing a secret or `.env`, redeploy the payment functions (see [Deploy](#deploy)).

## Stripe

Stripe gives you **Card**, plus Apple Pay, Google Pay, Link and other methods you switch on in the Stripe Dashboard. Checkout shows whatever is enabled under **Settings → Payment methods**.

:::steps
### Get the secret key
In the Stripe Dashboard, turn on **Test mode** (sandbox), open **Developers → API keys** and copy the **Secret key** (`sk_test_…`). Evento does not need the publishable key.

### Store it

```bash title="Terminal"
printf '%s' 'sk_test_...' | firebase functions:secrets:set STRIPE_SECRET_KEY --data-file=- --project your-project-id
```

### Set the currency
In `functions/.env`: `STRIPE_CURRENCY=USD`. Evento prices everything in USD, so keep USD unless you also set a conversion rate (`PAYMENTS_FX_USD_<CUR>`).

### Add the webhook
**Developers → Webhooks → Add endpoint**:
- Endpoint URL: `https://asia-south1-your-project-id.cloudfunctions.net/paymentWebhook`
- Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`

Open the endpoint, reveal the **Signing secret** (it starts with `whsec`) and store it:

```bash title="Terminal"
printf '%s' 'your-webhook-signing-secret' | firebase functions:secrets:set STRIPE_WEBHOOK_SECRET --data-file=- --project your-project-id
```

With the signing secret set, a webhook with a bad signature gets HTTP 400. If it is blank, the signature is not checked, but the server still asks Stripe before fulfilling anything.

### Deploy and test
Redeploy, open an event with paid tickets, choose **Card** and pay with `4242 4242 4242 4242`, any future date and any CVC. The order appears in **Stripe → Payments** with the description "*Event title* — 1 ticket" and the metadata `pid` and `uid`.
:::

Stripe Checkout sessions expire after one hour. Adaptive Pricing is switched off, so Stripe charges exactly the amount and currency the server priced.

## PayPal

:::steps
### Create a REST app
At developer.paypal.com, open **Apps & Credentials**, choose **Sandbox** and create an app (type *Merchant*). Copy the **Client ID** and the **Secret**.

### Store the secret and set the client ID

```bash title="Terminal"
printf '%s' 'your-paypal-secret' | firebase functions:secrets:set PAYPAL_CLIENT_SECRET --data-file=- --project your-project-id
```

```bash title="functions/.env"
PAYPAL_CLIENT_ID=your-sandbox-client-id
PAYPAL_ENV=sandbox
PAYPAL_CURRENCY=USD
```

`PAYPAL_ENV=sandbox` uses `api-m.sandbox.paypal.com`; `live` uses `api-m.paypal.com`. PayPal appears in the app only when both the client ID and the secret are set.

### Add the webhook
In the app's settings, **Add Webhook**:
- URL: `https://asia-south1-your-project-id.cloudfunctions.net/paymentWebhook`
- Events: **Checkout order approved** (`CHECKOUT.ORDER.APPROVED`) and **Payment capture completed** (`PAYMENT.CAPTURE.COMPLETED`)

Evento does not verify PayPal's signature; it reads the order ID from the event and asks PayPal for the order (capturing it if it is approved).

### Test
Use a **Personal** sandbox account from **Testing Tools → Sandbox Accounts** to log in on the PayPal page. The buyer pays with PayPal balance or a sandbox card.
:::

## Razorpay

Razorpay appears in the app as **UPI** (*UPI, cards, netbanking via Razorpay*). It is built for India and charges in **INR** by default.

:::steps
### Get the keys
In the Razorpay Dashboard, switch to **Test Mode**, open **Account & Settings → API Keys** and generate a key. You get a **Key ID** (`rzp_test_…`) and a **Key Secret**.

### Store them

```bash title="Terminal"
printf '%s' 'your-razorpay-key-secret' | firebase functions:secrets:set RAZORPAY_KEY_SECRET --data-file=- --project your-project-id
```

```bash title="functions/.env"
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_CURRENCY=INR
```

### Choose how USD prices are charged
Evento prices are in USD. A provider whose currency differs is **hidden** unless you give a fixed rate, so nothing is converted silently. Pick one:
- `PAYMENTS_FX_USD_INR=84.0` in `functions/.env`: Razorpay charges the USD price × 84 in INR. The app shows *charged in INR*, and the receipt shows both amounts.
- `RAZORPAY_CURRENCY=USD`: Razorpay charges USD directly. Your Razorpay account must have international payments enabled.

### Add the webhook (optional)
**Account & Settings → Webhooks → Add New Webhook**: URL `https://asia-south1-your-project-id.cloudfunctions.net/paymentWebhook`, event `payment_link.paid`, and a secret of your choice. Put the same secret in `functions/.env` as `RAZORPAY_WEBHOOK_SECRET=...` so signatures are checked (it is read from `.env`, not from Secret Manager). Without it the webhook still works, because the server asks Razorpay before fulfilling.

### Test
Pay a test link with the UPI ID `success@razorpay`, or one of the test cards in Razorpay's documentation.
:::

Razorpay payment links expire after one hour. Razorpay's own SMS and email notifications are switched off; Evento sends the receipt.

## functions/.env settings

| Key | Default | Meaning |
|---|---|---|
| `PAYMENTS_MODE` | `test` | `test` keeps the simulated **Demo card**; `live` accepts gateway payments only |
| `STRIPE_CURRENCY` | `USD` | Currency Stripe charges in |
| `PAYPAL_CLIENT_ID` | empty | PayPal REST app client ID (PayPal is off while empty) |
| `PAYPAL_ENV` | `sandbox` | `sandbox` or `live` |
| `PAYPAL_CURRENCY` | `USD` | Currency PayPal charges in |
| `RAZORPAY_KEY_ID` | empty | Razorpay key ID (Razorpay is off while empty) |
| `RAZORPAY_CURRENCY` | `INR` | Currency Razorpay charges in |
| `PAYMENTS_FX_USD_<CUR>` | not set | Fixed rate from USD, for example `PAYMENTS_FX_USD_INR=84.0` |
| `RAZORPAY_WEBHOOK_SECRET` | not set | Optional Razorpay webhook secret |

The `MAIL_*` keys in the same file are described in [Email (SMTP) & Templates](doc:admin/email-smtp). The full list of secrets and settings is in [Secrets & Environment](doc:installation/environment-configuration).

| Secret (Secret Manager) | Used for |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe API calls |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signature check |
| `PAYPAL_CLIENT_SECRET` | PayPal OAuth |
| `RAZORPAY_KEY_SECRET` | Razorpay API calls |

The app builds the method picker from the `paymentConfig` callable (it works signed out). It returns `mode` (`test` or `live`), `simulated` (whether the Demo card is allowed), the `providers` available for USD orders with their own `test` flag, and `unavailable`: providers that are configured but hidden because of their currency, with the reason.

## Deploy

A function can read only the secrets it declares, so after changing a secret or `.env`, redeploy every function that uses them:

```bash title="Terminal"
cd evento_backend
firebase deploy --project your-project-id --only functions:paymentConfig,functions:createPayment,functions:verifyPayment,functions:paymentWebhook,functions:cancelBooking,functions:cancelEvent,functions:adminRefundOrder,functions:adminUpdateEvent
```

If you also changed `MAIL_*`, deploy the email senders too: `bookEvent`, `setRsvp`, `donate`, `purchasePlan`, `buyCredits`, `subscribeHostPlan`, `bootstrapUser`, `sendCampaign` and `reminders`. Or simply run `firebase deploy --only functions`.

## Test cards and accounts

| Provider | Succeeds | Other cases |
|---|---|---|
| Stripe | `4242 4242 4242 4242`, any future date, any CVC | `4000 0000 0000 0002` is declined; `4000 0025 0000 3155` asks for 3-D Secure |
| PayPal | A Personal sandbox account | Cancel on the PayPal page to test **Payment cancelled** |
| Razorpay | UPI `success@razorpay` | UPI `failure@razorpay` fails the payment |

The app's checkout shows the Stripe test hint (*"Test mode: use card 4242 4242 4242 4242…"*) whenever a provider uses test keys. For an automated check, `node tools/payments_smoke.js` runs a Stripe payment, a refund and the webhook checks against your project ([Test & Maintenance Tools](doc:api/tools)).

## Refunds

Paid gateway orders are refunded **at the provider** before Evento marks them refunded:

| Action | Function |
|---|---|
| Attendee taps **Cancel Booking** | `cancelBooking` |
| Host removes a guest | `cancelBooking` with `userId` |
| Host cancels the event (or an admin cancels it) | `cancelEvent`, `adminUpdateEvent` |
| Admin taps **Refund order** | `adminRefundOrder` |

Refunds are full and use the key `evrefund_<orderId>`, so a retried cancel never refunds twice. If the provider refuses, the attendee or admin sees *"The refund couldn't be processed by Stripe right now. Nothing was cancelled — please try again."* When an event is cancelled, a failed refund leaves that order `paid` with `refundError` so support can follow up. Demo card orders (`testMode: true`) are refunded in Firestore only. See [Orders & Payments](doc:admin/orders).

## Going live checklist

- [ ] Your domains are in the `returnOrigin()` allowlist, and `APP_URL` and `_hostedAppOrigin` point to your app.
- [ ] Stripe account activated; `STRIPE_SECRET_KEY` replaced with your **live** secret key (Stripe Dashboard with Test mode off).
- [ ] A **live** Stripe webhook endpoint with the two events, and its live signing secret stored as `STRIPE_WEBHOOK_SECRET`.
- [ ] PayPal live app: live client ID and secret, `PAYPAL_ENV=live`, live webhook.
- [ ] Razorpay activated: `rzp_live_…` key ID and secret, live webhook, a currency or FX decision.
- [ ] `PAYMENTS_MODE=live` in `functions/.env` (hides the Demo card).
- [ ] Functions redeployed; a small real purchase made and refunded on each provider.
- [ ] The app's static *"Test mode — …"* notes removed: `SecureCheckoutNote` in `lib/features/events/widgets/event_widgets.dart` and the `checkout_test_mode` banner in `lib/features/plans/checkout_screen.dart`; and the Admin Panel's *Test-mode payments* pill ([Settings](doc:admin/settings)).
- [ ] App Store and Google Play rules for digital goods reviewed (plans and credits). See [Payments](doc:app/payments).
- [ ] You have decided how hosts get paid (payouts are still test mode).

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Only **Demo card** shows at checkout | No provider is configured in the running functions. Check the secret and `.env` values, then redeploy `paymentConfig` and `createPayment` |
| **UPI** (Razorpay) is missing | It charges INR and the prices are USD. Set `PAYMENTS_FX_USD_INR` or `RAZORPAY_CURRENCY=USD` |
| *"That payment method isn't available. Choose another one."* | The app picked a provider the server no longer offers; reload the checkout |
| *"Stripe couldn't start the payment…"* | The provider rejected the request. The reason is in `payments/{pid}.error` and the function log (`createPayment provider error`). Usually a wrong key or an unsupported currency |
| After paying, the app returns to the wrong site | The return origin is not in the `returnOrigin()` allowlist, so `APP_URL` was used |
| The app stays on **Waiting for payment…** | Tap **I've paid — check status**. If the provider still reports it pending, the webhook completes it when the provider confirms |
| *"We couldn't confirm your payment yet"* | The provider could not be reached. Tap **Check again**; the payment stays safe |
| *"The payment amount didn't match the order. Contact support."* | The amount at the provider differs from the server's price; the payment is marked `failed`. Refund it in the provider dashboard |
| Stripe webhook shows 400 | The signing secret does not match this endpoint (test and live endpoints have different secrets) |
| Webhook shows 200 with `ignored: true` | The event has no Evento `pid` (for example a payment made outside Evento). Nothing to do |
| Deploy says a secret is missing | All six secrets must exist. Set unused ones to a blank line |

**Next:** [Email (SMTP) & Templates →](doc:admin/email-smtp)
