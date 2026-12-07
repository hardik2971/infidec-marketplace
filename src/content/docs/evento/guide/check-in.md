---
title: Check-in & QR Scanning
description: How Evento hosts and co-hosts check guests in at the door by scanning ticket QR codes or searching the guest list, what the checkIn function validates, and how to undo a check-in.
---

Check-in confirms who actually came. It feeds the **Checked in** stat, the check-in rate in the summary, each attendee's **Attended** count and their ticket status. Hosts and accepted co-hosts can check guests in; nobody else can. The screen is `lib/features/host_manage/check_in_screen.dart` (`/manage/<id>/check-in`) and the server side is `checkIn` in `evento_backend/functions/src/events.js`.

## Open the scanner

Manage → **Check-in Guests**, or **Check-in** on the Guest List. The header shows "N / M checked in" with the percentage, and three tabs: **Scan QR**, **Manual** and **NFC**.

![Check-in](/docs/evento/images/app-check-in.webp "Check-in with the Scan QR, Manual and NFC tabs")

## Scan a ticket

:::steps
### Point the camera
On **Scan QR**, "Scan Guest's QR: Point the camera at the QR code on the guest's ticket. Allow camera access when your browser asks." Align the code inside the frame.

### The server checks the ticket
The app sends the scanned text to `checkIn`. A valid Evento ticket QR has the form `evento:ticket:<ticketId>`. The server loads the ticket and checks that it belongs to this event and is not cancelled or held.

### See the result
- **Check-in Confirmed!** "<name> is successfully checked-in … for <event>." with **Done**, **Scan More** and **Back to list**.
- **Already Checked In** "<name> was already checked in … No need to scan again."
- **Invalid Ticket** with the reason and **Scan Again**.
:::

| Problem | Message |
|---|---|
| Not an Evento ticket | "This QR code isn't an Evento ticket." |
| Ticket for another event | "This ticket is for "<other event>"." / "This ticket isn't valid for <event>." |
| Cancelled or refunded | "This ticket was cancelled." |
| Pending private request | "This ticket is awaiting host approval." |
| Unknown ticket | "Ticket not found." |

**Behind the scenes** a successful scan sets the ticket to `used` with `checkedInAt`, marks the guest's RSVP `checkedIn`, adds one to the event's `stats.checkins`, and adds one to the attendee's **Attended** count on their profile (guests without an account are skipped). The ticket pass then shows **Checked in**.

Each ticket in a group order has its own QR, so a buyer with three tickets is scanned three times, once per person.

## Check in by name

The **Manual** tab ("Search guest manually") lists everyone who is going. **Search by name or email**, then tap **Check In**; the row changes to **Checked in** with the time. This calls `checkIn` with the guest's user ID instead of a QR, and is the fallback when a phone is dead or the camera does not work. The Guest List has the same **Check In** button on each row ([Sales, Guests & Summary](doc:guide/sales-guests#2-guest-list)).

## Undo a check-in

On the Guest List, tap a checked-in guest's check-in button: "Undo check-in? <name> will be marked as not checked in." **Undo Check-in** calls `checkIn` with `undo: true`, which sets the ticket back to valid and lowers the counters ("Check-in undone").

## NFC

The **NFC** tab ("Easily check guests in! Bring your phone near the guest's phone to check them in.") is a placeholder in this version: on the web it reads "NFC check-in is not available on the web", and on phones "NFC check-in is not available on this device yet". Use QR scanning or manual check-in. The QR scanner uses the `mobile_scanner` package.

## Camera problems

| Message | What to do |
|---|---|
| "Camera access is off" | Allow camera access in the browser or device settings, then **Try again** |
| "Camera unavailable" | No usable camera (for example a desktop browser). Check guests in manually below |

On the web, camera access needs HTTPS (Firebase Hosting provides it) and the browser's permission prompt.

## Rules

- Check-in is closed for cancelled events ("Check-in is closed for cancelled events.").
- Only hosts and co-hosts can call `checkIn`; anyone else gets a permission error.
- Scanning the same ticket twice never counts twice.

## Tips

- Open the scanner on a second phone and add a co-host ([Co-hosts, Roles & Requests](doc:guide/roles-requests)) so two people can scan at once.
- Ask guests to open their ticket before they reach the door: **Profile → Upcoming → View Ticket** or **My Tickets**.
- For walk-ins, use **Add Guest** with **Cash** or **Comp**, then check them in from the list.

## Related

- [Tickets, Checkout & Refunds](doc:guide/tickets-checkout#4-the-ticket-pass)
- [Sales, Guests & Summary](doc:guide/sales-guests)
- [Manage Your Event](doc:guide/manage-event)
