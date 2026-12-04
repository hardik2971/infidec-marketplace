---
title: Campaigns
description: Run outbound calling campaigns: the four-step wizard, goals, audiences, calling windows, concurrency, retries with backoff, pre-launch checks, statuses and the live monitor.
---

A **campaign** calls a list of contacts with one AI agent, inside a calling window you choose, with concurrency limits, retries and compliance gates. Campaigns live under **Engage → Campaigns** (`/app/campaigns`). Viewing needs `campaigns.view`; creating and running needs `campaigns.manage` (Owner, Admin and Campaign Manager).

![Campaigns](/docs/voxpilot/images/platform-campaigns.webp "Campaigns: KPI cards, status filters, search and campaign cards with progress, calls, connection rate, qualified and booked")

The list shows four KPIs (**Active campaigns**, **Calls placed**, **Connection rate**, **Appointments booked**), a status filter (**All**, **Running**, **Scheduled**, **Paused**, **Drafts**, **Completed**, **Cancelled**) and a search box. Each card shows progress, calls, connect rate, qualified leads and bookings, with **Pause**, **Resume**, **Launch…** and **Duplicate** in its menu. The list refreshes every few seconds while a campaign is running.

## Campaign statuses

| Status | Meaning |
|---|---|
| `draft` | Created but not launched. It can be edited, validated, launched or deleted. |
| `scheduled` | Launched with a future **Start**; it starts by itself at that time |
| `running` | Launched. Calls are placed whenever the calling window is open. |
| `paused` | Stopped manually or automatically. The reason is shown (for example insufficient credits, or the workspace is not active). **Resume** continues. |
| `completed` | Every recipient reached a final state |
| `cancelled` | Stopped for good. Pending contacts are cancelled; calls in progress finish normally. Cannot be undone. |

The status list in `packages/shared` also defines `queued` and `failed`, but the built-in scheduler moves campaigns only between the statuses above.

## Creating a campaign (the wizard)

**New campaign** (`/app/campaigns/new`) sets up an outbound campaign in four steps. Nothing is dialled until you launch.

![New campaign](/docs/voxpilot/images/platform-campaign-new.webp "Step 1 of the campaign wizard: name, goal, agent and type")

:::steps
### Basics
Enter the **Campaign name** and an internal **Description**. Pick a **Goal**: Lead Qualification, Appointment Setting, Sales Outreach, Survey & Feedback, Customer Support or Reminders & Confirmations. Choose the **AI agent** (any non-inbound, non-archived agent; campaigns call with the agent's latest published version) and the **Campaign type**: **Outbound calling** or **Scheduled callbacks**. An unpublished agent can be saved as a draft but cannot launch.

### Audience
Choose **By tags**, **By lead stage**, **Pick contacts** (search and tick, or **Select page** to add every contact with granted consent on the page) or **All contacts**. The counter shows how many contacts are selected. Ineligible contacts are skipped automatically at launch and again before each dial.

### Schedule & limits
Set the calling window, throughput and retry policy (tables below). **Create draft & check** saves the campaign as a draft and runs the pre-launch checks.

### Review & launch
Review the **Summary** and **Pre-launch checks**: recipients, eligible contacts, estimated credits and any errors or warnings. **Launch now** (or **Schedule** when a start time is set) confirms and starts. **Save draft** keeps it for later.
:::

### Schedule

| Field | Default | Notes |
|---|---|---|
| **Campaign timezone** | Workspace timezone | The calling window and weekdays use this timezone |
| **Start** | Empty | Leave empty to start on launch; a future time makes the campaign `scheduled` |
| **End** | Empty | Optional. After it passes, remaining contacts are skipped. |
| **Calling days** | Mon–Fri | Any of Mon–Sun |
| **Window start / Window end** | 09:00 / 18:00 | Calls are placed only inside this window |

Contacts are also limited to your workspace's permitted local calling hours in their own timezone (set in [Compliance](doc:admin/compliance), 09:00–20:00 by default). A contact outside those hours is retried 30 minutes later.

### Throughput and calls

| Field | Default | Range | Notes |
|---|---|---|---|
| **Max concurrent calls** | 3 | 1–100 | Also capped by your plan, the per-number limit and the platform-wide limit |
| **Max call duration (seconds)** | 300 | 30–3600 | Credits are reserved for this length per call |
| **Caller ID** | Platform default number | | Or one of your [phone numbers](doc:admin/phone-numbers) |
| **Record calls** | On | | A recording disclosure is played first. Audio is never stored when recording is off. |

### Retry policy

| Field | Default | Range |
|---|---|---|
| **Max attempts per contact** | 3 | 1–10 |
| **First retry delay (minutes)** | 60 | 1–10080 |
| **Backoff multiplier** | 2 | 1–5 (2 = the delay doubles each retry) |
| **Retry when the outcome is** | No answer, Busy, Failed | Also **Voicemail** |

The delay before attempt *n + 1* is the first retry delay × multiplier^(*n* − 1). With the defaults: 60 minutes, then 120 minutes.

## Pre-launch checks

**Validate** (on drafts and scheduled campaigns) and the wizard's last step run the same checks.

| Check | Result |
|---|---|
| No agent, agent inactive or agent never published | Error |
| Agent has unpublished changes | Warning; the campaign uses the published version |
| No caller ID selected | Warning; the platform default number is used |
| No recipients, or none eligible | Error |
| Fewer credits than one call's reserve | Error |
| Estimated usage exceeds your balance | Warning; the campaign pauses when credits run out |

Contacts are **skipped** (and listed under **Will be skipped**) when the contact is archived, the number is on the do-not-call list, consent was denied or revoked, consent is missing or unknown while the workspace requires consent, or the destination country is not enabled. Outbound calling is also blocked until compliance setup is complete. See [Compliance & Do-Not-Call](doc:admin/compliance).

## The campaign page

The header shows the goal, agent and version, caller ID and calling window, with **Validate**, **Launch**, **Pause**, **Resume**, **Duplicate**, **Cancel** and (for drafts) delete, depending on the status. Four KPIs show **Calls placed**, **Connection rate**, **Qualified leads** and **Appointments**, followed by **Campaign progress**.

![Campaign live monitor](/docs/voxpilot/images/platform-campaign-live.webp "A campaign's Live monitor with KPIs, progress and recently finished calls")

| Tab | Contents |
|---|---|
| **Live monitor** | Calls dialling, ringing and talking right now (refreshing every 3 seconds) and **Recently finished** calls |
| **Analytics** | Calls over time, outcomes, sentiment, lead temperature and attempts per contact |
| **Recipients** | Every contact with status, attempts, last outcome, next attempt and **View call**. **Add recipients** by tag or lead stage. |
| **Activity** | The immutable event log of lifecycle changes |
| **Settings** | The schedule and limits form. Changes apply to the next dials; completed and cancelled campaigns are locked. |

![Campaign analytics](/docs/voxpilot/images/platform-campaign-analytics.webp "The Analytics tab of a campaign")

### Recipient statuses

| Status | Meaning |
|---|---|
| `pending` | Waiting to be dialled |
| `queued` | Claimed for the next dial |
| `in_progress` | On a call |
| `retry_scheduled` | Will be dialled again at **Next attempt** |
| `completed` | Reached a final answered outcome |
| `failed` | Not reached after the allowed attempts |
| `skipped` | Ineligible, or the campaign end date passed |
| `cancelled` | The campaign was cancelled |

After each call, the outcome becomes the recipient's **Last outcome** and updates the contact's lead stage. See [dispositions](doc:admin/calls#dispositions).

## On the mobile app

The mobile app can create campaigns too (**Campaigns → New campaign**) with the essentials: name, goal, agent, caller number, recipients (all, by tag or by lead stage), calling days and hours, concurrency and recording, then **Create and start** or **Save as draft**. See [App Features Tour](doc:app/features-tour#create-a-new-campaign).

## Related

- [Contacts & Import](doc:admin/contacts)
- [Billing, Plans & Credits](doc:admin/billing-credits)
- [Analytics & Reports](doc:admin/analytics)
