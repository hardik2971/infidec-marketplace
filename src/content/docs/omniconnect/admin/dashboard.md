---
title: Dashboard
description: Read the OmniConnect dashboard: the live inbox card, the four KPI cards, message volume, latest activity, campaign performance and quick-start links.
---

The **Dashboard** (`/dashboard`) is the home page of the Customer Platform. It answers three questions at a glance: how busy the inbox is right now, how your WhatsApp channel performed recently, and how your latest broadcasts did.

The dashboard opens for the **Owner**, **Administrator** and **Dashboard viewer** roles. Other roles land on their own module after sign-in (operators on the Team inbox, broadcast managers on Campaigns, and so on). For deeper reports use [Analytics & Reports](doc:admin/analytics).

![Dashboard](/docs/omniconnect/images/platform-dashboard.webp "The dashboard: live inbox card, KPI cards, message volume and latest activity")

## Page header

The title greets you by first name (*Good morning*, *Good afternoon* or *Good evening*, from your device's clock) with the line *Here's how your WhatsApp channel is doing.* On the right:

- **Date range** tabs: **7 days**, **30 days** and **90 days** (7 days is selected when the page opens). The range sets how many days the [message volume](#message-volume) chart covers; the live card and the KPI cards keep their own fixed periods.
- **New campaign** opens the [campaign wizard](doc:admin/campaigns).

## Live in your inbox

The dark card on the left is a live view of the team inbox.

| Figure | Meaning |
|---|---|
| **open conversations** (large number) | Conversations still waiting on your team: those in the *Open* or *Pending* status |
| **waiting for an agent** | Of those, the ones assigned to neither a member nor a team |
| **handled by chatbots** | Conversations a chatbot resolved on its own in the last 24 hours (closed without a team member) |

**Open team inbox** jumps to the [Team Inbox](doc:admin/team-inbox).

## KPI cards

Four cards sit next to the live card. Each shows a value, a small change indicator and a hint line.

| Card | Value | Change shown |
|---|---|---|
| **Contacts** | Total contacts in the workspace | % change in new contacts this month vs last month. The hint shows **+N today** when contacts were added in the last 24 hours, otherwise *vs last month*. |
| **Messages sent** | Outbound messages sent this week (Monday to now) | % change vs last week |
| **Response rate** | Share of your outbound messages that got a customer reply afterwards in the same conversation | Difference in percentage points vs last week |
| **Avg. first reply** | Average time between an outbound message sent in the last 24 hours and the customer's next reply | The hint shows how many campaigns are sending right now (**N live campaigns**) |

Week and month boundaries are calculated in the workspace's time zone (set in **Settings**), so "this week" always starts on Monday at 00:00 local time.

:::tip Reading the response rate
A high response rate means customers engage with what you send. Broadcasts to cold audiences usually lower it; quick, personal replies in the inbox raise it.
:::

## Message volume

The **Message volume** chart (*Sent and received each day, last 7 days*, or 30 or 90 with the other range tabs) plots two series per day: **Sent** (outbound) and **Received** (inbound). Days run in the workspace's time zone and include today; days without messages show as zero, so the line has no gaps. Hover a day to see both counts.

## Latest activity

**Latest activity** lists up to six contacts with the most recent messages, newest first. Each row shows the contact's name (or number), the message preview, an arrow for direction (incoming or outgoing) and how long ago it happened. Click a row to open that conversation in the inbox; **Inbox** opens the inbox itself.

When there are no messages yet the card shows *No messages yet. Conversations will show up here as customers write in.*

## Campaign performance

*Your most recent broadcasts* lists the last four campaigns (most recently published first). Each row shows:

| Column | Meaning |
|---|---|
| Name and status | Campaign name and its status badge (draft, scheduled, sending, sent…) |
| Progress bar | The campaign's open (read) rate |
| **Sent** | Messages sent |
| **Opened** | Read messages ÷ sent messages |
| **Replied** | Recipients who wrote back after the campaign reached them ÷ sent messages |

Click a row to open the [campaign report](doc:admin/campaigns#campaign-details). **All campaigns** opens the campaign list. With no campaigns yet, the card offers **Create a campaign**.

## Quick start

Three shortcut tiles sit at the bottom of the page:

| Tile | Opens |
|---|---|
| **Import contacts** | *Bring in a CSV and tag people as they land.* [Import & Export Contacts](doc:admin/contact-import) |
| **Write a template** | *Get a message approved by Meta for broadcasts.* [Message Templates](doc:admin/message-templates) |
| **Build a chatbot** | *Answer the common questions without an agent.* [Chatbots & Chatbot Builder](doc:admin/chatbots) |

## Search and shortcuts

The search box in the top bar (**Search pages and actions**, or <kbd>Ctrl</kbd> + <kbd>K</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd>) opens the command palette. Type to jump to any page you can open, or run an action such as **Create a campaign**, **Create a message template**, **Add contacts**, **Build a chatbot** or switching between light and dark mode. Use <kbd>↑</kbd> <kbd>↓</kbd> and <kbd>Enter</kbd> to choose, <kbd>Esc</kbd> to close.

:::note Demo workspace
In the live demo no WhatsApp number is connected, so the counters reflect the sample data only and nothing is sent.
:::

## Related

:::cards
- [Team Inbox](doc:admin/team-inbox) Work the open and unassigned conversations.
- [Broadcast Campaigns](doc:admin/campaigns) Create and track campaigns.
- [Analytics & Reports](doc:admin/analytics) Inbox, operator and call analytics with e-mail reports.
- [Sign Up, Sign In & Onboarding](doc:admin/getting-started) Get your workspace ready.
:::
