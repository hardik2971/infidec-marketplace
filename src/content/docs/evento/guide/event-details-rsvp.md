---
title: Event Details & RSVP
description: What attendees see on an Evento event page, how free RSVPs, Maybe, private event requests and subscriber-only events work, and how post-event feedback is collected.
---

The event page (`/event/<id>`) is public: guests can read it, but every action needs an account. This page covers the page itself, free RSVPs and private requests. Paid tickets are covered in [Tickets, Checkout & Refunds](doc:guide/tickets-checkout). The code is in `lib/features/events/` (`screens/event_detail_screen.dart`, `widgets/event_sheets.dart`, `screens/request_screen.dart`, `screens/feedback_screen.dart`, `screens/people_screens.dart`).

## 1. The event page

![Event detail](/docs/evento/images/app-event-detail.webp "Flyer, chips, date, admission, location and the RSVP button")

From top to bottom:

- **Flyer** with **Share**, **Like** and a menu with **Report event**.
- **Chips**: Public Event, Private Event or Subscribers Exclusive; Fundraiser; Free for Subscribers; Cancelled; and the view count ("24 Views").
- **Countdown** (DAYS, HOURS, MINUTES, SECONDS) if the host turned on **Show Countdown?**.
- **Hosted by** with the host or organization.
- **Date & Time**, with **Add to Calendar**. Multi-day events show each day.
- **Admission**: "Free Admission" or "from $X".
- **Location**: the venue with **Directions** (opens maps), "Online event" with a **Join link** for virtual events, or "To be announced".
- **About this event**, the description.
- **Agenda** / **Event Sessions** for events with sessions, one tab per day (Day 1, Day 2 …).
- **Host(s)**, **Sponsors** and **Speaker(s)**; each opens a list of people.
- **Going** and **Maybe** avatars, which open the guest list.
- A **Fundraiser** card with the goal, amount raised, **Read the Story** and **Donate Now** ([Fundraising & Donations](doc:guide/fundraising)).
- **MEET PEOPLE**: "Match with New Networks!" with **Start matching** ([AI Matching & Meetups](doc:guide/matching)).
- **Event Chat**, when the host enabled it and you are going ([Messages & Group Chats](doc:guide/messages)).
- **Manage Event**, only for the host and co-hosts ([Manage Your Event](doc:guide/manage-event)).

## 2. The main button

The button at the bottom changes with the event and with your RSVP:

| Situation | Button or message |
|---|---|
| Free event | **RSVP Now for Free** |
| Paid event | **RSVP Now from $X** (opens the ticket picker) |
| Private event or approval required | **Request to Join** |
| Subscribers-only event, not subscribed | "Only subscribers of … can see the details and RSVP for this event." and **Subscribe Now** |
| All tickets sold | **Sold Out** |
| Sales not started | **Tickets not on sale yet** |
| You are going | "You've registered for this event." / "You're going", with **Change** and **View Ticket** |
| You marked Maybe | "You're a Maybe" with **Change** |
| Request waiting | "Your request is pending host approval." / **Request pending** |
| Request declined | "Request declined by the host" |
| Event over | "This event has ended", and **Leave Feedback** or **Edit feedback** if you attended |
| Event cancelled | **Event Cancelled** and "This event has been cancelled. Paid tickets are refunded automatically." |

Guests who tap any of these see the **Get Started** sheet ("Create a free account or sign in to RSVP.").

## 3. RSVP to a free event

![RSVP going](/docs/evento/images/app-rsvp-going.webp "Choose Going or Maybe, add a +1, then Confirm RSVP")

:::steps
### Tap RSVP Now for Free
A sheet asks how you will attend: **Going** ("I'll be there") or **Maybe** ("I'm interested and might come").

### Add a +1 (if allowed)
If the host turned on **Allow +1's?**, the sheet shows "Bringing a +1?" and a **Guest's full name** field.

### Answer the questions and accept the waiver
If the event has a pre-event questionnaire, "Event Questionnaire" opens ("Please fill out this short questionnaire from the event host to complete your RSVP."). Required questions show "This question is required". **Submit and Proceed** continues. If there is a waiver, "Event Participation Waiver" asks you to tick "I have read, understood, and agree to the terms above." and tap **Proceed**.

### Confirm
**Confirm RSVP** shows **RSVP Confirmed!** (Going) or **RSVP Saved!** (Maybe), with **Share**, **Add Event** (calendar) and **View Ticket**.
:::

**Behind the scenes** the app calls the `setRsvp` Cloud Function. It checks that the event is published, that required questions are answered and the waiver accepted, and that the event is not full ("This event is full."). It writes `events/<id>/rsvps/<uid>`, updates the Going and Maybe counters, and for **Going** creates a free order and a ticket so the host can scan you in. The host gets a "… is going to …" notification and you earn 10 networking points. If the host requires approval, your status becomes **pending** instead of going.

### Change or cancel a free RSVP

**Change** opens "Your RSVP" with **Add to calendar** and **Cancel RSVP**. Confirming "Cancel your RSVP?" ("You can RSVP again later if spots are available.") calls `setRsvp` with `cancelled`: the free ticket and order are cancelled, the counters go down and the 10 points are taken back.

## 4. Request to join a private event

Private (invite-only) events and events with **Require RSVP Approval?** turned on need the host's approval. The **Request to Join** screen (`/event/<id>/request`) contains:

1. **Tickets** (for paid events) or "RSVP x1" (for free ones).
2. **Guest Information** for extra tickets or a +1.
3. **Questions from the host** ("Only the host will see this information") and **Message for the host**.
4. **Payment**, "Held until the host approves.", for paid tickets.

The button reads **Pay $X and Send Request** (paid) or **Send RSVP Request** (free). You see **Request Sent**: "Your payment is held securely and won't be released until the host approves you." For paid requests the order is saved with status `held` and the tickets are `held`; nothing counts as sold until the host decides.

| Host decision | What happens (`reviewRsvp`) |
|---|---|
| Approve | Order becomes paid, tickets become valid, you get "You're in! …" and your ticket |
| Decline | Order is refunded, seats are released, you get "Request not approved — …" |

While waiting you can tap **Cancel my request** (or **Keep my request**). See [Co-hosts, Roles & Requests](doc:guide/roles-requests) for the host side.

## 5. Subscriber-only events

When the host links an event to a subscription plan:

- **Subscribers Exclusive** events can only be booked by active subscribers of the selected plan(s). Others see **Subscribe Now**, which opens the plan page.
- **Free for Subscribers** events let subscribers RSVP at no cost ("RSVP Now for Free! Limited to 1 free ticket per subscriber.").

The server checks the subscription on every quote and booking ("… is for plan subscribers only."). See [Host Plans](doc:guide/host-plans).

## 6. Who's going

Tapping the Going avatars opens `/event/<id>/guests` with **Going (N)** and **Maybe (N)** tabs and **Add** / **Message** buttons for each person. Guests must sign in first. If the host turned off **Show guest list to attendees**, attendees see "Guest list is hidden".

## 7. Share and report

- **Share Event** opens a sheet with a message box, **Share to your network** (posts it to your feed through the `shareContent` function), **Copy Link**, **Share to** (the device share sheet) and **Add to Calendar**.
- **Report event** asks "Why are you reporting this event?" (Violent event, Hateful or abusive event, Harassment or bullying, Spam or misleading, Others …) with an **Additional comment**, then shows **Report Submitted**. Reports go to the `reports` collection and appear in the admin panel ([Reports](doc:admin/reports)).

## 8. Feedback after the event

When an event you attended has ended, the page shows **Leave Feedback**. The "Post-Event Questionnaire" asks "How would you rate …?" (1–5 stars: Not great, It was okay, Good, Great, Loved it!), "What did you enjoy the most about the event?" and any post-event questions from the host. **Submit** shows **Feedback Submitted!**.

The `submitFeedback` function only accepts feedback from people whose RSVP is **going**, and notifies the host ("New 5★ feedback on …"). If you already left feedback, the button reads **Edit feedback**, the form is prefilled by `getMyFeedback`, and **Update feedback** saves the change without notifying the host again. Hosts read the results in the event summary ([Sales, Guests & Summary](doc:guide/sales-guests)).

## Related

- [Tickets, Checkout & Refunds](doc:guide/tickets-checkout)
- [Home & Discover Events](doc:guide/home-discover)
- [Notifications](doc:guide/notifications)
