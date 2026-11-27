---
title: ElevenLabs (Voices & ConvAI)
description: Create an ElevenLabs API key for natural agent voices, the voice catalogue, voice cloning and the key pool, and set up an ElevenLabs Conversational AI agent for VoxPilot.
---

ElevenLabs gives VoxPilot agents their voice. One API key enables:

- the **live voice catalogue** in **Voice Library** and in each agent's **Voice** tab;
- **text-to-speech** for agent replies on the standard pipeline;
- **voice cloning** (Instant Voice Cloning, behind the **Voice Cloning** plugin);
- the **ElevenLabs Conversational AI** voice engine.

Without a key, VoxPilot shows a demo catalogue (Aria, Marcus, Sofia, James, Priya, Lucas, Elena, Noah), previews use the browser's speech engine, calls use the carrier's built-in voice, and clones are created as labelled sandbox clones.

## 1. Create an API key

:::steps
### Sign in to ElevenLabs
Open [elevenlabs.io](https://elevenlabs.io) and sign in. A paid plan is recommended: free plans have low character limits and restrictions on commercial use and cloning.

### Open API keys
Go to **Developers → API Keys** (or your profile menu → **API Keys**) and click **Create API key**.

### Grant permissions
If you restrict the key, allow at least **Text to Speech**, **Voices** (read, and write for cloning), **User** (read; used by the health check) and **ElevenLabs Agents / Conversational AI** (needed for the ConvAI engine).

### Copy the key
Copy the key now; ElevenLabs shows it only once.
:::

## 2. Add the key to VoxPilot

In **Super Admin → Providers & Keys** click **Add provider**, choose **ElevenLabs · Voice**, enter a label and the **API key**, set **Max concurrency** and **Save provider**. Click **Check**: a valid key reports its subscription.

Or set `ELEVENLABS_API_KEY=` in `.env` and restart the API and worker.

![Voice Library](/docs/voxpilot/images/platform-voices.webp "Voice Library showing the live ElevenLabs catalogue once a key is connected")

## The key pool

You can add **several** ElevenLabs keys and switch on **Use in key pool** for each. Requests then go to the pool key with the lowest load relative to its **Max concurrency**. The **ElevenLabs key pool** card on **Providers & Keys** shows concurrent slots in use and the load per key.

:::warning Check your ElevenLabs terms
Only pool several keys where your ElevenLabs agreement allows multiple keys or accounts. Pool keys are used before any single non-pool key.
:::

## Voice settings on an agent

On an agent's **Voice** tab you choose the voice and the ElevenLabs model:

| Model | Notes |
|---|---|
| `eleven_flash_v2_5` | Flash v2.5, lowest latency |
| `eleven_turbo_v2_5` | Turbo v2.5, fast, multilingual |
| `eleven_multilingual_v2` | Multilingual v2, 29 languages, highest stability |
| `eleven_v3` | Eleven v3, most expressive (70+ languages) |

On the standard pipeline each agent reply is synthesised by ElevenLabs, stored privately and played to the caller from a short-lived signed URL. If synthesis fails for a turn, the carrier's built-in voice speaks that turn instead. See [Agent Voice & Call Settings](doc:admin/agent-call-settings) and [Voice Library](doc:admin/voice-library).

## Voice cloning

With the **Voice Cloning** plugin enabled in **Super Admin → Plugins**, workspace members with the clone permission can upload 1–10 audio samples (MP3, WAV, M4A, OGG, WebM or FLAC, up to 10 MB each and 40 MB in total) and must confirm consent. The clone is created with the resolved ElevenLabs key, is private to the workspace that made it, and is deleted at ElevenLabs when deleted in VoxPilot. Each plan limits the number of clones (default 10).

## Set up an ElevenLabs Conversational AI agent

The **ElevenLabs Conversational AI** engine hands the whole conversation (turn-taking, voice and reasoning) to an agent you build in ElevenLabs. VoxPilot streams phone audio to it and keeps the transcript, tools and post-call processing.

:::steps
### Create the agent in ElevenLabs
In ElevenLabs open the **Agents** (Conversational AI) section and create an agent.

### Set the audio format
In the agent's advanced/voice settings set **both** the user input audio format and the agent output (TTS) format to **μ-law 8000 Hz**. Phone audio is forwarded without transcoding, so any other format will not work.

### Allow overrides
In the agent's **Security** settings, enable overrides for the **system prompt**, **first message** and **language**. VoxPilot sends the VoxPilot agent's prompt, compliant opening line and language for every call. If overrides are refused, VoxPilot retries once without them and the ElevenLabs agent's own prompt is used.

### Optional: add client tools
Client tools named `end_call`, `transfer_to_human`, `book_appointment`, `schedule_callback`, `mark_do_not_call`, `check_availability`, `find_appointments`, `reschedule_appointment` and `cancel_appointment` are mapped to VoxPilot call actions and the scheduling service.

### Link it in VoxPilot
Copy the agent ID (`agent_…`). In VoxPilot open the agent, go to **Call settings → Voice engine**, select **ElevenLabs Conversational AI** and paste it into **ElevenLabs agent ID**. Publish the agent.
:::

ConvAI needs a live Twilio or Plivo media stream and the **Realtime Voice Engines** plugin. When the agent ID or the API key is missing, the call runs on the standard pipeline and the timeline records why.

## Related

- [Voice Engines Compared](doc:providers/voice-engines)
- [Voice Library](doc:admin/voice-library)
- [Plugins](doc:superadmin/plugins)
- [Third-Party Service Costs](doc:admin/third-party-costs)
