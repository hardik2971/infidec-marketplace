---
title: Appointments & Tasks
description: Appointments your AI agents book live on calls and the follow-up tasks calls create: statuses, booking conflicts, rescheduling, cancelling, history, Google Calendar sync and tasks.
---

Appointments and tasks live on two tabs of **Leads & CRM** (`/app/leads`): **Appointments** and **Tasks**. Agents create most of them during calls; your team can add, move and close them by hand. Viewing needs `leads.view`; creating and updating needs `leads.manage`. The Dashboard's **Upcoming appointments** card links to the same tab (`/app/leads?tab=appointments`).

![Leads & CRM](/docs/voxpilot/images/platform-appointments.webp "The Appointments tab: Upcoming, Past and Cancelled, Booked by AI badges, History, Call and the status menu")

## How appointments are booked

| Who books | How |
|---|---|
| A Conversational or Incoming agent | With the **Book appointment** tool switched on, the agent checks availability live, offers free times and books during the call. It can also reschedule or cancel the caller's own bookings if the booking rules allow it. |
| A Flow agent | An **Appointment** node, or a **Tool** node with Book appointment, Check availability, Reschedule appointment or Cancel appointment |
| Post-call fallback | If a call ends *Appointment booked* but no appointment was created live, VoxPilot books it from the requested time. If that fails, it creates a follow-up task "Confirm appointment time with …". |
| Your team | **New appointment** on the Appointments tab |

Every booking checks the agent's [booking rules](doc:admin/agent-call-settings#booking-rules): business hours, minimum notice, days ahead, buffers, parallel capacity, existing appointments and, if enabled, Google Calendar busy times. A booked appointment moves the lead to the **Appointment** stage.

## Appointment statuses

| Status | Meaning |
|---|---|
| `scheduled` | Booked and upcoming |
| `completed` | Took place (**Mark completed**) |
| `no_show` | The contact did not attend (**Mark no-show**) |
| `cancelled` | Cancelled, with who cancelled it, when and the reason |

## The Appointments tab

Filter **Upcoming**, **Past** or **Cancelled**. Appointments are grouped by day and shown in your browser's timezone. Each row shows the time and duration, the title (click to open the contact), the contact's name, phone and company, notes and badges:

| Badge | Meaning |
|---|---|
| **Booked by AI** | An AI agent booked it |
| **Rescheduled** | Moved at least once ("Rescheduled from …") |
| **Double-booked** | Someone forced it over a conflict |

Buttons: **History** (every booking, reschedule and cancellation, newest first, with who did it: AI agent, team member, Google Calendar or call outcome), **Call** (the call that booked it) and, for scheduled appointments, **Update…** with **Reschedule…**, **Mark completed**, **Mark no-show** and **Cancel…**.

### New appointment

:::steps
### Click New appointment
Search for the **Contact** by name, phone or email.

### Fill in the details
**Title**, **Date & time**, **Duration** (15, 30, 45, 60 or 90 minutes) and **Notes**.

### Save
The lead moves to the Appointment stage automatically.
:::

If the time is not available, an amber notice explains why and offers nearby free times:

| Reason | Message |
|---|---|
| `taken` | That time is already booked. |
| `google_busy` | That time is busy on the synced Google Calendar. |
| `outside_hours` | That time is outside the agent's booking hours. |
| `too_soon` | That time is sooner than the minimum notice. |
| `too_far` | That time is further ahead than bookings are allowed. |
| `past` | That time has already passed. |

Users who can manage leads also see **Book anyway (double-book)**. Forced bookings are marked **Double-booked** and recorded in the history.

**Reschedule appointment** takes a **New date & time** and runs the same checks. **Cancel appointment** takes an optional **Reason**, saved in the history and sent with the `appointment.cancelled` event; the Google Calendar event is removed too.

:::note Google Calendar
With [Google Calendar & Sheets](doc:admin/google) connected, appointments are written to your calendar, busy times block slots, and (with two-way sync) time changes and cancellations made in Google Calendar flow back to VoxPilot.
:::

## Tasks

![Tasks](/docs/voxpilot/images/platform-tasks.webp "The Tasks tab: Open, Done and All filters, overdue highlighting, source and type badges")

The **Tasks** tab lists follow-ups. Filter **Open**, **Done** or **All**. Tick a task to complete it (or untick to reopen). Overdue open tasks are highlighted in red.

| Task type | Typically created by |
|---|---|
| `callback` | A call ending *Callback requested*, the **Schedule callback** tool, or an Incoming route's **Take a message** |
| `follow_up` | A call ending *Escalated to human* ("Personal follow-up: … asked for a team member"), a failed post-call booking, or a form with **Create a follow-up task** |
| `review` | Created manually |

Workflow actions can also create tasks of any type (callback by default). See [Integrations, Webhooks & Workflows](doc:admin/integrations).

Each task shows its source badge (**From call**, **Workflow** or **Manual**) and type. **New task** creates one by hand: **Contact**, **Task**, **Type** (Follow-up, Callback, Review) and **Due**. A callback task from a call is due at the time the caller asked for, or 24 hours later if none was given.

## Related

- [Leads & CRM Pipeline](doc:admin/leads-crm)
- [Agent Voice & Call Settings](doc:admin/agent-call-settings)
- [Integrations, Webhooks & Workflows](doc:admin/integrations)
