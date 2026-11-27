---
title: App Features Tour
description: A screen-by-screen tour of the VoxPilot mobile app, from the Home dashboard, calls, leads and campaigns tabs to agents, contacts, WhatsApp, analytics and more.
---

The mobile app puts the daily work of a VoxPilot workspace in your pocket: watching calls, following up hot leads and running campaigns. It reads and writes the same data as the [web workspace](doc:admin/overview), so changes appear on both straight away.

Building agents, flows and forms, importing contacts, buying numbers or credits and changing settings stay on the website. The app links to the website for those, or says so on the relevant screen.

## Navigation

The bottom navigation bar has five tabs (`lib/features/shell/home_shell.dart`):

| Tab | What it shows |
|---|---|
| **Home** | Dashboard: credits, live calls, KPIs, charts, campaigns, appointments, recent calls |
| **Calls** | Call history with search and filters, call details |
| **Leads** | The CRM pipeline, appointments and follow-up tasks |
| **Campaigns** | Campaign list, progress and controls |
| **More** | Every other module, profile and sign out |

Tabs keep their scroll position when you switch between them. The Android back button returns to **Home** before it closes the app. Screens and buttons only appear when the user's role allows them ([Sign-in & Sessions](doc:app/authentication#roles-and-permissions)).

## Home

![Home](/docs/voxpilot/images/app-dashboard.webp "Home: greeting, credits and plan, live calls")
![Home scrolled](/docs/voxpilot/images/app-dashboard-scrolled.webp "KPIs, call performance chart and campaigns")

- A greeting header with the workspace's **credit balance** (highlighted when it falls below the low-credit threshold) and the **plan** name.
- **On the phone now**: calls in progress, refreshed live.
- **Last 7 days** or **30 days**: **Total calls**, **Qualified leads**, **Connection rate** and **Appointments**, each with the change against the previous period.
- **Call performance**: attempted versus connected calls per day, with total talk time.
- **Campaigns**, **Upcoming appointments** and **Recent calls**, each with **See all**.

Pull down to refresh any screen.

## Calls

![Calls](/docs/voxpilot/images/app-calls.webp "Call history with filters")
![Call details](/docs/voxpilot/images/app-call-detail.webp "Call details with AI insights")
![Transcript](/docs/voxpilot/images/app-call-detail-transcript.webp "Transcript and recording")

Search by name, number or transcript text, and filter by **All**, **Qualified**, **Booked**, **Callbacks**, **Inbound**, **Website** (calls from the [website widget](doc:admin/website-widget)) and **Missed**.

**Call details** shows the outcome, lead score, AI insights (summary, sentiment and extracted data), **Details**, the **Transcript**, the **Knowledge used** by the agent, the **Timeline** of call events and a recording player with 1×, 1.5× and 2× speed. While a call is live, the transcript updates as the conversation happens and users with campaign rights can **End** the call. Roles without transcript access see *Your role can't view transcripts.* See [Calls, Transcripts & Recordings](doc:admin/calls).

## Leads

![Leads](/docs/voxpilot/images/app-leads.webp "Pipeline with Hot, Warm and Cold filters")

Three views: **Pipeline**, **Appointments** and **Tasks**. The pipeline groups leads by stage, with **Hot**, **Warm** and **Cold** cards that act as filters. **Move stage** moves a lead to another pipeline stage. Tasks created by agents (callbacks, follow-ups) can be ticked off. See [Leads & CRM Pipeline](doc:admin/leads-crm) and [Appointments & Tasks](doc:admin/appointments).

## Campaigns

![Campaigns](/docs/voxpilot/images/app-campaigns.webp "Campaign list")
![Campaign detail](/docs/voxpilot/images/app-campaign-detail.webp "Progress, live calls and controls")

The list can be searched and filtered by status. The detail screen shows progress, **On the phone now**, **Latest results**, the **Setup** (agent, caller ID, calling window, retries, concurrency, recording) and **Activity**. Depending on the status, users with campaign rights can **Start**, **Pause**, **Resume** or **Cancel campaign**. New campaigns are created on the website ([Campaigns](doc:admin/campaigns)).

## More

![More](/docs/voxpilot/images/app-more.webp "More: profile card and module grid")

The profile card at the top opens **Profile & settings** (name, password, workspace switcher, Light/Dark/System appearance). Below it, the modules are grouped:

| Group | Module | What you can do |
|---|---|---|
| Build | **AI Agents** | Browse agents by status, view configuration and knowledge sources, **Publish**, and run a **Test chat** against the real agent (no credits used) |
| Build | **Knowledge** | Storage used, each source with its status, size and the agents that use it. Uploads happen on the website |
| Build | **Website widget** | **Copy embed snippet** of each widget |
| Engage | **Contacts** | Search, **Add contact**, edit, notes, calling consent, call history, pipeline stage, and **Add to Do-Not-Call list** |
| Engage | **WhatsApp** | Inbox and chat. Free-text replies only while the 24-hour reply window is open |
| Insights | **Analytics** | 7, 30 or 90 days: KPIs, call outcomes, caller sentiment, daily minutes, best time to call, top agents and topics |
| Insights | **Notifications** | Alerts such as low credits and finished campaigns; **Mark all read** |
| Workspace | **Phone numbers** | Numbers and their inbound agents |
| Workspace | **Billing & credits** | Available credits, plan usage and the credit ledger. Purchases happen on the website |
| Workspace | **Team** | Members, pending invitations, and **Invite** a teammate with a role |

![Agents](/docs/voxpilot/images/app-agents.webp "AI Agents")
![Contacts](/docs/voxpilot/images/app-contacts.webp "Contacts")
![WhatsApp](/docs/voxpilot/images/app-whatsapp.webp "WhatsApp inbox")
![Analytics](/docs/voxpilot/images/app-analytics.webp "Analytics")
![Knowledge](/docs/voxpilot/images/app-knowledge.webp "Knowledge base")

When the 24-hour WhatsApp window is closed, the chat explains that an approved template must be sent from the website first ([WhatsApp Messaging](doc:admin/whatsapp)). When the server runs without telephony, the numbers screen shows *Telephony is in simulation mode — calls are simulated, not placed.* ([Call Simulator & Offline Mode](doc:providers/call-simulator)).

## Not in the app

- Agent editing, the flow builder, voices, forms and knowledge uploads.
- Contact CSV import, campaign creation, phone number purchase and KYC.
- Credit purchases, plan changes, integrations and workspace settings.
- The Super Admin console.

**Next:** [Release Build & Keystore →](doc:app/deployment)
