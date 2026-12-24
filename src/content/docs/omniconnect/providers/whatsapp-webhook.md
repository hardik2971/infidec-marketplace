---
title: WhatsApp Webhook
description: Register the OmniConnect webhooks in the Meta app (WhatsApp, plus the Page and Instagram webhook for Messenger, Instagram, Comment to DM and lead ads), set the verify token, subscribe the right fields, test the signature check and fix delivery problems.
---

Meta tells OmniConnect about everything that happens on a connected number through **one webhook** on your Meta app: incoming messages, sent/delivered/read receipts, template approvals, quality and account alerts, calls and group events. Without it the inbox stays empty and campaigns never show delivery status.

You configure the webhook **once per Meta app**, as the platform operator. Every workspace's WABA is subscribed to your app automatically when it connects, so its events arrive at the same URL. The API works out which workspace an event belongs to from the phone number ID or WABA ID in the payload.

## The callback URL

```text
https://api.yourdomain.com/api/v1/webhooks/whatsapp
```

| Method | Purpose | Check |
|---|---|---|
| `GET` | Subscription handshake when you click **Verify and save** | `hub.verify_token` must equal `WHATSAPP_WEBHOOK_VERIFY_TOKEN`; the API echoes `hub.challenge` |
| `POST` | Every event | `X-Hub-Signature-256` must equal `sha256=` + HMAC-SHA256 of the raw body with `META_APP_SECRET` |

The POST handler stores each event once (keyed by a hash of the payload), answers `200` immediately and processes it on the **queue** (`ProcessWhatsAppWebhook`, 3 tries). Duplicate deliveries from Meta are answered with *Already received* and ignored.

:::warning The queue worker must be running
Events are only *stored* by the web request. If the `omniconnect-queue` service is stopped, Meta still sees `200` but nothing appears in the inbox until the worker runs again. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).
:::

## 1. Set the verify token

Choose a long random string and put it in the API `.env`:

```bash title="/var/www/omniconnect-api/shared/.env"
WHATSAPP_WEBHOOK_VERIFY_TOKEN=7f3c9a1e5b2d4c8f9e0a6b1c3d5e7f90
META_APP_SECRET=your-app-secret
```

Generate one with `openssl rand -hex 24`. Then apply it:

```bash
cd /var/www/omniconnect-api/current
sudo -u www-data -H php8.3 artisan optimize
sudo systemctl restart omniconnect-queue
```

## 2. Register the webhook in Meta

:::steps
### Open the WhatsApp configuration
In your app at [developers.facebook.com/apps](https://developers.facebook.com/apps) go to **WhatsApp → Configuration** (on some dashboards **Use cases → Connect with customers through WhatsApp → Customize → Configuration**).

### Edit the webhook
In the **Webhook** section click **Edit**. Enter the **Callback URL** `https://api.yourdomain.com/api/v1/webhooks/whatsapp` and the **Verify token** (the exact value of `WHATSAPP_WEBHOOK_VERIFY_TOKEN`).

### Verify and save
Click **Verify and save**. Meta calls the URL with `GET`; the API answers with the challenge and the dialog closes. If it fails, see [Troubleshooting](#troubleshooting).

### Subscribe to the fields
Below the URL, under **Webhook fields**, click **Manage** and **Subscribe** to the fields in the table below.
:::

## 3. Fields to subscribe

These are the fields the API handles (`app/Services/WhatsApp/WebhookProcessor.php`). Field names are Meta's; some appear only on newer Graph versions or when the feature is enabled for your app.

| Field | What OmniConnect does with it | Needed for |
|---|---|---|
| `messages` | Inbound messages (text, media, location, contacts, interactive replies, buttons, orders, reactions), message statuses (sent, delivered, read, failed), call-permission replies | **Required**: inbox, campaigns, chatbots, flows |
| `message_template_status_update` | Approves, rejects or pauses templates and notifies template managers | **Required**: templates |
| `message_template_quality_update` | Updates template quality and notifies template managers | Recommended |
| `template_category_update` | Records Meta's category changes (for example Utility to Marketing) | Recommended |
| `account_update` | Marks the channel *disconnected* (`PARTNER_REMOVED`, `ACCOUNT_DELETED`), *restricted* (`DISABLED_UPDATE`, `ACCOUNT_RESTRICTION`, `ACCOUNT_VIOLATION`) or connected again (`ACCOUNT_RESTRICTION_LIFTED`, `VERIFIED_ACCOUNT`); notifies the owner | Recommended |
| `account_review_update` | Notifies the owner of the account review decision | Recommended |
| `phone_number_quality_update` | Updates quality rating and messaging limit tier | Recommended |
| `phone_number_name_update` | Saves the approved display name | Recommended |
| `calls` | Incoming calls, ringing, answer, end and the customer's SDP | [Calling](doc:providers/calling) |
| `smb_message_echoes` | Messages sent from the WhatsApp Business app on a coexistence number, mirrored into the inbox | Coexistence numbers |
| `user_preferences` | A customer who stops marketing messages has **Can receive campaigns** turned off on their contact | Recommended |
| `group_lifecycle_update`, `group_participants_update`, `group_settings_update`, `group_status_update` | Group created or deleted, participants and join requests, settings and suspensions (any field starting with `group_` is handled) | [WhatsApp Groups](doc:admin/groups) |

Unknown fields are logged as *Unhandled WhatsApp webhook field* and otherwise ignored, so subscribing to extra fields is harmless.

:::note Per-WABA subscription is automatic
Registering the callback URL is an **app-level** setting. In addition, each WABA must be subscribed to your app. The API does that itself (`POST /{waba-id}/subscribed_apps`) whenever a workspace connects, and undoes it on disconnect. You do not need to do anything per workspace.
:::

## Messenger and Instagram webhook

Messenger, Instagram, Comment to DM and lead ads use a **second callback URL** on the same Meta app:

```text
https://api.your-domain.com/api/v1/webhooks/meta
```

| Method | Check |
|---|---|
| `GET` | The same handshake as WhatsApp: `hub.verify_token` must equal `WHATSAPP_WEBHOOK_VERIFY_TOKEN` |
| `POST` | `X-Hub-Signature-256` must match `META_APP_SECRET`. Without the secret the API answers `503`; there is no local exception here. |

:::steps
### Page webhook
In the app dashboard open the **Webhooks** product (or the Messenger settings), choose the **Page** object, enter the callback URL above and your verify token, and click **Verify and save**. Subscribe to `messages`, `messaging_postbacks`, `message_deliveries` and `message_reads`; add `feed` for Comment to DM on Facebook and `leadgen` for lead ads.

### Instagram webhook
Choose the **Instagram** object, enter the same callback URL and verify token, and subscribe to `messages`, plus `comments` for Comment to DM on Instagram.

### Nothing per Page
When a workspace connects a Messenger or Instagram channel, OmniConnect links the Page to your app (`POST /{page-id}/subscribed_apps`) with the fields it needs, and unlinks it on disconnect when no other channel uses that Page.
:::

The API finds the connected channel by the Page or Instagram account ID in each event and processes it on the queue (`ProcessChannelEvent`). Events for Pages that are not connected to any workspace are ignored. Real customers' events arrive only while the app is **Live**.

Telegram and SMS have their own webhook addresses, one per connection, which OmniConnect registers (or shows) itself. See [Telegram & SMS Providers](doc:providers/telegram-sms).

## 4. Test it

### Handshake

```bash
curl "https://api.yourdomain.com/api/v1/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=YOUR_TOKEN&hub.challenge=12345"
```

A correct token prints `12345`. A wrong token returns `403` *Webhook verification failed.*

### Signature

Sign a sample body with your App Secret and post it:

```bash
BODY='{"object":"whatsapp_business_account","entry":[]}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "YOUR_APP_SECRET" | sed 's/^.* //')
curl -X POST https://api.yourdomain.com/api/v1/webhooks/whatsapp \
  -H "Content-Type: application/json" \
  -H "X-Hub-Signature-256: sha256=$SIG" \
  -d "$BODY"
```

The API answers `200` *Received*. Without the header, or with a different secret, it answers `401` *Invalid webhook signature.* Send each test body once: an identical body is treated as a duplicate.

### From Meta

In **WhatsApp → Configuration → Webhook fields**, click **Test** next to `messages` to send Meta's sample event. Then send a real message from your phone to a connected number: it should appear in the **Team inbox** within a second or two (realtime through Reverb).

![Team inbox](/docs/omniconnect/images/platform-inbox.webp "Incoming WhatsApp messages land in the Team inbox once the webhook and queue worker are running")

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| **Verify and save** fails, API returns `503` *Webhook verify token is not configured* | `WHATSAPP_WEBHOOK_VERIFY_TOKEN` is empty or config is cached. Set it and run `artisan optimize`. |
| **Verify and save** fails with `403` | The token typed in Meta differs from the server value (watch for spaces and quotes). |
| Meta cannot reach the URL | DNS, firewall or certificate problem. The URL must be public HTTPS with a valid certificate; test it with `curl` from another machine. |
| Every POST returns `401` | `META_APP_SECRET` belongs to a different app than the one the webhook is configured on. App ID, App Secret and the webhook must all be on the same app. |
| POST returns `503` *Webhook signature verification is not configured (META_APP_SECRET)* | The secret is empty on a non-local server. Signature checking is only skipped when `APP_ENV=local` and the secret is empty. |
| `200` but nothing in the inbox | The queue worker is stopped (`sudo systemctl status omniconnect-queue`), or the event is for a number not connected to any workspace (logged as *WhatsApp webhook for unknown phone number*). Check `storage/logs/laravel.log`. |
| Only your own test messages arrive | The app is still in Development mode. Switch it to Live after app review. |
| Template status never updates | `message_template_status_update` is not subscribed. Click **Sync** on the templates page meanwhile. |
| Messenger or Instagram messages never arrive | The Page or Instagram object is not registered on `/api/v1/webhooks/meta`, `messages` is not subscribed, or the app is still in Development mode. |

Stored events live in the `whatsapp_webhook_events` table with a `status` column, which is useful when debugging a single delivery.

## Related

:::cards
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) App ID, App Secret and going live.
- [Embedded Signup & Phone Numbers](doc:providers/embedded-signup) How each WABA gets subscribed.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) The worker that processes every event.
- [Troubleshooting](doc:installation/troubleshooting) More fixes for setup problems.
:::
