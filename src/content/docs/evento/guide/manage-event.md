---
title: Manage Your Event
description: The Evento host view of an event: live stats, the Manage menu with every host tool, the event QR and pass, editing, sharing and cancelling an event with automatic refunds.
---

Every event has a host view at `/manage/<id>` that collects the host's tools in one place. It is available to the event's host and accepted co-hosts (the event's `hostIds`); anyone else sees "Only hosts can manage this event". The code is `lib/features/host_manage/manage_event_screen.dart` and the other screens in `lib/features/host_manage/`.

## Open the host view

- On the event page, tap **Manage Event** (only shown to hosts).
- Profile → **Hosted** → an event's menu → **Manage event**.
- A host notification (new RSVP, sale, request, feedback) → **Manage Event**.

![Manage event](/docs/evento/images/app-manage-event.webp "HOST VIEW with stats, the approval banner and the Manage button")

## What the host view shows

| Part | Content |
|---|---|
| Header | **HOST VIEW**, the flyer, chips (Public Event, Private Event or Subscribers Only; Virtual; Draft; Ended; the view count) and "by <host>" |
| Stats | **Going**, **Checked in** and **Revenue** |
| Approval banner | "N RSVP requests waiting for your approval." with **Review** (private or approval events) |
| Buttons | **Event Chat** and **Manage** (opens the menu) |
| People | **Host(s)**, **Sponsors**, **Speakers**, then **Going** and **Maybe** ("No one yet" when empty) |
| **ABOUT** | Date & time, location or "Virtual event", "Free Event" or "From $X" with the number of ticket types, "Approval required" or "Open RSVP", "Private event" or "Anyone can join" |

A cancelled event shows "This event was cancelled" with the reason.

## The Manage menu

**Manage** (or the menu icon in the app bar) opens "MANAGE EVENT". The items depend on whether the event is upcoming or over:

| Item | Upcoming | Past | Opens |
|---|---|---|---|
| **Edit** | Yes | | The wizard as Edit Event ([Create an Event](doc:guide/create-event#editing-a-published-event)) |
| **Admin Dashboard** | Yes | Yes | Sales, tiers, promo stats and orders ([Sales, Guests & Summary](doc:guide/sales-guests)) |
| **Analytics** | Yes | Yes | Questionnaire analytics |
| **AI Network Match** | Yes | Yes (unless cancelled) | Pair up guests ([AI Matching & Meetups](doc:guide/matching#8-host-ai-network-match)) |
| **Questionnaire Responses** | Yes | Yes | Each guest's answers |
| **Manage Roles** | Yes | | Co-hosts, sponsors, speakers ([Co-hosts, Roles & Requests](doc:guide/roles-requests)) |
| **Guest List & Check-ins** / **Guest List** | Yes | Yes | The guest list |
| **Check-in Guests** | Yes | | The scanner ([Check-in & QR Scanning](doc:guide/check-in)) |
| **RSVP Approvals** | Private or approval events | | The request queue |
| **Promo Codes** | Yes | | [Promo Codes & Campaigns](doc:guide/promos-campaigns) |
| **Email & SMS Campaigns** | Yes | Yes | Campaigns |
| **Event Page QR** | Yes | Yes | QR sheet (below) |
| **Share Event** | Yes | Yes | Share sheet |
| **Event Pass** | Yes | | Printable pass |
| **Post Event Summary** | | Yes (unless cancelled) | The summary report |
| **Cancel Event** | Yes | | Cancel flow (below) |

:::note "Admin Dashboard" in the app
In the mobile app, **Admin Dashboard** is the host's sales dashboard for one event (titled **Host Dashboard**). It is not the Evento admin panel, which is a separate web app for your staff ([Admin Panel Overview](doc:admin/overview)).
:::

## Event QR, pass and sharing

- **Event Page QR**: an **Event QR** sheet with a QR code for the event page, **Download** (a PNG named after the event) and **Share**. "Guests scan this pass to open the event page. Share it with your team or print it for the door."
- **Event Pass**: a card with the title, date, venue, "Hosted by …" and the QR, with **Share Event Pass**, **Download QR** and **Copy Link**.
- **Share Event**: **Copy Link** ("Event link copied"), **Share to...** (device share sheet, "Join me at … on Evento!") and **Show QR code**.

The event QR opens the event page. It is not a ticket: guests still need their own ticket QR to check in.

## Cancel an event

:::steps
### Start the cancel flow
Manage → **Cancel Event**. "Cancel This Event? Are you sure you want to cancel this event? We'll notify everyone who has registered and issue automatic refunds."

### Give a reason
Choose a **Reason** (Scheduling conflict, Venue unavailable, Low registrations, Weather or safety, Other), write a short note for your guests, and keep or untick **Notify registered guests**.

### Confirm
**Cancel Event** (or **Keep Event** to go back). The app calls `cancelEvent`.
:::

**Behind the scenes** `cancelEventCore` sets `status: 'cancelled'` with the reason, marks every paid or held order as refunded, cancels all tickets and, if you chose to notify, sends each guest "<event> has been cancelled" with your note and "Your payment has been refunded." The host sees **Event Cancelled**: "Everyone who registered has been notified. Paid tickets are refunded automatically." The event page then shows the cancelled banner and check-in is closed. Cancelling cannot be undone from the app.

## Tips

- Co-hosts see the same host view once they accept the invitation.
- Event views are counted when other people open the event page; the host's own visits are not counted.
- Evento support can put an event on hold from the admin panel; it then cannot be published again until support releases it ([Events admin](doc:admin/events)).

## Related

- [Sales, Guests & Summary](doc:guide/sales-guests)
- [Check-in & QR Scanning](doc:guide/check-in)
- [Promo Codes & Campaigns](doc:guide/promos-campaigns)
