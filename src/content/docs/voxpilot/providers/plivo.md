---
title: Plivo
description: Use Plivo as an alternative carrier: copy the Auth ID and Auth Token, create the XML application, enable the Plivo feature flag and route agents or numbers to Plivo.
---

Plivo is an optional second carrier. It places and answers calls and streams audio to the realtime voice engines. It is **switched off by default**: a Super Admin must enable it before any call uses it. The adapter is in `apps/api/src/providers/telephony/plivo.ts`.

## How VoxPilot chooses Plivo

Twilio stays the default carrier. Plivo is used when the Plivo feature flag is on **and** one of these is true:

- the agent's **Call settings → Telephony route** is set to **Plivo**;
- the campaign's caller-ID number is a Plivo number (provider `plivo`);
- no Twilio credentials are configured at all.

| Capability | Twilio | Plivo |
|---|---|---|
| Outbound and inbound calls | Yes | Yes |
| Media streams (OpenAI Realtime, ElevenLabs ConvAI) | Yes | Yes |
| Calls over a SIP trunk | Yes | No, SIP trunk calls are always originated through Twilio |
| Transfers to a number or `sip:` address | Yes | Yes |
| Number search and purchase from VoxPilot | Yes, webhooks set automatically | Yes, but attach the XML application yourself |

## 1. Get your Auth ID and Auth Token

:::steps
### Sign in to the Plivo Console
Open [console.plivo.com](https://console.plivo.com).

### Copy the credentials
The **Overview** (dashboard) page shows the **Auth ID** and **Auth Token**. Copy both.
:::

## 2. Create the XML application

Plivo routes every number through the **application** attached to it, so inbound calls need one application pointing at VoxPilot.

:::steps
### Create the application
In the Plivo Console go to **Voice → Applications → XML** and click **Add New Application**. Name it, for example, *VoxPilot*.

### Set the URLs
- **Primary Answer URL**: `https://your-domain.com/api/v1/webhooks/plivo/answer` (method POST)
- **Hangup URL**: `https://your-domain.com/api/v1/webhooks/plivo/status` (method POST)

Save the application.

### Attach it to your numbers
Under **Phone Numbers → Your Numbers**, open each number you use with VoxPilot and select the *VoxPilot* application. Do this for numbers you buy through VoxPilot too.
:::

## 3. Add the credentials to VoxPilot

In **Super Admin → Providers & Keys** click **Add provider**, choose **Plivo · Telephony**, enter a label, the **Auth ID** and **Auth Token**, then **Save provider** and click **Check**. A healthy account shows *Plivo account … reachable*.

Or set the environment variables and restart:

```bash title=".env"
PLIVO_AUTH_ID=MA...
PLIVO_AUTH_TOKEN=your-auth-token
PUBLIC_WEBHOOK_BASE_URL=https://your-domain.com
```

## 4. Enable the Plivo feature flag

:::steps
### Open Platform Settings
Go to **Super Admin → Platform Settings → Configuration**.

### Switch Plivo on
In the **Feature flags** card turn on **Plivo** and click **Save**.
:::

Until the flag is on, the workspace **Phone Numbers → Voice engines** tab shows Plivo as *Disabled by the platform* and every call goes to Twilio or the simulator.

## Webhooks Plivo calls

| URL | Purpose |
|---|---|
| `/api/v1/webhooks/plivo/answer` | Answer URL for inbound and answered outbound calls |
| `/api/v1/webhooks/plivo/input` | Each caller utterance (speech recognised by Plivo) |
| `/api/v1/webhooks/plivo/transfer` | Transfer XML when an agent hands the call to a human |
| `/api/v1/webhooks/plivo/status` | Ring and hangup events |
| `wss://your-domain.com/media/plivo/<token>` | Bidirectional μ-law 8 kHz audio stream for realtime engines |

Each request is verified with Plivo's V3 signature (`X-Plivo-Signature-V3` plus nonce), computed over the public URL. As with Twilio, `PUBLIC_WEBHOOK_BASE_URL` must match the address Plivo calls exactly.

:::tip Importing existing Plivo numbers
Add numbers you already own in **Super Admin → Phone Inventory → Add system number** with provider **Plivo**, then assign them to a workspace. Calls placed from a Plivo number follow that number's provider.
:::

## Related

- [Twilio](doc:providers/twilio)
- [Voice Engines Compared](doc:providers/voice-engines)
- [Phone Numbers & SIP Trunks](doc:superadmin/numbers-sip)
- [Platform Settings & Storage](doc:superadmin/settings-storage)
