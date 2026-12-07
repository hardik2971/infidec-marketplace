---
title: Plans & Subscriptions
description: Paid Evento members, host plans sold to fans and their subscribers — comp or extend a plan, grant credits and cancel a subscription.
---

**Plans & Subscriptions** (`/plans`) covers the two kinds of recurring revenue in Evento:

- **Evento plans** that people buy from Evento: attendee plans (Explorer free, Evento Member, Founder Pass) and host plans (Community free, Growth, Enterprise). See [Evento Plans & Credits](doc:guide/plans-credits).
- **Host plans** that hosts sell to their own fans, and the **subscriptions** people take out on them. See [Host Plans](doc:guide/host-plans).

Everyone can read this module. Admins can comp plans, grant credits and cancel subscriptions. The page is `lib/features/plans/plans_page.dart`; the backend is `adminListPlans`, `adminCompPlan`, `adminGrantCredits` and `adminCancelSubscription`. Plans, credit packs and host subscriptions are paid through the gateways ([Payment Gateways](doc:admin/payment-gateways)); comps and granted credits create no payment. Each purchase is a one-off payment for one period: nothing renews or charges automatically.

![Plans](/docs/evento/images/admin-plans.webp "Plans & Subscriptions with KPIs and the three tabs")

## KPIs

| Tile | Meaning |
|---|---|
| Paid attendee plans | Users on Evento Member or Founder Pass |
| Paid host plans | Users on Growth or Enterprise |
| Host plans on sale | Documents in `hostPlans` |
| Active subscriptions | Subscriptions with status `active` |
| Subscription MRR | Monthly value of active subscriptions (annual prices ÷ 12) |

## Tabs

Switch tabs with the pills, or deep link with `/plans?tab=members|hostPlans|subscriptions`.

| Tab | Rows | Columns | Filters |
|---|---|---|---|
| **Evento members** | Every user with a paid attendee or host plan (counted once even if they have both) | Member, Attendee plan, Host plan, AI intros, Renews | Status (Active, Cancelled), Plan (Evento Member, Founder Pass, Growth (host), Enterprise (host)) |
| **Host plans** | Plans hosts sell | Plan (title, kind, number of events), Host, Price (/mo and /yr), Subscribers, Revenue, Status | Status |
| **Subscriptions** | People subscribed to host plans | Subscriber, Plan (with host), Billing (price and period), Status, Started, Renews | Status |

Each tab has its own search ("Search member name or email", "Search plan or host", "Search plan or subscriber"). Click a row to open its drawer.

## Member drawer: comp a plan or grant credits

The **Plan & credits** drawer shows the person (click to open their profile), their **Plans** (attendee plan and renewal, host plan and renewal), **Credit balances**, and a "Last comp" banner if staff gave them a plan before. Admins see two buttons.

### Comp / extend plan

:::steps
### Click Comp / extend plan
The dialog "Comp or extend a plan" explains: "Gives *name* a plan at no charge (no order is created). Picking the same plan extends it from the current renewal date; picking the free plan downgrades."

### Choose the plan type and plan
**Plan type**: *Attendee* (Member / Founder) or *Host* (Growth / Enterprise). **Plan**: Explorer (Free), Evento Member ($7.99/mo · 5 AI intros), Founder Pass ($19.99/mo · unlimited intros), or Community (Free), Growth ($39/mo · campaigns, plans), Enterprise ($159/mo).

### Choose the duration
**1 mo**, **3 mo**, **6 mo** or **12 mo** (not shown for free plans).

### Add a reason and click Apply plan
The reason is required, for example "Speaker at Peach AI Summit — 3 months on us".
:::

Behind the scenes `adminCompPlan` writes the plan fields on the user (`attendeePlan` or `hostPlan`, status `active`, period and the new renewal date) without creating an order. For a new plan (not an extension) it also adds the plan's AI intro allowance to the user's credits (1,000 for the unlimited plan), and a paid attendee plan turns on the verified badge, as a purchase would. The user is notified "Evento gifted you *plan* — Your plan is active until *date*." Picking the free plan clears the status and renewal (audit `plan.downgrade`); anything else is audited as `plan.comp`.

The plan prices shown in the dialog are fixed labels in `plans_page.dart`. If you change pricing in `evento_app/lib/core/config/plans.dart` and `functions/src/plans.js`, update these labels too.

### Grant credits

**Grant credits** opens a form with **Credit type** (*AI intros* — networking intro credits, *Swipes* — extra daily swipes, *SMS credits* and *Email credits* for campaigns), **Quantity** (1 to 100,000) and a required reason. `adminGrantCredits` adds the quantity to `users/<uid>.credits.<kind>`, notifies the user ("You received *n* AI intro credits") and writes `credits.grant` with the old and new balance.

## Host plan drawer

Shows Monthly, Annual, Subscribers and Revenue, the **Host** (opens Hosts & Payouts), the plan's **Benefits** and its **Subscribers**. It has no actions: hosts manage their own plans in the app.

## Subscription drawer: cancel

The drawer shows the plan title, status, price, period and start date, **People** (subscriber and host, each opening their page) and **Billing** (renews or ends, period, order ID, subscription ID).

Admins see **Cancel subscription** on active subscriptions. The dialog explains: "Same as the subscriber cancelling in the app: it stops renewing, access continues until *date*, and the plan's subscriber count drops. Both the subscriber and the host are notified. Test mode — no refund is issued." Cancelling never refunds, even for a subscription paid through a gateway. **Reason (shared with the host)** is required.

`adminCancelSubscription` calls the same `cancelSubscriptionCore` as the app's unsubscribe (`business.js`) with `cancelledBy: 'admin'`. The subscriber is told "Your *plan* was cancelled — Access continues until *date*", the host is told it was cancelled by Evento, and the audit log records `subscription.cancel`. To return money, refund the subscription's order in [Orders & Payments](doc:admin/orders), which refunds a gateway payment at the provider.

**Next:** [Campaigns →](doc:admin/campaigns)
