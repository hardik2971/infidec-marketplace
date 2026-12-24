---
title: Outgoing Webhooks
description: Send OmniConnect events such as received messages, delivery statuses, contacts and payments to your own server, verify the signature and follow deliveries and retries.
---

**Outgoing webhooks** push WhatsApp events from OmniConnect to your own server the moment they happen, so you do not have to poll the API. Each webhook is an HTTPS endpoint that subscribes to one or more events. They live under **Connectors → Webhooks** (`/connectors/webhooks`), with every delivery listed under **Connectors → Webhook logs**.

Webhooks and their logs open for the **Owner**, **Administrator** and **Developer** roles only, because the list shows each endpoint's signing secret and the logs show the delivered data.

![Webhooks](/docs/omniconnect/images/platform-webhooks.webp "Connectors → Webhooks: endpoints, their events and the Active switch")

:::note Not the WhatsApp webhook
These are webhooks that OmniConnect *sends*. The webhook Meta sends to OmniConnect (incoming messages and statuses) is set up once by the platform operator; see [WhatsApp Webhook](doc:providers/whatsapp-webhook).
:::

## Events

| Event key | Label in the form | Fires when |
|---|---|---|
| `message_received` | Message Received | A customer sends any message |
| `new_contact_message` | New Contact Message | The first inbound message of a conversation arrives |
| `message_replied` | Sent Message is REPLIED | A customer replies (quotes) one of your messages |
| `cta_button_clicked` | CTA Button Clicked | A customer taps a quick-reply or interactive button |
| `session_message_sent` | Session Message Sent | A free-form (non-template) message you sent is accepted by WhatsApp |
| `template_message_sent` | Template Message Sent | A template message you sent is accepted by WhatsApp |
| `message_delivered` | Sent Message is DELIVERED | Your message is delivered to the customer's phone |
| `message_read` | Sent Message is READ | The customer reads your message |
| `session_message_failed` | Session message FAILED | A free-form message fails |
| `template_message_failed` | Template message FAILED | A template message fails |
| `call_status` | Call Status | A WhatsApp call changes status |
| `payment_captured` | Payment Captured | A payment link or checkout payment is captured |
| `conversation_assigned` | Conversation Assigned | A conversation is assigned to a member or team |
| `contact_created` | Contact Created | A new contact is created |

## Create a webhook

:::steps
### Open the form
Go to **Connectors → Webhooks** and click **New webhook** (or the button in the empty state).

### Fill in the endpoint
| Field | What it does |
|---|---|
| **Name** | Optional label for your team, for example *Order system*. It is shown in the list above the URL. |
| **Endpoint URL** | The `http` or `https` URL that receives the POST requests (required) |
| **Events** | One or more events from the table above (required) |
| **Signing secret (optional)** | At least 16 characters. Leave it empty and OmniConnect generates one that starts with `whsec_`. |
| **Active** | Only active webhooks receive deliveries |

### Create
Click **Create**. The webhook appears in the list with its name, URL, events, **Health** and an **Active** switch.

**Health** is based on the last three delivery attempts: **Healthy** (the latest succeeded), **Unreliable** (the latest failed but an earlier one succeeded), **Failing** (none succeeded) or *No deliveries yet*.

### Send a test
In the row's menu, click **Send test delivery**. OmniConnect immediately sends a signed `test` event to the URL and shows **Test delivered** or **Test delivery failed** with your server's HTTP status and response body. The test is also listed in **Webhook logs** as *Test delivery*.
:::

A webhook receives events for the workspace's WhatsApp number, which the page names at the top (*Webhooks receive events for …*). There is no per-number filter.

The test request uses the same headers and signature as real deliveries, with this body:

```json title="Test delivery"
{
  "event": "test",
  "timestamp": "2026-12-09T10:15:30+00:00",
  "data": { "webhook_id": "9b2e…", "message": "This is a test delivery from OmniConnect." }
}
```

Through the API, the same test is `POST /api/v1/connectors/webhooks/{id}/test` (Owner, Administrator or Developer). The response holds the delivery log plus `success`.

:::note Plan feature
Webhooks are part of **Pro** and **Enterprise** (and the trial), with unlimited endpoints. **Starter** does not include them: creating one is refused with `403 PLAN_UPGRADE_REQUIRED`. After the trial without a subscription the API answers `402 SUBSCRIPTION_REQUIRED` ([Billing, Plans & Limits](doc:admin/billing)).
:::

## Edit, pause and delete

- **Edit**: open the row's menu to change the name, URL or events. Leave **Signing secret** empty to keep the current one, or type a new one.
- **Pause / Activate**: flip the **Active** switch in the list. A paused webhook keeps its settings but receives nothing.
- **Send test delivery**: sends a `test` event now (see above).
- **Signing secret**: shows the current secret with **Copy secret**. **Regenerate** creates a new one after you confirm **Generate a new secret?**; deliveries are signed with it immediately, so update your server first.
- **View deliveries**: opens Webhook logs filtered to this webhook.
- **Delete**: removes the webhook. Deliveries still queued for it are marked *Webhook was deleted before delivery.*

## The request

Each delivery is a `POST` with a JSON body:

```json title="Example: message_received"
{
  "event": "message_received",
  "timestamp": "2026-12-08T10:15:30+00:00",
  "data": {
    "conversation_id": "9b1c…",
    "message_id": "9b1d…",
    "contact_id": "9a77…",
    "contact_phone": "919876543210",
    "message_type": "text",
    "message_text": "Hi, is my order shipped?",
    "is_new_contact_message": false
  }
}
```

Status events (`*_sent`, `message_delivered`, `message_read`, `*_failed`) carry `conversation_id`, `message_id`, `meta_message_id`, `contact_id`, `message_type`, `status` and `sent_by`. `contact_created` carries `contact_id`, `name`, `phone`, `country_code` and `source`.

### Headers

| Header | Value |
|---|---|
| `Content-Type` | `application/json` |
| `User-Agent` | `OmniConnect-Webhooks/1.0` |
| `X-OmniConnect-Event` | The event key |
| `X-OmniConnect-Delivery` | The delivery ID (the same as in Webhook logs) |
| `X-OmniConnect-Timestamp` | Unix time in seconds when the attempt was sent |
| `X-OmniConnect-Signature` | `sha256=` + hex HMAC-SHA256 of `<timestamp>.<raw body>` with your signing secret |

## Verify the signature

Always verify the signature before trusting a delivery, and reject old timestamps to stop replays.

```js title="Node.js (Express)"
import crypto from "node:crypto"

app.post("/webhooks/omniconnect", express.raw({ type: "application/json" }), (req, res) => {
  const ts = req.get("X-OmniConnect-Timestamp")
  const sig = req.get("X-OmniConnect-Signature") ?? ""
  const expected = "sha256=" + crypto.createHmac("sha256", process.env.OMNI_WEBHOOK_SECRET)
    .update(`${ts}.${req.body}`).digest("hex")
  const fresh = Math.abs(Date.now() / 1000 - Number(ts)) < 300
  if (!fresh || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return res.sendStatus(401)
  const event = JSON.parse(req.body)
  // handle event.event / event.data
  res.sendStatus(200)
})
```

```php title="PHP"
$body = file_get_contents('php://input');
$ts = $_SERVER['HTTP_X_OMNICONNECT_TIMESTAMP'] ?? '';
$expected = 'sha256=' . hash_hmac('sha256', $ts . '.' . $body, getenv('OMNI_WEBHOOK_SECRET'));
if (abs(time() - (int) $ts) > 300 || ! hash_equals($expected, $_SERVER['HTTP_X_OMNICONNECT_SIGNATURE'] ?? '')) {
    http_response_code(401);
    exit;
}
```

## Delivery, timeouts and retries

- Deliveries run on the API's queue worker, so the queue worker must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).
- A delivery log row is written **before** sending, so even a delivery that hangs leaves a trace.
- Each attempt waits up to 15 seconds for your server (5 seconds to connect).
- Any `2xx` response counts as success. Anything else, or no response, is retried: up to **3 attempts**, the second after 30 seconds and the third after 2 more minutes.
- Every attempt updates the same log row with the latest status code, response body (first 5,000 characters) and attempt count.

:::tip Respond fast
Return `200` as soon as you have stored the event and do the heavy work in the background. Use `X-OmniConnect-Delivery` to ignore a delivery you have already processed, because a retry can arrive after a slow success.
:::

## Webhook logs

**Connectors → Webhook logs** (`/connectors/webhooks/logs`) shows each delivery, newest first.

| Column | Contents |
|---|---|
| **Status** | Your server's HTTP status code (empty while pending or when no response came back) |
| **Event** | The event, or *Test delivery* for a test |
| **Endpoint** | The URL it was sent to |
| **Attempts** | How many attempts were made |
| **When** | Date and time of the latest attempt |

Filter by **All webhooks** (or one webhook) and **All events** (or one event, including **Test delivery**). Click a row to open **Delivery details** with the status, URL, the **Request body** that was sent and the **Response body** your server returned. **Send again** queues the same event and body as a new delivery, for example after you fixed your server. A delivery of a deleted webhook cannot be sent again.

## Related

:::cards
- [API Access & Tokens](doc:admin/api-access) Call OmniConnect from your systems.
- [Public Connector API](doc:api/public-api) Endpoints for contacts, messages and campaigns.
- [Integrations (CRM, Google, WooCommerce)](doc:admin/integrations) Ready-made connectors.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) Keep the queue worker running for deliveries.
:::
