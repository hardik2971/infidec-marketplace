---
title: Booking & Payment Flow
description: How Evento quotes, charges through Stripe, PayPal and Razorpay, fulfils, approves, cancels and refunds tickets, donations, plans, credits and host plans, step by step and field by field.
---

Every purchase in Evento (tickets, donations, Evento plans, credit packs and host-plan subscriptions) is written by a Cloud Function. The client never writes an order, a ticket, an RSVP, a payment or a counter. Paid purchases go through a **hosted checkout page** (Stripe Checkout, PayPal Orders v2 or a Razorpay Payment Link) and are fulfilled only after the server has confirmed the payment with the provider. Refunds go back through the same provider. While `PAYMENTS_MODE=test`, the simulated **Demo card** checkout is also available.

![Evento booking flow](/docs/evento/images/evento-booking-flow.webp "createPayment → hosted page → return and verifyPayment (+ webhook) → fulfil once → refund through the provider")

## The payment sequence

The code is in `evento_backend/functions/src/payments.js` (flow), `gateways.js` (provider REST calls, no SDKs), `refunds.js` (provider refunds) and `mail.js` (emails).

:::steps
### Quote
The checkout calls `quoteOrder` with `eventId`, `items` (`{ ticketTypeId: qty }`), an optional `promoCode` and `donation`. The server returns the lines, `subtotal`, `discount`, `fees`, `donation` and `total` in USD. It works signed out, so prices show before sign-in.

### Create the payment
**Continue to pay** calls `createPayment` with `purpose` (`tickets`, `donation`, `plan`, `credits` or `hostPlan`), `provider` (`stripe`, `paypal` or `razorpay`), `returnBase` (the app's origin) and the same fields the direct callable takes (the cart, `answers`, `waiverAccepted`, `guests`, `plusOne`; or `amount`; or `audience`, `planId`, `period`; or `packId`).

The server:
- checks that the provider is configured and available for USD (`paymentConfig` lists the same set);
- **prices the purchase itself** and runs the same checks as the direct callable (`_bookingPrecheck` + `_computeQuote`, `_donationPrecheck`, `_planPrecheck`, `_creditsPrecheck`, `_hostPlanPrecheck`). An amount sent by the client is ignored. A free total fails with *"This booking is free — no payment needed."*;
- converts with a fixed rate when the provider charges another currency (`PAYMENTS_FX_USD_INR`);
- writes `payments/{pid}` (`status: 'creating'`, then `'pending'`);
- creates the provider object with `pid` in its metadata (Stripe Checkout Session with idempotency key `evpay_<pid>`, PayPal order with `custom_id` = `pid`, Razorpay Payment Link with `reference_id` = `pid`), each expiring after an hour where the provider supports it;
- returns `{ pid, url, provider, amount, currency, chargeAmount, chargeCurrency }`.

### Pay on the provider's page
Web: the tab goes to `url`. Android and iOS: the browser opens `url` and the app pushes `/pay/return?pid=…&waiting=1` (**Waiting for payment…**).

### Return
Success returns to `<origin>/?evpay=<pid>`; cancelling returns to `<origin>/?evpay=<pid>&evpay_cancel=1`. The origin must be in the allowlist in `returnOrigin()`, otherwise `APP_URL` is used. The app's router turns this into `/pay/return?pid=…` (with `cancelled=1` for a cancel).

### Verify
`/pay/return` calls `verifyPayment({ pid })` (`{ pid, cancel: true }` after a cancel). Only the payer, or staff with the `admin` claim, may verify a payment. `verifyCore` asks the provider for the state (Stripe session and charge; PayPal order, **captured** here if it is approved; Razorpay link and payment):
- still pending: returns `pending` (the app re-checks a few times);
- cancelled or expired: `cancelled` (on a cancel request the Stripe session is expired and the Razorpay link cancelled);
- paid: the amount and currency at the provider must equal `chargeAmount` and `chargeCurrency`, otherwise the payment is marked `failed` (*"The payment amount didn't match the order. Contact support."*).

### Fulfil exactly once
A transaction claims the payment (`status: 'fulfilling'`; a claim older than 2 minutes can be taken over), stores `providerPayment` (transaction ID, method, brand, last 4, receipt URL) and runs the purpose's core with a verified `pay` object: `bookCore`, `donateCore`, `purchasePlanCore`, `buyCreditsCore` or `subscribeCore`. These are the same functions the simulated checkout uses, so orders, tickets, stats, inventory, points, notifications and emails are identical. Each core is idempotent for a payment (tickets use `checkoutId: 'pay_<pid>'`, the others look up `paymentId`), and checks that the price still equals the amount paid. The payment becomes `fulfilled` with `orderId` and `result`.

### Webhook safety net
`paymentWebhook` (HTTPS, `POST` only) receives provider events. It recognises Stripe by the `stripe-signature` header (and verifies it when `STRIPE_WEBHOOK_SECRET` is set), PayPal by `paypal-transmission-id`, and Razorpay by `x-razorpay-signature` (verified when `RAZORPAY_WEBHOOK_SECRET` is set). It reads the `pid`, checks that the payment exists and belongs to that provider, and runs the same `verifyCore`. Unknown events get `200 { ignored: true }`; an error gets `500` so the provider retries.
:::

![Payment method picker](/docs/evento/images/app-pay-methods.webp "The picker is built from paymentConfig")
![Stripe Checkout](/docs/evento/images/app-stripe-checkout.webp "Hosted page")
![Return screen](/docs/evento/images/app-pay-success.webp "/pay/return after verifyPayment")

### When fulfilment fails

| Error from the core | What happens |
|---|---|
| A business error: sold out, price changed (*"The price changed while you were paying…"*), event closed or cancelled, already on the plan or subscribed | The payment is **refunded in full** at the provider (`evrefund_<pid>`) and marked `refunded`; the app shows **We couldn't complete this purchase** |
| Anything else (a timeout, a Firestore error) | The payment stays `paid` with `error`; the next `verifyPayment` or webhook fulfils it |
| The automatic refund itself fails | The payment is marked `failed` with the error; refund it from the provider dashboard |

### The payments document

`payments/{pid}`: `uid`, `purpose`, `provider`, `payload` (what the core will receive), `eventId`, `hostId`, `quote`, `description`, `amount` and `currency` (USD), `chargeAmount`, `chargeCurrency`, `fx`, `mode` (`test` or `live`, from the keys), `status`, `providerRef` (session, order or link ID), `checkoutUrl`, `returnOrigin`, `providerPayment`, `orderId`, `result`, `error`, `refund`, `createdAt`, `paidAt`, `fulfilledAt`, `refundedAt`, `lastWebhookAt`.

| Status | Meaning |
|---|---|
| `creating` | Document written, provider not yet called |
| `pending` | Hosted page open; not paid yet |
| `fulfilling` | Paid; the order is being written |
| `paid` | Paid, but fulfilment hit an unexpected error; will be retried |
| `fulfilled` | Order written (`orderId`) |
| `cancelled` | Buyer cancelled, or the session or link expired |
| `failed` | Provider error, declined, or amount mismatch |
| `refunded` | Refunded automatically or later through `refunds.js` |

The payer can read their own payment document (the app watches it); all writes are server-side ([Security Rules](doc:api/security-rules)).

## Ticket booking

Whether it comes from a verified payment, the Demo card (`bookEvent` with `paymentMethod`) or a free cart, the booking is written by `bookCore` in one Firestore transaction: it recomputes the quote and writes the order, one ticket per seat, the RSVP, the tiers' `sold` counts and the event `stats`. The buyer gets **+10 points** and a *"You're going!"* notification, every host gets a *ticket sold* notification, and the **booking email** with a QR code per ticket goes out. The ticket QR is `evento:ticket:<ticketId>`, which the host scans with `checkIn`.

![Checkout](/docs/evento/images/app-checkout.webp "Checkout in the app: the totals come from quoteOrder")

### How the quote is calculated

`computeQuote()` in `functions/src/events.js` checks each line, then prices the cart:

| Check / step | Rule |
|---|---|
| Ticket type | Must exist on the event |
| Stock | `quantity − sold` must cover the request (*"Only 2 VIP ticket(s) left."*, *"… is sold out."*) |
| Per order | At most `maxPerOrder` (default **10**) of a type |
| Sales window | Between `salesStart` and `salesEnd` |
| Subscribers | `subscriberOnly` tiers need an active subscription to the host's plan; `freeForSubscribers` tiers cost 0 for subscribers |
| Promo code | `promoCodes/{CODE}`: must exist, be `active`, not expired, under `maxUses`. `percent` takes a percentage, `fixed` a dollar amount, of the eligible lines (`ticketTypeIds`, or all). Capped at the subtotal |
| Booking fee | Per paid ticket, on the discounted price: **10%** (Explorer), **8%** (Evento Member) or **6%** (Founder Pass) **+ $0.99** |
| Total | `subtotal − discount + fees + donation` |

The booking fee is Evento's platform revenue; the Dashboard counts ticket `fees` plus plan and credit sales as **net revenue**. Event `stats.revenue` is `subtotal − discount` (what the host earns), without fees or donations.

### What is checked before writing

| Check | Result |
|---|---|
| Same `checkoutId` already booked (`pay_<pid>` for a gateway payment) | Returns the first order with `duplicate: true`, **no second order** |
| Same tickets bought by the same person in the last 2 minutes (not for a verified payment) | `already-exists`, *"You just booked these tickets…"* (`reason: recent_duplicate`), unless the app resends with `confirmRepeat: true` |
| Event not `published` | *"This event isn't open for registration."* or *"This event was cancelled."* |
| Event requires approval and a gateway is used | *"This event needs host approval. Send a request instead — you'll only pay once you're approved."* (`requires_approval`) |
| Paid cart, no verified payment, `PAYMENTS_MODE=live` | *"Choose a payment method to pay for these tickets."* (`payment_required`) |
| Waiver enabled and not accepted | *"Please accept the waiver to continue."* |
| A required pre-event question unanswered | *"Please answer: …"* |

### What the booking writes

| Document | Change |
|---|---|
| `orders/{id}` | `kind: 'tickets'`, `orderNo: 'EV-…'`, items, totals, `promoCode`, `status: 'paid'` (or `held`), `paymentMethod` (`card`, `paypal`, `upi`… for gateways; `free` when the total is 0), `testMode` (`false` for a gateway payment, `true` for the Demo card), `payment` and `paymentId` for a gateway payment, `ticketIds`, `checkoutId`, then `emailStatus` |
| `tickets/{id}` × seats | Holder (buyer first, then each guest or "Name +1"), type, price, event snapshot, `status: 'valid'` (or `held`), `seq` |
| `events/{id}` | Tier `sold` += quantity; `stats.ticketsSold`, `stats.revenue`, `stats.going` (+1 for a new attendee); `fundraising.raised` / `donors` for a checkout donation |
| `events/{id}/rsvps/{uid}` | `status: 'going'` (or `pending`), `ticketCount` added to any earlier tickets, `orderId`, `answers`, `waiverAcceptedAt` |
| `events/{id}/promoCodes/{CODE}` | `used` +1 |
| `events/{id}/donations/{orderId}` | Checkout donation, listed with the other donors |

The order's `payment` block: `{ id (pid), provider, providerTxn, method, brand, last4, amount, currency, chargeAmount, chargeCurrency, mode }`. See [Data Model](doc:api/data-model).

### Events that need approval

When `requiresApproval` is on, the request screen uses the **simulated** checkout only: the order and tickets are written as **`held`** and the RSVP as **`pending`**, and no card is authorised. Inventory is reserved, but stats, revenue and points wait. The host reviews the request with `reviewRsvp`:

| Decision | Result |
|---|---|
| Approve | Orders `paid`, tickets `valid`, RSVP `going`, stats updated, **+10 points**, *"You're in!"* (a free private event gets a free order and ticket now) |
| Decline | Orders `refunded`, tickets `cancelled`, inventory released, RSVP `declined`, *"Any held payment was released."* |

With `PAYMENTS_MODE=live` a paid approval event cannot be booked, because the held payment would be simulated. Real authorise-then-capture (manual capture) is not built yet.

## Free RSVPs

Events without paid tickets use `setRsvp` instead of `bookEvent` (`bookEvent` still accepts a free cart). Calling `setRsvp` with `going` on an event that has paid tickets fails with *"Please choose a ticket…"* (`reason: tickets_required`).

| Status | What happens |
|---|---|
| `going` | Checks waiver, required questions and capacity (*"This event is full."*). Writes the RSVP and, the first time, a **free order** (`total: 0`, `paymentMethod: 'free'`) and a `valid` ticket on the first tier; `sold` and `stats.ticketsSold` +1; **+10 points**; hosts notified; *RSVP confirmed* email. On an approval event it becomes `pending` |
| `maybe` | RSVP only; `stats.maybe` +1 |
| `not_going` / `cancelled` | From `going`: free tickets `cancelled`, free orders `cancelled`, inventory released, points reversed |

## Cancellations and refunds

| Who | Call | Effect |
|---|---|---|
| Attendee, whole booking | `cancelBooking { eventId }` | Gateway orders are refunded at the provider **first**; then every active order for the event becomes `refunded` (`refundedAt`, `refund`), tickets `cancelled`, tiers released, `stats.going`, `maybe`, `ticketsSold`, `revenue` and `checkins` reduced, RSVP `cancelled`, `stats.attended` −1 if they had checked in, points reversed, refund email sent |
| Attendee, one order of several | `cancelBooking { eventId, orderId }` | Only that order is refunded and its tickets cancelled; the RSVP stays with a lower `ticketCount`. If it was their only active order, the whole booking is cancelled as above (`mode: 'booking_cancelled'`) |
| Host, remove a guest | `cancelBooking { eventId, userId }` | Same as the attendee cancelling; the guest is told *"… was cancelled by the host"* |
| Host, cancel the event | `cancelEvent` (also the Admin Panel, `adminUpdateEvent`) | Event `cancelled`; every `paid` and `held` order refunded at the provider and marked `refunded`, every ticket `cancelled`, points reversed, refund emails, RSVPs notified |
| Staff | `adminRefundOrder { orderId, reason }` | See below |

![Cancel booking](/docs/evento/images/app-cancel-booking.webp "Cancel your booking?")
![Refunded order](/docs/evento/images/app-refund-receipt.webp "Payment History after the refund")

### How a provider refund works

`refunds.js` refunds an order at its provider only when it is a gateway order (`testMode: false` with `payment.provider` and `payment.providerTxn`):

| Provider | Call |
|---|---|
| Stripe | `POST /v1/refunds` for the PaymentIntent, `Idempotency-Key: evrefund_<orderId>` |
| PayPal | `POST /v2/payments/captures/{id}/refund`, `PayPal-Request-Id: evrefund_<orderId>` |
| Razorpay | `POST /v1/payments/{id}/refund`, `receipt: evrefund_<orderId>` |

- Refunds are **full**. A retried cancel never refunds twice: an order whose `refund.status` is `succeeded` or `pending` is skipped, and the providers dedupe on the key.
- The result is stored on the order as `refund: { provider, id, status, amount, currency, at }` (`status` is `succeeded`, `pending` or `failed`) and on `payments/{pid}` (`status: 'refunded'`).
- If the provider refuses, `cancelBooking` and `adminRefundOrder` throw *"The refund couldn't be processed by Stripe right now. Nothing was cancelled — please try again."* and change nothing. `cancelEvent` still cancels the event, leaves that order `paid` with `refundError`, and returns `refundFailures`.
- Demo card orders (`testMode: true`) are refunded in Firestore only.
- Payment History shows **Refund pending** while the provider is processing, then **Refunded**.

### Refunds from the Admin Panel

`adminRefundOrder` (role **admin**) uses `refundOrderCore`, the same code as the attendee:

| Order kind | What a refund does |
|---|---|
| `tickets` | Exactly like `cancelBooking` with `orderId`: the whole booking if it is the only active order, otherwise that order only. Adds `refundedBy: 'admin'` and `refundReason` |
| `donation` | Refunded at the provider; order `refunded`; `fundraising.raised` and `donors` reduced. The entry in the donor list stays |
| `plan`, `credits`, `subscription` | Refunded at the provider, order marked `refunded`, buyer notified. **The plan, credits or subscription are not taken back**: use **Comp / downgrade**, or **Cancel subscription**, in Plans & Subscriptions |

Only `paid` and `held` orders can be refunded. See [Orders & Payments](doc:admin/orders).

## Donations

A donation on a fundraiser goes through `createPayment` with `purpose: 'donation'` and `amount` ($1–$100,000), then `donateCore`; the Demo card calls `donate` directly. It writes a `kind: 'donation'` order, a `donations/{orderId}` entry (shown as *Anonymous* when `anonymous` is true, with an optional message), increases `fundraising.raised` and `donors`, notifies the host and sends the **donation receipt** email. A donation added at checkout goes on the ticket order instead (`donation` field). See [Fundraising & Donations](doc:guide/fundraising).

## Evento plans, credits and host plans

All three record an order through `recordOrder()` in `business.js` (with the `payment` block for a gateway payment, or `testMode: true` for the Demo card) and send a **receipt** email.

| Plan (`plans.js`) | Annual | Monthly billing |
|---|---|---|
| Evento Member (`member`) | $95.88 | $9.99 |
| Founder Pass (`founder`) | $239.88 | $24.99 |
| Growth (`growth`, host) | $468 | $48.75 |
| Enterprise (`enterprise`, host) | $1,908 | $198.75 |

Monthly billing is the annual-equivalent monthly price × 1.25 (annual saves 20%). Explorer and Community are free.

| Core (direct callable) | Writes |
|---|---|
| `purchasePlanCore` (`purchasePlan`) | `plan` order; `attendeePlan` or `hostPlan`, `…Status: 'active'`, `…Period`, `…RenewsAt` (a renewal extends the current end date); paid attendee plans set `verified` |
| `cancelPlan` / `undoCancelPlan` | `…Status: 'cancelled'` / `'active'`; access continues until the end date |
| `buyCreditsCore` (`buyCredits`) | `credits` order; `credits.aiIntros`, `swipes`, `sms` or `email` +pack size, or `swipeUnlimitedUntil` +1 or 12 months |
| `subscribeCore` (`subscribeHostPlan`) | `subscription` order (`hostIds: [host]`), `subscriptions` document, plan `subscriberCount` and `revenue`, host `stats.subscribers`. A free host plan is subscribed directly, without a payment. Buying a live paid plan again extends the same document |
| `unsubscribeHostPlan` | Subscription `cancelled`; counters reduced; access until `renewsAt` |

With `PAYMENTS_MODE=live`, the direct callables `purchasePlan`, `buyCredits`, `donate` and paid `subscribeHostPlan` refuse with *"Choose a payment method to continue."*

Credit packs: AI intros 5/15/40/100 ($4.99–$49.99), swipes 10/25/50 ($4.99–$16.99), SMS 1k–50k ($19–$549), e-mail 10k–500k ($9–$299), unlimited swipes $19.99/month or $99.99/year. Growth includes 5,000 SMS and 25,000 e-mails a month, Enterprise 10,000 and 50,000.

:::note One payment, one period
A gateway payment covers one period. `…RenewsAt` and `renewsAt` hold the end of the paid period. `planOf()` and `subscriptionLive()` in `plans.js` compare them with the current time on every check, so access stops on time. `lifecycle.js`, run by the `reminders` scheduler every 15 minutes, sends one reminder 3 days before the end, then moves ended plans to the free tier and marks ended paid subscriptions `expired`. Nothing is charged automatically. Recurring billing (for example Stripe Billing subscriptions) is not built.
:::

## Networking points

`users/{uid}.points` is the networking score shown on profiles and the leaderboard.

| Earned | Points | Reversed when |
|---|---|---|
| Publishing an event for the first time | +50 | – |
| A paid ticket order: booking, free RSVP or approved request | +10 per order | The order is refunded or cancelled (`reversePoints`) |
| A new connection (each side) | +5 | The connection is removed or one side blocks the other |
| Creating a post | +2 | The post is deleted (`onPostDeleted`) |

Held orders and guests added by the host never earn points. `node tools/reconcile.js` recomputes points from the source data with the same rules.

## Not built yet

| Area | Today | To add |
|---|---|---|
| Host payouts | `connectPayouts` marks the host connected in test mode; money stays in the platform's provider account | Stripe Connect (Express accounts, transfers or `transfer_data.destination` with `application_fee_amount`) |
| Approval events | Simulated held payment | Manual capture: authorise in `createPayment`, capture or void in `reviewRsvp` |
| Automatic renewals | Prepaid periods, renewed by the user after a reminder | Provider subscriptions and a renewal webhook |
| Partial refunds | Full refunds only | Pass an `amount` to `G.refund[provider]` (the gateway functions accept one) |

To configure the providers, see [Payment Gateways](doc:admin/payment-gateways). To test the whole flow, run `node tools/payments_smoke.js` ([Test & Maintenance Tools](doc:api/tools)).

**Next:** [Security Rules →](doc:api/security-rules)
