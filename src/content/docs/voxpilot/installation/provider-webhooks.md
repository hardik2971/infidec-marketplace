---
title: Provider Webhooks
description: Every callback URL VoxPilot exposes for Twilio, Plivo, OpenAI SIP, ElevenLabs, Meta WhatsApp, Google and the Stripe, PayPal and Razorpay payment gateways, and how each one is verified.
---

Telephony providers, payment gateways and Meta tell VoxPilot what happened (a call was answered, a payment succeeded, a WhatsApp message arrived) by calling **webhook URLs** on your server. This page lists every one of them and where to enter it.

## Before you start

- Your server must be reachable over **HTTPS** on a public domain. See [Domain, Nginx & SSL](doc:installation/domains-ssl).
- Set `PUBLIC_WEBHOOK_BASE_URL` in `.env` to that exact origin, for example `https://your-domain.com` (no trailing slash). The Ubuntu script does this for you.
- Every URL below starts with that origin. In the tables, `https://your-domain.com` stands for your `PUBLIC_WEBHOOK_BASE_URL`.

:::warning Signatures depend on the exact URL
Twilio and Plivo sign each request using the **full public URL**. If `PUBLIC_WEBHOOK_BASE_URL` differs from the address the provider actually calls (`http` instead of `https`, a `www.` prefix, a different domain), every request is rejected with `403 Invalid signature`. Nginx passes `/api/v1/webhooks/` through unchanged for the same reason.
:::

Super Admins can copy the main URLs from the **Webhook URLs** card in **Super Admin → Providers & Keys**. That card builds the addresses from the browser's current address, so if you use the [Firebase Hosting](doc:installation/firebase-hosting) layout, replace the origin with your server's `PUBLIC_WEBHOOK_BASE_URL`.

![Providers & Keys](/docs/voxpilot/images/admin-providers.webp "Super Admin → Providers & Keys: environment status, the ElevenLabs key pool and the Webhook URLs card")

## Twilio (voice)

| Webhook | URL | Method |
|---|---|---|
| Voice, *A call comes in* | `https://your-domain.com/api/v1/webhooks/twilio/voice` | `POST` |
| Call status callback | `https://your-domain.com/api/v1/webhooks/twilio/status` | `POST` |
| Recording status callback | `https://your-domain.com/api/v1/webhooks/twilio/recording` | `POST` |
| Speech gather (internal) | `https://your-domain.com/api/v1/webhooks/twilio/gather` | `POST` |

- **Outbound calls** need no console setup: VoxPilot sends the voice, status and recording URLs with every call it places.
- **Numbers bought in VoxPilot** (**Phone Numbers**) get their voice and status URLs set automatically.
- **Existing numbers** you add in **Super Admin → Phone Inventory**: in the Twilio console, open the number and set *A call comes in* to the **voice** URL and the *Call status changes* callback to the **status** URL, both `HTTP POST`.
- The **gather** URL is added by VoxPilot to each conversation turn; never enter it in the console.

Requests are verified with the `X-Twilio-Signature` header and your Twilio Auth Token. See [Twilio](doc:providers/twilio).

## Plivo (voice)

| Webhook | URL | Method |
|---|---|---|
| Answer URL | `https://your-domain.com/api/v1/webhooks/plivo/answer` | `POST` |
| Hangup URL | `https://your-domain.com/api/v1/webhooks/plivo/status` | `POST` |
| Speech input (internal) | `https://your-domain.com/api/v1/webhooks/plivo/input` | `POST` |
| Transfer (internal) | `https://your-domain.com/api/v1/webhooks/plivo/transfer` | `POST` |

Plivo routes a number through the **Plivo Application** attached to it. In the Plivo console, create an application, set its **Answer URL** and **Hangup URL** as above, and attach your numbers to it. The input and transfer URLs are added by VoxPilot during calls.

Requests are verified with `X-Plivo-Signature-V3` and its nonce. Plivo is also switched on by the `plivo` feature flag in **Super Admin → Platform Settings → Feature flags**. See [Plivo](doc:providers/plivo).

## OpenAI Realtime over SIP (optional)

| Webhook | URL |
|---|---|
| OpenAI SIP webhook | `https://your-domain.com/api/v1/webhooks/openai/sip` |

In your OpenAI project, add a webhook pointing at this URL and copy its signing secret (`whsec_...`) to `OPENAI_SIP_WEBHOOK_SECRET` (or the provider form in Super Admin). Set `OPENAI_PROJECT_ID` too. Requests use Standard Webhooks headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`) with a 5-minute tolerance and replay protection. See [SIP Trunks & OpenAI SIP](doc:providers/sip-trunks).

## Realtime media streams

| Stream | URL |
|---|---|
| Twilio and Plivo audio for OpenAI Realtime and ElevenLabs Conversational AI | `wss://your-domain.com/media/twilio/<token>` and `wss://your-domain.com/media/plivo/<token>` |

You never enter these anywhere. VoxPilot generates a signed, short-lived token for each call and derives the `wss://` address from `PUBLIC_WEBHOOK_BASE_URL`. Your proxy must allow WebSocket upgrades on `/media/`, which the included Nginx site does.

## ElevenLabs

ElevenLabs needs **no callback URL**. VoxPilot calls ElevenLabs itself: for voices and text-to-speech through the API, and for **Conversational AI** by opening a signed WebSocket session per call and bridging the phone audio over the media stream above.

For Conversational AI agents, configure the agent in the ElevenLabs dashboard:

- input **and** output audio format **μ-law 8000 Hz** (`ulaw_8000`);
- allow **overrides** for the system prompt, first message and language in the agent's security settings, otherwise VoxPilot falls back to the agent's own prompt.

See [ElevenLabs](doc:providers/elevenlabs).

## WhatsApp

| Provider | URL | Method |
|---|---|---|
| Meta WhatsApp Cloud API | `https://your-domain.com/api/v1/webhooks/whatsapp/meta` | `GET` (verification) and `POST` (messages) |
| Twilio WhatsApp | `https://your-domain.com/api/v1/webhooks/whatsapp/twilio` | `POST` |

For **Meta**, open your app's WhatsApp webhook settings in the Meta developer console, enter the URL and a **verify token**, and subscribe to message events. VoxPilot accepts either:

- the platform-wide `WHATSAPP_VERIFY_TOKEN` from `.env`; or
- the verify token generated for a workspace when it connects WhatsApp, shown on the workspace's **WhatsApp** settings under **Webhooks**.

Message deliveries are verified with `X-Hub-Signature-256` using `META_APP_SECRET` (or the workspace's own app secret). Twilio WhatsApp requests are verified with `X-Twilio-Signature`. See [WhatsApp Messaging](doc:admin/whatsapp).

## Google OAuth (Calendar and Sheets)

| Redirect | URL |
|---|---|
| Authorised redirect URI | `<API_URL>/api/v1/oauth/google/callback`, or `GOOGLE_REDIRECT_URI` if set |

Add it to your OAuth 2.0 web client in Google Cloud Console. Note that it is built from `API_URL`, not `PUBLIC_WEBHOOK_BASE_URL`. The `state` parameter is signed, single-use and valid for 10 minutes. See [Google Calendar & Sheets](doc:admin/google).

## Payment gateways

| Gateway | Webhook URL | Events to send | Secret to copy |
|---|---|---|---|
| **Stripe** | `https://your-domain.com/api/v1/webhooks/payments/stripe` | `checkout.session.completed`, `checkout.session.async_payment_failed`, `invoice.payment_succeeded`, `invoice.payment_failed`, `customer.subscription.updated`, `customer.subscription.deleted`, `charge.refunded`, `charge.dispute.created` | Signing secret (`whsec_...`) → `STRIPE_WEBHOOK_SECRET` |
| **Razorpay** | `https://your-domain.com/api/v1/webhooks/payments/razorpay` | `payment_link.paid`, `payment.failed`, `refund.processed` | The secret you type in Razorpay → `RAZORPAY_WEBHOOK_SECRET` |
| **PayPal** | `https://your-domain.com/api/v1/webhooks/payments/paypal` | `CHECKOUT.ORDER.APPROVED`, `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`, `PAYMENT.CAPTURE.REFUNDED` | Webhook ID → `PAYPAL_WEBHOOK_ID` |
| **Sandbox** | Internal | – | – |

Stripe uses the `Stripe-Signature` header (5-minute tolerance), Razorpay `X-Razorpay-Signature`, and PayPal is checked with PayPal's verify-webhook-signature API. The secrets can also be entered in **Super Admin → Providers & Keys**.

:::note Payments are confirmed only by webhooks
A payment counts only when its verified webhook arrives, never because the browser came back from checkout. If credits do not appear after a successful payment, the webhook is the first thing to check. Event IDs are stored, so a repeated delivery returns `200` with `duplicate: true` and grants nothing twice.
:::

See [Payment Gateways](doc:superadmin/payment-gateways).

## Checking that webhooks arrive

| Where | What you see |
|---|---|
| The provider console (Twilio debugger, Stripe *Webhooks → Events*, Meta webhook test) | The HTTP status VoxPilot returned |
| `vpm2 logs voxpilot-api` | Each request with its `x-request-id`; secrets are redacted |
| **Super Admin → Overview** | Provider status and failed webhooks |

| Response | Meaning |
|---|---|
| `403 Invalid signature` (telephony) | Wrong Auth Token, or `PUBLIC_WEBHOOK_BASE_URL` does not match the called URL |
| `400` (payments) | Wrong webhook secret or webhook ID |
| `403 Forbidden` on Meta verification | The verify token does not match |

These are **incoming** webhooks. To send VoxPilot events to your own systems, see [Outgoing Webhooks & Events](doc:api/webhooks-events).

**Next:** [Super Admin & First Workspace →](doc:installation/first-workspace)
