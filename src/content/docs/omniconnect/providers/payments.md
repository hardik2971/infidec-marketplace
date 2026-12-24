---
title: Payments (Razorpay & Creem)
description: Set up Razorpay and Creem for OmniConnect subscription billing, let workspaces connect their own accounts for payment links, and configure GST invoice details.
---

OmniConnect uses payment gateways in **two separate ways**. Keep them apart, because they use different accounts and different webhooks:

| Use | Whose account | Configured | Webhook URL |
|---|---|---|---|
| **SaaS billing**: charging workspaces for their OmniConnect plan | **Yours** (the platform operator) | API `.env` | `/api/v1/subscriptions/webhook` (Razorpay), `/api/v1/subscriptions/creem-webhook` (Creem) |
| **Merchant payments**: payment links and QR codes a workspace sends to its own customers | **The workspace's** | **Commerce → Payments** in the platform | `/api/v1/connectors/razorpay/webhook`, `/api/v1/connectors/creem/webhook` |

**Razorpay** is used for customers in India (INR). **Creem** is a merchant of record for international card payments in USD and EUR.

## How SaaS billing picks a gateway

Every new workspace gets a **14-day trial**. To continue, a billing manager (or the owner/administrator) subscribes under **Billing → Switch plan**. The API chooses the gateway:

- If Creem is not configured (`CREEM_API_KEY` empty), **Razorpay** is always used.
- Otherwise, **Razorpay** for workspaces whose billing country is India (or whose phone number starts with `+91`), and **Creem** for everyone else.

## Plan tiers and prices

The plans are defined in one file, `config/plans.php`, with three tiers, cheapest first: **Starter**, **Pro** and **Enterprise**. Each is sold **Monthly** or **Yearly** (`annual`). Trials and workspaces without a paid plan are on **Pro**. What each tier includes is described in [Billing, Plans & Limits](doc:admin/billing).

A tier is on sale through a gateway only when **both** its price and that gateway's plan or product ID are set:

| Customer | Gateway | Needs |
|---|---|---|
| India | Razorpay | An INR price and a Razorpay plan ID (`RAZORPAY_PLAN_<TIER>_<CYCLE>`) |
| Everyone else | Creem | A USD or EUR price and a Creem product ID (`CREEM_PRODUCT_<TIER>_<CYCLE>_<USD or EUR>`) |

Prices come from the API `.env`, in the currency's **main unit** and **before tax** (`499` = ₹499, `9.99` = $9.99). The keys are `PLAN_<TIER>_<CYCLE>_<CURRENCY>`, where `<TIER>` is `STARTER`, `PRO` or `ENTERPRISE`, `<CYCLE>` is `MONTHLY` or `ANNUAL`, and `<CURRENCY>` is `INR`, `USD` or `EUR`.

```bash title="/var/www/omniconnect-api/shared/.env"
# Prices (empty = not on sale; the plans page shows "Contact us")
PLAN_STARTER_MONTHLY_INR=499
PLAN_STARTER_MONTHLY_USD=5.99
PLAN_STARTER_ANNUAL_INR=4990
PLAN_PRO_MONTHLY_INR=          # empty = 1000 for Pro
PLAN_ENTERPRISE_MONTHLY_USD=
# Shown under "Contact us": a mailto: link or a page URL (empty = text only)
PLAN_CONTACT_URL=mailto:sales@example.com
```

The figures above are examples. Choose your own prices.

- **Pro** has default prices when its keys are empty: ₹1,000 / ₹10,000, US$10.99 / US$109 and €9.99 / €99 (monthly / yearly).
- **Starter** and **Enterprise** have no default price. Until you set one, they are not sold: the plans page shows **Contact us** and checkout refuses them with *The Starter plan isn't on sale yet. Contact us to get it.*
- Create each plan or product in the gateway **first, with the same price**, then put its ID in the `.env`.
- The limits and features of Starter and Enterprise in `config/plans.php` are proposals. Review them before you sell these tiers.

The gateway IDs you create below are linked to the tiers by the plan seeder (step 3).

![Billing](/docs/omniconnect/images/platform-billing.webp "Billing → Your plan: the workspace's subscription and usage")

## 1. Razorpay for SaaS billing

:::steps
### Activate your account
Sign in at [dashboard.razorpay.com](https://dashboard.razorpay.com) and complete KYC activation. Test mode works without it. **Subscriptions** must be enabled on the account; if it is missing from the menu, request it from Razorpay support (this varies by account).

### Generate API keys
Go to **Account & Settings → API Keys** (older dashboards: **Settings → API Keys**) and click **Generate Key**. Copy the **Key Id** (`rzp_test_…` or `rzp_live_…`) and **Key Secret**. Test and live mode have separate keys; switch mode with the toggle at the top.

### Create the plans
Go to **Subscriptions → Plans → Create Plan**. For each tier you sell, create a **monthly** plan (billing frequency every 1 month) and a **yearly** plan (every 12 months) in INR, with the same amount as its `PLAN_<TIER>_<CYCLE>_INR` price. Copy each **Plan ID** (`plan_…`).

### Add the webhook
Go to **Account & Settings → Webhooks → Add New Webhook**. Enter the URL `https://api.yourdomain.com/api/v1/subscriptions/webhook`, choose a **Secret**, and tick these events: `subscription.authenticated`, `subscription.activated`, `subscription.charged`, `subscription.pending`, `subscription.halted`, `subscription.paused`, `subscription.resumed`, `subscription.cancelled`, `subscription.completed` and `payment.failed`. Save.
:::

```bash title="/var/www/omniconnect-api/shared/.env"
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=your-key-secret
RAZORPAY_WEBHOOK_SECRET=the-secret-you-typed-in-the-webhook
RAZORPAY_PLAN_STARTER_MONTHLY=plan_...
RAZORPAY_PLAN_STARTER_ANNUAL=plan_...
RAZORPAY_PLAN_PRO_MONTHLY=plan_...
RAZORPAY_PLAN_PRO_ANNUAL=plan_...
RAZORPAY_PLAN_ENTERPRISE_MONTHLY=plan_...
RAZORPAY_PLAN_ENTERPRISE_ANNUAL=plan_...
```

For **Pro**, the older keys `RAZORPAY_PLAN_MONTHLY` and `RAZORPAY_PLAN_ANNUAL` are used when `RAZORPAY_PLAN_PRO_MONTHLY` / `RAZORPAY_PLAN_PRO_ANNUAL` are empty. Leave the keys of a tier you don't sell empty.

## 2. Creem for SaaS billing (optional)

:::steps
### Create your store
Sign up at [creem.io](https://www.creem.io) and complete the store's verification. Use **Test mode** (toggle in the dashboard) while setting up.

### Create the products
Go to **Products → Create product** and create **subscription** products for each tier you sell: monthly and yearly, in **USD**, and optionally in **EUR**, each with the same amount as its `PLAN_<TIER>_<CYCLE>_<USD or EUR>` price. Copy each product ID (`prod_…`).

### Create an API key
Go to **Developers → API keys** and copy the key. Test keys start with `creem_test_` and are sent automatically to Creem's test API (`test-api.creem.io`); live keys go to `api.creem.io`.

### Add the webhook
Go to **Developers → Webhooks**, add the endpoint `https://api.yourdomain.com/api/v1/subscriptions/creem-webhook` and copy its **signing secret**. Subscribe to subscription events (active, paid, trialing, past due, unpaid, paused, canceled, expired, scheduled cancel, update) and `checkout.completed`, or simply all events.
:::

```bash title="/var/www/omniconnect-api/shared/.env"
CREEM_API_KEY=creem_...
CREEM_WEBHOOK_SECRET=whsec_...
CREEM_PRODUCT_PRO_MONTHLY_USD=prod_...
CREEM_PRODUCT_PRO_ANNUAL_USD=prod_...
CREEM_PRODUCT_PRO_MONTHLY_EUR=prod_...   # optional
CREEM_PRODUCT_PRO_ANNUAL_EUR=prod_...    # optional
# The same four keys exist for STARTER and ENTERPRISE, for example:
CREEM_PRODUCT_STARTER_MONTHLY_USD=prod_...
```

For **Pro**, the older keys `CREEM_PRODUCT_MONTHLY_USD`, `CREEM_PRODUCT_ANNUAL_USD`, `CREEM_PRODUCT_MONTHLY_EUR` and `CREEM_PRODUCT_ANNUAL_EUR` are used when the matching `CREEM_PRODUCT_PRO_…` key is empty.

After a Creem checkout the customer returns to `https://app.yourdomain.com/billing/callback` (built from `FRONTEND_URL`). A currency with no product configured is refused with *This plan is not available in EUR yet.*

## 3. Load the plan IDs into the database

The app reads the plans from the `subscription_plans` table, which the plan seeder fills from `config/plans.php` and the `.env`: prices, plan and product IDs, limits and features. Refresh the config cache and run the seeder after changing **anything** there, including any `PLAN_*`, `RAZORPAY_PLAN_*` or `CREEM_PRODUCT_*` value:

```bash
cd /var/www/omniconnect-api/current
sudo -u www-data -H php8.3 artisan optimize
sudo -u www-data -H php8.3 artisan db:seed --class="Database\Seeders\Growth\SubscriptionPlanSeeder" --force
```

A plan without a Razorpay plan ID cannot be sold through Razorpay; a plan without a Creem product in a currency cannot be sold in that currency. A tier without a price shows **Contact us** on the plans page. Database migrations only add missing plan rows and keys; they never change a stored price, gateway ID or limit, so the seeder is the way to apply your changes.

:::tip Test the whole loop
Use test keys and test plans first. Subscribe from a test workspace, pay with the gateway's test card, and check that **Billing → Your plan** shows the plan as active and an invoice appears under **Billing → Charges**. Then switch every value to live keys and live IDs and run the seeder again.
:::

## 4. Invoice and GST details

Invoices for SaaS payments are generated by OmniConnect with your company as the supplier. Set your details in the API `.env`:

```bash title="/var/www/omniconnect-api/shared/.env"
COMPANY_LEGAL_NAME="Your Company Pvt Ltd"
COMPANY_ADDRESS_LINE1="Street address"
COMPANY_ADDRESS_LINE2=
COMPANY_CITY=Ahmedabad
COMPANY_STATE=Gujarat
COMPANY_ZIP=380001
COMPANY_COUNTRY=India
COMPANY_GSTIN=24ABCDE1234F1Z5
COMPANY_EMAIL=billing@example.com
COMPANY_PHONE=+91...
COMPANY_WEBSITE=https://www.example.com
GST_RATE=18
GST_SAC_CODE=9973
GST_INCLUSIVE=true
```

| Variable | Default | What it does |
|---|---|---|
| `COMPANY_*` | `COMPANY_COUNTRY=India`, website falls back to `WEBSITE_URL` | Supplier block on the invoice |
| `GST_RATE` | `18` | GST percentage |
| `GST_SAC_CODE` | `9973` | SAC code printed on the invoice |
| `GST_INCLUSIVE` | `true` | Marks the price as GST-inclusive |

For customers whose billing country is India, GST is split out of the amount charged: **CGST + SGST** when the customer's state equals `COMPANY_STATE`, **IGST** otherwise. Customers enter their state and tax ID under **Billing → Billing details**. Outside India no GST lines are added.

## 5. Merchant payments: each workspace's own account

Workspaces collect money from **their** customers through **their own** Razorpay or Creem account: payment links and QR codes sent in chats, checkout for orders, and order automations. You configure nothing on the server for this; the API shows each workspace the webhook URL to use.

![Payments](/docs/omniconnect/images/platform-payment-links.webp "Commerce → Payments: payment links and QR codes collected through the workspace's own gateway")

### Connect Razorpay (workspace)

:::steps
### Open Commerce → Payments
Or click **Connect Razorpay** on the Razorpay card in **Connectors → Integrations**.

### Create keys in Razorpay
In the workspace's own Razorpay dashboard, generate an API key (see step 1 above) and copy the **Key Id** and **Key Secret**.

### Create the webhook in Razorpay
Copy the **Webhook URL** shown in the platform (`https://api.yourdomain.com/api/v1/connectors/razorpay/webhook`). In Razorpay **Account & Settings → Webhooks → Add New Webhook**, paste it, choose a secret, and tick `qr_code.credited`, `qr_code.closed`, `payment_link.paid`, `payment_link.expired` and `payment_link.cancelled`.

### Connect
Back in the platform fill in **Key ID**, **Key secret** and **Webhook secret**, and click **Connect Razorpay**.
:::

The Key ID must start with `rzp_test_` or `rzp_live_`. Payments are verified with the `X-Razorpay-Signature` header against that workspace's webhook secret. A scheduler job (`payments:reconcile-razorpay`, every minute) also re-checks open requests, so a missed webhook does not leave a payment stuck.

### Connect Creem (workspace)

:::steps
### Get the key and secret
In the workspace's own Creem dashboard copy an **API key** and create a webhook for `https://api.yourdomain.com/api/v1/connectors/creem/webhook` (shown in the platform with a copy button) with the events `checkout.completed`, `refund.created` and `dispute.created`. Copy the webhook's signing secret.

### Fill in the form
In **Commerce → Payments** switch to Creem (or click **Connect Creem** in **Connectors → Integrations**) and fill in:

| Field | What it does |
|---|---|
| **API key**, **Webhook secret** | The key and the webhook's signing secret |
| **Currency** | **USD** or **EUR**. Every payment request on this account uses it. |
| **Tax** | **Prices include tax** (the customer pays exactly the requested amount) or **Tax is added on top** (Creem adds the customer's sales tax at checkout) |
| **What you sell** | One or more tax categories: **Digital goods or services**, **Software (SaaS)**, **E-books**. When several are chosen, each payment request asks for its **Type of sale**. |

### Connect
Click **Connect Creem**.
:::

### Where buyers land after paying

The buyer sees a receipt page on the platform, `https://app.yourdomain.com/pay/complete`, built from `FRONTEND_URL` in the API `.env`. Set `FRONTEND_URL` to your platform's address, or buyers are sent to the wrong host.

| Gateway | How the buyer gets there |
|---|---|
| **Razorpay** (payment links) | Each link is created with `callback_url` set to `{FRONTEND_URL}/pay/complete?provider=razorpay&request=<request id>` (`callback_method` `get`) |
| **Creem** | The checkout's success URL is the API's `{APP_URL}/api/v1/connectors/creem/return`. It verifies Creem's signed redirect with the workspace's API key, records the payment if the checkout is completed, and redirects to `{FRONTEND_URL}/pay/complete?provider=creem&status=…&request=<request id>` |

The page needs no sign-in. It reads the status from the public endpoints `GET /api/v1/connectors/razorpay/requests/{id}/public-status` and `GET /api/v1/connectors/creem/requests/{id}/public-status` (rate-limited), which report what OmniConnect's records say (updated by the verified webhook), never what the redirect claims. It shows **Payment received**, **Confirming your payment** (and keeps checking) or **Payment not completed**. Razorpay QR codes have no redirect.

### Switching or disconnecting

**Disconnect** asks *Disconnect Razorpay?* (or Creem): open payment links stop accepting payments. Connecting a *different* account also closes the open requests created with the old one. **Check connection** tests the stored keys again.

Connecting a gateway counts as an integration and is subject to the workspace's plan. See [Billing, Plans & Limits](doc:admin/billing).

## Shopify billing

Workspaces that connect a Shopify store can also be billed through Shopify (an app subscription on the store's Shopify bill), and the optional *Shopify automations* add-on costs US$4.99 per 30 days on the store's Shopify bill. On servers whose `APP_ENV` is not `production` or `staging`, Shopify charges are created as test charges. See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify).

## Troubleshooting

| Symptom | Fix |
|---|---|
| Subscribing fails with a "not configured" error | `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` (or `CREEM_API_KEY`) are empty or config is cached. |
| Subscription stays pending after paying | The SaaS webhook is missing, points at the wrong URL, or its secret differs from `RAZORPAY_WEBHOOK_SECRET` / `CREEM_WEBHOOK_SECRET`. Check the delivery log in the gateway dashboard. |
| Plan cannot be bought through Razorpay | `RAZORPAY_PLAN_*` empty when the seeder ran. Set it and run the seeder again. |
| A tier shows **Contact us** | Its price (`PLAN_<TIER>_<CYCLE>_<CURRENCY>`) is empty. Set the price and the matching gateway ID (without the ID it still can't be bought through that gateway), refresh the config cache and run the seeder. |
| Workspace payment links never turn *paid* | The workspace webhook was created in a different Razorpay mode (test vs live) than the keys, or its secret differs from **Webhook secret**. |
| Buyers land on a wrong address after paying | `FRONTEND_URL` in the API `.env` does not point to the platform. Fix it and run `php8.3 artisan optimize`. |

## Related

:::cards
- [Billing, Plans & Limits](doc:admin/billing) What workspaces see on the billing pages.
- [Payment Links, QR & Transactions](doc:admin/payments) Collecting payments in chats.
- [Orders & Checkout](doc:admin/orders-checkout) Checkout for WhatsApp orders.
- [Third-Party Service Costs](doc:admin/third-party-costs) Gateway fees and Meta charges.
:::
