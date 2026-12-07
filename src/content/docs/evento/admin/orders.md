---
title: Orders & Payments
description: Every ticket order, donation, Evento plan, credit pack and host subscription purchase — filters, the order drawer, and refunds that go back through Stripe, PayPal or Razorpay.
---

**Orders & Payments** (`/orders`) lists every purchase made on Evento. All roles can look orders up; only admins can refund. The pages are `lib/features/orders/orders_page.dart` and `order_detail_view.dart`; the backend is `adminListOrders`, `adminGetOrder` and `adminRefundOrder`.

:::note Two kinds of paid orders
- **Gateway orders** (`testMode: false`): paid on Stripe, PayPal or Razorpay. The order carries `payment.provider` and the provider's transaction ID, and a refund sends the money back through that provider. With test keys the provider's test dashboard shows the refund; with live keys the customer gets the money back. See [Payment Gateways](doc:admin/payment-gateways).
- **Simulated orders** (`testMode: true`): the **Demo card** checkout that stays available while `PAYMENTS_MODE=test`, approval-required bookings and guests added at the door. A refund only changes Evento's records; no money moves.
:::

## Order list

![Orders](/docs/evento/images/admin-orders.webp "The order list with status chips and the Status, Type and Event filters")

- **Search**: "Search order no, buyer, event, promo". It also matches the buyer's email and the order description.
- **Filters**:
  - **Status**: All, Paid, Held (payment held while the host approves a request), Refunded.
  - **Type**: Tickets, Donations, Evento plans, Credits, Host subscriptions.
  - **Event**: All events or one of the 100 most recent events.
  - **Buyer**: a chip "Buyer: …" appears when you arrive from a user profile; its × clears it.
- **Columns**: **Order** (order number and date-time), **Buyer** (avatar, name, email or *Guest*), **For** (event title or description, with the type and quantity), **Method** (`card`, `paypal`, `upi`, a wallet such as `apple_pay`, or the simulated method), **Status**, **Total**.
- Newest first; **Load more** fetches 25 more.

Deep links: `/orders?eventId=<id>`, `/orders?uid=<uid>` and `/orders?status=paid|held|refunded` (the Dashboard's Refunds tile uses the last one). They can be combined.

## Order drawer

Click a row to open the **Order details** drawer. **Open page** switches to the full page `/orders/<orderId>`, which has the same content.

![Order detail](/docs/evento/images/admin-order-detail.webp "The order drawer: buyer, event, price breakdown, tickets and admin history")

- **Header**: order number, status, type, and a **Test mode** chip for simulated orders (`testMode: true`). Gateway orders have no chip; their payment method appears under the total.
- **Refunded banner**: "Refunded *date* by Evento — *reason*".
- **Buyer**: opens the user profile. Guests added at the door have no profile.
- **Event**: opens the event (ticket and donation orders).
- **Breakdown**: each line (quantity, name, line total), then Subtotal, Discount (with the promo code), Booking fees, Donation and **Total**.
- **Tickets (*n*)**: holder, ticket type, ticket ID and status.
- **Admin history**: audit entries for this order, with actor, reason and time.

The **Tickets & Check-ins** list opens the same drawer when you click a ticket.

## Refund an order

Admins see **Refund order** on orders with status *Paid* or *Held*.

:::steps
### Click Refund order
The dialog title shows the amount, for example "Refund $36.00?".

### Read what will happen
For ticket orders: "Refunds order *number* like a host cancellation: tickets are voided, inventory and event stats are restored, and *buyer* is notified." For other types: "Marks order *number* as refunded and notifies *buyer*. (Test-mode payments: no card is charged or credited.)" That last sentence is fixed text in `order_detail_view.dart` and is only true for simulated orders: a gateway order **is** refunded at the provider. Edit the dialog text in `lib/features/orders/order_detail_view.dart` when you go live.

### Enter a refund reason
**Refund reason** is required, for example "Customer couldn't attend — goodwill refund".

### Click Refund order
The toast reads "Order *number* refunded" and the row updates in place. If the provider refuses the refund, you see its error instead (for example "The refund couldn't be processed by Stripe right now. Nothing was cancelled — please try again.") and the order is left unchanged.
:::

### Behind the scenes

`adminRefundOrder` (Admin role) calls `refundOrderCore` in `events.js`, the same code the app uses. For a gateway order, `refunds.js` first refunds the **full amount** at the provider (Stripe refund on the PaymentIntent, PayPal capture refund, Razorpay payment refund) with the idempotency key `evrefund_<orderId>`, so a retried refund never pays out twice. Only when the provider accepts it does Evento change anything; the order then stores `refund` (`provider`, `id`, `status` `succeeded` or `pending`, `amount`, `currency`) and the matching `payments` document becomes `refunded`. Then:

- **Ticket order, buyer's only booking for the event**: their whole booking is cancelled through `cancelBookingCore`, exactly as if they had cancelled in the app. The RSVP is cancelled, tickets are voided and seats return to inventory.
- **Ticket order, buyer has other orders for the event**: only this order is refunded. Its tickets become `cancelled`, the tier's sold count, `stats.ticketsSold` and `stats.revenue` go down, and the RSVP's ticket count is reduced.
- **Donation**: the order is marked refunded and the event's `fundraising.raised` and donor count go down.
- **Evento plan, credits or host subscription**: the order is only marked `refunded`. The plan, credits or subscription are **not** removed. Use [Plans & Subscriptions](doc:admin/plans) to downgrade the plan or cancel the subscription as well.

In every case the order gets `refundedBy: 'admin'` and `refundReason`, loyalty points for ticket orders are reversed, the buyer receives "Order *number* refunded" with your reason in the app and a **refund email** for paid orders ("Your refund is on its way", status in `refundEmailStatus`), and the audit log records `order.refund` with the previous status and total. The buyer's **Payment History** shows "Refunded to your original payment method via Stripe" (or PayPal / Razorpay), or "Refund processing…" while the provider's refund is pending.

![Refund email](/docs/evento/images/email-refund.webp "The refund email the buyer receives")

:::tip Refund many orders at once
To refund everyone who bought tickets for an event, cancel the event from [Events](doc:admin/events) instead. It refunds every paid and held order in one step, at the provider for gateway orders.
:::

## Related

:::cards
- [Booking & Payment Flow](doc:api/payment-flow) How orders, held payments and refunds are created.
- [Tickets, Checkout & Refunds](doc:guide/tickets-checkout) The attendee's side.
- [Audit Log](doc:admin/audit-log) Every refund with actor and reason.
:::

**Next:** [Tickets & Check-ins →](doc:admin/tickets)
