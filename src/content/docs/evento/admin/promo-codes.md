---
title: Promo Codes
description: Every discount code hosts created for their events, with usage and state, and how admins deactivate a code at checkout or reactivate it.
---

**Promo Codes** (`/promos`) lists the discount codes hosts create for their events ([Promo Codes & Campaigns](doc:guide/promos-campaigns)). All roles can look codes up; admins can deactivate and reactivate them. The page is `lib/features/promos/promos_page.dart`; the backend is `adminListPromos` and `adminSetPromoActive`. Codes live in `events/<eventId>/promoCodes/<CODE>`.

![Promo codes](/docs/evento/images/admin-promos.webp "Promo codes with discount, event, usage, expiry and state")

## Code list

- **Search**: "Search code".
- **Filter**: **State** — Active, Inactive, Expired, Used up.
- **Columns**: **Code** (with a shield icon, "Deactivated by Evento", when staff switched it off), **Discount** (percentage or fixed amount), **Event**, **Used** (used / limit), **Expires** (*Never* or date), **State**.
- 50 codes per page.

Deep link: `/promos?eventId=<id>` shows one event's codes.

### States

| State | Rule |
|---|---|
| Active | Switched on, not expired and below its usage limit |
| Inactive | `active: false` (switched off by the host or by Evento) |
| Expired | `expiresAt` is in the past |
| Used up | `used` has reached `maxUses` |

## Promo code drawer

Click a code to open the drawer:

- The code, its state and a **Locked by Evento** chip when staff deactivated it.
- **Usage**: Redemptions and Limit (∞ when unlimited).
- Type, Expires and **Ticket types** the code applies to (*All tickets* when not restricted).
- **Event**: open the event, or **Orders for this event** ("See who used discounts"), which opens `/orders?eventId=<id>`.

## Deactivate or reactivate (Admin role)

:::steps
### Click Deactivate code
"Deactivate *CODE*?" — "Checkout rejects the code immediately (validatePromo / bookEvent) and the host can't switch it back on. The host is notified. Orders already placed keep their discount."

### Enter the reason
**Reason (shared with the host)** is required, for example "Code leaked on a coupon site".

### Confirm
The code gets `active: false` and `adminDisabled: true` with your reason. Every host of the event receives "Promo code *CODE* was deactivated by Evento".
:::

**In the app**, guests who enter the code at checkout get an error, because `validatePromo` and `bookEvent` reject inactive codes. The Firestore rules refuse host edits to a code while `adminDisabled` is true, so the host cannot turn it back on.

**Reactivate code** ("Guests can use the code again and the host regains control of it.") takes an optional note and clears the admin lock. Audit actions: `promo.deactivate` and `promo.activate`.

## Related

:::cards
- [Promo Codes & Campaigns](doc:guide/promos-campaigns) How hosts create codes.
- [Orders & Payments](doc:admin/orders) See discounts on individual orders.
- [Security Rules](doc:api/security-rules) The rule that locks admin-disabled codes.
:::

**Next:** [Community (Posts) →](doc:admin/community)
