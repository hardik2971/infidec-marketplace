---
title: Phone Numbers
description: Buy and release local numbers, route inbound calls to an AI agent with business hours and an after-hours message, link SIP trunks and check which voice engines your workspace can use.
---

**Phone Numbers** (`/app/numbers`, under **Configure**) holds the caller IDs your campaigns dial from and the lines your inbound agents answer. The page has three tabs: **Numbers**, **SIP trunks** and **Voice engines**. Viewing needs `numbers.view`; buying, configuring and releasing needs `numbers.manage` (Owner and Admin by default).

![Phone Numbers](/docs/voxpilot/images/platform-numbers.webp "Phone Numbers: Numbers, SIP trunks and Voice engines tabs, plan usage, AI-answered numbers, rental credits and number cards")

## How numbers are provided

Numbers are bought through the telephony provider the platform administrator connected in **Super Admin → Providers** (Twilio, or Plivo when enabled). The badge next to the page title shows which one is active.

When no telephony provider is connected, the badge reads **Simulator** and a **Call simulator active** callout appears. Numbers and calls are then simulated end to end, so you can test every feature without real calls. See [Call Simulator & Offline Mode](doc:providers/call-simulator).

The three tiles at the top show:

| Tile | Meaning |
|---|---|
| **Numbers on your plan** | Numbers you own / the plan's `phoneNumbers` limit |
| **Answered by AI agents** | Numbers with an inbound agent assigned |
| **Credits / month in rentals** | Monthly rental credits for all your numbers |

## Buy a number

:::steps
### Open the search
Click **Buy number** (or **Buy your first number** on an empty page).

### Search
Choose a **Country** (United States, Canada, United Kingdom, Australia or India) and optionally an **Area code** and a **Contains** filter (digits only), then click **Search**. Results show the number, its locality and the **Voice** / **SMS** capability badges.

### Confirm the purchase
Click **Buy** next to a number. The confirmation shows the monthly cost in credits; the first month is charged immediately. Confirm with **Buy for … credits/mo**.
:::

What happens on purchase:

- The number is assigned to your workspace and its inbound voice and status webhooks are set on the provider automatically.
- The first month's rental is deducted from your credits (default **50 credits per number per month**, set by the platform in **Platform Settings**). After that, the rental is charged monthly by the maintenance job.
- The purchase counts toward your plan's phone number limit. If you are at the limit, upgrade the plan in [Billing, Plans & Credits](doc:admin/billing-credits).

:::warning Business verification
Some countries require an approved business verification before you can buy a number there. If so, the search window shows **Business verification required** with a **Go to verification** link. Complete [Business Verification (KYC)](doc:admin/verification-kyc), then come back and buy the number. United States and Canada numbers do not require verification.
:::

## Configure a number

Click a number card to open its settings drawer.

| Field | What it does |
|---|---|
| **Friendly name** | A label such as "Main line" |
| **Inbound AI agent** | The agent that answers calls to this number, using its **published** version. Only agents with direction **Inbound** or **Both** are listed. Choose **No agent — play after-hours message** to answer with the message only |
| **SIP trunk** | Route this number over your own carrier. Outbound calls from the number and transfers use the trunk. **None — standard carrier routing** uses the telephony provider |
| **Business hours** | When on, set **Opens**, **Closes**, the **Days** and the **Timezone**. Outside these hours callers hear the after-hours message instead of the agent |
| **After-hours / fallback message** | Played when the line is closed or when no agent is assigned |

Click **Save settings**. The card then shows the inbound agent and the hours summary (for example **Mon–Fri · 09:00–17:00**, or **Answers 24/7** when business hours are off).

Read [Incoming (Inbound) Agents](doc:admin/incoming-agents) to build the agent that answers the line.

## Release a number

Click the bin icon (**Release number**) on the card. The number goes back to the provider and may be given to someone else. Inbound calls stop at once and this cannot be undone. A number used by a **running** campaign cannot be released; pause or finish the campaign first.

## SIP trunks tab

Connect your own carrier, PBX or OpenAI Realtime SIP. Click **Add SIP trunk** and choose a **Type**:

| Type | Use it for |
|---|---|
| **Custom SIP gateway** | Your own carrier or PBX (for example Asterisk) |
| **Twilio BYOC / Elastic SIP trunk** | A Twilio Bring Your Own Carrier trunk |
| **OpenAI Realtime SIP** | Send calls from your carrier straight to OpenAI; VoxPilot answers them with each number's inbound agent |

Fill in **Name**, **Host** (hostname or IP only, no `sip:` prefix or port), **Port**, **Transport** (UDP, TCP or TLS), optional **Username** and **Password** (stored encrypted and never shown again), a **Caller ID override** and **Notes**. Disabled trunks are never used. Trunks marked **Provided by the platform** are shared by the Super Admin with every workspace.

Outbound calls use a trunk when an agent's telephony route is set to SIP or when the caller-ID number is linked to a trunk. Consent checks, calling hours and credit reservations apply exactly as for regular calls. Details: [SIP Trunks & OpenAI SIP](doc:providers/sip-trunks).

## Voice engines tab

![Voice engines](/docs/voxpilot/images/platform-voice-engines.webp "Voice engines: the three engines with availability, the provider key list and the OpenAI Realtime SIP webhook URL")

A read-only overview of the voice engines your agents can use. You choose the engine per agent in the agent builder (**Call settings → Voice engine**). When an engine's requirements are missing at call time, the call automatically runs on the standard pipeline and the reason is shown on the call timeline.

| Section | What it shows |
|---|---|
| **Engine cards** | **Standard pipeline** (speech-to-text → LLM → ElevenLabs text-to-speech, turn by turn; works with Twilio, Plivo and SIP), **OpenAI Realtime (speech-to-speech)** (lowest latency, natural interruptions over Twilio/Plivo media streams) and **ElevenLabs Conversational AI** (the ElevenLabs agent handles turn-taking end to end; the ElevenLabs agent must use μ-law 8000 Hz audio and allow prompt, first-message and language overrides). Each is **Available** or **Needs setup** with the reason. |
| **Providers** | Twilio (calls, media streams, SIP), Plivo, OpenAI (Realtime + SIP) and ElevenLabs (voices + Conversational AI). Each credential is a **Platform key**, **Your key** or **Not connected**; providers the Super Admin switched off read **Disabled by the platform**. Below: the **Active telephony** (provider or **Simulator**) and **Media streams ready** / **No media streams**. |
| **OpenAI Realtime SIP** | The **Webhook URL** to configure in your OpenAI project (with **Copy**), the **SIP destination for your trunk** when known, and badges for **Webhook secret set**, **SIP trunking enabled** and **Realtime voice enabled**. |

In **Simulator mode** a callout explains that simulated calls always use the standard pipeline; realtime engines become available once Twilio or Plivo is connected. See [Voice Engines Compared](doc:providers/voice-engines) and [SIP Trunks & OpenAI SIP](doc:providers/sip-trunks).

## Related

- [Incoming (Inbound) Agents](doc:admin/incoming-agents)
- [Business Verification (KYC)](doc:admin/verification-kyc)
- [Twilio](doc:providers/twilio) and [Plivo](doc:providers/plivo)
- [Phone Numbers & SIP Trunks (Super Admin)](doc:superadmin/numbers-sip)
