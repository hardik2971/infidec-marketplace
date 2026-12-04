---
title: Integrations, Webhooks & Workflows
description: Connect VoxPilot to your CRM and tools with signed webhooks, scoped API keys, no-code workflows and the built-in API docs, and see which providers and apps are connected.
---

**Integrations** (`/app/integrations`, under **Configure**) connects VoxPilot to the rest of your stack. It has six tabs: **Overview**, **Google Workspace**, **Webhooks**, **API keys**, **Workflows** and **API docs**.

| Permission | Allows |
|---|---|
| `integrations.view` | Open the page, see endpoints, deliveries, keys and workflow runs |
| `integrations.manage` | Create, edit and delete webhook endpoints and API keys, connect Google |
| `workflows.manage` | Create, edit, test and delete workflows |

Owners and Admins have all three by default ([Team, Roles & Permissions](doc:admin/team-roles)).

![Integrations](/docs/voxpilot/images/platform-integrations.webp "Integrations: Overview, Google Workspace, Webhooks, API keys, Workflows and API docs tabs; app cards and provider status")

## Overview tab

- **Apps**: Google Workspace (opens the Google tab), WhatsApp ([WhatsApp Messaging](doc:admin/whatsapp)), Website widget ([Website Voice Widget](doc:admin/website-widget)) and Forms ([Forms](doc:admin/forms)). Each shows a status badge such as **Connected**, **Sandbox** or **Not connected**.
- **Providers**: Twilio, ElevenLabs and OpenAI, each **Connected** or **Fallback active**. With a fallback, the platform still works: the call simulator replaces Twilio, a demo voice catalogue replaces ElevenLabs and an offline reasoning engine with local embeddings replaces OpenAI. Provider keys are managed by the platform administrator in **Super Admin → Providers & Keys** ([Providers & API Keys](doc:superadmin/providers)); they are encrypted and never sent to the browser.
- **Counters** for webhook endpoints, API keys and workflows (click to open the tab).
- **Available events**: every event you can send to a webhook or use as a workflow trigger.

## Webhooks tab

Webhooks push events to your CRM or automation tool in real time as signed HTTPS `POST` requests.

![Webhooks](/docs/voxpilot/images/platform-webhooks.webp "Webhook endpoints and delivery history")

:::steps
### Add an endpoint
Click **Add endpoint**. Enter the **Endpoint URL** (it must be publicly reachable; private, loopback and cloud-metadata addresses are rejected) and an optional **Description**.

### Choose events
Tick the events to receive, or **Select all**. Optional **filters** limit deliveries to selected **Agents**, **Forms** or flow node IDs; leave them empty to receive every selected event.

### Copy the signing secret
After saving, the **Webhook signing secret** is shown once. Store it in your receiver to verify the `VoxPilot-Signature` header.
:::

- Each request is signed with HMAC-SHA256 in `VoxPilot-Signature: t=<unix>,v1=<hex>` and also carries `VoxPilot-Event-Id`, `VoxPilot-Event-Type` and `VoxPilot-Delivery-Id`.
- Respond with any 2xx within 10 seconds. Failed deliveries retry with exponential backoff, up to 6 times.
- The endpoint menu offers **Edit**, **Rotate signing secret** (the old secret stops working immediately) and **Delete** (pending deliveries are discarded). Switch an endpoint off with **Active** to pause deliveries without deleting it.
- **Delivery history** lists every delivery with its status (**Succeeded**, **Retrying**, **Failed** or **Pending**). Open a delivery to see the request payload, the response and the attempts, and click **Replay delivery** to send it again.

Payload formats and verification code: [Outgoing Webhooks & Events](doc:api/webhooks-events).

### Events

| Area | Events |
|---|---|
| Calls | `call.initiated`, `call.ringing`, `call.answered`, `call.completed`, `call.failed` |
| Campaigns | `campaign.created`, `campaign.started`, `campaign.paused`, `campaign.completed` |
| Leads & contacts | `lead.qualified`, `contact.updated` |
| Appointments | `appointment.booked`, `appointment.updated`, `appointment.cancelled` |
| Forms, widget & flows | `form.submitted`, `widget.conversation.completed`, `flow.completed` |
| WhatsApp | `message.received`, `message.failed` |
| Account | `usage.threshold_reached`, `subscription.updated`, `kyc.updated`, `knowledge_source.ready` |

## API keys tab

API keys authenticate requests to the public REST API with `Authorization: Bearer vp_live_…`.

1. Click **Create key** and enter a **Name** (for example "Zapier — lead sync").
2. Choose **Expires**: in 30 days, 90 days, 1 year, 2 years or never.
3. Tick the **Read** and **Write** scopes the key needs. Write scopes do not include read scopes.
4. Optionally set an **IP allowlist** (up to 20 IPv4/IPv6 addresses or CIDR ranges; other IPs get `403 ip_not_allowed`) and a **Rate limit** (10–1,000 requests per minute, default 100).
5. Copy the key from **Your new API key**. It is shown once and stored only as a SHA-256 hash.

Use **Edit** to change scopes, allowlist or rate limit, **Rotate** to replace the key value (the old key is revoked immediately) and **Revoke** to disable it permanently.

:::warning
Never put API keys in browser or mobile app code. Keep them on your server or in your integration tool's secrets.
:::

## Workflows tab

Workflows turn events into actions without code: *when* an event fires *and* the conditions match, *then* run actions in order.

![Workflows](/docs/voxpilot/images/platform-workflows.webp "Workflow automation list")

| Part | Options |
|---|---|
| **Trigger** | Call completed (inbound or outbound), Call failed / not answered, Call answered, Lead qualified, Appointment booked / updated / cancelled, Contact updated, Campaign completed, Form submitted, WhatsApp message received, Website widget conversation completed, Flow agent finished |
| **Conditions** | Fields such as Call status, Call disposition, Call duration, Sentiment, Lead temperature, Lead score, Qualified, Lead stage, Contact tags, Campaign goal, Form name, Call channel, Call direction; **all match** or **any match** |
| **Actions** | Send webhook, Create callback task, Update lead stage, Add contact tag, Add to do-not-call list, Send WhatsApp message, Append row to Google Sheet |

Example: trigger **Lead qualified**, condition *Lead temperature equals hot*, actions **Create callback task** ("Follow up with {{name}}", due in 24 hours) and **Add contact tag** `hot-lead`.

- Use **Send test event** in the workflow menu, then open its **Runs** to see the input, output and errors of the last 50 runs.
- Each workflow runs at most once per event, and workflow-triggered events chain at most 3 levels deep, so loops are impossible. Changing conditions or actions creates a new version (see **Version history** in the runs drawer).
- **Send WhatsApp message** can use an approved template or free text; free text only works inside the 24-hour reply window.
- **Append row to Google Sheet** needs a connected Google account ([Google Calendar & Sheets](doc:admin/google)).

## API docs tab

A built-in reference with your **Base URL**, authentication examples, how to trigger and hang up calls, rate limits and the `Idempotency-Key` header, the scope table, IP allowlists and webhook signature verification. **Open API playground** opens the Swagger UI at `/api/docs`; **OpenAPI spec** opens the live OpenAPI document. The endpoint list at the bottom is generated from that document.

![API docs](/docs/voxpilot/images/platform-api-docs.webp "API docs tab with examples and the endpoint list")

## Related

- [REST API & API Keys](doc:api/rest-api)
- [Outgoing Webhooks & Events](doc:api/webhooks-events)
- [Google Calendar & Sheets](doc:admin/google)
- [Forms](doc:admin/forms)
