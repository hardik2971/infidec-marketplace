---
title: Payment Gateways
description: Connect Stripe, PayPal and Razorpay from Providers & Keys or .env, register the payment webhooks, pick test or live mode, and understand currencies and the sandbox gateway.
---

Customers pay you for plans and credit packages from their **Billing** page. VoxPilot supports four gateways:

| Gateway | Subscriptions (plans) | Credit packages | Currencies |
|---|---|---|---|
| **Stripe** | Yes, renews automatically | Yes | Any |
| **PayPal** | Prepaid | Yes | USD, EUR, GBP, CAD, AUD, MXN, BRL, JPY |
| **Razorpay** | Prepaid | Yes | INR, USD (USD needs international payments enabled in Razorpay) |
| **Sandbox (test mode)** | Yes | Yes | Any. No real money |

A gateway is offered to a customer only when it is configured **and** can charge the currency of the plan or package. If a customer picks one that cannot, the API answers "<Gateway> cannot charge <currency>; choose another payment method".

**Prepaid plans.** Razorpay and PayPal have no recurring billing here, so a plan bought through them is paid in advance for one month or one year and does not renew on its own. The workspace sees **Paid until** and **Renew** on Billing; renewing early adds the new period after the current end. Owners are reminded in the app and by e-mail 7 days and 1 day before the end, and an unrenewed plan moves the workspace to the free plan with a notice. Stripe plans renew automatically.

## Where the keys come from

For each gateway VoxPilot uses the first match:

1. An **active platform account** in **Providers & Keys** (the least-loaded one if there are several).
2. The **`.env`** variables below.

Platform accounts are easier to manage: they are encrypted at rest, can be rotated without a restart and can be health-checked from the console.

![Providers & Keys](/docs/voxpilot/images/admin-providers.webp "Providers & Keys, where Stripe, PayPal and Razorpay accounts are added next to telephony and AI keys")

### Add a gateway in the console

:::steps
### Open Providers & Keys
Click **Add provider** and choose **Stripe · Payments**, **Razorpay · Payments** or **PayPal · Payments**.

### Label and mode
Give it a label and choose **Test / sandbox** or **Live**.

### Enter the secrets
| Gateway | Required | Needed to confirm payments |
|---|---|---|
| Stripe | Secret key | Webhook signing secret |
| Razorpay | Key ID, Key secret | Webhook secret |
| PayPal | Client ID, Client secret | Webhook ID |

### Save provider, then Check
The health check calls a harmless read-only endpoint of the gateway (it never creates charges).
:::

:::warning Webhooks are mandatory
Payments are only confirmed by **verified webhooks**. Without the webhook secret or ID the checkout opens but credits and subscriptions are never applied. The health check reminds you, for example "add the webhook signing secret so payments can be confirmed".
:::

### Or use .env

```bash title=".env"
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_ENV=sandbox          # or live
PAYPAL_WEBHOOK_ID=...

RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...

SANDBOX_PAYMENTS=           # empty = on outside production, off in production
```

Restart the API after editing `.env`. See [Environment Configuration](doc:installation/environment-configuration).

:::note Unused variables
`.env.example` also lists `STRIPE_PUBLISHABLE_KEY`, which the API does not read. The charge currency always comes from the plan or package (the unused `*_CURRENCY` settings were removed in v1.4.3).
:::

## Register the payment webhooks

The bottom of **Providers & Keys** lists every webhook URL with a copy button. For payments:

| Gateway | Webhook URL |
|---|---|
| Stripe | `https://your-domain.com/api/v1/webhooks/payments/stripe` |
| Razorpay | `https://your-domain.com/api/v1/webhooks/payments/razorpay` |
| PayPal | `https://your-domain.com/api/v1/webhooks/payments/paypal` |

Copy the signing secret (Stripe, Razorpay) or the webhook ID (PayPal) from the gateway dashboard back into the provider account. The URL must be public HTTPS, so test with a tunnel or a deployed server. See [Provider Webhooks](doc:installation/provider-webhooks).

## Test mode and live mode

| Gateway | How the mode is decided | Health check catches |
|---|---|---|
| Stripe | The key itself: `sk_test_…` is test, `sk_live_…` is live. Set the account **Mode** to match | "Key is a test key but the account is set to live mode" (and the reverse) |
| Razorpay | The key itself: `rzp_test_…` is test, `rzp_live_…` is live. Set the **Mode** to match | Same mismatch message |
| PayPal | Test mode uses the PayPal sandbox API, live uses `api-m.paypal.com`. With `.env` keys, `PAYPAL_ENV` decides | Invalid client ID or secret |

## The sandbox gateway

**Sandbox (test mode)** is a built-in gateway that completes checkouts without real money, so you can demo plans and packages with no gateway account. It is on by default outside production (`SANDBOX_PAYMENTS` empty) and off in production unless you set `SANDBOX_PAYMENTS=true`. When it is on, the dashboard and **Providers & Keys** show a **Sandbox payments** badge.

:::danger Production
Never enable the sandbox gateway on a live installation with real customers: anyone could "buy" credits for free.
:::

## Where payments show up

- **Overview**: MRR, revenue in the last 30 days and the revenue chart.
- **Tenant detail**: the workspace's latest payments and subscriptions ([Tenants](doc:superadmin/tenants)).
- **Usage & Costs**: revenue collected per tenant and margin ([Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit#usage-costs)).

## Related

- [Plans & Credit Packages](doc:superadmin/plans-packages)
- [Providers & API Keys](doc:superadmin/providers)
- [Billing, Plans & Credits](doc:admin/billing-credits)
