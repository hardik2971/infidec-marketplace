---
title: Providers & API Keys
description: Manage platform-wide Twilio, Plivo, ElevenLabs, OpenAI, Google, WhatsApp and payment credentials, run health checks, rotate secrets and load-balance voice traffic with the ElevenLabs key pool.
---

**Providers & Keys** (`/admin/providers`) holds the credentials your whole platform uses: telephony, voices, the LLM, Google OAuth, WhatsApp and payment gateways. Secrets are encrypted with AES-256-GCM (key derived from `ENCRYPTION_KEY`) and are never returned to the browser. After saving you only see a short hint of the key.

![Providers & Keys](/docs/voxpilot/images/admin-providers.webp "Environment configuration, the ElevenLabs key pool, provider accounts and the webhook URLs")

## How credentials are chosen

For each provider VoxPilot resolves a credential in this order:

1. A **workspace's own account**, where the workspace has added its own keys.
2. An **active platform account** from this page. With several, the one with the lowest current load (then lowest usage) wins.
3. The **`.env`** variables (for example `TWILIO_ACCOUNT_SID`, `ELEVENLABS_API_KEY`, `OPENAI_API_KEY`).
4. Nothing: the built-in fallbacks take over (call simulator, demo voices, offline LLM). See [Call Simulator & Offline Mode](doc:providers/call-simulator).

The **Environment configuration** card shows which `.env` credentials are set (Twilio, Plivo, ElevenLabs, OpenAI, OpenAI SIP, Google, WhatsApp, Stripe, Razorpay, PayPal) and whether the call simulator and sandbox payments are active.

## Supported providers

| Provider | Kind | Secret fields | Public settings |
|---|---|---|---|
| Twilio | Telephony | Account SID, Auth Token | – |
| Plivo | Telephony | Auth ID, Auth Token | – |
| ElevenLabs | Voice | API key | – |
| OpenAI | LLM & Realtime | API key, Realtime SIP webhook secret (`whsec_…`, optional) | OpenAI project ID (`proj_…`) |
| Google Workspace | Google OAuth | OAuth client ID, OAuth client secret | – |
| WhatsApp (Meta) | WhatsApp Cloud API | Meta app secret, Webhook verify token | – |
| Stripe, Razorpay, PayPal | Payments | See [Payment Gateways](doc:superadmin/payment-gateways) | – |

## Add a provider account

:::steps
### Click Add provider
Super Admins only.

### Choose the provider, label and mode
**Mode** is **Test / sandbox** or **Live**.

### Set Max concurrency
"Concurrent calls/requests this key may serve". Default 10.

### Paste the secrets
Required fields are marked. "Credentials are encrypted at rest. They cannot be viewed after saving — only rotated."

### ElevenLabs only: Use in key pool
Switch on to add the key to the pool (see below).

### Save provider, then click Check
The health check validates the credentials against the provider API.
:::

## Row actions

| Action | Who | What it does |
|---|---|---|
| **Check** | Super Admin and Support | Runs a health check. The row shows the status, time and the last error |
| **Enable / Disable** | Super Admin | A disabled account is skipped; traffic falls back to other accounts or `.env` |
| **Rotate secret** | Super Admin | Replaces the stored secret set (and the OpenAI project ID) |
| **Delete** | Super Admin | "Traffic will fall back to other accounts or .env credentials." |

Health checks per provider:

| Provider | Health check |
|---|---|
| Twilio, Plivo, ElevenLabs, OpenAI | Live API call with the stored key |
| Google | Client ID must end with `.apps.googleusercontent.com` and a secret must exist. Fully validated on the first workspace Google connection |
| WhatsApp (Meta) | App secret and a verify token of 8+ characters must exist. Meta validates them when you subscribe the webhook |
| Stripe, PayPal, Razorpay | Read-only call to the gateway; also checks test/live key mismatch |

A failed check marks the account `unhealthy`; a later successful check sets it back to `active`. The dashboard pill for that provider turns red when all its accounts are unhealthy.

:::warning Rotation replaces everything
**Rotate** replaces the whole secret set. Fill every required field: leaving one empty fails with "Rotation replaces the whole secret set — … required", and optional fields left empty are removed.
:::

## The ElevenLabs key pool

The **ElevenLabs key pool** card spreads voice traffic over several ElevenLabs keys.

- Only ElevenLabs accounts with **Use in key pool** on, status `active` and spare capacity are used.
- Each request goes to the key with the lowest load relative to its **Max concurrency**.
- The card shows slots in use against total capacity, the utilisation percentage and one bar per key. The bar turns amber above 60% and red above 85%.
- When every pooled key is full, VoxPilot falls back to the normal order (workspace key, platform key, `.env`).

Use the pool only where your ElevenLabs terms permit multiple keys. To replace a pooled key without downtime, add the new key to the pool first, then disable the old one.

## Webhook URLs

The **Webhook URLs** card lists every public endpoint to paste into the provider consoles, built from the address you opened the console on. Every request is signature-verified.

| Label | Path |
|---|---|
| Twilio voice (answer URL) | `/api/v1/webhooks/twilio/voice` |
| Twilio status callback | `/api/v1/webhooks/twilio/status` |
| Twilio recording callback | `/api/v1/webhooks/twilio/recording` |
| Plivo status callback | `/api/v1/webhooks/plivo/status` |
| OpenAI Realtime SIP webhook | `/api/v1/webhooks/openai/sip` |
| WhatsApp Cloud API webhook (Meta) | `/api/v1/webhooks/whatsapp/meta` |
| Google OAuth redirect URI | `/api/v1/oauth/google/callback` |
| Stripe / Razorpay / PayPal payment webhook | `/api/v1/webhooks/payments/<provider>` |

Open the console on your public HTTPS domain before copying them. See [Provider Webhooks](doc:installation/provider-webhooks).

:::danger Keep ENCRYPTION_KEY safe
Every stored secret is encrypted with a key derived from `ENCRYPTION_KEY`. If you lose or change it, the stored credentials cannot be decrypted and must all be entered again. Back it up with your other secrets ([Updates, Backups & Monitoring](doc:installation/backups)).
:::

## Related

- [Providers Overview](doc:providers/overview)
- [Twilio](doc:providers/twilio), [Plivo](doc:providers/plivo), [OpenAI](doc:providers/openai), [ElevenLabs](doc:providers/elevenlabs)
- [Payment Gateways](doc:superadmin/payment-gateways)
- [Usage & Costs](doc:superadmin/usage-queue-audit#usage-costs)
