---
title: Providers Overview
description: How VoxPilot connects to Twilio, Plivo, SIP trunks, OpenAI and ElevenLabs, where to enter each key, how credentials are resolved and what happens without them.
---

VoxPilot does not place phone calls or generate speech by itself. It talks to **providers** through small adapters in `apps/api/src/providers/`: telephony (Twilio, Plivo, SIP trunks), voice (ElevenLabs), LLM and realtime (OpenAI) and payments. Every adapter has a built-in fallback, so a fresh install works end to end before you add a single key.

## What each provider does

| Provider | Used for | Fallback without it |
|---|---|---|
| **Twilio** | Outbound and inbound calls, number search and purchase, recordings, media streams for realtime engines, SIP origination | Call simulator |
| **Plivo** (optional) | Outbound and inbound calls, media streams. Off until a Super Admin enables it | Twilio or the call simulator |
| **SIP trunk** | Calls over your own carrier or PBX, OpenAI Realtime SIP | Calls go over the PSTN instead |
| **OpenAI** | Agent replies (LLM), post-call insights, knowledge-base embeddings, OpenAI Realtime, OpenAI SIP | Offline reasoning engine, local embeddings, heuristic insights |
| **ElevenLabs** | Voice catalogue and text-to-speech, voice cloning, ElevenLabs Conversational AI | Demo voice catalogue; calls use the carrier's built-in voice |

The fallbacks are explained on [Call Simulator & Offline Mode](doc:providers/call-simulator).

## Where to enter the keys

There are **two** places, and both work:

1. **Super Admin → Providers & Keys** (recommended). Click **Add provider**, choose the provider, give it a label, pick **Test / sandbox** or **Live**, paste the secrets and click **Save provider**. Secrets are encrypted with AES-256-GCM and can never be viewed again, only rotated.
2. **Environment variables** in `.env` on the server (`TWILIO_ACCOUNT_SID`, `OPENAI_API_KEY` and so on). Restart the API and worker after changing them.

![Providers & Keys](/docs/voxpilot/images/admin-providers.webp "Super Admin → Providers & Keys: .env status badges, the ElevenLabs key pool and platform accounts")

The **Environment configuration** card at the top of the page shows a badge for each `.env` credential (for example *Twilio set* or *OpenaiSip not set*) and whether the call simulator and sandbox payments are active.

:::note Workspaces do not enter provider keys
Provider accounts are platform-wide. Workspace users see which engines and carriers are available under **Phone Numbers → Voice engines**, but they cannot add Twilio, Plivo, OpenAI or ElevenLabs keys themselves. For calling, the only thing a workspace can bring itself is its own SIP trunk.
:::

## How a credential is chosen

For each request VoxPilot resolves the credential in this order (`apps/api/src/providers/credentials.ts`):

1. An **active** provider account that belongs to the workspace (supported by the database, not exposed in the UI).
2. An **active** platform account from **Providers & Keys**. When there are several for the same provider, the least loaded one is used first.
3. The matching **`.env`** variables.

So an account added in Super Admin always wins over `.env`. Disabling or deleting it makes traffic fall back to the next source.

## Provider accounts in the console

| Column / action | Meaning |
|---|---|
| **Mode** | `test` or `live`. Shown as a badge; payment gateways use it to pick sandbox or live APIs |
| **Status** | `active`, `disabled` or `unhealthy` (set by a failed health check) |
| **Pool** | ElevenLabs keys marked **Use in key pool** are load-balanced |
| **Load** | Current load against **Max concurrency** |
| **Check** | Runs a live health check against the provider API and stores the result |
| **More actions** | **Enable / Disable**, **Rotate secret**, **Delete** |

:::warning Rotating replaces the whole secret set
**Rotate secret** replaces every stored field. Fill in every required value (for Twilio both the Account SID and the Auth Token), otherwise the request is rejected.
:::

## Webhook URLs

The **Webhook URLs** card on the same page lists the exact public addresses to paste into each provider console, each with a **Copy** button: Twilio voice, status and recording callbacks, the Plivo status callback, the OpenAI Realtime SIP webhook, the WhatsApp and Google URLs and the payment webhooks. They are built from the address you open the console on, so open it on your **public HTTPS domain** before copying.

Providers sign every request and VoxPilot verifies the signature against the public URL in `PUBLIC_WEBHOOK_BASE_URL`. If that variable does not match the URL the provider calls, every webhook is rejected with `403`. See [Provider Webhooks](doc:installation/provider-webhooks).

## Next steps

:::cards
- [Twilio](doc:providers/twilio) Account SID, Auth Token, numbers and webhooks.
- [Plivo](doc:providers/plivo) Auth ID, Auth Token, the XML application and the feature flag.
- [SIP Trunks & OpenAI SIP](doc:providers/sip-trunks) Bring your own carrier or PBX.
- [OpenAI](doc:providers/openai) LLM, embeddings, Realtime and SIP.
- [ElevenLabs](doc:providers/elevenlabs) Voices, key pool, cloning and Conversational AI.
- [Voice Engines Compared](doc:providers/voice-engines) Pipeline, OpenAI Realtime or ElevenLabs ConvAI.
:::
