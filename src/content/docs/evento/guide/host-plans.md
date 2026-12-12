---
title: Host Plans (Subscriptions)
description: How Evento hosts on Growth create monthly or annual subscription plans for members or sponsors, link events to them, track subscribers and revenue, and how attendees subscribe and cancel.
---

Host plans let a host sell recurring access, for example "AI Collective Insider: $15 a month for members-only events and free RSVPs". There are two kinds: **Event Plans** for members and **Sponsor Plans** for sponsors. This is different from the Evento platform plans in [Evento Plans & Credits](doc:guide/plans-credits). The code is in `lib/features/plans/` (`create_host_plan_screen.dart`, `host_plan_form.dart`, `host_plans_screen.dart`, `host_plan_manage_screen.dart`, `plan_page_screen.dart`, `my_subscriptions_screen.dart`) and the server side is `syncPlanEvents`, `subscribeHostPlan`, `unsubscribeHostPlan` and `planAnalytics` in `business.js`.

## Who can create one

Hosts on **Growth** or higher. On Community, **Set Up Subscription** shows "Start a Subscription Model … Subscription plans are available on Growth and above." and opens the host paywall; the server refuses too ("Subscription plans are available on the Growth plan.").

## Create a plan

Open it from **+** → **Subscription Plan** ("Sell recurring access to your events"), Profile → **Set Up Subscription**, or Settings → **My Subscription Plans** → **Create New Event Plan** / **Create New Sponsor Plan**.

![Host plans](/docs/evento/images/app-host-plans.webp "My Subscription Plans with Event Plans and Sponsor Plans")

:::steps
### Pick the kind
**Create Event Subscription Plan** or **Create Sponsor Subscription Plan**.

### Step 1: Plan Details
| Field | Rules |
|---|---|
| **Plan Title** / **Sponsorship Plan Title** | At least 3 characters |
| **Monthly Price** | At least $1 |
| **Plan Benefits** / **Sponsorship Benefits** | At least one point ("e.g. Early RSVP", "e.g. Logo on every event banner"); **Add Point** adds more |
| **Description** | With an AI **Generate** button |
| **Annual Subscription** | "Give a discount to people who subscribe annually." Pick 10%, 15% or 20%, or **Or Set Your Own** (1–90%). The app shows "$15 × 12 − 20% = $144.00 (saves $36.00)" |
| **Annual Banner** | **Show % Discount** ("20% OFF!") or **Show Amount Saved** ("SAVE $36!") |

### Step 2: Include Events
Select upcoming events you host (**Next (N)**), or **Skip for Now** and add them later.

### Step 3: Preview
Check the subscriber-facing page and tap **Launch**.

### Published
**Subscription Published!** "Your subscription plan is now live!" with **Share** and **Done**.
:::

The plan is saved in `hostPlans/<id>`. `syncPlanEvents` then adds the plan to each included event's `subscriptionPlanIds` (and removes it from events you took out).

## Link events to a plan

Events can also be linked from the wizard's **Event Tickets** step ([Create an Event](doc:guide/create-event#step-2-event-tickets)):

| Option | Effect for subscribers |
|---|---|
| **Subscribers Exclusive** ("Only subscribers can RSVP for this event.") | Only active subscribers of the selected plan(s) can book. Others see **Subscribe Now** |
| **Free for Plan Subscribers** | Paid tickets cost $0 for active subscribers ("Subscriber Perk" line at checkout) |
| Visibility **Subscribers** | The event is listed with a Subscribers Only chip |

A subscription counts as active while its status is `active`, or `cancelled`, **and** its paid period has not ended. Free subscriptions stay active until they are cancelled.

## Manage a plan

![Host plan page](/docs/evento/images/app-host-plan-page.webp "Manage Subscription Plan: details, analytics and subscribers")

Tap **Manage** on a plan (`/host-plans/<id>`):

- **Details**: edit the plan and **Save Changes**; **Events included (N)** with **Add Event** and **Remove from plan**.
- **Analytics** (from `planAnalytics`): **All-Time Revenue**, **MRR** (annual subscriptions counted as one twelfth), **Revenue over time**, **Subscribers** (Total, This Month), **Churn** (cancelled ÷ all), and **Events** (Completed, Upcoming). **Export** creates a CSV summary.
- **Subscribers List**: search, **Active only**, each subscriber with Annual or Monthly, price and "Since <date>", **View profile**, and **Export CSV**.
- Menu: **View plan page**, **Share plan**, **Archive plan** ("New members won't be able to subscribe … Current subscribers keep access until their billing period ends.").

## Subscribe (attendee)

The public plan page (`/plan/<id>`) shows the title, host, "WHAT'S INCLUDED", **Included Events** and a **Monthly Plan** / **Annual Plan** choice. It can be reached from the host's profile (**Subscribe**), an event's **Subscribe Now** button or a shared link.

:::steps
### Choose the period
Monthly or Annual, then **Subscribe Now** ("By continuing, you agree to the Terms of Use and Privacy Policy. Each payment covers one period and doesn't renew automatically; we'll remind you before it ends.").

### Pay
The **Payment** checkout (`/checkout`) with the same gateway tiles as tickets: **Card** (Stripe), **PayPal**, **UPI** (Razorpay, when it can charge USD) and, while the server runs `PAYMENTS_MODE=test`, **Demo card**. **Continue to pay $X** calls `createPayment` (`purpose: 'hostPlan'`) and opens the gateway's hosted page. A **free** plan (price $0) needs no payment: it subscribes straight away through `subscribeHostPlan`.

### Subscribed
After a gateway payment the **Payment** screen shows **Subscription Confirmed!** "You’re subscribed. This payment covers one period and doesn’t renew automatically." with the amount, payment method, order and **Access until**. (The Demo card and free plans show "You're subscribed to <plan>. You'll receive notifications when the host adds new events to the subscription.") Paid subscriptions are followed by a receipt email headed "You’re subscribed to <plan>".
:::

The subscription is created by `verifyPayment` once the gateway confirms the money, or by `subscribeHostPlan` for free plans and the Demo card (paid plans are refused there under `PAYMENTS_MODE=live`). Both refuse inactive plans, your own plan and a second free subscription. Buying a paid plan you already have **renews** it: the same subscription is extended from its current end date. It saves an order (`kind: 'subscription'`) and a `subscriptions/<id>` document with the period, price and end date, adds one to the plan's subscriber count and revenue and to the host's subscribers stat, and notifies the host ("<name> subscribed to <plan>"). At 100, 500 and 1,000 subscribers the host also gets a milestone notification.

## Cancel a subscription (attendee)

Profile menu → **My Subscriptions** (`/subscriptions`) lists your plans under **Event Plans** and **Sponsor Plans**. Open one (**Manage My Subscription**) to see **Active until** or **Ends on**, **Paid** and **Renew** (paid plans), then **Unsubscribe**: "You'll still have full access to this plan until the next billing period on <date>." with an optional reason and **Stay Subscribed**. `unsubscribeHostPlan` marks it cancelled and lowers the counts.

:::note Renewals and payouts
A payment covers one month or one year and is not charged again. The subscriber gets one reminder, in the app and by email, 3 days before the end date. When the period ends without a renewal, the subscription becomes `expired`, subscriber-only events and free tickets lock again, and the host's subscriber count goes down. The money is collected into your platform's Stripe, PayPal or Razorpay account. Host payouts are still in test mode, so the host's revenue is tracked in Evento but not transferred until you add Stripe Connect ([Payments](doc:app/payments)).
:::

:::note Sponsor plans
The Tickets step says "Subscribers of selected plan will be auto-listed as sponsors." This is not implemented on the server in this version: add sponsors manually with **Manage Roles**.
:::

## Tips

- Demo: Ava's "AI Collective Insider" costs $15 a month or $144 a year (20% OFF, SAVE $36), includes 3 events and has 4 subscribers.
- Share the plan link (`<web url>/plan/<id>`) in your event descriptions and campaigns.

## Related

- [Evento Plans & Credits](doc:guide/plans-credits)
- [Event Details & RSVP](doc:guide/event-details-rsvp#5-subscriber-only-events)
- [Plans admin](doc:admin/plans)
