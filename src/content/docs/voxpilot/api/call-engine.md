---
title: Call Engine & AI Pipeline
description: Inside the VoxPilot call engine: the campaign dialer, compliance gates, credit reservation, the idempotent call state machine, agent turns with RAG, voice engines and post-call insights.
---

The call engine lives in `apps/api/src/engine/` with the provider adapters in `apps/api/src/providers/`. This page follows one call from the campaign scheduler to the CRM update.

## 1. Scheduling and dialling

The campaign scheduler (`schedulerTick()` in `engine/dialer.ts`) runs every **3 seconds** in the worker:

:::steps
### Start due campaigns
`scheduled` campaigns whose start time has arrived become `running` and emit `campaign.started`.

### Check each running campaign
Past its end date, remaining recipients are `skipped`. Outside its weekdays and calling window (campaign timezone) nothing is dialled. A suspended or closed workspace pauses the campaign.

### Work out capacity
The smallest of: the campaign's maximum concurrent calls, the plan's concurrent-call limit, the platform's global limit and, when a caller-ID number is set, the per-number limit.

### Check credits
Each call reserves `max(minimum reserve minutes, ceil(max call duration / 60)) × credits per minute`. If the balance cannot cover one call, the campaign is paused with *insufficient credits*.

### Claim recipients
Eligible `pending` and due `retry_scheduled` recipients are claimed atomically (`FOR UPDATE SKIP LOCKED`) and a `calls.dispatch` job is queued for each, spaced to respect the provider calls-per-second limit.
:::

### Dispatch and compliance

`dispatchCampaignCall()` re-checks the recipient right before dialling:

| Check | Result when it fails |
|---|---|
| Contact archived | `skipped` |
| Number on the do-not-call list | `skipped` |
| Consent denied or revoked, or missing when consent is required | `skipped` |
| Destination country not enabled | `skipped` |
| Outside local calling hours | `retry_scheduled` in 30 minutes |

It then resolves the **route** (agent's telephony route, the number's provider or SIP trunk; see [SIP Trunks](doc:providers/sip-trunks)), creates the `calls` row with an idempotency key `cc:<recipient>:<attempt>`, reserves the credits in the same transaction and hands the call to the provider. Single calls from `POST /calls` and agent test calls follow the same gates.

## 2. The call state machine

`applyCallStatus()` in `engine/call-lifecycle.ts` is the only way a call's status changes:

```text
queued → initiated → ringing → in_progress → completed
                                   └──────────→ busy | no_answer | failed | canceled
```

- Every provider event is stored once in `call_events` under a unique dedupe key. Duplicates are ignored.
- Status never goes backwards, and a final status is never changed. Out-of-order callbacks are harmless.
- `ringing` and `in_progress` emit `call.ringing` and `call.answered`.
- A final status computes duration and billable seconds and queues **one** `calls.finalize` job.

Stuck calls are cleaned up by maintenance: calls that never reached the provider within 10 minutes, or never got a final status within 2 hours, are failed and their reserved credits released.

## 3. The conversation

When the call is answered, `decideEngine()` picks the voice engine for the agent and records the choice (or the fallback reason) on the timeline. See [Voice Engines Compared](doc:providers/voice-engines).

### Pipeline turns

On the standard pipeline each caller utterance arrives as a webhook (`/webhooks/twilio/gather` or `/webhooks/plivo/input`) and runs one **agent turn** (`engine/agent-runtime.ts`):

1. The opening line includes the AI disclosure and, when recording, the recording disclosure.
2. The caller's words are appended to the call's conversation log.
3. **Retrieval**: the most relevant knowledge chunks are fetched (see below).
4. The LLM receives platform rules first, then the agent prompt, with knowledge and caller speech wrapped as untrusted data, and returns a reply plus an **action**.
5. The reply is spoken (ElevenLabs audio or the carrier voice) and the action is carried out.

| Action | Effect |
|---|---|
| `continue` | Keep talking |
| `end` | Say goodbye and hang up |
| `escalate` | Transfer to a human (number or `sip:` address) |
| `dnc` | Add the number to the do-not-call list and end |
| `book_appointment`, `check_availability`, `find_appointments`, `reschedule_appointment`, `cancel_appointment` | Run the conflict-checked scheduling service |
| `callback` | Record a callback request |

Flow agents run their graph node by node in `engine/flow-runtime.ts` and log each run in `flow_executions`. Realtime engines expose the same actions as function or client tools.

### Retrieval-augmented generation (RAG)

`engine/knowledge.ts` extracts text from files, URLs, pasted text and crawled websites, splits it into paragraph-aware chunks of about 900 characters with 150 characters of overlap, embeds them in batches and stores them in `knowledge_chunks` with a 1536-dimension pgvector embedding. At call time it searches by cosine distance (`<=>`), **filtered to the workspace and to the agent's selected sources**, and returns the top 4 chunks per turn by default. The call detail page shows which sources were used.

## 4. Post-call processing

`calls.finalize` (`engine/post-call.ts`) runs exactly once per call, guarded by `settled_at`:

:::steps
### Transcript
For answered calls the conversation log becomes a `transcripts` row.

### AI insights
The transcript is analysed (`engine/insights.ts`) into a summary, sentiment, lead score (0–100), lead temperature, qualified flag, disposition, keywords, next action and the agent's extraction fields. Hard actions taken in the call win: a do-not-call request always gives `do_not_call`, a booking `appointment_booked`. Without OpenAI, local heuristics produce the same fields.

### Credits
Charged per started billable minute (**Platform Settings → Credit pricing**). The reservation is settled against the real charge in the ledger, and provider usage and estimated cost are recorded.

### CRM
The contact's last-called time, lead stage, score and temperature are updated.

### Campaign and events
The recipient is completed or scheduled for retry, the campaign is completed when nobody is left, and `call.completed` or `call.failed` (plus `lead.qualified` when qualified) are emitted.
:::

Recordings arrive separately: the provider's recording callback queues `recordings.fetch`, which downloads the file into private storage with a retention date.

![Call detail](/docs/voxpilot/images/platform-call-detail.webp "The result in the workspace: transcript, knowledge used, AI insights, recording and timeline")

## The simulator

With no carrier configured, `simulator.run` and `simulator.step` jobs replay the same provider events (`ringing`, `in_progress`, final status) through `applyCallStatus()`, and a simulated caller talks to the real agent runtime. See [Call Simulator & Offline Mode](doc:providers/call-simulator).

## Related

- [Architecture & Job Queue](doc:api/architecture)
- [Campaigns](doc:admin/campaigns)
- [Calls, Transcripts & Recordings](doc:admin/calls)
- [Compliance & Do-Not-Call](doc:admin/compliance)
