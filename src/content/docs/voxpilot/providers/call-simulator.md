---
title: Call Simulator & Offline Mode
description: How VoxPilot runs end to end without provider keys: the call simulator, simulated outcomes and numbers, offline reasoning, local embeddings, demo voices and sandbox payments.
---

VoxPilot is fully usable on a fresh install with **no external accounts**. Each provider adapter has a built-in fallback that drives the same code paths as the real service, so you can demo, test and develop the whole product before paying for telephony or AI.

| Missing | Fallback | What you see |
|---|---|---|
| Twilio / Plivo | **Call simulator** | Calls labelled *Simulated call*; provider *Simulator* |
| OpenAI | **Offline reasoning engine**, local embeddings, heuristic insights | *Offline reasoning engine active* in the agent editor; insights model `local-heuristics-v1` |
| ElevenLabs | **Demo voice catalogue**; browser speech for previews | Eight demo voices; sandbox voice clones |
| Payment gateways | **Sandbox checkout** | Sandbox payment page; no real money moves |

## The call simulator

The simulator (`apps/api/src/providers/telephony/simulator.ts` and `engine/simulator.ts`) replaces only the phone network. Everything after it is real: the call state machine, credit reservation and settlement, the agent runtime, transcripts, AI insights, CRM updates, workflows and webhooks.

### When it is used

- No Twilio credentials and no enabled Plivo credentials are configured, and `CALL_SIMULATOR` is not `false` (it defaults to `true`).
- If `CALL_SIMULATOR=false` and no carrier is configured, placing a call fails with *No telephony provider is configured. Add Twilio credentials in Super Admin → Providers.*

The **Environment configuration** card on **Super Admin → Providers & Keys** shows *Call simulator active when no telephony credentials*, and the workspace **Phone Numbers** page shows a **Call simulator active** notice.

### How a simulated call runs

:::steps
### Dial
The call is queued, credits are reserved and the simulator returns a call ID starting with `SIM`.

### Ring and outcome
After a short delay the call goes to `ringing`, then to an outcome picked deterministically from the call ID.

### Conversation
For answered calls, a simulated caller **persona** (for example a booker, a curious prospect, a callback request, not interested, asks for a human, do-not-call, or a rescheduler when the contact already has an appointment) talks to your **real agent runtime**, including the opening disclosure, knowledge base, scheduling tools and flows.

### Hang up and post-call
The call completes, the transcript and insights are stored, credits are settled and events fire.
:::

| Outcome | Share of campaign calls |
|---|---|
| Answered by a person | 72% |
| No answer | 14% |
| Busy | 7% |
| Voicemail (machine) | 4% |
| Failed (carrier rejected, code `32005`) | 3% |

Test calls from the agent builder are always answered.

![Simulated call](/docs/voxpilot/images/platform-call-detail.webp "A simulated call with transcript, AI insights, recording and timeline; note the Simulated call badge")

### Settings

| Variable | Default | Effect |
|---|---|---|
| `CALL_SIMULATOR` | `true` | Use the simulator when no carrier is configured |
| `SIMULATOR_SPEED` | `1` | Speeds up simulated timing. Higher is faster; the test suite uses `500` |

### Simulated numbers and recordings

- **Buy number** in simulator mode offers numbers in fictional or reserved ranges only (for example US `555-01xx`, the UK `07700 900xxx` drama range), so no real person is ever "called".
- Simulated recordings are generated on first authorised access rather than stored up front.
- Realtime engines (OpenAI Realtime, ElevenLabs ConvAI) need a real media stream, so simulated calls always run on the standard pipeline and the timeline says so.
- The simulator never accepts HTTP webhooks; any external request claiming to come from it is rejected.

## Offline AI

- **Agent replies**: without an OpenAI key, a deterministic offline engine answers from the agent's prompt and the best-matching sentences in its knowledge sources.
- **Embeddings**: knowledge sources are embedded with a local hashed bag-of-words model (`local-hash-1536`). Retrieval works, but quality is lower. **Re-index** sources after you add an OpenAI key.
- **Insights**: summary, sentiment, lead score, disposition and next action come from local heuristics.

## Demo voices

Without ElevenLabs the voice catalogue shows eight demo voices. Previews use your browser's speech engine and real calls fall back to the carrier's built-in voice. Voice clones are created as labelled sandbox clones mapped to a demo voice.

## Sandbox payments

`SANDBOX_PAYMENTS` defaults to on outside production. Checkouts open a sandbox page where you complete the payment without real money. Never enable it on a production platform with real customers. See [Payment Gateways](doc:superadmin/payment-gateways).

:::warning Moving to production
Before you go live: add a carrier, OpenAI and ElevenLabs, re-index knowledge sources, set `CALL_SIMULATOR=false` if you want calls to fail loudly instead of being simulated, and leave `SANDBOX_PAYMENTS` off.
:::

## Related

- [Demo Instructions](doc:admin/demo-instructions)
- [Localhost Setup](doc:installation/localhost-setup)
- [Providers Overview](doc:providers/overview)
