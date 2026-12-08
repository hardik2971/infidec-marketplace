---
title: Drips & Sequences
description: Send timed series of WhatsApp messages: drips enrol a campaign audience into template steps, sequences follow up one contact after a rule or chatbot.
---

Drips and sequences both send a **series of messages with delays between them**. They differ in who gets enrolled and when:

| | Drips | Sequences |
|---|---|---|
| Where | **Automations → Drips** (`/automations/drips`) | **Automations → Sequences** (`/automations/sequences`) |
| Who is enrolled | A whole audience, when you launch a **Drip** campaign | One contact at a time, when a rule starts the sequence for their conversation |
| Message types | Approved templates only | Free text, templates and media |
| Typical use | Onboarding series, course reminders, a 3-message promotion | Follow-up after a purchase, a chatbot hand-off or an enquiry |

The Automations module opens for the **Owner**, **Administrator** and **Automation manager** roles. Creating, editing and deleting drips and sequences is allowed for the Owner, Administrator, **Automation manager** and **Broadcast manager**.

![Drips](/docs/omniconnect/images/platform-drips.webp "Drips: each series with its number of steps, enrolled contacts, status and creation date")

## The list

Both pages show the same table:

| Column | Meaning |
|---|---|
| **Drip** / **Sequence** | Name and description |
| **Steps** | Number of messages in the series |
| **Enrolled** | How many contacts have been enrolled |
| **Status** | Active or inactive |
| **Created** | When it was created |

Click a row, or **Edit steps** in the row menu, to open the editor. **Delete** removes the series.

## Create a drip

:::steps
### Open the editor
Go to **Automations → Drips** and click **New drip**. The dialog reminds you: *Drips run outside the 24-hour window, so every step must be an approved template.*

### Name it
Enter a **Name** (for example *New customer onboarding*) and an optional **Description**.

### Set the first step
Step 1 reads **Send** `0` **minutes after enrolment**. Change the number and the unit (**minutes**, **hours**, **days**) to delay the first message, then **Choose an approved template**.

### Add more steps
Click **Add step**. Each new step reads **Then wait** `1` **days and send**, followed by a template. Remove a step with its bin icon.

### Save
Click **Save**. The drip is now available in the campaign wizard.
:::

### Enrol an audience

Drips are sent through a campaign:

:::steps
### Start a campaign
Go to **Campaigns → All campaigns** and click **New campaign** ([Broadcast Campaigns](doc:admin/campaigns)).

### Pick Drip
In the first step choose the **Drip** option (*Enrol the audience into a timed series of messages*) and select the **Drip series**.

### Choose the audience and launch
Pick the segment, tags or contacts and send now or schedule. Every recipient is enrolled and walks through the drip's steps.
:::

Each recipient moves on to the next step only after the previous one has actually been sent, so delays stack: with steps at *0 minutes*, *1 day* and *3 days*, the third message goes out about four days after enrolment. Progress for every recipient is visible on the campaign's details page.

![Campaign details](/docs/omniconnect/images/platform-campaign-details.webp "A drip campaign's delivery report")

## Create a sequence

:::steps
### Open the editor
Go to **Automations → Sequences** and click **New sequence**. The dialog reminds you: *Free-text steps only send while the 24-hour window is open; use a template for anything later.*

### Name it
Enter a **Name** and an optional **Description**.

### Add the steps
For each step set the delay (**Send** … **after enrolment** for the first step, **Then wait** … **and send** for the others) and choose either a template or **Free-text message (below)**. For free text, type the message, for example *How is everything going with your order?*

### Save
Click **Save**.
:::

### Start a sequence

A sequence starts for one contact's conversation when an automation rule runs the **start sequence** action (see [Automation Rules](doc:admin/automation-rules)). Starting a sequence for a contact **replaces** any other sequence that contact is in, so a customer is never in two sequences at once.

## Stopping rules

| Situation | What happens |
|---|---|
| The customer replies | Sequences with **stop on reply** switched on (the default) stop for that contact as soon as a message comes in |
| Another sequence starts for the contact | The running sequence stops (*superseded*) |
| The sequence is turned off | It can no longer be started for new contacts |
| A step fails (for example the template was deleted) | That recipient is marked failed and gets no further steps |

### Sending windows and days

Each step can also be limited to a time of day (*send between*) and to certain weekdays. A step that falls outside its window is moved to the next allowed time, so a reminder due at 2 a.m. goes out in the morning instead. These options are available through the API (`send_between_start`, `send_between_end`, `days_of_week` on each step).

:::warning Templates and the 24-hour window
WhatsApp only delivers free-form messages within 24 hours of the customer's last message. Drips therefore accept templates only. In a sequence, use free text for steps that happen within a day of the customer's message and templates for anything later. A free-text step that falls outside the window is not delivered.
:::

## Requirements

- At least one **approved** template for drips ([Message Templates](doc:admin/message-templates)).
- A connected WhatsApp channel ([WhatsApp Channel](doc:admin/channel)).
- The queue worker and the scheduler running, since every step is a delayed job ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Related

:::cards
- [Broadcast Campaigns](doc:admin/campaigns) Launch a drip campaign for an audience.
- [Automation Rules](doc:admin/automation-rules) Start sequences when something happens.
- [Message Templates](doc:admin/message-templates) The approved templates every drip step needs.
:::
