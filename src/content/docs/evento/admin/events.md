---
title: Events
description: Browse every event on Evento, open the event detail with sales, attendance and tiers, and feature, unpublish, republish or cancel an event with refunds.
---

**Events** (`/events`) lists every event on the platform, from drafts to cancelled ones. Moderators can feature, unpublish and republish; admins can also cancel an event, which refunds every buyer. The pages are `lib/features/events/events_page.dart` and `event_detail_page.dart`; the backend is `adminListEvents`, `adminGetEvent` and `adminUpdateEvent`.

## Event list

![Events](/docs/evento/images/admin-events.webp "The event list with sold bars and the Status, When, City and Featured filters")

- **Search**: "Search title, host, city, category". It also matches the organization name and the event ID.
- **Filters**:
  - **Status**: All, Published, Draft, Unpublished, Cancelled.
  - **When**: Any time, Upcoming, Past.
  - **City**: Atlanta, GA, New York, NY, San Francisco. These three options match the demo data and are hard-coded in `events_page.dart`; add your own cities there.
  - **Featured**: All, Featured only.
- **Columns**: **Event** (flyer, title, host), **Date** (date and "in 3 days" style), **Where** (city or *Virtual*), **Status**, **Sold** (a bar of sold against capacity), **Revenue**.
- Sorted by start date, newest first. **Load more** fetches 25 more.

Deep link: `/events?q=<text>`.

## Event detail

Click a row to open `/events/<eventId>`.

![Event detail](/docs/evento/images/admin-event-detail.webp "Event detail: hero, KPIs, ticket tiers, recent orders and attendance")

- **Hero**: flyer, title, status chip, a **Featured** chip, a visibility chip for non-public events, date, place (or *Virtual*) and **Hosted by *name***, which opens the host's user profile.
- Header buttons **Tickets** (`/tickets?eventId=<id>`) and **Orders** (`/orders?eventId=<id>`).
- **KPIs**: Tickets sold (sold / capacity, "incl. *n* held" when tickets wait for host approval or payment), Gross sales, Booking fees, Refunded, Checked in (checked in / going), Feedback (average stars and count).
- **Ticket tiers**: name, max per order, *Subscribers only* / *Free for subscribers*, price, sold / quantity with a bar, and tickets left.
- **Recent orders**: the latest 25, click to open the order.
- **Attendance**: Going, Checked in, Maybe, Pending approval, Declined, Cancelled, plus "Tickets: *n* valid · *n* used · *n* held · *n* void".
- **Promo codes** and **Campaigns** created for the event.
- **Details**: Visibility, Category, Approval (*Required* or *Open*), Created, Published, Org.

Banners explain special states: "Unpublished by Evento *time*: *reason*" or "Cancelled *time* by Evento / by the host: *reason*".

## Actions

| Button | Shown when | Minimum role | Audit action |
|---|---|---|---|
| **Feature** / **Unfeature** | Event is published | Moderator | `event.feature` / `event.unfeature` |
| **Unpublish** | Event is published | Moderator | `event.unpublish` |
| **Republish** | Event is unpublished by Evento | Moderator | `event.republish` |
| **Cancel event** | Event is not cancelled | Admin | `event.cancel` |

All four go through `adminUpdateEvent` with an `action` value, and the server checks the role for that action.

### Feature

The dialog says: "Featured is an admin marker for now: it shows here and in the Events 'Featured' filter, but the mobile app doesn't surface featured events yet. Only public events that anyone can join can be featured." The button is disabled, with that explanation as a tooltip, for private, subscribers-only and approval-required events, and the server rejects them too. Featuring sets `featured`, `featuredAt` and `featuredBy`. **Unfeature** clears them without a dialog.

:::warning Featured is not shown in the app yet
No screen in `evento_app` reads `featured`. The **Featured** carousel on the app's Home (v1.0.1) shows the most-viewed public events, not the ones you feature here ([Home & Discover Events](doc:guide/home-discover)). To make it show your picks, change the `featured` list in `lib/features/home/events_view.dart` to the events where `featured == true`. Until then the flag only drives the console filter.
:::

### Unpublish

:::steps
### Click Unpublish
"The event is hidden from attendees and the host can't republish it until you restore it. Existing tickets stay valid."

### Enter the reason
**Reason (shared with the host)** is required.

### Confirm
The event gets `status: 'unpublished'` and `adminHold: true` (with reason, time and your uid), and loses `featured`. Every host and co-host gets the notification "*Event* was unpublished by Evento" with your reason.
:::

**In the app** the event drops out of Discover and search, which only list published events. If the host tries to publish it again the server answers "This event was unpublished by Evento support. Contact support to publish it again." Tickets already sold stay valid.

**Republish** ("The event becomes visible again and the host is notified.") takes an optional **Note to host**, sets the event back to published, clears the hold and notifies the hosts that "*Event* is live again".

### Cancel an event

:::danger This refunds every buyer and cannot be undone
"This is the same as the host cancelling: every paid or held order is refunded, all tickets are voided and attendees are notified."
:::

1. Click **Cancel event** (admins only).
2. Enter **Reason (shared with attendees and the host)**, for example "Venue safety issue reported".
3. Click **Cancel event & refund**.

Behind the scenes `adminUpdateEvent` calls the same `cancelEventCore` the host's own cancel uses (`events.js`): the event becomes `cancelled` with your reason, gateway orders are refunded in full at Stripe, PayPal or Razorpay, every `paid` or `held` order becomes `refunded`, loyalty points are reversed, every ticket becomes `cancelled`, each attendee gets "*Event* has been cancelled" with "Your payment has been refunded." and paying buyers get the refund email. The event is marked `cancelledBy: 'admin'` and the hosts are told it "was cancelled by Evento". Simulated (Demo card) orders are refunded in Evento's records only. If a provider refuses one refund, that order stays `paid` with a `refundError` for you to follow up in [Orders & Payments](doc:admin/orders); the rest of the cancellation still goes through ([Payment Gateways](doc:admin/payment-gateways)).

The toast after each action reads *Event featured*, *Removed from featured*, *Event unpublished*, *Event is live again* or *Event cancelled — attendees refunded*.

## Related

:::cards
- [Orders & Payments](doc:admin/orders) Refund a single order instead of cancelling the whole event.
- [Tickets & Check-ins](doc:admin/tickets) Door stats for one event.
- [Reports & Moderation](doc:admin/reports) Unpublish an event while resolving a report.
- [Manage Your Event](doc:guide/manage-event) What the host sees in the app.
:::

**Next:** [Orders & Payments →](doc:admin/orders)
