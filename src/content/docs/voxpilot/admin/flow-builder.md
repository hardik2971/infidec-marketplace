---
title: Flow Builder
description: Build deterministic call scripts on a drag-and-drop canvas: every node type, outputs and variables, validation, Active/Inactive flows, templates, testing and execution logs.
---

The **Flow Builder** (**Build → Flow Builder**, `/app/flows`) designs a call node by node: say this, ask that, branch on the answer, book a slot, call an API, transfer or hang up. A flow is a **Flow agent** under the hood, so it shares versions, the test console and execution logs with [AI Agents](doc:admin/ai-agents) and can power campaigns, phone numbers and the [website widget](doc:admin/website-widget). The menu item appears only when the **Flow Builder** plugin is enabled by the Super Admin ([Plugins](doc:superadmin/plugins)).

The page has three tabs: **My Flows**, **Templates** and **Execution Logs**, plus a **Create Flow** button.

![Flow Builder](/docs/voxpilot/images/platform-flows.webp "My Flows, Templates and Execution Logs tabs; flow cards with the Active switch, node and connection counts, Edit and Test")

## Active and Inactive

Each flow card has an **Active / Inactive** switch.

| State | Agent status | Takes calls, chats and campaigns? |
|---|---|---|
| **Inactive** | `draft` (never published) or `paused` (switched off) | No |
| **Active** | `published` | Yes, using the live version |

Switching a flow **on** publishes it as a new version if it has never been published or has unpublished edits. If blocking issues remain, a dialog "*name* can't go live yet" lists them. Switching it **off** is refused while an active campaign (running, scheduled, queued or paused) still uses the flow. An amber **Unpublished edits** badge means the live version is older than your saved edits. Publish them with **Advanced settings → Publish**, or switch the flow off and on again.

Cards also show the node count, connection count, issue count and **Last updated**, with **Edit**, **Test** and delete buttons. Delete archives the flow. It is blocked while a campaign or phone number uses it; attached widgets stop answering.

## Create a flow

:::steps
### Click Create Flow
Enter a **Name** and **Description**.

### Choose Start from
**Blank flow (greeting → question → end)** or one of the templates.

### Optionally pick a Voice Agent
**Voice Agent (Optional)** borrows another Conversational or Incoming agent's voice, languages, engine settings, ambience, knowledge and booking rules. **No agent** uses the flow's own settings (open them with **Advanced settings**).

### Build, save and test
The editor opens. Flows are drafts until you switch them on.
:::

### Templates

| Template | Category | What it does |
|---|---|---|
| Real Estate Site Visit Booking | Real estate | Qualifies a property enquiry, books a site visit and emails the sales team |
| Clinic appointment booking | Healthcare | Books the next free slot, confirms on WhatsApp, hands failures to the front desk |
| Lead follow-up with WhatsApp | Sales | Emails the brochure, sends details on WhatsApp |
| Lead qualification flow | Sales | Captures budget and timeline, books hot leads, schedules callbacks |
| Appointment booking flow | Scheduling | Asks for a time, confirms it and books |
| Customer survey flow | Research | NPS score, follow-up for detractors, tags the contact |
| Receptionist routing flow | Support | Routes to Sales, Support or Billing, or lets the AI help |

![Flow templates](/docs/voxpilot/images/platform-flows-templates.webp "The Templates tab: category, node and connection counts, node-type icons, Preview and Use template")

**Preview** lists a template's nodes; **Use template** opens **Create Flow** with it selected.

## The editor

![Flow editor](/docs/voxpilot/images/platform-flow-editor.webp "The flow editor: node palette, canvas, Voice Agent picker, Active switch and Test")

The left panel (**Add nodes**) lists every node. Click **+** to add a node below the selected one (connected automatically) or drag it onto the canvas. Connect nodes by dragging from a node's bottom dot to the next node's top dot; each output holds one connection. Click a node to open **Node settings**. The header has the name and description, the Active switch, the live version badge (for example **Live v2**), an issues badge (**Ready to go live** or **n issues**), **Voice Agent (Optional)**, **Help**, **Test** and **Save**. On a phone, **Add node** opens the palette as a sheet.

### Node types

| Node | What it does | Outputs |
|---|---|---|
| **Start** | Entry point; speaks the greeting. One per flow. | next |
| **Message** | Says something, then continues | next |
| **Question** | Asks, waits and saves the answer to a variable. Validation: Any answer, Yes / no, Number, Email address, Phone number, Day & time, Multiple choice (up to 12 choices). Retries 0–5 with a retry prompt. | next |
| **Condition** | Branches on variables or what the caller said (up to 10 branches, **All rules** or **Any rule**) | one per branch + **Else** |
| **Appointment** | Checks live availability, offers the nearest free times and books the one the caller picks. Optional time variable, duration (5–480 min), title and retries. | **Booked**, **Failed** |
| **Form** | Asks every field of a [form](doc:admin/forms), then submits it | **Submitted** |
| **Webhook** | POSTs the flow variables and caller details as signed JSON to an `https://` URL. Optional signing secret (stored encrypted) and **Wait for the response**. | next (+ **Error** when waiting) |
| **Transfer** | Hands the call to an E.164 number | none |
| **Delay** | Pauses 1–60 seconds, optionally saying a filler line first | next |
| **Play Audio** | Plays an uploaded MP3/WAV (max 5 MB) or an HTTPS audio URL | next |
| **Send Email** | Emails your team or the caller (max 5 recipients, `{{variables}}` allowed). Sets `{{email_status}}`. At most 5 emails per conversation. | next |
| **Send WhatsApp** | Sends an approved template (with variables) or a message body to the caller | next |
| **End call** | Says goodbye and hangs up | none |
| **AI conversation** | Lets the LLM talk freely for 1–20 turns with its own instructions; exits on keywords | next |
| **API request** | Calls an HTTPS endpoint (GET, POST, PUT, PATCH, DELETE) with headers, JSON body and a timeout, and maps JSON paths into variables | **Success**, **Error** |
| **Tool** | Book appointment, Check availability, Reschedule appointment, Cancel appointment, Schedule callback, Add contact tag, Update lead stage, Send WhatsApp or Add to do-not-call | next |

Condition operators: equals, does not equal, contains, does not contain, is greater than, is less than, is yes, is no, is empty, is not empty, matches any of (comma list).

:::note Webhook signatures
With a signing secret, Webhook nodes add `VoxPilot-Signature: t=…,v1=…` (HMAC-SHA256 of `t.body`). At most 10 webhook requests run per conversation. See [Outgoing Webhooks & Events](doc:api/webhooks-events).
:::

### Variables

A Question saves its answer as a variable, for example `{{full_name}}`, which you can use in any text, email or webhook. Built-in variables: `{{first_name}}`, `{{last_name}}`, `{{company}}`, `{{agent_name}}`, `{{contact_company}}` and `last_utterance` (for conditions). Booking nodes set `{{appointment_time}}` and `{{booking_status}}` (`booked`, `unavailable`, `rescheduled`, `cancelled`, `not_found`, `available` or `failed`).

### Validation

The issues panel lists errors (block going live) and warnings. Click one to jump to the node. Typical errors: no Start node, a Question without a variable, a Condition without branches, a missing URL or `https://`, a Tool with no tool chosen, a Transfer without a number, a Send WhatsApp node with neither template nor body. Typical warnings: a Condition without an **Else** connection, an API request or waiting Webhook without an **Error** connection, a rule reading a variable no node sets.

## Testing and execution logs

**Test** opens a side panel that talks to the **last saved version**: tools and emails are simulated, the current node is highlighted, and every run is logged. Flows always run on the standard voice pipeline; delays play as silence and audio files play through the carrier on Twilio and Plivo calls.

**Execution Logs** lists every flow conversation with filters for **Flow**, **Status**, **Channel** (Calls, Test console, Website widget) and date. Click a row for the step-by-step timeline and captured variables.

| Execution status | Meaning |
|---|---|
| **Running** | In progress |
| **Completed** | Reached an end |
| **Transferred** | Handed to a human |
| **Failed** | Stopped on an error |
| **Abandoned** | The caller hung up before the flow finished |

![Execution logs](/docs/voxpilot/images/platform-flows-executions.webp "Execution Logs with flow, status, channel and date filters")

## Related

- [AI Agents](doc:admin/ai-agents) (the **Flow builder** tab in the agent editor is the same canvas, with Inspector, Test flow and Issues panels)
- [Forms](doc:admin/forms)
- [WhatsApp Messaging](doc:admin/whatsapp)
