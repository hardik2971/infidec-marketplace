---
title: Drips & Sequences
description: Send timed series of WhatsApp messages: drips enrol a campaign audience into template steps, sequences follow up one contact from a rule or a manual enrolment.
---

Drips and sequences both send a **series of messages with delays between them**. They differ in who gets enrolled and when:

| | Drips | Sequences |
|---|---|---|
| Where | **Automations → Drips** (`/automations/drips`) | **Automations → Sequences** (`/automations/sequences`) |
| Who is enrolled | A whole audience, when you launch a **Drip** campaign | One contact at a time: started by a rule, or enrolled by hand with **Enrol contacts** |
| Message types | Approved templates only | Text, template, image, video and sticker |
| Typical use | Onboarding series, course reminders, a 3-message promotion | Follow-up after a purchase, a chatbot hand-off or an enquiry |

The Automations module opens for the **Owner**, **Administrator** and **Automation manager** roles. Creating, editing, pausing and deleting drips and sequences, and enrolling contacts, is allowed for the Owner, Administrator, **Automation manager** and **Broadcast manager**.

![Drips](/docs/omniconnect/images/platform-drips.webp "Drips: each series with its number of steps, status and last update")

## Before you start

The pages warn you when something is missing:

- **Connect a WhatsApp number first** appears when no number is connected (*Drips send from your WhatsApp Business number, and templates are approved for that account.*), with a link to **Open Settings › WhatsApp channel** ([WhatsApp Channel](doc:admin/channel)).
- **You need an approved template** appears on **Drips** when you have no approved template yet (*Every drip step is a Meta-approved template.*), with a link to **Create a template** ([Message Templates](doc:admin/message-templates)). The drip editor shows the same reminder.

You can still build and save a series before then; nothing is sent until a number is connected.

## The list

Both pages show a table:

| Column | Meaning |
|---|---|
| **Drip** / **Sequence** | Name |
| **Steps** | Number of enabled steps |
| **In sequence** (sequences only) | Contacts currently in the sequence, out of the total ever enrolled |
| **Stops on reply** | Whether the series stops when the contact writes back |
| **Status** | A switch with an **Active** / **Paused** badge |
| **Updated** | When it last changed |

Click a row, or **Edit steps** in the row menu, to open the editor. The row menu also has **Pause** / **Resume**, **Enrol an audience** (drips) or **Enrol contacts** (sequences), shown while the series is active, and **Delete**.

## Pause and resume

Flip the **Status** switch, or use **Pause** / **Resume** in the row menu (*Drip paused*, *Sequence resumed*…). You can also set it with the **Active** / **Paused** switch in the editor.

- A paused **drip** can't be picked for a new drip campaign, and a drip campaign using it can't be launched until you resume it.
- A paused **sequence** can't be started by rules or enrolled by hand, and contacts already in it wait: their next step goes out once you resume it.

## Create a drip

:::steps
### Open the editor
Go to **Automations → Drips** and click **New drip**. The dialog reminds you: *Drips run outside the 24-hour window, so every step is an approved template.*

### Name it
Enter a **Name** (for example *New customer onboarding*). Leave **Stop when the contact replies** on to stop the series for anyone who writes back, and **Active** on.

### Set the first step
Step 1 reads **Send** `0` **minutes after enrolment**. Change the number and the unit (**minutes**, **hours**, **days**) to delay the first message, then **Choose an approved template**. If the template has variables, fill each one with text or a contact field such as `{{contact.name}}` or `{{contact.attributes.city}}`.

### Add more steps
Click **Add step** (up to 50). Each new step reads **Then wait** `1` **days and send**, followed by a template. Each step has an on/off switch and a bin icon to remove it.

### Save
Click **Save** (*Drip saved*). If a step is incomplete, the dialog says which one (for example *Step 2: choose an approved template.*) and **Save** stays disabled. The drip is now available in the campaign wizard.
:::

### Enrol an audience

Drips are sent through a campaign:

:::steps
### Start a drip campaign
Choose **Enrol an audience** in the drip's row menu. The campaign wizard opens with the **Drip** type and this drip already selected (`/campaigns/new?type=drip&drip_id=…`). You can also click **New campaign** under the drips table, or start from **Campaigns** and pick **Drip** yourself ([Broadcast Campaigns](doc:admin/campaigns)).

### Choose the audience and launch
Pick the segment, tags, hand-picked contacts or everyone, then send now or schedule. Every recipient is enrolled and walks through the drip's steps.
:::

Each recipient moves on to the next step only after the previous one has actually been sent, so delays stack: with steps at *0 minutes*, *1 day* and *3 days*, the third message goes out about four days after enrolment. Progress for every recipient is visible on the campaign's details page.

### Drips on other channels

When other channels are connected ([Channels](doc:admin/channels)), the drip campaign's **Send on** and **If someone can't be reached** settings apply to every step: *The channel tried first. WhatsApp sends each step's template; other channels send the template's text.* For example, a WhatsApp drip can fall back to SMS for contacts without a WhatsApp number. When one of the channels is a mailbox, the campaign asks for an **Email subject**. See [Channels and fallbacks](doc:admin/campaigns#channels-and-fallbacks).

![Campaign details](/docs/omniconnect/images/platform-campaign-details.webp "A drip campaign's delivery report")

## Create a sequence

:::steps
### Open the editor
Go to **Automations → Sequences** and click **New sequence**. The dialog reminds you: *Text and media steps only send while the 24-hour window is open; use a template for anything later.*

### Name it
Enter a **Name**, and set **Stop when the contact replies** and **Active**.

### Add the steps
For each step set the delay (**Send** … **after enrolment** for the first step, **Then wait** … **and send** for the others) and pick the step type:

| Step type | What you set |
|---|---|
| **Text message** | Pick saved text, or choose **Write a new message** and type it (for example *How is everything going with your order?*). New text is saved to your text materials when you save. |
| **Template** | **Choose an approved template** and fill its variables |
| **Image**, **Video**, **Sticker** | **Choose a file** from your media materials (upload files first in **Settings → Materials**) |

### Save
Click **Save** (*Sequence saved*).
:::

### Start a sequence

A sequence starts for one contact's conversation in two ways:

- **From a rule**: an automation rule runs the **start sequence** action (see [Automation Rules](doc:admin/automation-rules)).
- **By hand**: choose **Enrol contacts** in the sequence's row menu, search contacts by name or number, tick them and click **Enrol** (*n contacts enrolled*). *Each contact starts at step 1 now. A contact already in another sequence is moved to this one.* Contacts without a conversation get one opened for them.

Starting a sequence for a contact **replaces** any other sequence that contact is in, so a customer is never in two sequences at once.

## Stopping rules

| Situation | What happens |
|---|---|
| The customer replies | Series with **Stop when the contact replies** switched on (the default) stop for that contact as soon as a message comes in |
| Another sequence starts for the contact | The running sequence stops (*superseded*) |
| The series is paused | It can't be started for new contacts; a paused sequence holds its running contacts until you resume it |
| A step fails (for example the template was deleted) | That recipient is marked failed and gets no further steps. In a drip campaign with automatic retries on, a step that failed for a temporary reason is sent again and the series continues ([Automatic retries](doc:admin/campaigns#automatic-retries)) |

### Sending windows and days

Each step has a **Send window** section: **Only between** two times, and the weekdays it may send on (*No days selected = every day*). A step that falls outside its window is moved to the next allowed time, so a reminder due at 2 a.m. goes out in the morning instead. Set both ends of the window, or neither.

:::warning Templates and the 24-hour window
WhatsApp only delivers free-form messages within 24 hours of the customer's last message. Drips therefore accept templates only. In a sequence, use text and media steps for messages that happen within a day of the customer's message and templates for anything later. A text or media step that falls outside the window is not delivered.
:::

## Requirements

- A connected WhatsApp channel ([WhatsApp Channel](doc:admin/channel)). Drip campaigns can also send on other channels.
- At least one **approved** template for drips and template steps ([Message Templates](doc:admin/message-templates)).
- The queue worker and the scheduler running, since every step is a delayed job ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Related

:::cards
- [Broadcast Campaigns](doc:admin/campaigns) Launch a drip campaign for an audience.
- [Automation Rules](doc:admin/automation-rules) Start sequences when something happens.
- [Message Templates](doc:admin/message-templates) The approved templates every drip step needs.
:::
