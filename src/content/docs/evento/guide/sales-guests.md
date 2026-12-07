---
title: Sales, Guests & Summary
description: The Evento host dashboard for one event (sales, ticket tiers, promo codes, orders), the guest list with manual guest entry, questionnaire responses and analytics, and the post-event summary with CSV export.
---

These screens tell a host how an event is selling, who is coming and how it went. They are opened from the event's **Manage** menu ([Manage Your Event](doc:guide/manage-event)) and are only available to hosts and co-hosts. The code is in `lib/features/host_manage/` (`sales_screen.dart`, `guests_screen.dart`, `responses_screen.dart`, `summary_screen.dart`) and the numbers come from the `eventAnalytics` Cloud Function.

## 1. Host Dashboard (sales)

![Sales](/docs/evento/images/app-sales.webp "Host Dashboard with total sales, tiers and daily sales")

**Admin Dashboard** in the menu opens **Host Dashboard** (`/manage/<id>/sales`):

| Block | Content |
|---|---|
| Header | Event date and city, a status chip (**Upcoming**, **Ongoing**, **Ended**, **Sold out**) and **Export orders** |
| **TOTAL SALES** | Net ticket revenue (after promo discounts, before platform fees) |
| Stat tiles | **Tickets Sold**, **Page Views**, **Checked in** (for example 0/15) |
| **Ticket Tiers** | Each tier with price, sales window ("Now - No end date"), % sold and **Sold** / **Remaining** / **Revenue**. Seats held by pending private requests show as "+ N held" and count against Remaining |
| **Daily Sales** | Tickets sold per day |
| **PROMO CODES** | Each code with its uses ("2/50 uses") and the orders that used it, plus **Manage promo codes**. With no codes: "Boost RSVPs with Promo Codes!" and **Create a Promo Code** |
| **Recent Orders** | Buyer, quantity, time and status (**Paid**, **Held**, **Refunded**, **Cancelled**) |

Tap an order for **Order Details**: order number, date, payment method, each line, discount (with the code), fees, donation and total. Held orders read "Payment is held until the RSVP request is approved."

Tap a tier for **Sales Details** (`/manage/<id>/sales/tier?name=…`): the tier's status, **Sales Generated**, a **Search by name** box and the buyers with quantities, plus **CSV**. Held, refunded and cancelled orders are listed separately under "Not counted in Tickets Sold".

**Behind the scenes** `eventAnalytics` recalculates revenue, tickets sold, going and check-ins from the orders and RSVPs every time the dashboard opens, and repairs the event's stored counters if they drifted.

## 2. Guest List

![Guests](/docs/evento/images/app-guests.webp "Guest List with filters, counts and the Add Guest button")

**Guest List & Check-ins** opens `/manage/<id>/guests`:

- Counts: **Total**, **Attending**, **Maybe** and **Not**, plus "Checked-in: N".
- Filters: **All**, **Going**, **Checked in**, **Not checked in**, **Pending**, **Cancelled**.
- **Search guests** and **Download guest list** (CSV: Name, Email, Status, Tickets, Source, Checked in at, RSVP date).
- Each guest row shows tickets, "Paid", "+1 <name>" and the source, with **Check In** and a menu: **Check-in Guest**, **View Answers** and **Send Message**.

Tapping a checked-in guest's check-in again asks "Undo check-in?" (**Undo Check-in**).

### Add a guest manually

**Add Guest** lets the host register someone at the door or by hand (`hostAddGuest`):

| Field | Notes |
|---|---|
| **First Name** (required), **Last Name**, **Email**, **Phone Number** | If the e-mail matches an Evento account, the ticket is linked to that user |
| **Ticket Type** | Any tier with stock ("N remaining") |
| **Quantity** | 1–20 |
| **Payment** | **Cash** ("Collect $X in cash. The guest is marked as paid."), **In-App** (e-mail payment link), **Tap to Pay**, or **Comp** ("Complimentary ticket. The guest pays nothing.") |

The result is **Guest Added!** with **Add More** and **Done**. The order is created as paid with the chosen method and the guest gets valid tickets.

:::warning In-App and Tap to Pay are not connected
**In-App** says a payment link will be e-mailed and **Tap to Pay** shows **Proceed to Stripe**, but in this version every manual guest is recorded as paid immediately and no link or Stripe screen is used. Tap to Pay is not available on the web at all. The Stripe, PayPal and Razorpay gateways are used only by attendee checkout, not by **Add Guest**; wire these methods to a gateway before you rely on them ([Payments](doc:app/payments)).
:::

## 3. Questionnaire Responses and Analytics

**Questionnaire Responses** (`/manage/<id>/responses`) has **Pre-Event** and **Post-Event** tabs, each with **Responses** and **Analytics**:

- **Responses**: "All Responses" with search; **View** opens one guest's answers with their details, check-in time and submission time ("Questionnaire Response").
- **Analytics**: a chart per question: counts for choice and Yes/No questions, "Average 8.2 / 10" for ratings. "Analytics are not available for free text field questions."
- **Download responses** exports a CSV.

With no questions: "Add questions to your RSVP form to learn more about your guests." and **Edit Event**.

## 4. Post Event Summary

![Summary](/docs/evento/images/app-summary.webp "Event Summary with key highlights, attendance and revenue by ticket")

After the event, the menu shows **Post Event Summary** (`/manage/<id>/summary`), titled **Event Summary**, with three tabs:

| Tab | Content |
|---|---|
| **Summary** | **POST-EVENT INSIGHTS**: Total Attendees, Check-in Rate, Total Revenue, Avg. Ticket Price; **Key Highlights** (check-in rate, sell-through, top ticket, rating, page-view conversion); **Attendance** (Going, Checked in, No-shows); **Revenue by Ticket**; **Guest Feedback** (average stars and count) |
| **Guests** | Everyone who RSVP'd, with Attended or No-show |
| **Responses** | Post-event answers |

**Download CSV** exports one file with the summary, the guest list and the questionnaire responses.

Example from the demo data (Prompt Engineering Workshop LA): 9 attendees, 77.8% check-in rate, $530 revenue, average ticket $53, Early Bird (3) $117 and General Admission (7) $413, feedback 4.6★ from 5 responses.

## Plan notes

The paywall copy describes analytics and data export as Growth features, but in this version every host can open these screens and export CSV files. Add a plan check in the app if you want to restrict them.

## Related

- [Check-in & QR Scanning](doc:guide/check-in)
- [Co-hosts, Roles & Requests](doc:guide/roles-requests)
- [Profile Insights](doc:guide/profile#5-profile-insights)
