---
title: Analytics & Reports
description: Read call volume, connection and qualified rates, sentiment, lead temperature, campaign and agent performance, top keywords and the best time to call, and export CSV or PDF reports.
---

**Analytics** (`/app/analytics`, under **Insights** in the sidebar) shows how your calls perform and what they cost in credits. Everything on the page comes from the same call log you see in [Calls](doc:admin/calls); test calls are excluded. You need the `analytics.view` permission (Owner, Admin, Campaign Manager, Analyst and Read-only have it; see [Team, Roles & Permissions](doc:admin/team-roles)).

![Analytics](/docs/voxpilot/images/platform-analytics.webp "Analytics: 7 / 30 / 90 days, Export CSV, Export PDF, six KPI cards, call volume and call outcomes")

## Period and time zone

Use the **7 days / 30 days / 90 days** switch at the top right. Every number is compared with the **previous period of the same length**, so "30 days" compares the last 30 days with the 30 days before.

Daily buckets use the **workspace time zone** from [Settings → Workspace](doc:admin/settings#workspace). The page subtitle shows the exact date range and the time zone in use.

## KPI cards

| Card | What it shows | Hint under the value |
|---|---|---|
| **Calls attempted** | Calls handed to the telephony provider | Change vs previous period |
| **Connection rate** | Connected ÷ attempted | Number of connected calls |
| **Qualified rate** | AI-qualified calls ÷ connected calls | Number of qualified calls |
| **Appointments** | Appointments booked in the period | Upcoming appointments |
| **Avg talk time** | Mean talk time of connected calls | Total minutes |
| **Credits consumed** | Platform credits used (ledger "consume" entries) | Estimated provider cost |

Green and red arrows show the change against the previous period. For **Credits consumed** the colours are inverted: using fewer credits is shown as good.

## Charts and tables

- **Call volume & outcomes**: attempted, connected and qualified calls per day.
- **Call outcomes**: the disposition of every attempted call (for example *Interested*, *Callback requested*, *No answer*, *Busy*). Negative and unreachable outcomes are greyed.
- **Caller sentiment**: positive, neutral and negative, as detected by the AI on connected calls.
- **Lead temperature**: hot, warm and cold leads, based on each agent's qualification thresholds ([AI Agents](doc:admin/ai-agents)).
- **Campaign performance**: calls, connection rate, qualified leads and appointments per campaign. Click a campaign to open it.
- **Agent performance**: connected calls per agent with the average lead score and average talk time.
- **Best time to call**: a weekday × hour heatmap of the connection rate in the workspace time zone. Darker cells connect more often; hover a cell for the exact numbers. Use it to set campaign calling windows ([Campaigns](doc:admin/campaigns)).

![Campaign analytics](/docs/voxpilot/images/platform-campaign-analytics.webp "Per-campaign analytics on a campaign's detail page")

## Top keywords

The **Top keywords** card lists the topics callers talked about most, such as "tax credit" or "financing". Keywords are extracted automatically from every analysed conversation:

- With OpenAI connected, the post-call analysis returns 3–8 short topic phrases per call.
- Without OpenAI, an offline extractor picks the most significant words and two-word phrases. Contact names are left out.

The card has two views:

- A **keyword cloud**, where bigger chips are mentioned more often.
- A **ranked list** of the top 10, with the number of conversations, the share of analysed calls and the change against the previous period (**new** when a keyword did not appear before).

Filter by channel with **All**, **Phone** or **Widget** (website voice widget conversations, see [Website Voice Widget](doc:admin/website-widget)). Click any keyword to open **Calls** filtered to the conversations that mention it.

## Metric definitions

Expand **Metric definitions** at the bottom of the page for the exact formulas. The main ones:

| Metric | Definition |
|---|---|
| Attempted | Calls handed to the telephony provider (excludes test calls) |
| Connected | Attempted calls answered by a person or machine |
| Completed | Connected calls that ended normally |
| Failed | Attempted calls that ended busy, no-answer, failed or canceled |
| Connection rate | Connected ÷ attempted. Busy and no-answer count in the denominator |
| Completion rate | Completed ÷ connected |
| Qualified rate | Calls the AI marked as qualified ÷ connected calls |
| Credits consumed | Platform credits consumed in the period. Separate from provider costs |
| Provider cost | Estimated telephony, voice and LLM cost. Informational only; providers bill you directly |

:::note AI insights are estimates
Sentiment, lead temperature, qualification and keywords come from AI analysis of the transcript. Check important leads in the transcript before acting on them.
:::

## Exports and PDF reports

| Button / place | File | Contents |
|---|---|---|
| **Export CSV** (Analytics) | `analytics-<days>d.csv` | The analytics data for the selected period |
| **Export PDF** (Analytics) | `analytics-<days>d.pdf` | The full analytics report |
| PDF button on a call ([Calls](doc:admin/calls)) | `call-<id>.pdf` | Call details, AI insights and transcript |
| API only: `GET /api/v1/reports/campaigns/<id>.pdf` | `<id>.pdf` | Campaign results |

The **analytics PDF** is an A4 report with your workspace name and these sections:

1. KPI tiles: calls attempted, connection rate, qualified rate, appointments, connected, avg talk time, credits consumed and upcoming appointments, each compared with the previous period.
2. Daily call volume (attempted vs connected).
3. Call outcomes.
4. Sentiment, lead temperature and channels.
5. Campaign performance and agent performance tables.
6. Top keywords.
7. A short note with the metric definitions.

PDF reports are part of the **PDF Reports** plugin. If the Super Admin switches it off in [Plugins](doc:superadmin/plugins), the PDF downloads stop working. The analytics PDF needs `analytics.view`. Call PDFs need both `calls.view` and `calls.transcripts`, and campaign PDFs need `campaigns.view`.

:::tip Reports through the API
API keys with the `analytics:read` scope can read the same dashboard metrics. See [REST API & API Keys](doc:api/rest-api).
:::

## Related

- [Calls, Transcripts & Recordings](doc:admin/calls)
- [Campaigns](doc:admin/campaigns)
- [Dashboard](doc:admin/dashboard)
- [Billing, Plans & Credits](doc:admin/billing-credits)
