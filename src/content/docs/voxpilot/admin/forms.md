---
title: Forms
description: Define structured forms your agents fill on calls, in flows, in the website widget or via the API, route each submission to tags, lead stages, tasks, emails and Google Sheets.
---

**Forms** (**Build → Forms**, `/app/forms`) turn a conversation into structured data: a site survey, a service request, a booking enquiry. Agents ask for each field, answers are validated by type, and every submission is routed to tags, lead stages, follow-up tasks, email notifications, webhooks and Google Sheets. Viewing needs `forms.view`; editing needs `forms.manage`. The menu item appears when the **Forms** plugin is enabled ([Plugins](doc:superadmin/plugins)).

![Forms](/docs/voxpilot/images/platform-forms.webp "Form cards with status and submission counts")

Each form card shows **Active** or **Inactive**, the description and three counters: **Total**, **30 days** and **New** submissions, plus the time of the last submission. The card menu has **View submissions**, **Edit form**, **Duplicate** and **Delete** (which deletes its submissions too).

## How forms get filled

| Source | How it works |
|---|---|
| **Call** | Conversational and Incoming agents that list the form under **Call settings → Forms** fill it from the conversation. Answers are extracted automatically when the call completes, including [website widget](doc:admin/website-widget) conversations. |
| **Flow** | A flow's **Form** node asks every field in order, then submits it ([Flow Builder](doc:admin/flow-builder)). |
| **API** | `POST /forms/:id/submissions` with an API key ([REST API & API Keys](doc:api/rest-api)) |
| **Manual** | **Add** on the submissions page records an entry by hand |

An Incoming agent's route can also use **Fill a form** ([Incoming Agents](doc:admin/incoming-agents)).

## Creating a form

:::steps
### Click New form
A new form starts with one **Full name** field.

### Fill in the details
**Name**, **Description** and the **Active** switch. Inactive forms are not asked on calls and reject submissions. New forms created this way start active; a duplicate starts inactive until you enable it.

### Add fields
Click to add up to 30 fields and reorder them with the arrows.

### Set routing
Choose what happens after each submission (below).

### Save
**Used by agents** lists the agents that already include the form.
:::

### Field options

| Option | Notes |
|---|---|
| **Label** | What the field is called, for example "Roof type" |
| **Key** | Lowercase letters, digits and `_`. Used in webhooks, exports and Sheets. Must be unique. |
| **Type** | Short text, Long text, Number, Email, Phone, Date, Choice or Yes / No |
| **Required** | Submit only when answered |
| **Options** | For **Choice**: one per line, at least one, up to 30 |
| **Agent prompt** | How the agent asks for it on a call. Defaults to the label. |

### Routing

| Setting | Effect |
|---|---|
| **Success message** | Spoken by the agent after the form is submitted. Default: "Thank you, I have recorded that." |
| **Add tags to the contact** | Comma separated, up to 10 |
| **Move lead to stage** | Any [lead stage](doc:admin/leads-crm#lead-stages), or **Don't change** |
| **Transfer number** | Returned to the agent or flow so the caller can be transferred after submitting |
| **Email notifications** | Up to 10 addresses |
| **Create a follow-up task** | A task due 24 hours after the submission |
| **Google Sheet** | Append every submission as a row in real time. Pick a spreadsheet and a **Sheet (tab)**; a missing tab is created on the first sync. Needs Google connected under [Google Calendar & Sheets](doc:admin/google). |

Every submission also emits the `form.submitted` event, which you can send to webhooks and workflows ([Integrations, Webhooks & Workflows](doc:admin/integrations)).

## Submissions

Open a form's submissions page to see every entry. Filter by status (**All**, **New**, **Reviewed**, **Archived**), source and date range. **Export CSV** downloads the filtered rows; **Edit form** and **Add** are on the same bar.

| Submission status | Meaning |
|---|---|
| `new` | Not looked at yet |
| `reviewed` | Handled by your team |
| `archived` | Filed away |

Click a row to open it: the answers, the source and time, the linked **Contact**, **Call** and **Agent**, and **Routed to**. Buttons change the status (**Mark as new**, **Archive**, **Mark reviewed**).

:::tip Keep keys stable
Webhook payloads, CSV exports and Google Sheet columns use field keys. Renaming a key later breaks anything that reads the old one, so settle keys before you connect integrations.
:::

## On the mobile app

In the mobile app, **More → Forms** lists your forms and their submissions (**All**, **New**, **Reviewed**, **Archived**); users with `forms.manage` can **Mark reviewed**, **Archive** or **Restore** a submission. See [App Features Tour](doc:app/features-tour#forms).

## Related

- [Agent Voice & Call Settings](doc:admin/agent-call-settings#forms)
- [Leads & CRM Pipeline](doc:admin/leads-crm)
- [Outgoing Webhooks & Events](doc:api/webhooks-events)
