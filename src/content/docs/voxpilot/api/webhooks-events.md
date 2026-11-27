---
title: Outgoing Webhooks & Events
description: Send VoxPilot events to your systems with signed webhooks: the event list, the envelope, HMAC signature verification with replay protection, retries, replays and filters.
---

VoxPilot pushes what happens on the platform (calls, leads, appointments, campaigns, forms, messages) to your CRM or automation tools as **signed HTTP POST requests**. The same events can trigger no-code **workflows** inside VoxPilot.

![Webhooks](/docs/voxpilot/images/platform-webhooks.webp "Integrations → Webhooks: endpoints with their events, Test, and the delivery history")

## Add an endpoint

:::steps
### Open Webhooks
Go to **Integrations → Webhooks** and click **Add endpoint**.

### Enter the URL
Enter the **Endpoint URL** and an optional **Description**. The URL must be a public `http(s)` address: private, loopback, link-local and cloud-metadata addresses are rejected.

### Choose events and filters
Tick the events to receive. Optionally restrict delivery to specific **Agents**, **Forms** or flow nodes.

### Save and copy the secret
Save. The signing secret (`whsec_…`) is shown once; store it in your receiver's configuration.

### Test
Click **Test** on the endpoint and check **Delivery history** below.
:::

Each endpoint has an **Active** switch (inactive endpoints keep their settings but receive nothing) and an actions menu with **Edit**, **Rotate signing secret** and **Delete**. Endpoints can also be managed through the API with the `webhooks:write` scope.

## Events

| Event | When |
|---|---|
| `campaign.created` | A campaign was created |
| `campaign.started` | A campaign started or resumed dialling |
| `campaign.paused` | Paused manually or automatically (for example low credits) |
| `campaign.completed` | Every eligible recipient reached a final state |
| `call.initiated` | Call handed to the telephony provider |
| `call.ringing` | Destination is ringing |
| `call.answered` | Call answered |
| `call.completed` | Call finished; transcript and insights ready |
| `call.failed` | Busy, no answer, failed or cancelled |
| `lead.qualified` | Call analysis qualified the lead |
| `appointment.booked` | An agent or user booked an appointment |
| `appointment.updated` | Rescheduled or edited (agent, user, API or Google Calendar) |
| `appointment.cancelled` | Appointment cancelled |
| `contact.updated` | Contact fields or stage changed |
| `knowledge_source.ready` | Knowledge source finished indexing |
| `usage.threshold_reached` | Credits fell below the low-balance threshold |
| `subscription.updated` | Subscription changed |
| `form.submitted` | A form was submitted (call, flow, widget, API or manual) |
| `message.received` | Inbound WhatsApp message |
| `message.failed` | Outbound WhatsApp message failed |
| `widget.conversation.completed` | A website widget conversation ended |
| `flow.completed` | A flow agent run ended |
| `kyc.updated` | Business verification status changed |

## Request format

```http
POST /your/endpoint
Content-Type: application/json
User-Agent: VoxPilot-Webhooks/1.0
VoxPilot-Event-Id: 6f1c…
VoxPilot-Event-Type: call.completed
VoxPilot-Delivery-Id: 9b2e…
VoxPilot-Signature: t=1764000000,v1=5d41402abc4b2a76b9719d911017c592…
```

```json
{
  "id": "6f1c…",
  "type": "call.completed",
  "version": "2026-11-01",
  "createdAt": "2026-11-24T10:15:00.000Z",
  "tenantId": "…",
  "data": {
    "call": { "id": "…", "status": "completed", "disposition": "appointment_booked", "durationSec": 92 },
    "insights": { "summary": "…", "sentiment": "positive", "leadScore": 86, "leadTemperature": "hot", "qualified": true },
    "contact": { "id": "…", "firstName": "Jordan", "phone": "+14155550123" }
  }
}
```

`version` changes only on breaking payload changes. `id` stays the same across retries and replays, so use it to **deduplicate**.

## Verify the signature

`v1 = hex(HMAC_SHA256(secret, t + "." + rawBody))`. Always use the **raw** request body, compare in constant time, and **reject timestamps older than 5 minutes** to block replayed requests.

```js title="verify.js (Node.js)"
import crypto from 'node:crypto';
// Express: use express.raw({ type: 'application/json' }) on this route
export function verifyVoxPilot(rawBody, header, secret, toleranceSec = 300) {
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=')));
  if (!parts.t || !parts.v1 || Math.abs(Date.now() / 1000 - Number(parts.t)) > toleranceSec) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${parts.t}.${rawBody}`).digest('hex');
  return expected.length === parts.v1.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
}
```

```python title="verify.py"
import hmac, hashlib, time
def verify_voxpilot(raw_body: bytes, header: str, secret: str, tolerance: int = 300) -> bool:
    parts = dict(p.split("=", 1) for p in header.split(","))
    if abs(time.time() - int(parts.get("t", 0))) > tolerance:
        return False
    expected = hmac.new(secret.encode(), f"{parts['t']}.".encode() + raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, parts.get("v1", ""))
```

Combine the timestamp check with deduplication on `VoxPilot-Event-Id` for full replay protection.

## Delivery, retries and replay

- Respond with any `2xx` within **10 seconds**. Redirects are not followed.
- Failures are retried with exponential backoff (2, 4, 8, 16, 32 minutes …, capped at 6 hours) for up to **6 attempts**, then marked `failed`.
- Every attempt (status code, truncated response, error) appears in **Integrations → Webhooks → Delivery history**, and platform-wide in **Super Admin → Webhook Monitor**.
- **Replay** any delivery from its detail panel or with `POST /api/v1/webhook-deliveries/:deliveryId/replay`. Send an `Idempotency-Key`; repeating the same key never creates a second replay.
- Events are written through a transactional outbox, so an event is never lost when the database change succeeded.

| Delivery status | Meaning |
|---|---|
| `pending` | Queued, not yet attempted |
| `retrying` | Failed, another attempt is scheduled |
| `succeeded` | Your endpoint returned `2xx` |
| `failed` | All attempts failed, or the URL was blocked |

## Filters

An endpoint limited to specific agents, forms or flow nodes receives an event only when its `data` refers to one of them (`data.agentId` / `data.call.agentId`, `data.formId` / `data.submission.formId`, `data.nodeId`). Empty lists mean no filtering.

## Workflows

**Integrations → Workflows** subscribe to the same events internally, check conditions and run actions such as **send webhook**, **create task**, **update lead stage**, **add tag**, **add to suppression**, **send WhatsApp** and **append Google Sheet**. Each workflow runs at most once per event, and chains triggered by workflow actions stop after 3 levels. See [Integrations, Webhooks & Workflows](doc:admin/integrations).

## Inbound provider webhooks

Webhooks **from** Twilio, Plivo, OpenAI SIP, WhatsApp and the payment gateways are verified with each provider's signature scheme and stored once per provider event. They are covered in [Provider Webhooks](doc:installation/provider-webhooks) and [Security & Multi-Tenancy](doc:api/security).

## Related

- [REST API & API Keys](doc:api/rest-api)
- [Architecture & Job Queue](doc:api/architecture)
