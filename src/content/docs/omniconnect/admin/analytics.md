---
title: Analytics & Reports
description: Read inbox, WhatsApp call and cart recovery analytics in OmniConnect, filter by date range, operator, team or agent, export CSV files and e-mail reports on a schedule.
---

**Analytics** shows how fast your team answers chats, how many conversations it solves, how WhatsApp calls are handled and how many abandoned carts come back. It has three tabs: **Inbox** (`/analytics/inbox`, the default), **WhatsApp calls** (`/analytics/whatsapp-calls`) and **Cart recovery** (`/analytics/cart-recovery`). Opening **Analytics** in the sidebar lands on the Inbox tab.

Analytics opens for the **Owner**, **Administrator** and **Dashboard viewer** roles. A teammate who may only work on some channels sees only the chats of those channels in the inbox figures. For day-to-day numbers on one screen, see the [Dashboard](doc:admin/dashboard).

![Analytics](/docs/omniconnect/images/platform-analytics.webp "Analytics: date range, filters, KPI cards and trend charts")

## How the numbers are counted

The analytics work on **conversations as tickets**:

| Term | Meaning |
|---|---|
| **Opened** | Conversations created in the period |
| **Open / Pending** | Conversations currently open, or waiting on the customer |
| **Solved** | Conversations marked solved in the period, split into **solved by your team** and **solved by the bot** (solved without a member) |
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
| **Date range** | **Today**, **Last 7 days**, **Last 30 days** (default) or **Last 90 days**, ending today |
| **Operator** | **All operators** or one member |
| **Team** | **All teams** or one team |

Every card, chart and table on the page follows the filters.

### KPI cards

**Chats opened**, **Open now**, **Pending now**, **Solved**, **Solved by your team**, **Solved by the bot**, **Missed chats** (*Expired before anyone replied*), **Expired**, **Avg. first response** and **Avg. resolution time**.

### Charts

| Chart | Shows |
|---|---|
| **Conversations by day** | Opened, solved, pending and missed per day |
| **Status in this period** | Conversations by status |
| **Avg. first response (seconds)** | Average first response time per day |
| **Avg. resolution time (minutes)** | Average resolution time and the number of solved conversations per day |
| **Top tags** | How many conversations in the period carry each tag |

Under **Messages**, four more charts cover the messages themselves: **Sent and received** per day, **Sent: replies vs. campaigns** (replies against templates and campaigns), **Delivery status** and **Sent by conversation category**.

### Operator performance

One row per member who handled conversations in the period: **Operator**, **Open now**, **Assigned**, **Solved**, **Missed**, **Avg. first response** and **Avg. resolution**. Sort by any column, find someone with **Search operators**, and page through 10 at a time. Use it to balance workload and spot coaching needs.

## WhatsApp call analytics

**WhatsApp calls** covers calls made and received through [WhatsApp Calling](doc:admin/calling).

![WhatsApp call analytics](/docs/omniconnect/images/platform-analytics-calls.webp "WhatsApp call analytics: call KPIs, trends and agent performance")

- **Filters**: the same **Date range** (including **Today**) plus **Agent** (**All agents** or one member).
- **KPI cards**: **Calls**, **Incoming**, **Incoming answered**, **Missed**, **Outgoing attempted**, **Outgoing connected**, **Outgoing connection rate**, **Incoming missed rate**, **Avg. call length** and **Total talk time**.
- **Charts**: **Calls by day** (all calls, incoming answered, outgoing connected and missed), **Call length (seconds)** and **Connection and missed rates (%)**.
- **Agent performance**: **Agent**, **Calls**, **Answered**, **Missed**, **Outgoing connected** (with a progress bar), **Avg. length** and **Last call**. Sortable, searchable and paginated like the operator table.

## Cart recovery

**Cart recovery** shows *carts left in your Shopify checkout, and how many came back after a WhatsApp reminder*. It needs a connected Shopify store; until then the tab shows the Shopify connection card (*Abandoned carts come from a Shopify store. Connect yours to see what you win back.*). See [Abandoned Carts & Cart Recovery](doc:admin/abandoned-carts) for switching reminders on.

![Cart recovery analytics](/docs/omniconnect/images/platform-cart-recovery.webp "Cart recovery: abandoned carts, reminders, recovered carts and revenue")

- **Date range**: **Today**, **Last 7 days**, **Last 30 days** (default) or **Last 90 days**.
- **KPI cards**: **Abandoned carts** (with *Worth* and their total value), **Reminders sent**, **Recovered** and **Recovered revenue**, in the store's currency.
- **From cart to order** (*Share of all abandoned carts in this period*): **Got a reminder**, **Came back after a reminder** and **Ordered without one**, each with its share.
- **Latest carts**: the eight newest carts with the customer (or *Guest*), when, the total and the status. **All carts** opens **Commerce → Abandoned carts**.

The cart recovery tab has no CSV export and no scheduled report.

## Export

The **Inbox** and **WhatsApp calls** tabs have an export control in the header: pick what to export, then click **Export CSV**. The file follows the current date range and filters.

| Tab | Export types |
|---|---|
| **Inbox** | **Every conversation** (one row per conversation with the contact, team, operator, status, tags, opened, resolved and expired times, first response time and resolution time), **Operator performance** or **Summary** |
| **WhatsApp calls** | **Every call**, **Agent performance** or **Summary** |

Files are named after the type and period, for example `inbox-ticket-level-2026-11-10-to-2026-12-09.csv` or `whatsapp-calls-agent-performance-2026-11-10-to-2026-12-09.csv`.

:::note Plan features
Reading analytics is open on every plan. **Export CSV** needs the `advanced_analytics` feature and creating scheduled reports needs `scheduled_reports`. Both are included in the **Pro** and **Enterprise** plans and during the trial, but not in **Starter**; otherwise the API answers `403 PLAN_UPGRADE_REQUIRED` or `402 SUBSCRIPTION_REQUIRED` ([Billing, Plans & Limits](doc:admin/billing)).
:::

## Scheduled e-mail reports

OmniConnect can e-mail reports to anyone, including people who have no account in the workspace. There are two places to set them up. Both send at the time you choose (**At**, as HH:MM) in the timezone you choose.

### Weekly inbox and call reports

At the bottom of the **Inbox** and **WhatsApp calls** tabs, the **Scheduled reports** card lists that tab's weekly schedules, for example *Every Monday at 09:00* with its timezone, the recipients, the next send and the last send.

:::steps
### Add a schedule
Click **Schedule report** in the card.

### Fill in the form
| Field | What it does |
|---|---|
| **Send every** | The weekday to send on (default Monday) |
| **At** | The send time, HH:MM (default 09:00). The report covers the 7 days before the send date. |
| **Timezone** | The timezone of the send time. It starts as the workspace timezone (or your browser's). |
| **Send to** | One or more e-mail addresses; press <kbd>Enter</kbd> after each |
| **Active** | Paused schedules send nothing |

### Save
Click **Schedule**. Use the switch on a schedule to pause or resume it, the pencil to edit it and the bin to delete it.
:::

### Account reports

![Scheduled reports](/docs/omniconnect/images/platform-report-schedules.webp "Account report schedules with frequency, send time, recipients and status")

**Settings → Scheduled reports** (`/settings/reports`) e-mails a summary of the whole account: conversations, messages, contacts and campaigns. Click **New schedule** and fill in:

| Field | Options |
|---|---|
| **Send** | **Every day (covers yesterday)**, **Every week (covers the last 7 days)** or **Every month on the 1st (covers last month)** |
| **On** | The weekday, for weekly schedules |
| **At** | The send time, HH:MM (default 09:00) |
| **Timezone** | The timezone of the send time; it starts as the workspace timezone |
| **Recipients** | E-mail addresses; press <kbd>Enter</kbd> after each |
| **Active** | On or paused |

The list shows each schedule's **Frequency**, when it **Sends** (for example *Mondays at 09:00*), **Timezone**, **Recipients**, **Next send** and **Status** (*Active* or *Paused*). You can have one schedule per frequency (and per weekday for weekly ones).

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
- [Abandoned Carts & Cart Recovery](doc:admin/abandoned-carts) The reminders behind the cart recovery figures.
- [Team, Teams & Roles](doc:admin/team-roles) Give someone the Dashboard viewer role.
:::
