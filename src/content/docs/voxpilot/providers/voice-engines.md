---
title: Voice Engines Compared
description: Compare VoxPilot's three voice engines, the standard pipeline, OpenAI Realtime and ElevenLabs Conversational AI, and learn their requirements, limits and automatic fallback.
---

The **voice engine** decides how call audio is processed. You choose it per agent under **Call settings → Voice engine**. Workspace users can see which engines are ready under **Phone Numbers → Voice engines**.

![Voice engine selection](/docs/voxpilot/images/platform-agent-call-settings.webp "Call settings → Voice engine: Standard pipeline, OpenAI Realtime and ElevenLabs Conversational AI")

## The three engines

| | **Standard pipeline** | **OpenAI Realtime** | **ElevenLabs Conversational AI** |
|---|---|---|---|
| Engine ID | `pipeline` | `openai_realtime` | `elevenlabs_convai` |
| How it works | Turn by turn: the carrier recognises the caller's speech → VoxPilot's LLM (with RAG) writes a reply → ElevenLabs speaks it | Call audio is streamed to an OpenAI realtime model, which listens and speaks directly (speech-to-speech) | Call audio is streamed to an agent you built in ElevenLabs, which handles turn-taking, voice and replies |
| Latency | Highest (one round trip per turn) | Lowest | Low |
| Interruptions (barge-in) | Optional, per agent | Natural | Natural |
| Prompt, opening line, language | VoxPilot agent | VoxPilot agent | VoxPilot agent, sent as overrides |
| Knowledge base (RAG) | Retrieved on every turn | The most relevant chunks are preloaded into the instructions when the call starts (no per-turn retrieval) | Sent with the prompt override; the ElevenLabs agent's own knowledge also applies |
| Voice | ElevenLabs voice from the Voice tab (carrier voice without a key) | OpenAI realtime voice (`marin`, `cedar`, `alloy` …) | Voice configured in ElevenLabs |
| Tools (end call, transfer, booking, callback, do-not-call) | Yes | Yes, as realtime functions | Yes, as ElevenLabs client tools with matching names |
| Flow agents | **Yes, always** | No | No |
| Carriers | Twilio, Plivo, SIP trunks | Twilio or Plivo media streams | Twilio or Plivo media streams |
| Call simulator | Yes | No, falls back to the pipeline | No, falls back to the pipeline |
| Needs | Nothing (OpenAI and ElevenLabs improve it) | OpenAI API key | ElevenLabs API key and an ElevenLabs agent ID |
| Platform switch | None | **Realtime Voice Engines** plugin | **Realtime Voice Engines** plugin |

All three engines share the rest of the call: compliance checks, the AI and recording disclosures, credits, recordings, the transcript, post-call insights, CRM updates, webhooks and workflows.

## Requirements in detail

### Standard pipeline

Always available. On Twilio it uses `<Gather input="speech">`, on Plivo `<GetInput inputType="speech">`, and speaks with ElevenLabs audio files (or the carrier's voice when ElevenLabs is not configured). This is the only engine for **flow agents**, because a flow runs node by node (questions, conditions, delays, audio).

### OpenAI Realtime

- An OpenAI API key (platform account or `OPENAI_API_KEY`).
- A real Twilio or Plivo call with media streams. Audio is exchanged as G.711 μ-law, the same format the carriers stream.
- Your proxy must pass WebSocket upgrades on `/media/` and `PUBLIC_WEBHOOK_BASE_URL` must be your HTTPS origin, because the `wss://` media URL is derived from it.
- Model choice: `gpt-realtime-2` (default, supports **Reasoning effort**), `gpt-realtime` or `gpt-realtime-mini`.

### ElevenLabs Conversational AI

- An ElevenLabs API key.
- An **ElevenLabs agent ID** on the VoxPilot agent.
- The ElevenLabs agent must use **μ-law 8000 Hz** for input and output audio and allow prompt, first-message and language overrides. See [ElevenLabs](doc:providers/elevenlabs#set-up-an-elevenlabs-conversational-ai-agent).

## Automatic fallback

When a call is answered, VoxPilot checks the engine's requirements. If one is missing, the call runs on the **standard pipeline** instead and the call timeline shows *Using the standard pipeline: …* with the reason:

| Reason on the timeline | Fix |
|---|---|
| Flow agents run node by node on the standard pipeline | Expected for flow agents |
| Realtime voice is disabled by the platform administrator | Enable the plugin in **Super Admin → Plugins** |
| Simulated call: realtime engines need a live Twilio or Plivo media stream | Connect Twilio or Plivo |
| … does not support bidirectional media streams | Use Twilio or Plivo |
| No OpenAI API key is configured for realtime voice | Add the OpenAI key |
| No ElevenLabs Conversational AI agent ID is set on this agent | Fill in **ElevenLabs agent ID** |
| No ElevenLabs API key is configured | Add the ElevenLabs key |

If the realtime connection drops during a call, VoxPilot redirects the live call to the pipeline and logs *Realtime engine disconnected … continuing with the standard pipeline*, so the caller is not cut off.

## Which one should I use?

- **Standard pipeline** for flow agents, the simulator, SIP trunks and when you want the knowledge base consulted on every turn.
- **OpenAI Realtime** for the most natural, lowest-latency conversations with a prompt-based agent.
- **ElevenLabs Conversational AI** if you already design agents and voices in ElevenLabs.

## Related

- [Agent Voice & Call Settings](doc:admin/agent-call-settings)
- [Call Engine & AI Pipeline](doc:api/call-engine)
- [OpenAI](doc:providers/openai)
