---
title: Plans & Credit Packages
description: Create subscription plans with prices, included credits, trial days and limits, and one-time credit packages with bonus credits that customers buy from Billing.
---

VoxPilot earns money in two ways, both configured under **Commerce** in the Super Admin sidebar:

- **Plans** (`/admin/plans`, **Plans & Pricing**): subscription tiers with a monthly and yearly price, included credits per period and hard limits.
- **Credit packages** (`/admin/packages`, **Credit Packages**): one-time credit top-ups.

Credits are the platform currency. Calls consume credits per billable minute and phone numbers consume a monthly rental in credits, both set in [Platform Settings](doc:superadmin/settings-storage#configuration).

## Plans & Pricing

![Plans & Pricing](/docs/voxpilot/images/admin-plans.webp "Plan cards with price, included credits, trial, status badges, limits and features")

Each plan is a card with its name and slug, a star when featured, the monthly price and the yearly price, badges (credits per month, trial days, **Active**/**Inactive**, **Hidden**), the limits, the feature list and "N workspaces on this plan". The seed creates **Starter** (free, 100 credits, 14-day trial), **Growth**, **Scale** and **Enterprise**.

### Create or edit a plan

:::steps
### Click New plan
Or the pencil icon on an existing card. The dialog says "Prices are in the plan currency. Use -1 for unlimited limits."

### Name, slug and currency
The slug is generated from the name for new plans: lowercase letters, numbers and dashes, 2–40 characters, unique. Currency is a 3-letter code such as `USD`.

### Prices, credits and trial
**Monthly price** and **Yearly price** in normal currency units (stored in minor units). **Included credits / period**. **Trial days** from 0 to 90. **Sort order** controls the order on the pricing page and in the console.

### Limits
Enforced by the API for every workspace on the plan.

### Features
Up to 20 short lines "shown on pricing", for example "Signed webhooks". Press <kbd>Enter</kbd> or **Add**.

### Switches and Save plan
**Active** (available for checkout), **Public** (shown on the pricing page) and **Featured** (highlighted as recommended).
:::

| Limit | Key | Notes |
|---|---|---|
| AI agents | `agents` | `-1` = unlimited |
| Campaigns | `campaigns` | `-1` = unlimited |
| Contacts | `contacts` | `-1` = unlimited |
| Concurrent calls | `concurrentCalls` | At least 1. Shown against live calls in the live monitor |
| Phone numbers | `phoneNumbers` | `-1` = unlimited |
| Team members | `teamMembers` | `-1` = unlimited |
| Knowledge (MB) | `knowledgeMb` | At least 1 |

### Deleting and retiring plans

The delete icon is disabled while any workspace is on the plan, and the API answers "Plan is assigned to tenants. Deactivate it instead." To retire a plan, switch off **Active** (no new checkouts) and **Public** (hidden from the pricing page). Existing customers keep it until you move them from [Tenants](doc:superadmin/tenants#suspend-reactivate-or-change-the-plan).

:::tip Default plan for sign-ups
New self-service workspaces get the plan chosen in **Platform Settings → Sign-up → Default plan for new workspaces** plus the **Trial credits on sign-up**. See [Platform Settings & Storage](doc:superadmin/settings-storage).
:::

:::note Which gateways can sell a plan
Plans renew automatically with **Stripe** (or the **sandbox** gateway in test installs). With **PayPal** or **Razorpay** they are sold prepaid: one payment for one month or one year, renewed by paying again, with reminders before the end. Set each plan's currency to one your gateways can charge (Razorpay: INR or USD). See [Payment Gateways](doc:superadmin/payment-gateways).
:::

## Credit Packages

![Credit Packages](/docs/voxpilot/images/admin-packages.webp "Credit packages with credits, bonus, price, price per credit, units sold and status")

The table shows **Package**, **Credits**, **Bonus**, **Price**, **Per credit** (price divided by credits plus bonus), **Sold** (paid purchases) and **Status**. The seed creates **Pro Pack**, **Business Pack** and **Enterprise Pack**.

### Create or edit a package

| Field | Notes |
|---|---|
| Name | Required, for example "Pro Pack" |
| Credits | At least 1 |
| Bonus credits | 0 or more |
| Price | In normal currency units |
| Currency | 3-letter code |
| Active | "Visible to tenants in Billing" |

Packages cannot be deleted. Use **Deactivate** on the row to stop selling one; **Activate** brings it back.

### What happens when a customer buys

Once the gateway confirms the payment by webhook, VoxPilot adds two ledger entries to the workspace: a `purchase` for the credits ("Purchased Pro Pack") and, if there is a bonus, a `grant` "Bonus credits (Pro Pack)". **Bonus credits expire after 90 days**; the maintenance job removes any expired bonus still unused. Purchased credits do not expire.

## Pricing checklist

:::steps
### Decide your credit price
Set **Credits per billable minute** and **Phone number rental** in [Platform Settings](doc:superadmin/settings-storage#configuration).

### Check your costs
Read the estimated provider cost per minute in [Usage & Costs](doc:superadmin/usage-queue-audit#usage-costs) and [Third-Party Service Costs](doc:admin/third-party-costs).

### Set plans and packages
Make sure the price per credit leaves a margin over your provider cost.

### Connect a gateway
Add Stripe (automatic renewal) and/or PayPal or Razorpay (prepaid plans) in [Payment Gateways](doc:superadmin/payment-gateways).
:::

## Related

- [Billing, Plans & Credits](doc:admin/billing-credits) (what the customer sees)
- [Tenants (Workspaces)](doc:superadmin/tenants#adjust-credits)
- [Payment Gateways](doc:superadmin/payment-gateways)
