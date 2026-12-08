---
title: Analytics & Reports
description: Read inbox and WhatsApp call analytics in OmniConnect, filter by period, operator and team, export CSV files and e-mail reports to your team on a schedule.
---

**Analytics** shows how fast your team answers chats, how many conversations it solves, and how WhatsApp calls are handled. It has two tabs: **Inbox** (`/analytics/inbox`, the default) and **WhatsApp calls** (`/analytics/whatsapp-calls`). Opening **Analytics** in the sidebar lands on the Inbox tab.

Analytics opens for the **Owner**, **Administrator** and **Dashboard viewer** roles. For day-to-day numbers on one screen, see the [Dashboard](doc:admin/dashboard).

![Analytics](/docs/omniconnect/images/platform-analytics.webp "Analytics: period tabs, filters, KPI cards and trend charts")

## How the numbers are counted

The analytics work on **conversations as tickets**:

| Term | Meaning |
|---|---|
| **Opened** | Conversations created in the period |
| **Open / Pending** | Conversations currently open, or waiting on the customer |
| **Solved** | Conversations marked solved in the period, split into **solved by operator** and **solved by bot** (solved without a member) |
| **Expired** | Conversations that expired in the period, that is, their 24-hour customer service window closed |
| **Missed chats** | Expired conversations that never got a first reply |
| **First response time** | Time from the customer's first message to the first reply by a member |
| **Resolution time** | Time from opening to solving |

Times are averaged over the conversations in the period and shown as durations (for example *4m 12s*). Days are grouped in the workspace's timezone.

## Inbox analytics

![Inbox analytics](/docs/omniconnect/images/platform-analytics-inbox.webp "Inbox analytics: KPIs, charts and the operator performance table")

### Filters

| Filter | Options |
|---|---|
| Period | **7 days**, **30 days** (default) or **90 days**, ending today |
| **Operator** | **All operators** or one member |
| **Team** | **All teams** or one team |

Every card, chart and table on the page follows the filters.

### KPI cards

Open tickets, Pending tickets, Solved tickets, Solved by bot, Solved by operator, Opened tickets, Expired tickets, Missed chats, Average first response time and Average resolution time.

### Charts

| Chart | Shows |
|---|---|
| **Ticket status trend** | Per day: opened, pending, solved (by operator and by bot), expired and missed |
| **Ticket duration trend** | Per day: average resolution time in minutes and the number of solved tickets |
| **Frt trend** | Average first response time per day |
| **Resolution trend** | Average resolution time per day |
| **Tag counts** | How many conversations in the period carry each tag |

### Operator performance

One row per member who handled conversations in the period: **Operator**, **Conversations**, **Messages sent**, **Solved**, **Avg. first response** and **Avg. resolution**. Use it to balance workload and spot coaching needs.

### Messages

A paginated list of messages in the period with **Contact**, **Direction** (*Received* or *Sent*), **Type**, **Message**, **Sent by**, **Status** and **When**. **Search messages** finds a message by its text.

## WhatsApp call analytics

**WhatsApp calls** covers calls made and received through [WhatsApp Calling](doc:admin/calling).

![WhatsApp call analytics](/docs/omniconnect/images/platform-analytics-calls.webp "WhatsApp call analytics: call KPIs, trends and agent performance")

- **Filters**: the same period tabs plus **Agent** (**All agents** or one member).
- **KPI cards**: Total call volume, Outbound attempted calls, Outbound connected calls, Inbound answered calls, Total inbound calls, Missed calls, Average call duration, Total call duration, Outbound connection rate and Inbound missed rate.
- **Charts**: **Call volume trend** (total, inbound answered, outbound attempted and connected, missed per day), **Duration trend** (average and total call length) and **Connection rate trend**.
- **Agent performance**: **Agent**, **Calls**, **Answered**, **Missed**, **Answer rate** (with a progress bar) and **Avg. length**.

## Export

Both tabs have an **Export** button in the header. It downloads a CSV of the current period and filters, named for example `inbox-analytics-2026-11-08-2026-12-08.csv`. The inbox export is ticket-level: one row per conversation with the contact, team, operator, ticket status, tags, opened, resolved and expired times, first response time and resolution time.

:::note Plan features
Reading analytics is open on every plan. **Export** needs the `advanced_analytics` feature and creating scheduled reports needs `scheduled_reports`. Both are included during the trial and on the paid plan; otherwise the API answers `403 PLAN_UPGRADE_REQUIRED` or `402 SUBSCRIPTION_REQUIRED` ([Billing, Plans & Limits](doc:admin/billing)).
:::

## Scheduled e-mail reports

OmniConnect can e-mail reports to anyone, including people who have no account in the workspace. There are two places to set them up.

### Inbox and call reports

At the bottom of each Analytics tab, the **Scheduled reports** card lists that tab's schedules with their frequency, recipients and next run.

:::steps
### Add a schedule
Click **Schedule a report** in the card.

### Fill in the form
| Field | What it does |
|---|---|
| **Report name** | For example *Weekly team summary* |
| **How often** | **Every day**, **Every week** or **Every month** |
| **Format** | **CSV**, **Excel** or **PDF** |
| **Send to** | One or more e-mail addresses; press <kbd>Enter</kbd> after each |
| **Active** | Paused schedules send nothing |

### Save
Click **Schedule**. Use the switch on a schedule to pause or resume it, the pencil to edit it and the bin to delete it.
:::

### Account reports

**Settings → Scheduled reports** (`/settings/reports`) e-mails a summary of the whole account.

| Field | Options |
|---|---|
| **Name** | For example *Weekly summary for leadership* |
| **Report** | **Account overview**, **Inbox performance**, **Campaign results** or **WhatsApp calls** |
| **Frequency** | **Daily**, **Weekly (Mondays)** or **Monthly (1st)** |
| **Active** | On or paused |
| **Recipients** | E-mail addresses |

The list shows each schedule's **Report**, **Frequency**, **Recipients** and **Status** (*Active* or *Paused*).

:::warning Reports need the scheduler and SMTP
Due reports are sent by the `analytics:dispatch-due-reports` command, which the Laravel scheduler runs every minute. If the cron line for the scheduler is missing, or SMTP is not configured, no report is sent. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) and [E-mail (SMTP)](doc:providers/email-smtp).
:::

## Analytics through the API

The same inbox and call analytics are available to your own systems through the public API with an `analytics:read` token, for example `GET /api/v1/public/analytics/inbox/overview` and `GET /api/v1/public/analytics/whatsapp-calls/agent-performance`. See [API Access & Tokens](doc:admin/api-access).

## Related

:::cards
- [Dashboard](doc:admin/dashboard) Live inbox card, KPIs and message volume.
- [Team Inbox](doc:admin/team-inbox) Where the conversations behind these numbers are handled.
- [WhatsApp Calling](doc:admin/calling) Make and receive WhatsApp calls in the browser.
- [Team, Teams & Roles](doc:admin/team-roles) Give someone the Dashboard viewer role.
:::
