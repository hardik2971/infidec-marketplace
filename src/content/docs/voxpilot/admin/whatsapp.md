---
title: WhatsApp Messaging
description: Two-way WhatsApp for your workspace: connect Meta Cloud API, Twilio or the sandbox, work the inbox, create approved templates and respect the 24-hour customer-service window.
---

**WhatsApp** (**Engage → WhatsApp**, `/app/messaging`) gives your team a two-way WhatsApp inbox next to the calls. Agents and flows can also send WhatsApp messages (for example a booking confirmation), and workflows can send them after events. Viewing needs `messaging.view`; sending needs `messaging.send`. The menu item appears when the **WhatsApp Messaging** plugin is enabled ([Plugins](doc:superadmin/plugins)).

The page has three tabs: **Inbox**, **Templates** and **Settings**. The header badge shows the connection: **Sandbox — simulated**, the provider and number (for example **Meta Cloud API · +1 …**), or **Not connected**.

![WhatsApp inbox](/docs/voxpilot/images/platform-messaging.webp "The WhatsApp inbox in sandbox mode: conversations, Template required indicator, Free text / Template composer and Simulate a reply")

## Connecting a provider

Open **Settings** and choose a provider under **Connection**.

| Provider | What you enter | Notes |
|---|---|---|
| **Sandbox** | Optional **Display number** (shown in the UI only) | Never sends real messages. Statuses progress sent → delivered → read automatically, templates are auto-approved, and you can simulate replies from the inbox. |
| **Meta Cloud API** | **Phone number ID** (WhatsApp Manager → API setup), **WhatsApp Business Account ID**, a **Permanent access token** (a system-user token with `whatsapp_business_messaging`), **Display number** and an optional **App secret** | The app secret verifies webhook signatures from your own Meta app; if the platform secret (`META_APP_SECRET`) is set, you only need it for your own app. |
| **Twilio** | **WhatsApp sender number**: a Twilio number enabled for WhatsApp, in E.164 | Needs Twilio credentials on the platform |

Click **Connect** (or **Save connection**). The connection card then shows the provider, status, number, IDs, a masked token and the last template sync, with **Test connection**, **Change provider** and **Disconnect**.

The **Webhooks** card lists the URLs to paste into your provider so replies and delivery receipts reach VoxPilot: **Meta callback URL** with its **Meta verify token** (generated when you connect), or the **Twilio incoming message & status callback URL**. See [Provider Webhooks](doc:installation/provider-webhooks).

**Send a test** sends a template message to a number you enter (simulated in sandbox mode).

## The 24-hour window

WhatsApp only allows **free-form** messages within **24 hours of the contact's last message to you**. Outside that window, or before the contact has ever written, you must send an **approved template**.

| Indicator | Meaning |
|---|---|
| **Reply window open · 5h left** (green, with the time remaining) | Free text is allowed until the window closes |
| **Template required** (amber) | The window has closed, or the contact has not messaged you yet. Only templates can be sent. |

VoxPilot enforces this on the server too: a free-form message outside the window is refused with "send an approved template instead". Flow **Send WhatsApp** nodes and the WhatsApp tool follow the same rule, so set an **Approved template name** on them for contacts who have not written recently.

## The inbox

The left column lists conversations with search and a **+** button (**New conversation**: pick a contact; first messages must use an approved template). The right side shows the thread with a **Profile** link to the contact.

To reply, choose **Free text** or **Template** in the composer:

- **Free text**: type and press **Send** (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>). Up to 4096 characters. Only while the window is open.
- **Template**: pick an approved template and fill a value for each `{{1}}`, `{{2}}`… variable, then send.

Messages from workflows and flow agents are marked with an icon. In sandbox mode a **Simulate a reply from the contact** box lets you test the flow end to end.

### Message statuses

| Status | Meaning |
|---|---|
| `queued` | Waiting to be sent |
| `sent` | Accepted by the provider |
| `delivered` | Reached the phone |
| `read` | Opened by the contact |
| `failed` | Could not be sent |
| `received` | An inbound message from the contact |

:::warning Blocked contacts
Messaging is blocked for contacts on the do-not-call (suppression) list and for contacts whose consent is `denied` or `revoked`. The thread then shows **Messaging blocked** with the reason.
:::

## Templates

![WhatsApp templates](/docs/voxpilot/images/platform-whatsapp-templates.webp "Templates tab: Sync, New template and each template with status, category, language and variable count")

**Templates** lists your message templates with their status. **New template** opens the editor:

| Field | Notes |
|---|---|
| **Name** | Lowercase letters, digits and underscores, for example `appointment_reminder` |
| **Language** | For example `en_US` |
| **Category** | `UTILITY`, `MARKETING` or `AUTHENTICATION` |
| **Header (optional)** / **Footer (optional)** | Up to 60 characters each |
| **Body** | Up to 1024 characters. Use `{{1}}`, `{{2}}`… numbered without gaps, at most 10. A **Preview** fills in sample values. |
| **Twilio Content SID** | Twilio only: create the template in Twilio's Content Template Builder and paste its SID (`HX…`) |

| Template status | Meaning |
|---|---|
| `draft` | Saved, not submitted. **Submit** sends it for review. |
| `pending` | Waiting for approval |
| `approved` | Can be sent |
| `rejected` | Refused; the reason is shown. Edit and **Submit** again. |

With Meta, templates are submitted to your WhatsApp Business Account for Meta review; statuses refresh automatically every 15 minutes or on **Sync**. Approved templates can't be edited; create a new version instead. With Twilio, templates link to Content templates by Content SID and **Mark approved** sets them live. In the sandbox, templates are auto-approved.

## Related

- [Flow Builder](doc:admin/flow-builder) (Send WhatsApp node)
- [Integrations, Webhooks & Workflows](doc:admin/integrations) (send WhatsApp after an event)
- [Compliance & Do-Not-Call](doc:admin/compliance)
