---
title: Voice Library
description: Browse and preview ElevenLabs voices, filter by gender, accent and language, assign a voice to an agent, and clone a voice with recorded consent within your plan's limit.
---

The **Voice Library** (**Build → Voice Library**, `/app/voices`) shows every voice your agents can use. Catalogues are fetched live from your voice provider, ElevenLabs. Viewing needs `agents.view`; assigning voices needs `agents.manage`.

The header badge tells you which catalogue you are seeing:

| Badge | Meaning |
|---|---|
| **ElevenLabs connected** | The live ElevenLabs catalogue with studio-quality previews |
| **Demo catalog** | No ElevenLabs key is set. A demo catalogue is shown and previews use your browser's speech engine. |

To unlock the live catalogue, a platform admin adds a key in **Super Admin → Providers & Keys**, or sets `ELEVENLABS_API_KEY` on the server. See [ElevenLabs](doc:providers/elevenlabs).

![Voice Library](/docs/voxpilot/images/platform-voices.webp "The Voice Library: ElevenLabs connected badge, Clone a voice (0/10), search, gender/accent/language filters, Preview and Use")

## Finding a voice

- **Search** by name, style or use case.
- Filter by **gender**, **accent** and **language**.
- Each card shows the voice name and description, a category badge (for example **Premade**), tags for gender, accent, age and use case, and the languages it supports.

**Preview** plays a sample. When the provider preview is unavailable, it falls back to browser speech and the card says **Played with browser speech (approximation)**.

## Assigning a voice to an agent

:::steps
### Click Use
On the voice card, open **Use**. The menu header reads **Assign to agent** and lists your agents.

### Pick the agent
A toast confirms "*Voice* is now the voice of *Agent*".

### Publish the agent
The change is saved to the agent's draft. Publish the agent to use the voice on live calls.
:::

You can also choose the voice and tune it (model, stability, similarity, style, speed) on the agent's **Voice** tab. See [Agent Voice & Call Settings](doc:admin/agent-call-settings).

:::tip Match the voice to the language
Publishing checks that the selected voice suits the agent's language and voice model. For multilingual agents use **Turbo v2.5**, **Multilingual v2** or **Eleven v3**.
:::

## Cloning a voice

**Clone a voice** appears when the **Voice cloning** plugin is enabled and your role has the `voices.clone` permission (Owner, Admin and Agent Builder by default). The button shows your usage, for example **Clone a voice (0/10)**.

:::steps
### Name it
Enter a **Voice name** (for example "Sarah — Sales") and an optional **Description**.

### Upload samples
Add clean recordings of one speaker. 1–3 minutes in total works best. Limits: up to 10 files, 10 MB each, 40 MB in total; MP3, WAV, M4A, OGG, WEBM or FLAC.

### Decide on noise removal
**Remove background noise** helps only if the recordings are noisy; it can reduce quality on clean audio.

### Confirm consent
Tick the consent statement ("I confirm that I have the explicit, informed consent of the person whose voice is in these recordings … or that the voice is my own.") and enter the **Name of the person who consented**. Your name, the statement and the time are recorded with the voice and in the audit log.
:::

![Clone a voice](/docs/voxpilot/images/platform-voice-clone.webp "Clone a voice: name, audio samples, noise removal and the required consent attestation")

Cloned voices show a **Cloned** badge and can be renamed or deleted from the card menu.

| Situation | What happens |
|---|---|
| No ElevenLabs key | **Sandbox mode**: a clearly labelled sandbox clone is created and mapped to a demo voice. Nothing is sent to a provider. It shows a **Sandbox clone** badge. |
| Plan limit reached | **Clone limit reached**. Delete a clone or upgrade. The limit comes from the plan (`limits.voiceClones`), 10 by default. |

:::warning Only clone voices you have permission to use
Cloning someone's voice without their explicit consent may be unlawful. The consent record exists for your protection; keep evidence outside VoxPilot too.
:::

## On the mobile app

The mobile app has a **Voice library** under **More**: search, filter by gender, play previews and **Use for an agent** (saved to the agent's draft). Cloning stays on the website. See [App Features Tour](doc:app/features-tour#voice-library).

## Related

- [AI Agents](doc:admin/ai-agents)
- [ElevenLabs (Voices & ConvAI)](doc:providers/elevenlabs)
- [Plans & Credit Packages](doc:superadmin/plans-packages)
