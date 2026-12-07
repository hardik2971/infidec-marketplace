---
title: Tickets & Check-ins
description: Look up issued tickets across all events, pick an event to see its check-in rate and door stats, and open the order behind any ticket.
---

**Tickets & Check-ins** (`/tickets`) lists every ticket issued on Evento and shows door statistics for one event. It is read-only for every role: check-ins happen in the host's app with the QR scanner ([Check-in & QR Scanning](doc:guide/check-in)). The page is `lib/features/tickets/tickets_page.dart`, served by `adminListTickets`.

![Tickets](/docs/evento/images/admin-tickets.webp "Tickets for one event: check-in ring, Issued, Checked in, Awaiting approval and Voided")

## Ticket list

- **Search**: "Search holder, email, ticket type". It also matches the event title.
- **Filters**:
  - **Event**: All events or one of the 100 most recent events.
  - **Check-in**: All, Checked in, Not checked in.
  - **Status**: All, Valid, Used, Held, Cancelled.
- **Columns**: **Holder** (name and email or ticket ID), **Event** (title and date), **Type**, **Price** (*Free* or amount), **Status** (a used ticket shows *Checked in*), **Checked in** (date and time).
- Newest first, 50 per page, **Load more** for the rest.

Click a ticket to open the **Order details** drawer of the order it belongs to (see [Orders & Payments](doc:admin/orders)). From there you can refund the order if you are an admin.

### Ticket statuses

| Status | Meaning |
|---|---|
| `valid` | Issued and not yet scanned |
| `used` | Scanned at the door (checked in) |
| `held` | Waiting for the host to approve a request, or for payment |
| `cancelled` | Voided by a refund, a cancelled booking or a cancelled event |

## Door stats for one event

Pick an event in the **Event** filter, or open `/tickets?eventId=<id>` (the **Tickets** button on an event detail page does this). The subtitle changes to "Door stats for *event*" and a summary appears above the list:

| Tile | Calculation |
|---|---|
| **Check-in rate** ring | Used ÷ (valid + used) |
| **Issued** | Valid + used tickets |
| **Checked in** | Used tickets |
| **Awaiting approval** | Held tickets |
| **Voided** | Cancelled tickets |

Without an event selected the subtitle reads "Issued tickets across all events. Pick an event to see its door stats."

:::tip Where the dashboard numbers come from
The Dashboard's **Tickets sold** tile counts valid and used tickets created in the selected range, and **Check-ins** is all-time. Use this page with an event selected when a host asks about their door numbers.
:::

## Common questions

- **A guest says their ticket is missing.** Search their email. If the ticket is `held`, the host still has to approve the request ([Co-hosts, Roles & Requests](doc:guide/roles-requests)). If it is `cancelled`, open the order drawer to see the refund and its reason.
- **Can staff check someone in from the console?** No. There is no check-in callable for staff; it is done with the host's scanner or the guest list in the app.

**Next:** [Hosts & Payouts →](doc:admin/hosts)
