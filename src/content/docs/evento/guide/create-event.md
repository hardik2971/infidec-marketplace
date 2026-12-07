---
title: Create an Event
description: The Evento four-step event wizard for hosts: event details, tickets and promo codes, event settings, preview and publish, including drafts, recurring events and Community plan limits.
---

Any signed-in user can host. The create wizard (`/host/create`) walks a host through four steps and publishes the event through the `publishEvent` Cloud Function, which checks the host's plan. The code is in `lib/features/host_create/` (`create_event_screen.dart`, `details_step.dart`, `tickets_step.dart`, `settings_step.dart`, `preview_step.dart`, `create_controller.dart`, `gating.dart`).

## Open the wizard

- The **+** button → **Create an Event** ("Step-by-step event setup").
- Profile → **Hosted** → **+ Create Event**, or **Host Your First Event!** on Home.
- **Edit** on an existing event opens the same wizard as **Edit Event**.

The header shows **STEP N OF 4** and the next step's name. Leaving asks "Leave this event?" with **Save as draft**, **Discard** and **Keep editing**; **Save draft** is also in the app bar. A title is required before saving ("Add a title before saving."). Drafts are saved in `events/<id>` with `status: 'draft'` and listed under Profile → **Hosted** with a **Draft** chip.

![Create event](/docs/evento/images/app-create-event.webp "Step 1: Event Details")

## Step 1: Event Details

| Section | Fields |
|---|---|
| **Look & feel** | **Upload Flyer** (4:5 ratio, for example 1080 × 1350 px), **Browse Evento Gallery**, extra photos, and **Theme** (**Customize**: accent colour, **Detect Colors from Flyer**, font, **Theme Preview**) |
| **The basics** | **Event Title** and "What kind of event is this?": **One-Time** (happens once), **Series** (fixed set of dates) or **Ongoing** (repeats on a schedule: Weekly, Biweekly, Monthly or Custom "Repeat every N days") |
| **When** | **Date**, **Start** and **End** times (or **Until finished**), the time zone, and **Multi-day event** with start and end dates |
| **Where** | **In-Person** (venue name, address, city), **Virtual** (meeting link; "confirmed guests get it after they RSVP") or **Hybrid** (both) |
| **Discovery** | **Event Category** (19 categories) and **Evento Meta tags** (up to 5) |
| **Story** | **Description** (up to 2,500 characters) with an AI **Generate** button |
| **Event Sessions** | **Add Session**: name, day, speakers, description, location ("Main stage, Room B"), start and end time |

Validation messages include "Enter a title for your event", "Select a date", "End time must be after the start time", "Add a venue", "Add the meeting link" and "Select a category". Repeating schedules are not available for multi-day events.

**Generate** calls `generateDescription` with the title, category and notes. Without `GEMINI_API_KEY` it returns a template description ([AI Features](doc:app/ai-features)).

## Step 2: Event Tickets

![Create tickets](/docs/evento/images/app-create-tickets.webp "Ticket types, subscriber options and promo codes")

**Create Ticket** offers **Create Free Ticket** ("Allow guests to RSVP for free.") or **Create Paid Ticket**, which then asks for the kind: **Standard Paid Ticket**, **Early Bird Ticket**, **Sponsor Ticket** or **VIP Ticket**.

| Field | Notes |
|---|---|
| **Ticket Name**, **Description** | |
| **Ticket Price** | Paid tickets only; shows "Guests pay $X + $Y platform fee (less for Evento members)." |
| **Available Quantity** | Default 500; cannot go below the number already sold |
| **Sales Start** | Empty = "Immediately" when the event is published |
| **Sales End** | Or **End sale when event starts** (default, except Early Bird) |
| **Max per order** | Default 10 |
| Days | On multi-day events: "Select which days this ticket grants access to" |

Tickets with sales cannot be deleted. Below the tickets:

- **Subscribers Exclusive**: only subscribers of the selected plan(s) can RSVP. **Free for Plan Subscribers**: subscribers RSVP at no cost. Both need a subscription plan ([Host Plans](doc:guide/host-plans)).
- **Promo Code(s)**: **Create** opens the promo form (code, Percentage Off or Fixed Amount Off, discount, redemption limit, applicable tickets). Promo codes need a saved draft, so the first **Create** saves one. "Not applicable to free events." See [Promo Codes & Campaigns](doc:guide/promos-campaigns).

:::warning Paid tickets need Growth and payouts
On the **Community** plan, **Create Paid Ticket** opens "Paid ticketing is a Growth feature" with **Upgrade to Growth - $468 Annually**, **Compare all plans** and **Not now**. On Growth or higher, a host who has not connected payouts sees "Add Payout Details" with **Connect Payment**. Payouts are still in test mode (no Stripe Connect): **Connect Payment** marks payouts as connected immediately (`connectPayouts`). Attendees' payments go to your platform's gateway account ([Payments](doc:app/payments)).
:::

## Step 3: Event Settings

| Section | Setting |
|---|---|
| **Guest access** | **Require RSVP Approval?** (you approve each guest; payment is held), **Show Countdown?** |
| **Schedule** | **Repeating Event?** For a Series, the number of occurrences (2–52) and a list of dates you can edit one by one. For Ongoing: **Auto-notify past attendees** and **Auto-number event names** ("Bible Study #12") |
| **Team** | **Co-Host(s)**, **Sponsor(s)**, **Speaker(s)**: **Add from Evento** (search people), **Send Invitation** by e-mail, or **Add Without Invite** (name only) |
| **Visibility & community** | **Visibility**: **Public**, **Invite Only** ("Only people with the link can find this event. Guests request to join and you approve them.") or **Subscribers**; **Show guest list to attendees**; **Enable Event Chat**; **Allow +1's?** |
| **Extras** | **Questionnaire** (Pre-Event and Post-Event questions), **Make this a fundraising event**, **Include waiver** |

**Questionnaire** question types: Paragraph, Single Choice, Multiple Choice, Yes / No, 1-10 Rating and Text Field, each with a **Required** switch. **Preview Questionnaire** shows how guests will see it. Fundraising and waivers are described in [Fundraising & Donations](doc:guide/fundraising) and [Event Details & RSVP](doc:guide/event-details-rsvp#3-rsvp-to-a-free-event).

## Step 4: Event Preview and publish

![Preview](/docs/evento/images/app-create-preview.webp "Event Preview with the Publish Event button")

"This is how your event will appear to the public." The preview shows the full event page. Tap **Publish Event** ("By continuing, I agree to the terms of service and privacy policy.").

:::steps
### The draft is saved
The app saves the event, then calls `publishEvent`.

### The server checks it
Title of at least 3 characters, a start date, an end after the start, a location or virtual flag. On the **Community** plan it also enforces: free tickets only, no recurring events, at most **75** attendees (sum of ticket quantities) and at most **3** events published per calendar month. Paid tickets need connected payouts. An event that Evento support put on hold cannot be published.

### The event goes live
`status` becomes `published`, `minPrice` is calculated, the host's **hosted** count goes up, the host earns 50 points, co-hosts, sponsors and speakers with an account get a role invitation, and followers who asked to hear about new events are notified. For Series and Ongoing events the app then calls `generateRecurrences`, which creates the other dates as separate events sharing a `seriesId` (8 occurrences ahead for Ongoing events).

### Event Published!
"Your event has been successfully published." with **List on an Organization**, **Share**, **Done** and **View event**.
:::

If a plan limit blocks publishing, the app shows **Upgrade to publish** with the server's message and "Your event was saved as a draft.", plus **See plans**. If the host chose paid tickets on Community, they can also pick **Proceed as free event**, which converts the tickets to free and continues.

## Editing a published event

Open the event, **Manage Event** → **Edit**. The wizard opens as **Edit Event** and the last button reads **Save Changes** ("Changes saved"). Changes are visible immediately; sold ticket counts are kept. Only hosts and co-hosts can edit ("Only hosts can edit this event").

## Tips

- **Duplicate an event**: the route `/host/create?copy=<eventId>` pre-fills the wizard from an existing event. No button links to it in this version; add one to the Manage menu if your hosts need it.
- Prefer letting AI do the first draft? See [Create an Event with AI](doc:guide/create-with-ai).
- Community plan limits and prices are in [Evento Plans & Credits](doc:guide/plans-credits).

## Related

- [Manage Your Event](doc:guide/manage-event)
- [Co-hosts, Roles & Requests](doc:guide/roles-requests)
- [Organizations](doc:guide/organizations)
