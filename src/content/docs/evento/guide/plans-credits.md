---
title: Evento Plans & Credits
description: Evento's attendee plans (Explorer, Evento Member, Founder Pass) and host plans (Community, Growth, Enterprise, Revenue Partner), what each unlocks, the paywall and checkout, cancelling, and credit packs.
---

Evento earns from two kinds of platform plan: **attendee plans** for people who want to network more, and **host plans** for organisers who want paid tickets, bigger events and campaigns. On top of plans, users can buy **credit packs**. Prices are defined once in `lib/core/config/plans.dart` and mirrored on the server in `evento_backend/functions/src/plans.js`; purchases go through `purchasePlan`, `cancelPlan`, `undoCancelPlan` and `buyCredits` in `business.js`.

Host-sold subscriptions (a host charging their own members) are a different feature: see [Host Plans (Subscriptions)](doc:guide/host-plans).

## Attendee plans

| | **Explorer** | **Evento Member** | **Founder Pass** |
|---|---|---|---|
| Tagline | Free forever | Stop attending. Start connecting. | The room comes to you. |
| Annual billing | $0 | $7.99/month ($95.88 a year) | $19.99/month ($239.88 a year) |
| Monthly billing | $0 | $9.99/month | $24.99/month |
| Connection requests | 5 per month | Unlimited | Unlimited |
| Ticket platform fee | 10% + $0.99 | 8% + $0.99 | 6% + $0.99 |
| AI intros | Purchased credits only | 5 per month, then purchased credits | Unlimited |
| Swipes | 10 free a day | 10 free a day + rewind | Unlimited + rewind |
| Verified badge | | Yes, on purchase | Yes, on purchase |

Direct messages, the community feed, profiles, the QR business card and people search are free on every plan. Explorer members can get the verified badge through [verification](doc:guide/matching).

## Host plans

| | **Community** | **Growth** | **Enterprise** | **Revenue Partner** |
|---|---|---|---|---|
| Tagline | Free forever | For growing communities | For high-volume organisers | Custom pricing |
| Annual billing | $0 | $39/month ($468 a year) | $159/month ($1,908 a year) | **Book a Demo** |
| Monthly billing | $0 | $48.75/month | $198.75/month | |
| Events | 3 per month | Unlimited | Unlimited | Unlimited |
| Attendees per event | 75 | Unlimited | Unlimited | Unlimited |
| Ticketing | Free events only | Paid & tiered tickets, promo codes | Same | Same |
| Recurring events | No | Yes | Yes | Yes |
| Host subscription plans | No | Yes | Yes | Yes |
| Campaign SMS / month | 0 | 5,000 | 10,000 | Custom |
| Campaign emails / month | 0 | 25,000 | 50,000 | Custom |

Guest lists, QR check-in, event chat, co-host, sponsor and speaker roles, sales analytics and CSV exports are included in every host plan. **Revenue Partner** is a contact option: **Book a Demo** opens an email to your support address, and you agree the terms directly. There is no checkout for it; add agreed SMS or email volumes with **Grant credits** in the Admin Panel ([Plans & Subscriptions](doc:admin/plans)).

## What is enforced in this version

| Rule | Where |
|---|---|
| Explorer: 5 connection requests per month | `sendConnectionRequest` |
| Ticket fee by attendee plan | `computeQuote` |
| Swipes: 10 free a day, credits, unlimited for Founder Pass or the add-on; rewind not on Explorer | `swipe`, `rewindSwipe` |
| Community: free tickets only, no recurring events, 75 attendees, 3 events a month | `publishEvent` and the wizard |
| Paid tickets need connected payouts | `publishEvent` and the wizard |
| Email and SMS campaigns need Growth; monthly allowances and overage | `sendCampaign` and the Campaigns screen |
| Host subscription plans need Growth | `syncPlanEvents` and the Set Up Subscription screen |
| AI intros: none on Explorer, 5 a month on Evento Member, unlimited on Founder Pass; then purchased credits | `aiIntro` |
| A plan counts only until its end date; after it the free plan's limits apply | `planOf` in `plans.js`, used by every rule above |

:::note Keep the plan copy honest
The plan cards (`plans.dart`), the comparison table (`compare_plans_screen.dart`) and the paywall texts (`paywall_copy.dart`) list only what this version provides. If you add a perk to them, add the matching check in the Cloud Functions too.
:::

## The paywall

![Paywall](/docs/evento/images/app-plans-paywall.webp "Attendee paywall with plan tabs, the billing switch and the renew button")

The paywall opens when a limit is hit (for example **Upgrade to publish**, the campaigns **Upgrade Plan** button or the swipe **Upgrade** button) and from Settings → **Evento Plan**. There are two versions: **EVENTO PREMIUM** for attendees (`/paywall/attendee`) and **EVENTO FOR HOSTS** (`/paywall/host`). Each one:

- opens with a headline that matches the reason, for example "You've reached your monthly 3-event limit" or "Paid ticketing is a Growth feature";
- has a tab per plan, a **Monthly** / **Annual (20% off)** switch, a billing line such as "$468 for 12 months, paid once. No automatic renewal." and the feature list ("Everything in Growth, plus:");
- ends with the main button, for example **Upgrade to Growth – $468 Annually**, **Renew …** on your own paid plan, or **Book a Demo** for Revenue Partner;
- offers secondary links such as **Compare all plans**, **Buy intro credits à la carte**, **Get extra swipes à la carte**, **Buy bulk SMS credits** or **Buy bulk email credits**.

**Compare plans** (`/paywall/compare`) shows every feature side by side, with **Attendee plans** and **Host plans** tabs.

## Buy a plan

:::steps
### Choose
Tap the upgrade button on the paywall or comparison page. Guests are asked to sign in first.

### Pay
**Payment** (`/checkout`) shows **Review Purchase** with the plan, period and total, and a blue test-mode badge ("Test mode — sandbox payment, no real money moves" with a gateway). Under **PAYMENT METHOD** pick **Card** (Stripe), **PayPal**, **UPI** (Razorpay, when it can charge USD) or, while the server runs `PAYMENTS_MODE=test`, **Demo card** (saved test card or Apple Pay). Tap **Continue to pay $X** (gateway) or **Pay $X and Confirm** (Demo card).

### Pay on the gateway page
The app calls `createPayment` (`purpose: 'plan'`), which prices the plan on the server and opens Stripe Checkout, PayPal or Razorpay. On the web the tab returns to the app; on a phone the app shows **Waiting for payment…** until you come back ([Tickets, Checkout & Refunds](doc:guide/tickets-checkout)).

### Done
The **Payment** screen shows **Plan Activated!** "Your plan is active. It doesn’t renew automatically — we’ll remind you before it ends." with the amount, payment method, order number and **Access until**. (The Demo card shows **Order Confirmed!** "You've successfully unlocked the <plan> plan!" instead.)
:::

![Receipt email](/docs/evento/images/email-receipt.webp "Receipt email for a Growth (Monthly) plan")

You also receive a receipt email, **"Receipt EV-…: <plan> (<period>)"**, headed "Welcome to <plan>", with the line items, total, order number, payment method and **Payment history** ([Email (SMTP) & Templates](doc:admin/email-smtp)).

**Behind the scenes** the plan is priced on the server and activated by `verifyPayment` once the gateway confirms the money (`testMode: false`, with a `payment` block); the Demo card uses `purchasePlan`, which the server refuses under `PAYMENTS_MODE=live`. Both save an order (`kind: 'plan'`), set `attendeePlan` or `hostPlan` with its period, status `active` and end date, add the verified badge for Member and Founder, and send the "Welcome to <plan>!" notification.

## Change or cancel a plan

![Manage plan](/docs/evento/images/app-manage-plan.webp "Settings, Evento Plan with the plan end date and actions")

Settings → **Evento Plan** (`/settings/plan`) shows **Your Attendee Plan** and **Your Host Plan**: the price, "Active until <date> · renew any time, we'll remind you 3 days before", "Your plan includes:" and **Renew <plan> · $X**, **Change Plan** / **Upgrade Plan**, **View billing history** and **Cancel Membership** / **Cancel Host Plan**.

Cancelling asks "Are you sure?", then "Sorry to see you go" with a reason (It's too expensive, I don't use the premium features …) and **End Membership**. The result: "We've cancelled your membership. Keep enjoying the <plan> features until <date>." with **Undo cancel request**. `cancelPlan` sets the status to `cancelled` and keeps the plan until its end date. A cancelled plan gets no renewal reminder.

## Renewals and expiry

Evento plans are **prepaid**: each payment covers one period (a month or a year) and is never charged again automatically.

| When | What happens |
|---|---|
| Any time before the end date | **Renew** on Settings → Evento Plan or on the paywall buys another period. It is added to the current end date, so no paid days are lost |
| 3 days before the end date | One reminder in the app and by email, which opens the plan page. Cancelled plans are skipped |
| The end date passes | The free plan's limits apply immediately, because the server works out the plan from its end date on every check |
| Within 15 minutes after that | The `reminders` scheduler (`lifecycle.js`) moves the account to Explorer or Community and tells the person. Their events, orders and connections are kept |

:::note Plans without an end date
A paid plan with no `…PlanRenewsAt` never expires. Only your own scripts can create one; purchases and admin comps always set an end date. To charge renewals automatically, you would need to add provider subscriptions (for example Stripe Billing).
:::

## Credit packs

![Credits](/docs/evento/images/app-credits.webp "Get Intro Credits with the pack list")

**Credits** (`/credits?kind=…`) sells four kinds of pack. Any signed-in user can buy them; they stack with any plan.

| Kind | Packs |
|---|---|
| AI intro credits | 5 for $4.99, 15 for $11.99 (Best value), 40 for $24.99, 100 for $49.99 |
| Swipes | 10 for $4.99, 25 for $9.99 (20% OFF), 50 for $16.99 (32% OFF); or unlimited swipes $19.99/month or $99.99/year |
| SMS credits | 1,000 for $19, 5,000 for $79, 15,000 for $199 (Popular), 50,000 for $549 |
| Email credits | 10,000 for $9, 50,000 for $39, 150,000 for $99 (Popular), 500,000 for $299 |

Tap a pack and **Get N … - $X** to go to the same **Payment** checkout and gateways as plans. After the gateway payment the Payment screen shows **Order Confirmed!** "Your purchase was added to your account.", and a receipt email ("Credits added" or "Unlimited swipes unlocked") follows. `buyCredits` (Demo card) or `verifyPayment` (gateway) saves an order (`kind: 'credits'`) and adds the quantity to `users/<uid>.credits` (or extends `swipeUnlimitedUntil`). The screen also offers **Upgrade to Membership Instead**.

The credits pages say SMS credits "roll over 90 days" and other credits "never expire". Credits are stored as plain counters, so in this version none of them expire.

## Related

- [Host Plans (Subscriptions)](doc:guide/host-plans)
- [Settings, Payments & Privacy](doc:guide/settings)
- [Plans admin](doc:admin/plans) (comp plans, grant credits, cancel subscriptions)
- [Payments](doc:app/payments)
- [Payment Gateways](doc:admin/payment-gateways)
