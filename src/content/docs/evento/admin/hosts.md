---
title: Hosts & Payouts
description: Everyone who hosts on Evento with events, ticket revenue and payout state, the host detail page, and marking payout accounts reviewed, disabled or enabled.
---

**Hosts & Payouts** (`/hosts`) is a host-focused view of the user base: what each host sells, what they earned and the state of their payout account. All roles can read it; admins can review and disable payouts. The pages are `lib/features/hosts/hosts_page.dart` and `host_detail_page.dart`; the backend is `adminListHosts`, `adminGetHost` and `adminSetPayoutStatus`.

:::warning Payouts are test mode and the flags are admin-only
Hosts "connect" payouts instantly in the app (`connectPayouts` in `business.js`, test mode). Ticket payments are real gateway payments (Stripe, PayPal or Razorpay, [Payment Gateways](doc:admin/payment-gateways)), but they settle into **your** platform account: Evento tracks each host's revenue and never transfers money to hosts. Pay hosts out yourself, or build Stripe Connect (Express accounts and transfers), which is not included. The **Reviewed** and **Disabled** states are flags on the host's profile (`payouts.adminStatus`). The mobile app does not read them yet, so disabling payouts does not stop anything in the app today. When you add Stripe Connect, read this flag before creating transfers.
:::

## Host list

![Hosts](/docs/evento/images/admin-hosts.webp "Hosts with events, tickets, revenue and payout state")

A user counts as a host if they have hosted at least one event, have a paid host plan (Growth or Enterprise), or have connected payouts.

- **Summary tiles**: Hosts, Payouts connected, Needs review, Payouts disabled, Ticket revenue (all time).
- **Search**: "Search host name, email, city".
- **Filters**: **Payouts** (Needs review, Reviewed, Not connected, Disabled) and **Host plan** (Community, Growth, Enterprise).
- **Columns**: **Host**, **Host plan**, **Events** (with the number upcoming), **Tickets**, **Revenue**, **Payouts** (state chip), **Joined**.

### Payout states

| State | Meaning |
|---|---|
| Not connected | The host has not connected a payout account in the app |
| Needs review | Connected, no admin has reviewed it yet |
| Reviewed | An admin clicked **Mark reviewed** |
| Disabled | An admin disabled payouts (overrides the other states) |

## Host detail

Click a row to open `/hosts/<uid>`.

- **Hero**: name, chips *Payouts · <state>*, *Suspended* if the account is suspended, and *Test-mode payouts*. **User profile** opens the [user page](doc:admin/users).
- **KPIs**: Events hosted, Upcoming, Tickets sold, Ticket revenue, Refunded, Active subscribers.
- **Hosted events** (up to 50; click to open) with **Orders**, which opens `/orders?uid=<uid>`.
- **Payout account**: Status, Mode, Connected, Reviewed (date and reviewer), Booking fees earned, Donations, Subscription sales, Paid orders.
- **Subscription plans** the host sells. Clicking one opens Plans & Subscriptions on the *Host plans* tab (`/plans?tab=hostPlans`).
- **Admin history**: audit entries for this host.

## Actions (Admin role)

| Button | Shown when | Dialog | Effect |
|---|---|---|---|
| **Mark reviewed** | State is *Needs review* | "Mark payout account reviewed?", optional note | Sets `payouts.adminStatus: 'reviewed'`, `reviewedAt` and the reviewer's email. Audit `payouts.review` |
| **Disable payouts** | State is not *Disabled* | "Disable payouts for *name*?", **Reason (shared with the host)** required | Sets `adminStatus: 'disabled'` with reason, time and your email; notifies the host "Payouts paused by Evento". Audit `payouts.disable` |
| **Enable payouts** | State is *Disabled* | "Re-enable payouts?", optional note | Clears the disabled fields and returns to *Reviewed* if it was reviewed before; notifies "Payouts are active again". Audit `payouts.enable` |

The disable dialog states the limits plainly: "Flags the host's payout account as disabled and notifies them. Ticket sales continue. (Payouts are test-mode; the mobile app doesn't read this flag yet.)" A red banner on the page then shows who disabled payouts, when and why.

Mark reviewed is refused if the host has not connected payouts ("This host hasn't connected a payout account yet.") or if payouts are disabled.

## Related

:::cards
- [Users](doc:admin/users) Suspend a host account.
- [Plans & Subscriptions](doc:admin/plans) Host plans and their subscribers.
- [Payments](doc:app/payments) How payments and payouts work in the app.
:::

**Next:** [Organizations →](doc:admin/organizations)
