---
title: Twilio
description: Create a Twilio account, copy the Account SID and Auth Token, buy or import numbers, set the voice and status webhooks and connect Twilio to VoxPilot.
---

Twilio is VoxPilot's default carrier. It places outbound calls, answers inbound calls, searches and buys numbers, records calls (dual channel), streams audio to the realtime voice engines and originates calls over SIP trunks. The adapter lives in `apps/api/src/providers/telephony/twilio.ts`.

## What you need

- A Twilio account upgraded from trial (trial accounts can only call numbers you have verified, and play a trial message first).
- A public HTTPS domain for VoxPilot, set in `PUBLIC_WEBHOOK_BASE_URL`. See [Domain, Nginx & SSL](doc:installation/domains-ssl).
- Optional: an approved regulatory bundle for countries that require one. See [Business Verification (KYC)](doc:admin/verification-kyc).

## 1. Get your Account SID and Auth Token

:::steps
### Sign in to the Twilio Console
Open [console.twilio.com](https://console.twilio.com) and select the account you want to use.

### Copy the credentials
On the console home page, the **Account Info** panel shows the **Account SID** (starts with `AC`) and the **Auth Token** (click **Show** to reveal it). Copy both.

### Allow the countries you call
Under **Voice → Settings → Geo permissions**, enable every destination country your workspaces will call. Calls to countries that are not enabled are rejected by Twilio and appear in VoxPilot as `failed`.
:::

:::warning Use the primary Auth Token
VoxPilot verifies every Twilio webhook with the Auth Token (`X-Twilio-Signature`). If you later rotate the token in Twilio, rotate it in VoxPilot as well, or all callbacks will fail with `403 Invalid signature`.
:::

## 2. Add the credentials to VoxPilot

**Option A, Super Admin console (recommended):**

:::steps
### Open Providers & Keys
Sign in as Super Admin and go to **Super Admin → Providers & Keys**.

### Add the account
Click **Add provider**, choose **Twilio · Telephony**, enter a **Label** (for example *Primary production account*), choose **Live**, and paste the **Account SID** and **Auth Token**. Click **Save provider**.

### Check it
Click **Check** on the new row. A healthy account shows *Account … is active*.
:::

**Option B, environment variables:**

```bash title=".env"
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=your-auth-token
# Optional caller ID used when a campaign has no phone number selected
TWILIO_DEFAULT_FROM_NUMBER=+14155550123
PUBLIC_WEBHOOK_BASE_URL=https://your-domain.com
```

Restart the API and worker afterwards. An account added in **Providers & Keys** takes priority over `.env`.

![Providers & Keys](/docs/voxpilot/images/admin-providers.webp "The Twilio badge turns green when credentials are found; the Webhook URLs card lists the callbacks")

## 3. Phone numbers

There are two ways to get numbers into VoxPilot.

| Method | Where | Webhooks |
|---|---|---|
| **Buy in VoxPilot** | Workspace **Phone Numbers → Buy number** (search by country, area code, "contains") | Set automatically on the Twilio number |
| **Import a number you already own** | **Super Admin → Phone Inventory → Add system number**, then **Assign** it to a workspace | You set them in the Twilio Console |

Numbers bought in VoxPilot are created with the voice URL `https://your-domain.com/api/v1/webhooks/twilio/voice` and the status callback `…/twilio/status`. In countries where business verification is required, the purchase is blocked with `kyc_required` until the workspace is verified, and an approved Twilio regulatory bundle is attached automatically. See [Phone Numbers](doc:admin/phone-numbers) and [Phone Numbers & SIP Trunks](doc:superadmin/numbers-sip).

### Configure an imported number in Twilio

:::steps
### Open the number
In the Twilio Console go to **Phone Numbers → Manage → Active numbers** and click the number.

### Set the voice webhook
Under **Voice configuration**, set **A call comes in** to *Webhook*, URL `https://your-domain.com/api/v1/webhooks/twilio/voice`, method **HTTP POST**.

### Set the status callback
Set **Call status changes** to `https://your-domain.com/api/v1/webhooks/twilio/status` (HTTP POST). Save.

### Assign an agent
In VoxPilot, open the number under **Phone Numbers → Configure** and choose the **Inbound AI agent**.
:::

## Webhooks Twilio calls

| URL | Purpose |
|---|---|
| `/api/v1/webhooks/twilio/voice` | Answer URL: inbound calls and answered outbound calls |
| `/api/v1/webhooks/twilio/gather` | Each caller utterance (speech recognised by Twilio) |
| `/api/v1/webhooks/twilio/status` | Call progress: initiated, ringing, answered, completed |
| `/api/v1/webhooks/twilio/recording` | Recording ready; VoxPilot downloads it to private storage |
| `wss://your-domain.com/media/twilio/<token>` | Media stream for realtime engines (signed, 120-second token) |

Outbound calls pass these URLs to Twilio per call, so you do not configure them for outbound use. Every request is checked against `X-Twilio-Signature`, computed over the **full public URL**. That is why `PUBLIC_WEBHOOK_BASE_URL` must be exactly the origin Twilio calls.

## Status mapping

| Twilio status | VoxPilot call status |
|---|---|
| `queued`, `initiated` | `initiated` |
| `ringing` | `ringing` |
| `in-progress`, `answered` | `in_progress` |
| `completed` | `completed` |
| `busy` | `busy` |
| `no-answer` | `no_answer` |
| `canceled` | `canceled` |
| anything else | `failed` |

Outbound calls are placed with answering machine detection enabled. A call answered by a machine gets the `voicemail` disposition.

## Troubleshooting

- **Every callback returns 403**: `PUBLIC_WEBHOOK_BASE_URL` differs from the URL Twilio calls (http vs https, `www`, a trailing path), or the Auth Token was rotated.
- **Calls still show "Simulated call"**: no active Twilio account or `.env` credentials were found. Check the badges on **Providers & Keys**.
- **Realtime engine falls back to the pipeline**: your reverse proxy is not passing WebSocket upgrades on `/media/`. The bundled `infrastructure/nginx/voxpilot.conf` already does.
- **Calls fail immediately with a Twilio permission error**: the call timeline shows the provider message. Enable the destination country under Geo permissions.

## Related

- [Provider Webhooks](doc:installation/provider-webhooks)
- [SIP Trunks & OpenAI SIP](doc:providers/sip-trunks)
- [Third-Party Service Costs](doc:admin/third-party-costs)
