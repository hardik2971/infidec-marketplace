---
title: Payments (Test Mode & Gateways)
description: How the Evento app pays for tickets, donations, plans, credits and host plans through Stripe, PayPal and Razorpay hosted pages, what the Demo card is, and what to change before taking real money.
---

Evento takes payments through **hosted checkout pages**: Stripe Checkout, PayPal and Razorpay Payment Links. The app has no payment SDK and never handles a card number. It asks the server for a payment, opens the provider's page, and confirms the result with the server when the buyer comes back. The package ships with **test keys**, so every payment is a sandbox payment until you add live keys ([Payment Gateways](doc:admin/payment-gateways)).

![Booking and payment flow](/docs/evento/images/evento-booking-flow.webp "createPayment → hosted page → verifyPayment (+ webhook) → fulfil once; refunds through the provider")

## What the buyer sees

![Payment method picker](/docs/evento/images/app-pay-methods.webp "Checkout: Card (Stripe), PayPal and the Demo card")
![Stripe Checkout](/docs/evento/images/app-stripe-checkout.webp "Stripe's hosted page in sandbox mode")
![Booking Confirmed](/docs/evento/images/app-pay-success.webp "The return screen after verifyPayment")

:::steps
### Choose a method
The **Payment** card at checkout lists the providers the server offers (from `paymentConfig`):

| Tile | Provider | Subtitle |
|---|---|---|
| **Card** (badge *Stripe*) | Stripe Checkout | Visa, Mastercard, Amex · Apple Pay · Google Pay |
| **PayPal** | PayPal Orders v2 | Pay with your PayPal account |
| **UPI** (badge *Razorpay*) | Razorpay Payment Link | UPI, cards, netbanking via Razorpay. Shown for USD prices only with an FX rate or `RAZORPAY_CURRENCY=USD` |
| **Demo card** | None (simulated) | Simulated test checkout — nothing is charged. Only while `PAYMENTS_MODE=test` |

With test keys the picker adds *"Test mode: use card 4242 4242 4242 4242, any future date and any CVC. No real money moves."*

### Continue to the provider
The button reads **Continue to pay $49.59**. The app calls `createPayment`, which prices the purchase on the server and returns the page URL. On the **web** the same tab goes to the provider. On **Android and iOS** the page opens in the browser and the app shows **Waiting for payment…** with **I've paid — check status**, **Reopen payment page** and **Cancel payment**.

### Come back and confirm
The provider returns to `<your app>/?evpay=<pid>`. The router sends that to `/pay/return`, which shows **Confirming your payment…** and calls `verifyPayment`. On mobile the waiting screen checks again as soon as the app comes back to the foreground, and follows the `payments/{pid}` document live, so it updates even if the web page or the webhook finished the order first.

### See the result
| Outcome | Screen |
|---|---|
| Paid and fulfilled | **Booking Confirmed!**, **Thank you!**, **Plan Activated!** or **Subscription Confirmed!** with **Paid**, **Payment method** (for example *VISA •••• 4242 via Stripe*) and **Order**. Buttons: **View Ticket** and **Back to event**, or **Done** |
| Cancelled on the provider page | **Payment cancelled**: *"No money was taken."* |
| Paid but could not be fulfilled | **We couldn't complete this purchase**, with the reason and *"Your payment of $… has been refunded to your original payment method."* |
| Declined | **Payment failed** |
| Provider not reachable | **We couldn't confirm your payment yet** with **Check again** |
:::

The booking confirmation or receipt email is sent at the same time ([Email (SMTP) & Templates](doc:admin/email-smtp)).

## Where payments happen

| Purchase | Screen | `purpose` | Fulfilled by |
|---|---|---|---|
| Event tickets | `/event/:id/checkout` | `tickets` | `bookCore` (the code behind `bookEvent`) |
| Donation | **Donate Now** sheet on a fundraiser | `donation` | `donateCore` |
| Evento plans | `/paywall/…` → `/checkout` | `plan` | `purchasePlanCore` |
| Credit packs | `/credits` → `/checkout` | `credits` | `buyCreditsCore` |
| Host-plan subscription | `/plan/:id` → `/checkout` | `hostPlan` | `subscribeCore` |

Free RSVPs, free tickets and free host plans skip payment and call `bookEvent`, `setRsvp` or `subscribeHostPlan` directly. A paid booking on an event that **requires approval** uses the simulated checkout only (the request screen passes `allowGateways: false`); see [Payment Gateways](doc:admin/payment-gateways).

### The code

| File | Role |
|---|---|
| `lib/data/repositories/payment_repository.dart` | `PaymentRepository`: `config()` (`paymentConfig`), `create()` (`createPayment`), `verify()` (`verifyPayment`), `watch()` (the live `payments/{pid}` doc). `PaymentConfig` and `PaymentProvider` models |
| `lib/features/payments/payment_flow.dart` | `startHostedPayment`, `openHostedPayment` (opens the URL with `url_launcher`: same tab on the web, external browser on mobile), `GatewayPicker` and the tiles |
| `lib/features/payments/pay_return_screen.dart` | `/pay/return?pid=…[&waiting=1][&cancelled=1]`: verify, retry, outcome screens |
| `lib/features/payments/payment_routes.dart` | The route, and `consumePaymentReturn` that turns `/?evpay=<pid>` into the return screen at start-up (used in `lib/app/router.dart`) |
| `lib/features/events/widgets/event_widgets.dart` | `PaymentMethodPicker`, `PaymentChoice` (`hosted` when a gateway is chosen) and `SecureCheckoutNote` |
| `lib/features/events/screens/checkout_screen.dart`, `lib/features/events/widgets/event_sheets.dart`, `lib/features/plans/checkout_screen.dart` | The ticket checkout, the donate sheet and the plans / credits / host-plan checkout |

`paymentConfigProvider` and `paymentRepoProvider` are in `lib/data/providers.dart`.

## The Demo card (simulated checkout)

While `PAYMENTS_MODE=test`, the picker also offers **Demo card**. It is the original simulated checkout: saved test cards or Apple Pay tiles, then the direct callables (`bookEvent`, `donate`, `purchasePlan`, `buyCredits`, `subscribeHostPlan`). The server writes the order as paid with `testMode: true` and contacts no provider. The seed scripts, the demo accounts and the QA scripts use it.

**Settings → Payment → Add New Card** saves cards for the Demo card only. Just the brand, last 4 digits, expiry and holder name are stored in `users/{uid}/cards`; the full number and security code are never saved.

With `PAYMENTS_MODE=live`, the Demo card disappears and the server refuses any paid order that did not come through a gateway (*"Choose a payment method to continue."*).

## After payment

![Order details](/docs/evento/images/app-payment-receipt.webp "Payment History → Order Details: Paid with VISA •••• 4242 via Stripe")
![Cancel booking](/docs/evento/images/app-cancel-booking.webp "Cancel your booking?")
![Refunded order](/docs/evento/images/app-refund-receipt.webp "Refunded to your original payment method via Stripe")

- **Payment History** (**Settings → Payment → Payment History**) lists every order. **Order Details** shows *Paid with VISA •••• 4242 via Stripe*, *Charged INR …* when Razorpay charged another currency, and the refund state: *Refunded to your original payment method via Stripe*, *Refund processing with … It can take 5–10 business days to appear.*, or *The refund failed at … Our support team will contact you.* A Demo card order shows *Test mode (no real charge)*.
- **Cancel Booking** on the event page refunds gateway orders through the provider before the tickets are cancelled. If the provider refuses, nothing is cancelled and the app shows the error. Host cancellations, cancelled events and admin refunds work the same way ([Booking & Payment Flow](doc:api/payment-flow)).
- **Payouts**: **Settings → Payment → Set Up Payouts** still runs in test mode. Money from ticket sales lands in your own Stripe, PayPal or Razorpay account; hosts are not paid out automatically.

## Before you take real money

:::steps
### Point the return address at your app
Set `_hostedAppOrigin` in `lib/features/payments/payment_flow.dart` to your web app URL. Android and iOS buyers return there after paying; the web page confirms the payment and the app follows along. Add the same origin to the allowlist in `returnOrigin()` (`functions/src/payments.js`) and set `APP_URL` (`functions/src/common.js`). Deploy the web app to that address ([Build & Deploy to Hosting](doc:installation/hosting)).

### Configure the gateways
Store live keys, register live webhooks and set `PAYMENTS_MODE=live` ([Payment Gateways](doc:admin/payment-gateways)).

### Remove the test-mode notes
The app shows fixed *"Test mode — …"* text that does not depend on the keys: `SecureCheckoutNote` in `lib/features/events/widgets/event_widgets.dart` (*Test mode — sandbox payment, no real money moves*) and the `checkout_test_mode` banner in `lib/features/plans/checkout_screen.dart`. Remove or reword them. The *4242* hint in `GatewayPicker` hides itself once no provider uses test keys. `AppConfig.paymentsTestMode` in `lib/core/config/app_config.dart` is not read by the checkout.

### Decide on approval events and payouts
Paid tickets on events that require approval can't be booked with `PAYMENTS_MODE=live`, because authorise-then-capture is not built. Either keep those events free, or add manual capture: create the Stripe session with `payment_intent_data.capture_method: 'manual'` and capture or cancel it in `reviewRsvp`. For host payouts, add Stripe Connect to `connectPayouts`.
:::

:::danger Apple and Google rules for digital purchases
Tickets for real-world events and donations may be paid on a web checkout page. **Digital** purchases that unlock app features, such as the **Evento Member** and **Founder Pass** plans, the Growth and Enterprise host plans, and AI intro, swipe, SMS or e-mail **credits**, generally must use **Apple In-App Purchase** on iOS and **Google Play Billing** on Android, or be sold only on your website. Check the current App Store Review Guidelines (section 3.1) and Google Play's Payments policy for your countries before you submit.
:::

## Checklist

- [ ] `_hostedAppOrigin`, `returnOrigin()` and `APP_URL` point to your app
- [ ] Gateway secrets and `functions/.env` set; functions redeployed
- [ ] Webhook registered for each provider you use
- [ ] A test purchase, a cancellation and a refund done with each provider
- [ ] Live keys and `PAYMENTS_MODE=live` on the production project only
- [ ] Test-mode notes removed from the app and the Admin Panel
- [ ] Store rules for digital goods reviewed

Related: [Payment Gateways](doc:admin/payment-gateways), [Booking & Payment Flow](doc:api/payment-flow), [Orders & Payments](doc:admin/orders), [Hosts & Payouts](doc:admin/hosts), [Third-Party Service Costs](doc:admin/third-party-costs).

**Next:** [AI Features (Gemini) →](doc:app/ai-features)
