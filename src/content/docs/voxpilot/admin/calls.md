---
title: Calls, Transcripts & Recordings
description: Every inbound, outbound and widget conversation: call statuses and dispositions, filters, transcripts, AI insights, extracted fields, secure recording playback, legal hold and exports.
---

**Calls** (**Engage → Calls**, `/app/calls`) lists every phone call and website widget conversation with its outcome, AI summary, transcript and recording. The page title is **Calls & Conversations**. Access is controlled by four permissions:

| Permission | Allows |
|---|---|
| `calls.view` | See the call list and call details |
| `calls.transcripts` | Read transcripts and AI summaries, and **Export PDF** |
| `calls.recordings` | Play recordings |
| `calls.export` | **Export CSV** of the call list |

Owners, Admins and Campaign Managers have all four. Agent Builders and Analysts can read transcripts but not play recordings.

![Calls](/docs/voxpilot/images/platform-calls.webp "Calls & Conversations: All calls, With recordings, Transcribed and Live now tabs, filters, status, insights and summary")

## The call list

Tabs: **All calls**, **With recordings**, **Transcribed** and **Live now** (calls in progress, updated in real time).

- **Search** contact, number, transcript or summary.
- **Filters**: status, direction (**Outbound**, **Inbound**), sentiment (**Positive**, **Neutral**, **Negative**), temperature (**Hot**, **Warm**, **Cold**), channel (**Phone**, **Website widget**, **SIP**), campaign, agent and a date range.
- **Columns**: Contact, Campaign / Agent, Status, Duration, Insights (temperature and score), Summary and When. Badges mark **Test** calls, **Simulated** calls (the [call simulator](doc:providers/call-simulator)) and a microphone icon when a recording is available.
- **Export CSV** downloads the filtered list.

## Call statuses

| Status | Meaning |
|---|---|
| `queued` | Created, not yet sent to the provider. Calls stuck here for 10 minutes are marked failed. |
| `initiated` | Sent to the provider |
| `ringing` | The phone is ringing |
| `in_progress` | Connected and talking |
| `completed` | Ended normally |
| `busy` | The line was busy |
| `no_answer` | Nobody answered |
| `failed` | Could not connect; the reason and code are shown on the call |
| `canceled` | Cancelled before connecting |

Calls with no final status from the provider for two hours are marked failed ("No final status received from provider").

## Dispositions

The **disposition** is the outcome of the conversation. The AI sets it from the transcript after the call, unless the call already ended with one (for example a transfer or a do-not-call request).

| Disposition | Label | What follows automatically |
|---|---|---|
| `qualified` | Qualified | Lead moves to Qualified |
| `appointment_booked` | Appointment booked | Lead moves to Appointment; appointment confirmed or created |
| `callback_requested` | Callback requested | A callback task is created |
| `interested` | Interested | Lead at least Contacted |
| `not_interested` | Not interested | Lead moves to Lost if it was New or Contacted |
| `voicemail` | Voicemail | Retried if the campaign retries on voicemail; no AI analysis |
| `wrong_number` | Wrong number | |
| `do_not_call` | Do not call | Number added to the do-not-call list; consent set to revoked |
| `escalated` | Escalated to human | A personal follow-up task is created |
| `no_answer` / `busy` / `failed` | No answer / Busy / Failed | Retried according to the campaign's retry policy |
| `completed` | Completed | Answered call with no specific outcome |

See [Leads & CRM Pipeline](doc:admin/leads-crm) for the stage rules and [Campaigns](doc:admin/campaigns#retry-policy) for retries.

## The call detail page

Click a call to open `/app/calls/:id`. The header shows the contact, status, disposition, channel, voice engine (when not the standard pipeline) and **Simulated call** / **Test call** badges, with **View contact** and **Export PDF**. A summary bar shows **Duration** (and billable time), **Campaign**, **Agent**, **Credits charged**, **Provider cost (est.)** and **Provider** (or **Channel** for widget conversations). Failed calls show the failure reason and code; live calls update every few seconds.

![Call detail](/docs/voxpilot/images/platform-call-detail.webp "A call with transcript, recording, AI insights and timeline")

### Transcript

A speaker-labelled conversation (agent and caller) with timestamps, and the transcript source and language. While the call is live it updates every 3 seconds. Click a timestamp to play the recording from that point. Without `calls.transcripts` you see **Transcript access restricted**.

### AI insights

Marked **AI-generated — verify before acting**:

- the **lead score** (0–100) gauge, the **Hot / Warm / Cold lead** badge and **Qualified** or **Not qualified**;
- **Sentiment** (positive, neutral or negative) with its score;
- a short **summary** and the **Next** recommended action;
- **Keywords** (click one to find other calls that mention it);
- **Extracted fields**: the agent's data extraction fields, or *Not mentioned*.

Insights run on answered calls (not voicemail). With an OpenAI key they use the agent's language model; otherwise VoxPilot's offline heuristics.

### Recording

Recordings exist only when recording was on for the call (campaign **Record calls**, workspace recording policy). The recording disclosure from [Compliance](doc:admin/compliance) is played first.

:::steps
### Click Load recording
A short-lived secure link is generated, and the access is audited.

### Play it
The player shows when the link expires ("Access is time-limited (expires …) and audited").
:::

The card shows the length and **retained until** date. Recordings are deleted automatically when the retention period ends (90 days by default) unless a **Legal hold** is on. Transcripts have their own retention (365 days by default). Both are set under **Settings → Recording & retention** ([Workspace Settings & Storage](doc:admin/settings)). Users with `compliance.manage` see the **Legal hold** switch; changes are recorded. Simulator calls get a placeholder tone track that follows the transcript timing and show **Simulated audio**.

:::note Widget conversations
Website widget conversations store no audio. Speech is transcribed in the visitor's browser and the transcript is the record. See [Website Voice Widget](doc:admin/website-widget).
:::

### Timeline

**Call timeline** lists provider events (ringing, in progress, completed and so on) with **Started**, **Answered** and **Ended** times.

## Billing of calls

Credits are reserved when a call starts (for the maximum duration) and settled after it ends: by default 1 credit per started minute of answered talk time. Unanswered calls cost nothing. See [Billing, Plans & Credits](doc:admin/billing-credits).

## Related

- [Analytics & Reports](doc:admin/analytics)
- [Outgoing Webhooks & Events](doc:api/webhooks-events) (`call.completed`, `call.failed`, `lead.qualified`)
- [Call Simulator & Offline Mode](doc:providers/call-simulator)
