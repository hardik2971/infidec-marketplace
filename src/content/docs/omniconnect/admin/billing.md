---
title: Billing, Plans & Limits
description: How OmniConnect subscriptions work: the 14-day trial, the Pro plan, Razorpay or Creem checkout, GST invoices, usage limits, plan errors, switching and cancelling.
---

Every OmniConnect workspace starts with a **14-day free trial** with every feature unlocked. To keep using it afterwards, the workspace subscribes to the paid plan, monthly or yearly. **Billing** in the sidebar (under **Account**) has four tabs: **Your plan**, **Switch plan**, **Billing details** and **Charges**.

Billing opens for the **Owner**, **Administrator** and **Billing manager** roles. Any member can read the billing details, but only these roles can change them, subscribe, switch or cancel.

![Billing](/docs/omniconnect/images/platform-billing.webp "Billing → Your plan: current plan, renewal date, usage this period and what the plan includes")

:::note You are the operator
These subscriptions are what *your customers* (the workspaces on your OmniConnect installation) pay *you*. The money goes to your own Razorpay and Creem accounts, configured in the API `.env` ([Payments (Razorpay & Creem)](doc:providers/payments)). This is separate from the Razorpay and Creem keys a workspace connects under Commerce to collect payments from its own customers.
:::

## Plans and prices

The plan catalogue has one plan, **Pro**, sold in two billing cycles. It is created by the database seeder (`SubscriptionPlanSeeder`) and every subscription unlocks the same full feature set.

| Cycle | India (Razorpay, INR) | International (Creem, USD) | International (Creem, EUR) |
|---|---|---|---|
| **Monthly** | ₹1,000 | $10.99 | €9.99 |
| **Yearly** | ₹10,000 | $109 | €99 |

Prices are list prices before tax. To change them, edit the amounts in `app/Services/Subscriptions/PlanCatalog.php` (and the matching Razorpay plans and Creem products), then run the seeder again ([Database, Migrations & Seeders](doc:installation/database)).

### Which payment provider is used

OmniConnect picks the gateway automatically:

1. If Creem is not configured, **Razorpay** is always used.
2. Otherwise, the **Country** in Billing details decides: India uses **Razorpay**, any other country uses **Creem**.
3. Without a country, the WhatsApp number's country code (+91 → Razorpay) and then the owner's dialling code are used.

A workspace that installed OmniConnect through the Shopify app can also be billed through Shopify; such a plan is changed from the Shopify app in the store admin.

## The trial

- Starts automatically at sign-up and lasts **14 days**.
- Every feature and limit of the paid plan is available, except the public API, which has a smaller trial quota ([API Access & Tokens](doc:admin/api-access)).
- When it ends without a subscription, features that need a plan are refused with `402 SUBSCRIPTION_REQUIRED` and the message *Your free trial has ended. Choose a plan to continue.* Your data is kept.

The demo account created by `php artisan omniconnect:demo-account` gets a trial of several years, so it never expires.

## Subscribe

:::steps
### Add billing details
Open **Billing → Billing details** and fill in the form (below). A subscription cannot start without billing details.

### Open the plans
Open **Billing → Switch plan**. It lists the plans from the catalogue, one card per cycle (**Pro Monthly** and **Pro Yearly**), with the real price in your currency: **INR** (plus GST, through Razorpay) for India, or **USD** / **EUR** (through Creem) elsewhere, with a USD/EUR switch. The yearly card shows the monthly equivalent and the saving.

### Choose the plan
Click **Choose Pro Monthly** or **Choose Pro Yearly**. If billing details are missing, the cards say *Add your billing details first* and link to the form.

### Pay
You are redirected to the gateway's checkout: Razorpay for India, Creem elsewhere. Complete the payment.

### Confirmation
The gateway sends you back to the platform's billing callback, which shows **Confirming your payment**, then **Payment confirmed**, and returns you to **Your plan**. The gateway's webhook also activates the subscription, so it becomes active even if the browser is closed early.
:::

:::tip If confirmation fails
The callback page says *We couldn't confirm the payment*. If you were charged, the gateway webhook usually activates the plan within moments; reload **Your plan**. Make sure the subscription webhooks are configured ([Payments (Razorpay & Creem)](doc:providers/payments)).
:::

## Your plan

| Card | Shows |
|---|---|
| Plan header | Status (for example *Active*), the plan name and cycle (for example *Pro Monthly*), the price per month or year, the gateway it is billed through, the **Current period** (or **Access until** once cancelled), the **Next charge** date, and badges for a scheduled switch or a cancellation. Buttons: **Change plan**, **Manage payment** (Creem) and **Cancel plan**. |
| **Usage this period** | Used / limit bars for each metered item, turning amber at 75% and red at 90% |
| **Payment method** | Card brand, last four digits and expiry, with **Update** |
| **Included in your plan** | Every feature and limit of the plan |

Without a subscription the page shows *You're on a free trial: N days left* (or *You're not on a paid plan* once the trial is over) with **See plans**.

**Manage payment** and **Update** open the Creem customer portal, where card details are managed for Creem subscriptions. Razorpay subscriptions are managed through the Razorpay checkout and e-mails.

## Usage and plan limits

| Limit | Paid plan and trial |
|---|---|
| Campaigns per month | Unlimited |
| Automation triggers per month | 5,000 |
| Team members (seats) | Unlimited |
| AI agent replies per month | 1,000 |
| API calls per month | 20,000,000 (trial: 1,000) |
| Webhook endpoints | Unlimited |
| Chatbots, contacts, segments, integrations | Unlimited |

Monthly counters (campaigns, automation triggers, AI replies, API calls) start again on the first day of each calendar month. Features such as advanced analytics export, scheduled reports, the knowledge base, webhooks, the developer API and the integrations are all included.

When the **AI agent replies** run out, the agent hands its chats to your team and the owner is notified; it does not start again in those chats by itself ([the monthly reply limit](doc:admin/ai-assistant#the-monthly-reply-limit)).

### Plan errors

When a request goes beyond the plan, the API answers with one of these codes. The platform shows the message in a toast.

| Status | Code | Meaning | Fix |
|---|---|---|---|
| 402 | `SUBSCRIPTION_REQUIRED` | No active subscription and the trial has ended | Subscribe |
| 403 | `PLAN_UPGRADE_REQUIRED` | The feature is not part of the plan | Change plan |
| 403 | `PLAN_LIMIT_REACHED` | A count limit is used up; the response includes `limit` and `used` | Wait for the monthly reset, remove items, or raise the limit |

See [Security, Tenancy, Roles & Plan Limits](doc:api/security) for how the gates are enforced.

### Arriving with a plan already chosen

A link to `/billing/switch-plan?plan=pro&cycle=annual` (or `cycle=monthly`) preselects that plan: the page scrolls to its card, which is highlighted with a **Your pick** badge. This is how a plan picked on the website's pricing page reaches billing: it is carried through sign-up and onboarding ([Sign Up, Sign In & Onboarding](doc:admin/getting-started)).

## Switch plan

On a paid plan, **Switch plan** shows the same cards in your subscription's currency, marks yours **Your current plan**, and reminds you: *A new plan takes effect when this billing period ends. Switches are not prorated.*

:::steps
### Pick the new plan
Click **Choose Pro Yearly** (or the plan you want).

### Confirm the switch
**Switch to Pro Yearly?** explains that your current plan stays active until the end of the paid period and the new plan starts, and is billed, from then. Click **Schedule switch**. With Razorpay you then authorise the new plan's payment.

### Check Your plan
**Your plan** shows the badge *Switching to Yearly on* the date, and a note that nothing is prorated. A Razorpay switch still waiting for authorisation shows **Complete payment** and **Discard**.
:::

- **Switching takes effect at the end of the current period, with no proration.** Nothing is charged on the day you switch and no credit is given for unused time.
- **Yearly → Monthly**: not available directly. Cancel the plan (it stays active until the year ends), then choose Monthly.
- Only one switch can be scheduled at a time, and a cancelled plan cannot be switched.
- The currency of an active plan cannot be changed.
- A plan billed through Shopify is changed from the Shopify app in the store admin.

## Billing details

**Billing → Billing details** holds the company details printed on invoices; changes apply to future invoices.

| Field | Notes |
|---|---|
| **Company name** | Required |
| **Billing email** | Invoices and receipts go here |
| **Tax ID (VAT, GST…)** | Required when the country is India (your GSTIN) |
| **Country** | Required; decides Razorpay or Creem and whether GST applies |
| **Address line 1**, **Address line 2** | Address line 1 is required |
| **City**, **State or region**, **Postal code** | Required |

Click **Save changes**.

### Invoices and GST

Every subscription payment gets an invoice. For customers in **India**, prices include GST (18% by default), split into CGST + SGST when the customer is in the same state as your company, or IGST otherwise. The issuer details come from the API `.env`:

```bash title="omniconnect-api/.env"
COMPANY_LEGAL_NAME=
COMPANY_ADDRESS_LINE1=
COMPANY_CITY=
COMPANY_STATE=
COMPANY_ZIP=
COMPANY_COUNTRY=India
COMPANY_GSTIN=
COMPANY_EMAIL=
# optional: GST_RATE=18, GST_SAC_CODE=9973, GST_INCLUSIVE=true
```

## Charges

**Billing → Charges** has two tabs:

- **Payments & invoices**: one row per subscription payment, with the **Date** it was paid, the **Plan** (for example *Pro Monthly*), the **Amount** in its currency and the **Status** (a failed payment shows the reason under it). Paid rows have an **Invoice** button that opens the invoice.
- **WhatsApp (Meta) charges**: the WhatsApp (Meta) messaging charges of the connected WhatsApp Business Account for a period, by category (marketing, utility, authentication, service). They are read from Meta's pricing analytics; when the number is not connected, an estimate from your sent messages is shown without a cost.

:::note
WhatsApp messaging fees are billed by Meta to the payment method on the WhatsApp Business Account, not through OmniConnect. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

## Cancel

On **Your plan**, click **Cancel plan** and confirm **Cancel your subscription?**.

- The plan stays active until the end of the current billing period; the header shows **Ends** with the date and **Access until**.
- A scheduled switch is cancelled too.
- After the period ends, features that need a plan return `402 SUBSCRIPTION_REQUIRED`. Data is kept, and you can subscribe again at any time.

## Related

:::cards
- [Payments (Razorpay & Creem)](doc:providers/payments) Configure the gateways, plans, products and webhooks.
- [Third-Party Service Costs](doc:admin/third-party-costs) What Meta, AI and hosting cost.
- [API Access & Tokens](doc:admin/api-access) API quota and rate limits per plan.
- [Team, Teams & Roles](doc:admin/team-roles) Give someone the Billing manager role.
:::
