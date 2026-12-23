---
title: Subscription Plans
description: Optional subscription plans for the platform owner. Charge each rental business a monthly or yearly plan fee through your own Stripe or Razorpay account, with limits enforced by Firestore rules and Cloud Functions.
---

Booqora can charge every rental business (workspace) on your installation a **plan fee**. You create the plans, the businesses choose one in the Rental Platform, and the fees are paid into **your own** Stripe or Razorpay account.

Subscription plans are **optional and switched off** in the package. While they are off, every workspace has every feature with no limits, exactly as before.

:::note Plan fees and booking payments are separate
Plan fees go to the platform owner's gateway account, set in **Platform admin → Billing settings**. Customer payments for rentals still go to each business's own Razorpay, Stripe or PayPal account ([Payment Gateways](doc:admin/payment-gateways)). The two never mix.
:::

## What a plan controls

Every limit is checked on the server, not only on screen, so it cannot be bypassed from a browser or a modified app.

| What the plan controls | Where it is enforced |
|---|---|
| Number of products | Firestore rules: each product create or delete must change the counter in `usage/{workspaceId}` by exactly 1 |
| Number of team members | Firestore rules: an invite needs a free seat; joining and removing a member change the counter |
| Online store bookings | The `onlineOrder` Cloud Function refuses bookings when the plan has no online store |
| Online payments from customers | `paymentConfig` and `createPayment` refuse when the plan has no online payments |
| Plan ended (expired, trial over) | Firestore rules: the workspace becomes **read-only**. Nothing is deleted |

## Workspace statuses

| Status | Meaning |
|---|---|
| **Trialing** | Free trial of the trial plan, until the trial end date |
| **Active** | Paying for a plan, or on the free plan |
| **Payment overdue** (`past_due`) | The last renewal failed. The workspace keeps working while the gateway retries |
| **Complimentary** | Free access with no limits, given by the platform owner |
| **Expired** | The trial or plan has ended and there is no free plan. The workspace is read-only |

## Set up subscription plans

:::steps
### Deploy the backend, the platform and the mobile app together
```bash
cd platform
firebase deploy --only firestore:rules,functions,hosting --project your-firebase-project-id
```
The new platform writes the plan counters that the new rules expect. Release the matching Mobile App build (`1.0.4+6` or later) at the same time: older app versions do not update the counters, so after the new rules are live they cannot add or delete products.

### Make yourself the platform owner
The platform-owner role is a server-only custom claim. The app never grants it, and no account becomes platform owner automatically. Set it from your computer with a Google account that can manage the Firebase project:

```bash
cd platform/functions
gcloud auth application-default login          # once
node scripts/set-platform-admin.mjs you@example.com --project your-firebase-project-id
node scripts/set-platform-admin.mjs --list --project your-firebase-project-id
node scripts/set-platform-admin.mjs you@example.com --remove --project your-firebase-project-id
```

Sign out and back in. **Platform admin** then appears in the user menu at the bottom left of the Rental Platform (`/platform`).

### Connect your payment gateway
Open **Platform admin → Billing settings**, choose **Stripe** or **Razorpay** and click **Connect keys**. Start with **test** keys.

| Gateway | What to paste |
|---|---|
| Stripe | Secret key (`sk_test_…`) and webhook signing secret (`whsec_…`) |
| Razorpay | Key ID, Key Secret and webhook secret |

The keys are checked with the gateway, then stored on the server only (`platformSecrets/billing`, unreadable by any app user). The page shows only their last characters.

### Add the webhook
Copy the **Webhook URL** shown in the dialog into your gateway dashboard:

| Gateway | Webhook URL | Events |
|---|---|---|
| Stripe | `https://asia-south1-your-firebase-project-id.cloudfunctions.net/stripeBillingWebhook` | `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed` |
| Razorpay | `https://asia-south1-your-firebase-project-id.cloudfunctions.net/razorpayBillingWebhook` | All `subscription.*` events |

### Create your plans
Open **Platform admin → Plans** and click **New plan**. Create:

- one **free plan** (both prices 0) with small limits. Workspaces move to it after a trial or a cancellation. Without a free plan they become read-only instead;
- one or more **paid plans** with a monthly and/or yearly price.

For each plan set the name, a short description, the **Team members** and **Products** limits (empty = unlimited), the **Online store** and **Online payments** switches, extra highlights and the order on the plans page.

Stripe prices and Razorpay plans are created for you at the first checkout. Changing a plan's price creates a new gateway price; existing subscribers keep theirs.

### Choose the trial and turn subscriptions on
In **Platform admin → Billing settings** set:

| Setting | Meaning |
|---|---|
| Name shown on checkout | Your company name on the gateway checkout page |
| Currency | The plan currency. Razorpay subscriptions use INR |
| App address | Where workspaces return after checkout, if you host Booqora on your own domain |
| Trial days | 0 = no trial. One trial per owner |
| Plan during the trial | The plan a new workspace uses during its trial |
| After a trial or cancellation | Usually your free plan; or **Use read-only instead** |

Then switch **Subscriptions** on and click **Save billing settings**.
:::

:::warning Existing workspaces are not cut off
When you switch subscriptions on, every workspace that already exists gets **complimentary** access: no limits and no payments, until you change it. New workspaces start with the trial.
:::

## Platform admin

**Platform admin** (`/platform`) is visible only to the platform owner. It has four tabs.

| Tab | What it shows |
|---|---|
| **Income** | Plan payments received, number of workspaces per status, and **Include test payments** to show test-mode payments too |
| **Plans** | Your plans with prices and limits; create, edit or retire a plan |
| **Workspaces** | Every workspace with its owner, plan, status, usage, buy date, renewal or end date, gateway, billing period, payment method and payments received |
| **Billing settings** | Gateway keys, webhook URLs, currency, trial and the Subscriptions switch |

On the **Workspaces** tab, **What the statuses and dates mean** explains each column. The menu on a row, and **View full details**, let you:

- **Give complimentary access**: no limits and no payments, until you change it;
- **Start or extend a trial** on a plan of your choice for a number of days;
- **End access**: the workspace moves to the free plan, or becomes read-only if there is none. Nothing is deleted.

These actions are disabled while a workspace pays for a plan: only its owner can cancel a paid subscription.

**View full details** also shows the workspace's payments and its **billing history**: every change of status or plan, newest first.

The **Plan & billing** section of Settings is hidden for the platform owner's own account.

## What workspace owners see

| Where | What |
|---|---|
| **Settings → Plan & billing** (`/settings/billing`) | Current plan, usage meters ("3 of 5 used"), the plans with monthly or yearly prices, checkout, cancel (Stripe: at the end of the period, can be undone) and invoices |
| A banner at the top of the platform | During a trial ("Free trial of the Pro plan: 5 days left"), after a failed payment, before a cancelled plan ends, or when the workspace is read-only |
| A dialog when a limit is reached | **Plan limit reached** or **Your plan has ended**, with a button to the plans |
| **Mobile App** | The plan status and limits only. Plans are chosen and paid for on the web, so the app has no in-app purchases (Google Play payments policy) |
| **Marketing Website** `/pricing` | Your active plans, read live from the platform |

**Settings → Plan & billing** appears only while subscriptions are on.

## Keeping subscriptions in sync

- The gateway webhooks update each workspace's `billing/{workspaceId}` record when a subscription starts, renews, fails or ends.
- `billingDaily` runs every day at 03:00 (Asia/Kolkata). It ends lapsed trials and re-checks subscriptions with the gateway in case a webhook was missed.
- `onBillingChanged` records every status or plan change in `billingHistory` (server-only) and keeps the buy, renewal and end dates.

## Where things live

| Data | Path | Who can read it |
|---|---|---|
| Plans | `plans/{planId}` | Everyone (the pricing page shows them) |
| Billing settings (no keys) | `platform/billing` | Everyone; written only by the `platformBilling` function |
| Gateway keys | `platformSecrets/billing` | Server only |
| A workspace's plan and status | `billing/{workspaceId}` | Members of that workspace and the platform owner; written only by Cloud Functions |
| Plan counters | `usage/{workspaceId}` | Members and the platform owner; changed only by the exact rules above |
| Plan invoices and history | `billingInvoices`, `billingHistory` | Server only |

The Cloud Functions are `billing` (workspace owners), `platformBilling` (platform owner), `stripeBillingWebhook`, `razorpayBillingWebhook`, `billingDaily`, `onWorkspaceCreated` and `onBillingChanged`.

## Going live

:::steps
### Test the whole flow with test keys
Subscribe, renew, cancel, and try a failed payment (Stripe test card `4000 0000 0000 0341`).

### Switch to live keys
Replace the keys with live keys in **Billing settings** and add the live webhook in the gateway dashboard. Income is shown separately for test and live payments.
:::

:::note Costs
Stripe and Razorpay charge their own fee on every plan payment. These fees are not included in the purchase price ([Third-Party Service Costs](doc:admin/third-party-costs)).
:::

**Next:** [Account →](doc:admin/account)
