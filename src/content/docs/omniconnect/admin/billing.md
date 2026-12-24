---
title: Billing, Plans & Limits
description: How OmniConnect subscriptions work: the 14-day trial, the Starter, Pro and Enterprise plans, Razorpay or Creem checkout, upgrades and downgrades, GST invoices, usage limits and plan errors.
---

Every OmniConnect workspace starts with a **14-day free trial** with every Pro feature unlocked. To keep using it afterwards, the workspace subscribes to a paid plan, monthly or yearly. **Billing** in the sidebar (under **Account**) has four tabs: **Your plan**, **Switch plan**, **Billing details** and **Charges**.

Billing opens for the **Owner**, **Administrator** and **Billing manager** roles. Only these roles can read or change billing details, see payments and invoices, subscribe, switch or cancel ([Team, Teams & Roles](doc:admin/team-roles)).

![Billing](/docs/omniconnect/images/platform-billing.webp "Billing → Your plan: current plan, renewal date, usage this period and what the plan includes")

:::note You are the operator
These subscriptions are what *your customers* (the workspaces on your OmniConnect installation) pay *you*. The money goes to your own Razorpay and Creem accounts, configured in the API `.env` ([Payments (Razorpay & Creem)](doc:providers/payments)). This is separate from the Razorpay and Creem keys a workspace connects under Commerce to collect payments from its own customers ([Payment Links, QR & Transactions](doc:admin/payments)).
:::

## Plans

There are three plan tiers, cheapest first: **Starter**, **Pro** and **Enterprise**. Each one is sold monthly or yearly. The tiers, their limits, features and channels are defined in one file, `omniconnect-api/config/plans.php`.

| Tier | Meant for |
|---|---|
| **Starter** | Small teams answering customers on WhatsApp and a second channel |
| **Pro** | Every channel, AI agents, automation and integrations for growing teams. Every trial is on Pro. |
| **Enterprise** | High volume: more AI replies, automation runs and API calls, for large teams |

![Plans](/docs/omniconnect/images/platform-plan.webp "Billing → Switch plan: one card per tier, a Monthly/Yearly switch and the Compare plans table")

### Prices

Prices are set in the API `.env`, in the currency's main unit (for example `499` = ₹499, `9.99` = $9.99), before tax. Pro has built-in prices when its keys are empty:

| Pro | India (Razorpay, INR) | International (Creem, USD) | International (Creem, EUR) |
|---|---|---|---|
| **Monthly** | ₹1,000 | $10.99 | €9.99 |
| **Yearly** | ₹10,000 | $109 | €99 |

Starter and Enterprise have no built-in prices. A tier is only on sale when it has a price **and** the matching gateway plan or product ID. A tier without a price shows **Contact us** on its card, and checkout refuses it (*The Enterprise plan isn't on sale yet. Contact us to get it.*). `PLAN_CONTACT_URL` (a `mailto:` or a page address) is the link under **Contact us**.

```bash title="omniconnect-api/.env"
PLAN_CONTACT_URL=mailto:sales@example.com
PLAN_STARTER_MONTHLY_INR=499
PLAN_STARTER_MONTHLY_USD=5.99
RAZORPAY_PLAN_STARTER_MONTHLY=plan_XXXXXXXXXXXX
CREEM_PRODUCT_STARTER_MONTHLY_USD=prod_XXXXXXXXXXXX
```

The values above are examples. The full list of keys (`PLAN_<TIER>_<CYCLE>_<CURRENCY>`, `RAZORPAY_PLAN_<TIER>_<CYCLE>`, `CREEM_PRODUCT_<TIER>_<CYCLE>_<CURRENCY>`) and how to create the matching plans in Razorpay and products in Creem are in [Payments (Razorpay & Creem)](doc:providers/payments). After changing a price, a gateway ID or a limit, refresh the config cache and run the plan seeder again:

```bash title="omniconnect-api"
php artisan config:cache
php artisan db:seed --class="Database\Seeders\Growth\SubscriptionPlanSeeder"
```

:::warning Review Starter and Enterprise before you sell them
The Starter and Enterprise limits in `config/plans.php` are suggestions. Check them, change them if you need to, and run the seeder before you put a price on these tiers. Do not take anything away from Pro: existing subscribers and every trial are on it.
:::

### Which payment provider is used

OmniConnect picks the gateway automatically:

1. If Creem is not configured, **Razorpay** is always used.
2. Otherwise, the **Country** in Billing details decides: India uses **Razorpay** (INR, plus GST), any other country uses **Creem** (USD or EUR).
3. Without a country, the WhatsApp number's country code (+91 → Razorpay) and then the owner's dialling code are used.

A workspace that installed OmniConnect through the Shopify app can also be billed through Shopify. Such a plan is changed from the Shopify app in the store admin.

## Limits per plan

The server enforces these limits. *Unlimited* means no cap; *—* means the plan does not include it.

| Limit | Starter | Pro (and trial) | Enterprise |
|---|---|---|---|
| Contacts | 5,000 | Unlimited | Unlimited |
| Team members (owner included) | 3 | Unlimited | Unlimited |
| Campaigns per 30 days | 30 | Unlimited | Unlimited |
| Campaign messages a month | 5,000 | Unlimited | Unlimited |
| Automation runs a month | 1,000 | 5,000 | 25,000 |
| AI replies a month | 200 | 1,000 | 5,000 |
| Chatbot flows | 5 | Unlimited | Unlimited |
| Knowledge bases | 1 | Unlimited | Unlimited |
| Segments | 10 | Unlimited | Unlimited |
| Extra channels (besides the WhatsApp number) | 2 | Unlimited | Unlimited |
| Connected apps | 2 | Unlimited | Unlimited |
| API keys | — | Unlimited | Unlimited |
| API calls a month | — | 20,000,000 (trial: 1,000) | 50,000,000 |
| Webhook endpoints | — | Unlimited | Unlimited |
| Phone numbers (voice bots) | — | Unlimited | Unlimited |
| Call minutes a month | — | Unlimited | Unlimited |

How the counters work:

- **Monthly** counters (campaign messages, automation runs, AI replies, API calls, call minutes) start again on the first day of each calendar month.
- **Campaigns** count the campaigns published in the last 30 days, today included.
- **AI replies** count AI agent replies in chats, every answer of a voice bot on the phone, and every Comment to DM check the AI makes with the platform's AI key. Work done with the workspace's own AI keys is not counted ([AI Assistant & Copywriter](doc:admin/ai-assistant#the-monthly-reply-limit)).
- **Call minutes** count every call rounded up to the full minute, the same count the calls page shows ([Phone Calls](doc:admin/phone-calls)).
- **Phone numbers** count the connected phone lines used for calls and voice bots ([Voice Bots](doc:admin/voice-bots)).
- **Connected apps** count Shopify, HubSpot, Google, Razorpay, Creem and WooCommerce connections. Reconnecting an app that is already connected is always allowed.
- **Team members** count active members, the owner included.

### Features and channels per plan

Pro and Enterprise include every feature and every channel. Starter includes:

- **Channels:** WhatsApp, Website chat and Telegram (not SMS, Messenger, Instagram or Email).
- **Features:** WhatsApp catalog, shared team inbox, auto routing, chatbot builder, knowledge base, AI agent and campaign analytics.
- **Chatbot builder:** every step except *WhatsApp Flow*, *Google Sheet*, *Webhook* and the two *Collect payment* steps (Razorpay and Creem).

Starter does **not** include: WhatsApp Flows, the developer API and webhooks, analytics exports, scheduled reports, phone number masking, the API IP allow list, custom roles, carousel and offer templates, conversion tracking, dynamic segments, **phone calls and voice bots**, **call recordings**, Meta ads, Comment to DM, your own AI keys, campaigns on other channels with fallback, and HubSpot, Salesforce and Zoho.

A screen whose feature is not in the plan shows a lock notice that names the cheapest plan that includes it, with **See plans**. The full table is on **Switch plan → Compare plans**.

## The trial

- Starts automatically at sign-up and lasts **14 days**.
- It includes everything in Pro, except the public API, which has a smaller trial quota of 1,000 calls ([API Access & Tokens](doc:admin/api-access)).
- When it ends without a subscription, features that need a plan are refused with `402 SUBSCRIPTION_REQUIRED` and the message *Your free trial has ended. Choose a plan to continue.* Your data is kept.

The demo account created by `php artisan omniconnect:demo-account` gets a trial of several years, so it never expires ([Demo Account](doc:installation/demo-account)).

## Subscribe

:::steps
### Add billing details
Open **Billing → Billing details** and fill in the form (below). A subscription cannot start without billing details.

### Open the plans
Open **Billing → Switch plan**. It shows one card per tier with the price in your currency: **INR** (plus GST, through Razorpay) for India, or **USD** / **EUR** (through Creem) elsewhere, with a USD/EUR switch. Use the **Monthly** / **Yearly** switch to change the cycle. A yearly price also shows its monthly equivalent.

### Choose the plan
Click **Choose Starter**, **Choose Pro** or **Choose Enterprise**. If billing details are missing, a notice says *Add your billing details before choosing a plan* and links to the form.

### Pay
You are sent to the gateway's checkout: Razorpay for India, Creem elsewhere. Complete the payment.

### Confirmation
The gateway sends you back to the platform's billing callback, which shows **Confirming your payment**, then **Payment confirmed**, and returns you to **Your plan**. The gateway's webhook also activates the subscription, so it becomes active even if the browser is closed early.
:::

:::tip If confirmation fails
The callback page says *We couldn't confirm the payment*. If you were charged, the gateway webhook usually activates the plan within moments; reload **Your plan**. Make sure the subscription webhooks are configured ([Payments (Razorpay & Creem)](doc:providers/payments)). If you closed the Razorpay window, you can finish paying from **Your plan**.
:::

### Arriving with a plan already chosen

A link to `/billing/switch-plan?plan=pro&cycle=annual` (or `cycle=monthly`, or another tier name) preselects that plan: the page shows that cycle and highlights the card with a **Your pick** badge. This is how a plan picked on the website's pricing page reaches billing: it is carried through sign-up and onboarding ([Sign Up, Sign In & Onboarding](doc:admin/getting-started)).

## Your plan

| Card | Shows |
|---|---|
| Plan header | Status (for example *Active*), the plan and cycle (for example *Pro Monthly*), the price, the gateway it is billed through, the **Current period** (or **Access until** once cancelled), the **Next charge** date, and badges for a scheduled switch or a cancellation. Buttons: **Change plan**, **Manage payment** (Creem) and **Cancel plan**. |
| **Usage this period** | Used / limit bars for each limit of the plan, turning amber at 75% and red at 90% |
| **Payment method** | Card brand, last four digits and expiry (or the bank for netbanking), with **Update** |
| **Included in your plan** | Every limit and feature of the plan |

Without a subscription the page shows *You're on a free trial: N days left* (or *You're not on a paid plan* once the trial is over) with **See plans**.

**Manage payment** and **Update** open the Creem customer portal, where card details are managed for Creem subscriptions. Razorpay subscriptions are managed through the Razorpay checkout and e-mails.

## Switch plan

On a paid plan, **Switch plan** marks your plan **Your current plan**. The button on the other cards says **Upgrade to** (a higher tier), **Move to** (a cheaper tier) or **Switch to** (the same tier in the other cycle). Before anything changes, a confirmation tells you when the new plan starts, whether anything is charged today, and which features you would lose.

| Change | Razorpay (INR) | Creem (USD/EUR) |
|---|---|---|
| **Upgrade** to a higher tier | Starts when the current billing period ends. Nothing is prorated. You authorise the new plan's payment next. | Starts at once (**Upgrade now**). The difference for the rest of the period is charged today. |
| **Move to** a cheaper tier | Starts when the current billing period ends (**Schedule switch**) | Starts when the current billing period ends (**Schedule switch**) |
| Monthly → Yearly on the same tier | Starts when the current billing period ends | Starts when the current billing period ends |

**Your plan** then shows *Switching to … on* the date. A Razorpay switch still waiting for authorisation shows **Complete payment** and **Discard**.

Rules:

- **A downgrade must fit.** If the workspace uses more than the cheaper plan allows (for example more contacts, team members, chatbots, channels, connected apps or phone numbers), the switch is refused and the message lists each one, for example *Your workspace uses more than the Starter plan allows (Contacts: 7,200 in use, 5,000 allowed). Remove the extra ones, then switch.*
- **Yearly → Monthly**: not available directly. Cancel the plan (it stays active until the year ends), then choose Monthly.
- Only one switch can be scheduled at a time, and a cancelled plan cannot be switched.
- The currency of an active plan cannot be changed.
- A tier that is not on sale in your currency cannot be chosen.
- A plan billed through Shopify is changed from the Shopify app in the store admin.

## Billing details

**Billing → Billing details** holds the company details printed on invoices. Changes apply to future invoices.

| Field | Notes |
|---|---|
| **Company name** | Required |
| **Tax ID (GSTIN, VAT…)** | Required for businesses in India (your GSTIN) |
| **Billing email** | Invoices are sent here. Empty = the account owner's email. |
| **Billing phone** | Optional |
| **Address line 1**, **Address line 2**, **Address line 3** | Address line 1 is required |
| **City**, **State or region**, **Postal code** | Required. The state decides CGST + SGST or IGST. |
| **Country** | Required. Decides Razorpay or Creem and whether GST applies. |

Click **Save changes**. The **Account owner** card below shows the owner's name, email and phone, and which gateway the workspace is billed through.

## Invoices and GST

Every paid subscription payment has an invoice. The invoice number looks like `INV-202612-1A2B3C`: the month it was paid and the start of the payment ID.

For customers whose country is **India**, the invoice is a **Tax invoice**. The amount paid includes GST (18% by default), split into **CGST + SGST** when the customer's state is the same as your company's state (or is empty), or **IGST** when it is another state. The invoice shows your GSTIN, the customer's GSTIN and the SAC code. Customers in other countries get a plain **Invoice** without GST.

The issuer (your company) details come from the API `.env`:

```bash title="omniconnect-api/.env"
COMPANY_LEGAL_NAME="Example Company Pvt Ltd"
COMPANY_ADDRESS_LINE1="101 Example Street"
COMPANY_ADDRESS_LINE2=
COMPANY_CITY=Surat
COMPANY_STATE=Gujarat
COMPANY_ZIP=395001
COMPANY_COUNTRY=India          # empty = India
COMPANY_GSTIN=24ABCDE1234F1Z5
COMPANY_EMAIL=billing@example.com
COMPANY_PHONE=
COMPANY_WEBSITE=https://example.com
GST_RATE=                      # empty = 18
GST_SAC_CODE=                  # empty = 9973
GST_INCLUSIVE=                 # empty = true: the invoice says "Prices include GST."
```

Write `COMPANY_STATE` the same way your customers write their state (for example *Gujarat*), because the two are compared to choose CGST + SGST or IGST. Run `php artisan config:cache` after changing these values.

## Charges

**Billing → Charges** has two tabs:

- **Payments & invoices**: one row per subscription payment, with the **Date** it was paid, the **Plan** (for example *Pro Monthly*), the **Amount** in its currency and the **Status** (a failed payment shows the reason under it). Search by invoice number, payment ID or plan, and filter by status (**Paid**, **Failed**, **Refunded**).
- **WhatsApp (Meta) charges**: the WhatsApp (Meta) messaging charges of the connected WhatsApp Business Account for a period, by category (marketing, utility, authentication, service). They are read from Meta's pricing analytics; when the number is not connected, an estimate from your sent messages is shown without a cost.

On a paid row:

| Action | What it does |
|---|---|
| **View** (or click the row) | Opens the invoice: who it is billed to, the line, the GST lines and the total |
| **PDF** | Saves the invoice as a PDF file |
| Envelope icon (**Email invoice**), or **Resend email** in the invoice | Sends the invoice to the billing email (or the owner). At most 3 sends per invoice an hour. |
| **Razorpay invoice** (in the invoice) | Opens Razorpay's own invoice, when the payment has one |

Invoice emails need a working mail server ([Email (SMTP)](doc:providers/email-smtp)).

:::note
WhatsApp messaging fees are billed by Meta to the payment method on the WhatsApp Business Account, not through OmniConnect. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

## Cancel

On **Your plan**, click **Cancel plan** and confirm **Cancel your subscription?**.

- The plan stays active until the end of the current billing period; the header shows **Ends** with the date and **Access until**.
- A scheduled switch is cancelled too.
- After the period ends, features that need a plan return `402 SUBSCRIPTION_REQUIRED`. Data is kept, and you can subscribe again at any time.

## Plan errors

When a request goes beyond the plan, the API answers with one of these codes. The platform shows the message in a toast.

| Status | Code | Meaning | Fix |
|---|---|---|---|
| 402 | `SUBSCRIPTION_REQUIRED` | No active subscription and the trial has ended | Subscribe |
| 403 | `PLAN_UPGRADE_REQUIRED` | The feature, channel or chatbot step is not part of the plan | Change plan |
| 403 | `PLAN_LIMIT_REACHED` | A count limit is used up; the response includes `limit` and `used` | Wait for the monthly reset, remove items, or move to a bigger plan |
| 422 | `DOWNGRADE_OVER_LIMITS` | A switch to a cheaper plan would go over its limits; the response lists `over_limits` | Remove the extra items, then switch |

See [Security, Tenancy, Roles & Plan Limits](doc:api/security) for how the gates are enforced.

## Related

:::cards
- [Payments (Razorpay & Creem)](doc:providers/payments) Configure the gateways, plans, products and webhooks.
- [Third-Party Service Costs](doc:admin/third-party-costs) What Meta, AI and hosting cost.
- [API Access & Tokens](doc:admin/api-access) API quota and rate limits per plan.
- [Team, Teams & Roles](doc:admin/team-roles) Give someone the Billing manager role.
:::
