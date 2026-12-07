---
title: Dashboard
description: The admin home screen — GMV and revenue KPIs with period deltas, the health strip, revenue, category, sign-up and order charts, top events and recent activity.
---

The **Dashboard** (`/`) is the first page after sign-in. It gives every staff role, from Support up, a live picture of the platform for the last 7, 30 or 90 days. The page is `lib/features/dashboard/dashboard_page.dart`, and all of its numbers come from one Cloud Function, `adminOverview` (Support role), which reads `users`, `events`, `orders`, `tickets`, `reports`, `verifications` and `adminAudit` with Firestore aggregation queries.

![Dashboard](/docs/evento/images/admin-dashboard.webp "Dashboard: GMV hero, KPI tiles, health strip and charts")

The header greets you by first name ("Good morning, *name*", "Good afternoon" or "Good evening") with the date and time. On the right:

- A **7d / 30d / 90d** switch sets the range. The default is 30 days. The range runs from midnight *n − 1* days ago to now.
- **Refresh** reloads the figures.

## KPI tiles

| Tile | What it counts | Opens |
|---|---|---|
| **Gross volume (GMV)** | Sum of `total` of orders with status `paid` created in the range, with a sparkline and "*n* paid orders · last *n* days" | — |
| **Net platform revenue** | "Booking fees + plans & credits": the `fees` of every paid order, plus the full `total` of paid Evento plan and credit orders. Host plan subscriptions and donations go to hosts and are not counted | — |
| **Paid orders** | Number of `paid` orders created in the range | Orders |
| **New users** | Profiles created in the range, with "*n* total members" | Users |
| **Tickets sold** | Tickets with status `valid` or `used` created in the range, with the all-time count | Tickets & Check-ins |
| **Check-ins** | All-time: the larger of used tickets and the sum of `stats.checkins` across events | Tickets & Check-ins |
| **Refunds** | Number of `refunded` orders in the range, with the refunded amount | Orders filtered to *Refunded* (`/orders?status=refunded`) |

GMV, Paid orders and New users show a change chip against the previous period of the same length (for example the 30 days before the current 30). When the previous period is close to zero the percentage can be very large.

:::note Test-mode money
GMV and revenue add up every paid order, whether it was paid with **test keys** on Stripe, PayPal or Razorpay, with the simulated **Demo card** (`testMode: true`) or created by the demo seed. They become real money only once you use live keys and `PAYMENTS_MODE=live` ([Payment Gateways](doc:admin/payment-gateways)). Remove demo and test orders before you rely on these figures.
:::

## Health strip

A row of small tiles under the KPIs. Each one with a link opens its module.

| Tile | Source | Opens |
|---|---|---|
| Total users | Count of `users` | Users |
| Active hosts | Users with `stats.hosted > 0` | Hosts & Payouts |
| Published events | Events with status `published` | Events |
| Upcoming events | Published events starting from now | — |
| Pending reports | All reports minus resolved and dismissed ones (highlighted when above 0) | Reports & Moderation |
| Pending verifications | `verifications` with status `pending` (highlighted when above 0) | Networking → Verification history (`/networking?tab=verifications`) |

Identity verification auto-approves in the shipped code, so *Pending verifications* normally stays at 0 until you connect a KYC provider ([Networking & Verification](doc:admin/networking)).

## Charts

| Chart | Shows |
|---|---|
| **Revenue** | Two lines per day: *Gross volume* (sum of paid order totals) and *Platform revenue* (fees, plans and credits) |
| **Events by category** | A donut of published and cancelled events by `category` (events without one count as *Other*) |
| **Signups** | New members per day |
| **Orders** | Paid orders per day |

## Top events

"By gross ticket sales in range": up to six events ranked by the gross of their paid ticket orders in the range (subtotal minus discount). In quiet periods the table is filled up with all-time best sellers by `stats.revenue`, so it is never empty. Columns: **Event** (flyer, city and date), **Status**, **Orders**, **Sold**, **Gross**. Click a row to open the [event detail](doc:admin/events); **All events** opens the Events list.

## Recent activity

"Orders, signups and admin actions": the ten newest items from three feeds, merged by time.

- The six newest orders: "*buyer* · *order number*", the event or order type, amount and status chip.
- The six newest audit entries: the action (for example *User · Suspend*) and "*actor email* → *target*".
- The four newest sign-ups: "New member · *name*".

For the full trail of staff actions use the [Audit Log](doc:admin/audit-log).

## Tips

- The dashboard reads at most 20,000 users and orders in the range for the daily series. At very large volumes move these charts to pre-aggregated daily documents.
- If the page shows "Couldn't load this", the `adminOverview` function failed or is not deployed. Check the Functions logs in Firebase Console and that your region matches `asia-south1` ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).

**Next:** [Users →](doc:admin/users)
