---
title: Agent Voice & Call Settings
description: Choose an agent's voice and tuning, then set turn-taking, automatic language switching, the voice engine, background sound, telephony route, forms and booking rules.
---

Two tabs in the agent editor control how an agent sounds and behaves on the line: **Voice** and **Call settings**. Both save with the rest of the agent (**Save draft**, then **Publish** to make the change live). This page covers every option on them. For the agent itself see [AI Agents](doc:admin/ai-agents).

## Voice tab

**Voice** lists the voices from your voice provider. Click the play button to hear a preview that uses your greeting, and click a voice card to select it. A voice that may not support the agent's language shows **May not support …**.

If ElevenLabs is not connected, a **Demo voice catalog** notice appears and previews use your browser's speech engine. Connect ElevenLabs under Super Admin → Providers (or set `ELEVENLABS_API_KEY`) to use the live catalogue. See [ElevenLabs](doc:providers/elevenlabs).

**Voice model & tuning**:

| Setting | Range | Default | Effect |
|---|---|---|---|
| **Voice model** | Flash v2.5, Turbo v2.5, Multilingual v2, Eleven v3 | Turbo v2.5 | Latency, language coverage and expressiveness |
| **Stability** | 0–1 | 0.5 | Higher is more consistent, lower more expressive |
| **Similarity boost** | 0–1 | 0.75 | How closely to match the original voice |
| **Style exaggeration** | 0–1 | 0.2 | Adds style |
| **Speaking speed** | 0.7×–1.3× | 1.0× | Speech rate |

![Voice Library](/docs/voxpilot/images/platform-agent-voice.webp "Voices can be picked in the agent's Voice tab or assigned from the Voice Library")

You can also assign a voice from the [Voice Library](doc:admin/voice-library) with **Use → agent name**.

## Call settings tab

![Call settings](/docs/voxpilot/images/platform-agent-call-settings.webp "Turn-taking, languages and the three voice engines on the Call settings tab")

### Turn-taking

**Turn timeout** (0.5–5.0 s, default 1.2 s) is how long the caller can pause before the agent replies. 0.8–1.5 s suits most sales calls; raise it for callers who give long, considered answers.

### Languages

The primary language is set on the **Overview** tab. Switch on **Automatic language selection** to detect the caller's language and answer in it, then tick up to 30 **Additional languages**. Generative replies switch language; fixed flow texts are spoken as written. Use a multilingual voice model (Turbo v2.5, Multilingual v2 or Eleven v3).

### Voice engine

| Engine | How it works | Needs |
|---|---|---|
| **Standard pipeline** (default) | Speech-to-text → LLM → ElevenLabs text-to-speech, turn by turn. Works with Twilio, Plivo and SIP. | Nothing extra |
| **OpenAI Realtime (speech-to-speech)** | Streams call audio to OpenAI over Twilio/Plivo media streams. Lowest latency, natural interruptions. | OpenAI key |
| **ElevenLabs Conversational AI** | The ElevenLabs agent platform handles turn-taking and voice end to end over a media stream. | ElevenLabs key and an **ElevenLabs agent ID** (`agent_…`) |

With **OpenAI Realtime** you also choose:

- **Realtime model**: `gpt-realtime-2` (recommended, the default), `gpt-realtime` or `gpt-realtime-mini`;
- **Reasoning effort** (only for `gpt-realtime-2`): Minimal, Low (default), Medium, High or Extra high;
- **Realtime voice**: Alloy, Ash, Ballad, Coral, Echo, Sage, Shimmer, Verse, Marin (default) or Cedar.

:::note Fallback
Realtime engines need the provider's key under Super Admin → Providers. Without it, calls fall back to the standard pipeline (or the call simulator). [Flow](doc:admin/flow-builder) agents always run on the standard pipeline. Compare the engines in [Voice Engines Compared](doc:providers/voice-engines).
:::

### Background sound

Subtle ambience under the agent's voice so calls sound like they come from a real office. It ducks slightly while the agent speaks.

| Sound | Description |
|---|---|
| **Off** (default) | No background sound |
| **Office** | Air handling, distant chatter and keyboards |
| **Call center** | Busy contact-centre murmur |
| **Café** | Coffee-shop chatter with the odd cup clink |
| **Soft static** | Gentle line hiss |

**Volume** runs from 0 to 100 % (default 15 %; 10–25 % is usually enough). **Preview** plays it in the browser. Realtime engines hear it continuously; on the standard pipeline it is mixed into the ElevenLabs speech. It is not available on OpenAI SIP calls.

### Telephony route

**Route** decides which carrier places this agent's outbound calls: **Workspace default**, **Twilio**, **Plivo** or **SIP trunk**. With **SIP trunk** you must choose an active trunk, otherwise publishing is blocked. See [SIP Trunks & OpenAI SIP](doc:providers/sip-trunks).

### Forms

Tick up to 10 [forms](doc:admin/forms) the agent may fill in from the conversation. Conversational and Incoming agents fill them from what the caller said.

### Booking rules

Used by the **Book appointment** tool and by flow booking nodes. Existing appointments (and Google Calendar busy times) are always checked before a slot is offered or booked. If the tool is off on a Conversational agent, a **Booking is off** notice reminds you to enable it under **Tools & Qualification**.

| Field | Default | Notes |
|---|---|---|
| **Appointment length (min)** | 30 | 5–480 |
| **Buffer between (min)** | 0 | Kept free before and after each appointment |
| **Offer slots every (min)** | 30 | 0 = appointment length |
| **Parallel bookings per slot** | 1 | For example, the number of specialists (1–50) |
| **Minimum notice (min)** | 120 | No bookings sooner than this |
| **Book up to (days ahead)** | 60 | 1–365 |
| **Timezone** | Agent timezone | Or any listed timezone |
| **Calendar** | Shared — all agents | Or **This agent only**: whose bookings count as conflicts |
| **Business hours** | Mon–Fri 09:00–17:00 | Per-day switch and hours; disabled days show **Closed** |
| **Check Google Calendar** | On | Busy times on the synced calendar block slots ([Google Calendar & Sheets](doc:admin/google)) |
| **Allow rescheduling** / **Allow cancelling** | On | Callers can move or cancel their own appointments |
| **Appointment title** | "Consultation with …" | Placeholders `{{first_name}}`, `{{last_name}}` |

## Related

- [Appointments & Tasks](doc:admin/appointments)
- [OpenAI (LLM, Realtime & Insights)](doc:providers/openai)
- [Call Simulator & Offline Mode](doc:providers/call-simulator)
