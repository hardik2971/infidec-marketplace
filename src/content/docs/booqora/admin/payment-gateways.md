---
title: Payment Gateways
description: Each rental business connects its own Razorpay, Stripe and PayPal account in Settings → Payment providers. Customer payments go directly to that business's account. Test and live mode, currencies and manual payment methods.
---

Booqora takes online payments through three providers: **Razorpay**, **Stripe** and **PayPal**. **Every workspace (rental business) connects its own provider accounts.** When a customer pays, the payment is created with that business's own keys, so the money goes **directly into the business's own Razorpay, Stripe or PayPal account**. The platform operator never receives or holds customer payments, and there are no platform-wide payment keys.

:::note One installation, many businesses
Because each workspace uses its own payment accounts, one installation can safely host many rental businesses. A business that has not connected a provider cannot take online payments with it; its customers can still book and pay by the manual methods below.
:::

## Where things live

| What | Where | Who sets it |
|---|---|---|
| Razorpay Key ID and Key Secret | `paymentAccounts/{workspaceId}` → `razorpay` (server only) | Owner or admin of the workspace, in *Settings → Payment providers* |
| Stripe secret key | `paymentAccounts/{workspaceId}` → `stripe` (server only) | Owner or admin |
| PayPal Client ID, Secret and environment (sandbox / live) | `paymentAccounts/{workspaceId}` → `paypal` (server only) | Owner or admin |
| On/off per provider | `settings.payments.<provider>.enabled` in the workspace | Owner or admin |
| Manual methods | `settings.payments` (`cashEnabled`, `bankEnabled`, `upiEnabled` and instructions) | Owner or admin |

`paymentAccounts` is a **server-only** collection: the Firestore rules deny every read and write from browsers and apps (`allow read, write: if false`). Only the Cloud Functions (Admin SDK) use it. Secret keys are never returned to the platform, the Mobile App or the Online Store; the settings page only shows a masked hint such as `sk_live_…a1b2`.

## Connect a provider

:::steps
### Create your provider account
Sign up with Razorpay, Stripe or PayPal **in the name of your rental business** and get the API keys. Start with **test** keys.

| Provider | Where to find the keys | What to paste |
|---|---|---|
| Razorpay | Razorpay Dashboard → Account & Settings → API keys | **Key ID** (`rzp_test_…` / `rzp_live_…`) and **Key Secret** |
| Stripe | Stripe Dashboard → Developers → API keys | **Secret key** (`sk_test_…` / `sk_live_…`) or a restricted key (`rk_…`) with Checkout Sessions write access |
| PayPal | PayPal Developer Dashboard → Apps & Credentials | **Client ID** and **Secret** of a REST app, and choose **Sandbox** or **Live** |

### Open Settings → Payment providers
Sign in to the Rental Platform as the **owner** or an **admin** and open **Settings → Payment providers** (`/settings/payments`).

### Click Connect account
Paste the keys and click **Test and save**. The `paymentAccount` Cloud Function first checks the keys with the provider (Razorpay and Stripe: a read-only API call; PayPal: an OAuth token request). Wrong keys are rejected with a clear message and nothing is saved.

### Offer it to customers
Once connected, the card shows **Connected · Test mode** or **Connected · Live**. Use **Offer to customers** to switch the provider on or off at checkout, and choose what customers pay in [Checkout & Fulfilment](doc:store/checkout).
:::

:::note Subscription plan fees
These are the keys for **customer** payments. If you charge rental businesses a plan fee, the platform owner connects a separate Stripe or Razorpay account in **Platform admin → Billing settings** ([Subscription Plans](doc:admin/subscription-plans)).
:::

**Update keys** replaces the saved keys (for example when you move from test to live). **Disconnect** deletes them from the server; customers can no longer pay with that provider. Each change is written to the workspace activity log ("Stripe account connected").

## Allow your domain for redirects

Stripe and PayPal send the customer back to `/pay/return` on the Rental Platform. The functions only accept return URLs that start with an entry in `ALLOWED_RETURN` in `platform/functions/index.js`. The package lists `https://your-platform-site.web.app`, `https://your-platform-site.firebaseapp.com` and `http://localhost`. Replace `your-platform-site` with your Hosting site ID, and add a custom domain to the list or to `EXTRA_RETURN_ORIGINS` in `functions/.env`. This is a one-time setting of the installation, not a payment key.

## Test mode and live mode

The mode follows the keys each workspace saves. Nothing else changes it.

| Provider | Live when | Otherwise |
|---|---|---|
| Razorpay | Key ID starts with `rzp_live` | Test |
| Stripe | Key starts with `sk_live` or `rk_live` | Test |
| PayPal | **Live** chosen when connecting (uses `api-m.paypal.com`) | Sandbox (`api-m.sandbox.paypal.com`) |

Payments made in test mode are recorded with the note "(test mode)", and the Online Store shows "Test mode — no real money will be charged."

## Settings → Payment providers

**Settings → Payment providers** shows one card per provider with its live status from the server (`paymentConfig`) and, for owners and admins, the masked account details (`paymentAccount`).

![Payment providers](/docs/booqora/images/platform-settings-payments.webp "Provider cards: connect your own account, status, mode, currency and the Offer to customers switch")

| Status | Meaning |
|---|---|
| Not connected | This workspace has not saved keys for the provider. Owners and admins see **Connect account** |
| Turned off | Connected, but **Offer to customers** is off |
| Connected · Test mode / Connected · Live | Ready to take payments into the business's own account |
| Needs attention | Connected and on, but the provider cannot charge the store currency (the reason is shown) |

A connected card shows **Account** (masked), **Mode**, **Currency** and "Payments go to: Your own … account". Members (non-admins) see the status but cannot connect, update or disconnect accounts.

### Currency

Every provider charges in the **store currency** from [Settings → Pricing](doc:admin/pricing):

- **Razorpay** charges in the store currency. INR works out of the box; other currencies need international payments enabled on your Razorpay account.
- **Stripe** charges in the store currency.
- **PayPal** charges in the store currency if PayPal supports it (USD, EUR, GBP, AUD, CAD, SGD and others; not INR). Otherwise the card shows *Needs attention* with "PayPal does not support XYZ." and PayPal is not offered.

## Manual payments

Three methods you record yourself. Switch one on to show an instructions field. Instructions are meant for invoices and order confirmations.

| Method | Instructions field |
|---|---|
| Cash | Instructions, e.g. "Please pay the full amount in cash at pickup." |
| Bank transfer | Bank details and instructions (account name, number, IFSC / IBAN, reference) |
| UPI | UPI ID and instructions |

Save the section with the **Save** button. Payments you receive in person are recorded on the order ([Orders](doc:admin/orders)).

## Where payments are used

- **Online Store checkout**: the payment card after a booking request, driven by the checkout payment mode ([Online Store Payments](doc:store/payments)).
- **Orders**: staff can take the balance or a custom amount online and send a payment link by email.

The full sequence (`createPayment` → provider → `verifyPayment`, always with the workspace's own keys) is explained in [Payment Flow](doc:api/payment-flow).

:::note Provider fees
Razorpay, Stripe and PayPal charge their own transaction fees to the business that owns the account. These fees are not covered by the purchase price ([Third-Party Services & Costs](doc:admin/third-party-costs)).
:::

**Next:** [Email & SMTP →](doc:admin/email-smtp)
