---
title: Calendar & Bookings
description: Book appointments with customers: the calendar, staff and working hours, booking links and the public booking page, Google Calendar busy times, statuses and notifications.
---

The **Calendar** keeps every appointment with your customers in one place: the ones your team books and the ones customers book themselves on a public **booking link**. Each appointment belongs to a contact and, usually, to a **staff member**, the person the customer meets.

Find it under **Engage → Calendar**. It has three pages:

| Page | Address | What it is for |
|---|---|---|
| **Appointments** | `/calendar` | The calendar and the list of appointments |
| **Booking links** | `/calendar/links` | Services customers can book themselves |
| **Staff** | `/calendar/staff` | The people customers can book, and when they work |

## Who can use it

| Role | What they can do |
|---|---|
| **Owner**, **Administrator** | Everything, including adding staff and booking links |
| **Contact manager**, **Operator** | See the calendar, staff and booking links, book appointments and change them |

## Set up in three steps

:::steps
### Add your staff
On **Staff**, add the people customers can book and set their working hours. See [Staff and working hours](#staff-and-working-hours).

### Create a booking link
On **Booking links**, add a service such as *Product demo*, with its length and the staff who give it. See [Booking links](#booking-links).

### Share the link
Copy the link and send it in a chat, or put it on your website. Customers pick a free time and the appointment appears in the calendar.
:::

## Staff and working hours

**Staff** lists *the people customers can book, and when they work*, with **Name**, **Workspace member**, **Works** (*n days a week*) and **Bookings** (**On** or **Off**). Filter by **Everyone**, **Taking bookings** or **Not taking bookings**, or search by name, job title, e-mail or phone.

![Staff](/docs/omniconnect/images/platform-staff.webp "Staff members with their working days and booking status")

Click **Add staff** (Owner or Administrator) to open **Add a staff member**. *Customers can be booked with this person during their working hours.*

| Field | Notes |
|---|---|
| **Name** | Required |
| **Job title** | Optional, for example *Consultant* |
| **Workspace member** | Optional. Link the staff member to a team member's sign-in. *They're notified about their new appointments.* A member can be linked to one staff member only. |
| **Email**, **Phone** | Optional contact details |
| **Calendar colour** | The colour of their appointments in the calendar |
| **Takes appointments** | When off, nobody can book them, by link or by hand |
| **Timezone** | The zone of their working hours. Defaults to *Same as the workspace*. |
| **Working hours** | A switch per day (**Works on *day***) with a start and end time. New staff work Monday to Friday, 09:00 to 18:00. *An end time before the start time means the shift ends the next day.* |
| **Google calendar** | Optional. See [Google Calendar](#google-calendar). |

A staff member with upcoming appointments cannot be deleted. Move or cancel the appointments first.

## Booking links

A booking link is a service customers book themselves: *Pages where customers pick a free time themselves. Share the link in chat, or on your website.*

![Booking links](/docs/omniconnect/images/platform-booking-links.webp "Booking links with their staff, appointment count and the link to copy")

Click **New booking link** (Owner or Administrator) to create one:

| Field | Notes |
|---|---|
| **Service name** | Required, for example *Product demo* |
| **Description** | Optional. *Shown on the booking page.* |
| **Length (minutes)** | Required, 5 to 480. Default 30. |
| **Break afterwards (minutes)** | 0 to 240. The staff member stays busy this long after each appointment. |
| **Minimum notice (hours)** | Default 2. *How soon before the start someone can still book.* Up to 720 hours. |
| **Bookable up to (days ahead)** | 1 to 365. Default 60. |
| **Staff** | Required. Who gives this service. |
| **Accept bookings** | On by default. When off, the booking page is not available. |

The list shows **Service**, **Staff**, **Appointments** (how many were booked through it), **Status** (**Live** or **Off**) and **Link**. Use **Copy** to copy the link, or the open icon to see the page. A link whose staff are all removed shows *Nobody, so no times are offered*.

The link looks like `https://app.example.com/book?l=product-demo-k3x9q2ab`: your platform address (`FRONTEND_URL`), then `/book?l=` and the link's slug. The slug is made from the service name plus a random part, so links cannot be guessed.

### How free times are worked out

For each staff member on the link who **takes appointments**:

- Start times run through their working hours in steps of the service length (09:00, 09:30, 10:00… for a 30-minute service).
- A time is offered only when the appointment and its break fit before the shift ends.
- Times that overlap another scheduled appointment of that person, or a busy time in their Google calendar, are left out.
- Times sooner than the minimum notice, or later than the days-ahead limit, are left out.

The page offers a time when **at least one** staff member is free. The customer does not choose the person: OmniConnect gives the booking to the free staff member with the fewest appointments that day.

## The public booking page

Customers open the link without signing in. The page shows your business name and logo, the service name, its length and description.

:::steps
### Pick a day
A month calendar marks the days with free times. Customers can change the **Timezone** the times are shown in.

### Pick a time
The free times of that day are listed. *No free times this month. Try the next one.* means the month is full.

### Enter their details
**Your name**, **Country code** and **Phone number** are required. **Email** and **Anything we should know?** are optional.

### Book
The page confirms *You're booked* with the time and service, and asks the customer to keep a note of the time and to contact your business to change it.
:::

What happens behind the scenes:

- The time is checked again. If someone took it a moment earlier, the customer sees *That time is no longer available. Please choose another one.*
- When the phone number belongs to an existing contact, the appointment is added to that contact and the contact is not changed. Otherwise a new contact is created with the source **Booking page**. When the plan's contact limit is reached, the page says *Online booking isn't available right now. Please contact the business directly.*
- A link that is off, deleted or belongs to a suspended workspace shows *This booking page isn't available*.
- The page never shows whether a number is already a contact, and never shows staff details before booking.

## The calendar

**Appointments** (`/calendar`) shows *Appointments your team books, and the ones customers book themselves.*

![Calendar](/docs/omniconnect/images/platform-calendar.webp "The month view with appointments coloured by staff member")

- **Month**, **Week** and **List** switch the view. Use the arrows and **Today** to move. The date is kept in the address (`/calendar?date=2027-01-15`).
- **All staff** and **Any status** filter the appointments.
- Each entry shows the time and contact, coloured by staff member. The week view also shows the service and staff. Cancelled appointments are crossed out.
- The month and week views show up to 500 appointments. With more, choose a staff member or the week view.
- **List** is a searchable table (**Search by contact**) with **When**, **Contact**, **Service**, **Staff** and **Status**.

Times are shown in the workspace timezone, set in **Settings → Workspace**.

## Book an appointment by hand

Click **New appointment**, or the **+** on a day of the calendar. You can also book from a contact's page, on the **Appointments** tab.

| Field | Notes |
|---|---|
| **Contact** | Required |
| **Service** | Optional, one of your booking links. It sets the length; without a service the appointment is 30 minutes. |
| **Staff** | A staff member, or *Anyone who's free* when a service is chosen |
| **Date**, **Time** | Required, in the future |
| **Notes** | Optional |

Click **Book appointment**. Booking by hand can be outside working hours, but never on top of another appointment of the same person: *Name already has an appointment at that time.* When no staff member is chosen, OmniConnect picks one who is free: you, when you are a staff member yourself, otherwise the one with the fewest appointments that day. When nobody is free you see *Nobody is free at that time.* When the workspace has no staff yet, the appointment is saved without a staff member.

## Change an appointment

Click an appointment to open it. The dialog shows the contact and whether it was *Booked from your booking page*. Change **Staff**, **Date**, **Time**, **Status** or **Notes** and click **Save**.

| Status | Meaning |
|---|---|
| **Scheduled** | Coming up. The staff member is busy at that time. |
| **Completed** | It took place |
| **Cancelled** | Called off. The time is free again. |
| **No-show** | The customer did not come |

Only a scheduled appointment can be moved to another time or person. Appointments are not deleted; cancel them instead. They stay on the contact's **Appointments** tab and activity feed.

## Notifications

When an appointment is booked, by link or by hand, the staff member's linked team member gets a **New appointment** notification, for example *Product demo with Asha Patel on Tue 12 Jan, 3:00 PM*. Clicking it opens the calendar on that day. When the staff member has no linked member, owners and administrators are told instead. Nobody is notified about a booking they made themselves. See [Notifications](doc:admin/notifications).

:::note Reminders
OmniConnect does not send appointment reminders to customers by itself. Connect Google Calendar to get the calendar's own reminders, or message the customer from the [Team Inbox](doc:admin/team-inbox).
:::

## Google Calendar

Connect **Google Calendar** in **Connectors → Integrations** (*Put appointments in a Google calendar and don't offer times that are already busy there.*). Then:

- Every appointment is added to Google as an event with the contact's name, the service, the staff member, the contact's phone and e-mail and the notes. Changes are updated there, and a cancelled appointment is removed.
- Busy times in Google block bookings, so the booking page does not offer them.

There are two ways to choose the calendar:

| Setting | Where | Effect |
|---|---|---|
| **Whose calendar is this?** | The Google Calendar card | The connected account's main calendar belongs to this staff member. Its busy times block their bookings, and other staff members' events are added to it without making them look busy. |
| **Google calendar** | A staff member's form | Their own calendar, for example `name@example.com` or a `…@group.calendar.google.com` ID. Share it with the connected Google account with permission to make changes to events, then click **Verify access**. Left empty, the workspace calendar is used. |

**Verify access** answers *Access confirmed* or *This calendar is not shared with edit rights*. When Google does not answer, bookings go on without its busy times. Google setup is in [Google Sign-In & Sheets](doc:providers/google).

## Related

:::cards
- [Contacts](doc:admin/contacts) Every appointment belongs to a contact.
- [Sales Pipelines & Deals](doc:admin/pipelines) Follow the sale after the demo.
- [Notifications](doc:admin/notifications) The bell and browser push.
- [Integrations](doc:admin/integrations) Connect Google and other tools.
:::
