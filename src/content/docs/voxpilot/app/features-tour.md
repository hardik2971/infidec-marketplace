---
title: App Features Tour
description: A screen-by-screen tour of the VoxPilot mobile app 1.0.5: sign-in with demo logins, Home, Calls, Leads, Campaigns (including new campaigns), AI agents, voice library, forms, knowledge uploads, business verification and every other More screen.
---

The mobile app puts the daily work of a VoxPilot workspace in your pocket: watching calls, following up hot leads, running campaigns, and handling the quick admin jobs such as publishing an agent or uploading a verification document. It reads and writes the same data as the [web workspace](doc:admin/overview), so changes appear on both straight away.

This page describes version **1.0.5** (`version: 1.0.5+6`, package `com.infidec.voxpilot`). Screens and buttons only appear when the user's role allows them ([Sign-in & Sessions](doc:app/authentication#roles-and-permissions)); the server enforces the same permissions.

## Start-up and sign-in

| Screen | What happens |
|---|---|
| **Splash** | The animated logo while the app restores the saved session. Signed-in users go straight to Home. |
| **Onboarding** | Four slides on first launch (AI agents, campaigns, lead intelligence, analytics) with **Skip** and **Get started**. Shown once per install ([Splash Screen & Onboarding](doc:app/splash-onboarding)). |
| **Sign-in** | **Work email**, **Password**, **Forgot password?** and **Create a free account** (opens the website). Long-press the logo to change the server address ([Connect to Your Server](doc:app/server-address)). |

When the server runs in demo mode (`DEMO_MODE=true`), the sign-in screen shows a **DEMO ACCOUNT** card for the **Workspace owner**. Tap it (*Tap to fill*) to fill in the demo e-mail and password, then tap **Sign in**. Without demo mode the card is hidden ([Sign-in & Sessions](doc:app/authentication#one-tap-demo-login)).

![Splash](/docs/voxpilot/images/app-splash.webp "Splash screen")
![Onboarding](/docs/voxpilot/images/app-onboarding-1.webp "First onboarding slide")
![Sign-in](/docs/voxpilot/images/app-login.webp "Sign-in screen")

## Navigation

The bottom navigation bar has five tabs (`lib/features/shell/home_shell.dart`):

| Tab | What it shows |
|---|---|
| **Home** | Dashboard: credits, plan, notifications, live calls, KPIs, charts, campaigns, appointments, recent calls |
| **Calls** | Call history with search and filters, call details |
| **Leads** | The CRM pipeline, appointments and follow-up tasks |
| **Campaigns** | Campaign list, progress, controls and **New campaign** |
| **More** | Every other module, the profile card and **Sign out** |

Tabs keep their scroll position when you switch between them. The Android back button returns to **Home** before it closes the app. Pull down to refresh any list.

## Home

![Home](/docs/voxpilot/images/app-dashboard.webp "Home: workspace, credits and plan, notifications bell, 7d / 30d KPIs and call performance")
![Home scrolled](/docs/voxpilot/images/app-dashboard-scrolled.webp "Further down: campaigns, appointments and recent calls")

- A greeting header with the workspace name (tap it to switch workspace when you belong to more than one), the **credit balance** (highlighted when it falls below the low-credit threshold), the **plan**, a **notifications** bell with the unread count and your avatar (opens **Profile & settings**).
- **On the phone now**: calls in progress, refreshed live.
- **Last 7 days** / **30 days** (**7d** / **30d**): **Total calls**, **Qualified leads**, **Connection rate** and **Appointments**, each with the change against the previous period. Tap **Total calls** to open Calls, **Qualified leads** to open Leads.
- **Call performance**: attempted versus connected calls per day, with total talk time.
- **Campaigns**, **Upcoming appointments** and **Recent calls**, each with **See all**.

## Calls

![Calls](/docs/voxpilot/images/app-calls.webp "Call history with search and filter chips")
![Call details](/docs/voxpilot/images/app-call-detail.webp "Call details: outcome, lead score, Open contact, recording player and AI insights")
![Transcript](/docs/voxpilot/images/app-call-detail-transcript.webp "Transcript, knowledge used and timeline")

Search by name, number or transcript text (**Search name, number or transcript**) and filter with the chips **All**, **Qualified**, **Booked**, **Callbacks**, **Inbound**, **Website** (calls from the [website widget](doc:admin/website-widget)) and **Missed**.

**Call details** shows:

| Section | Contents |
|---|---|
| Header card | Contact and company, **Duration**, **Outcome**, **Lead score** (with Hot / Warm / Cold) and **Open contact** |
| Recording player | Play / pause, seek bar and speed button (**1×**, **1.5×**, **2×**). Shown when the call has a recording. |
| **AI insights** | Sentiment, qualified badge, the AI summary, the suggested next action and topic keywords |
| **Details** | Direction, channel, campaign, agent, caller number, start time and credits used |
| **Transcript** | The conversation turn by turn. Roles without transcript access see *Your role can't view transcripts.* |
| **Knowledge used** | The knowledge sources the agent drew on |
| **Timeline** | Call events (dialled, answered, tools used, ended) |

While a call is **Live**, the screen shows **Live conversation** and the transcript updates as people speak (*Waiting for the conversation to start…* before the first words). Users with `campaigns.manage` can tap **End** to hang up the live call. See [Calls, Transcripts & Recordings](doc:admin/calls).

## Leads

![Pipeline](/docs/voxpilot/images/app-leads.webp "Pipeline with All, Hot, Warm and Cold filters")
![Appointments](/docs/voxpilot/images/app-leads-appointments.webp "Upcoming appointments booked by agents")
![Tasks](/docs/voxpilot/images/app-leads-tasks.webp "Open follow-up tasks with Open, Done and All filters")

**Leads & CRM** has three views:

| View | What you can do |
|---|---|
| **Pipeline** | Leads grouped by stage (New, Contacted, Qualified, Appointment, Converted, Lost) with **All**, **Hot**, **Warm** and **Cold** filters and the AI lead score. **Move stage** moves a lead to another stage (`leads.manage`). |
| **Appointments** | Upcoming bookings made by agents during calls (*Agents book meetings here during calls.*) |
| **Tasks** | Callbacks and follow-ups created by agents, filtered **Open**, **Done** or **All**. Tick a task to complete it. |

See [Leads & CRM Pipeline](doc:admin/leads-crm) and [Appointments & Tasks](doc:admin/appointments).

## Campaigns

![Campaigns](/docs/voxpilot/images/app-campaigns.webp "Campaign list with search, status chips and progress")
![Campaign detail](/docs/voxpilot/images/app-campaign-detail.webp "Progress, live calls, latest results and controls")

The list can be searched (**Search campaigns**) and filtered by **All**, **Running**, **Scheduled**, **Paused**, **Drafts** and **Completed**. Each card shows the agent, goal, status, progress and calls, connected and qualified counts.

The detail screen shows progress, **On the phone now**, **Latest results**, the **Setup** (agent, caller ID, goal, calling window, retries, concurrency, recording) and **Activity**. Users with `campaigns.manage` can **Start**, **Pause**, **Resume** or **Cancel campaign** depending on the status. Cancelling asks for confirmation (*Pending calls are stopped and the campaign can't be restarted.*).

### Create a new campaign

Users with `campaigns.manage` see a **New campaign** button (bottom right, or in the empty state).

:::steps
### Name and goal
Enter a **Campaign name** (for example "March solar leads follow-up") and pick a **Goal**: Lead qualification, Appointment setting, Sales outreach, Survey & feedback, Customer support or Reminders & confirmations.

### Agent and number
Choose the **AI agent** (the first published outbound agent is pre-selected) and **Call from**: one of your numbers or the **Platform default number**. If you have no agents, the screen asks you to create and publish one first.

### Recipients
**All contacts** (everyone who hasn't opted out; Do-Not-Call and suppressed numbers are always skipped), **By tag** (pick one or more tags) or **By stage** (pick lead stages, New by default).

### Calling hours
Tick the calling days (Mon–Fri by default) and set **From** and **Until** (09:00–18:00 by default) in the workspace timezone. Each contact's own permitted local hours also apply.

### Options
**Calls at the same time** (1–20, default 3) and **Record calls** (on by default). Retries are fixed at up to 3 attempts for no-answer, busy or failed calls; change retries, the end date and call length on the website.

### Create
**Create and start** creates the campaign and starts dialling within the calling hours. **Save as draft** keeps it as a draft to review on the website.
:::

The [campaign wizard on the website](doc:admin/campaigns) offers every option, including CSV audiences, retry rules and limits.

## More

![More](/docs/voxpilot/images/app-more.webp "More: profile card and module groups")

The profile card at the top shows your name, e-mail, workspace and role, and opens **Profile & settings**. Below it the modules are grouped. A tile is shown only when the role has its permission:

| Group | Module | Permission | What you can do |
|---|---|---|---|
| Build | **AI Agents** | `agents.view` | Browse, view, **Publish**, **Test chat** |
| Build | **Knowledge** | `knowledge.view` | Storage, sources and status; **Add knowledge** |
| Build | **Website widget** | `agents.view` | Widget stats and **Copy embed snippet** |
| Build | **Voice library** | `agents.view` | Search, filter, preview and assign voices |
| Build | **Forms** | `forms.view` | Submissions, mark reviewed or archive |
| Build | **Flow builder** | `agents.view` | Explainer with **Open on website** |
| Engage | **Contacts** | `contacts.view` | Search, add, edit, notes, consent, Do-Not-Call |
| Engage | **WhatsApp** | `messaging.view` | Inbox and chat |
| Insights | **Analytics** | `analytics.view` | KPIs and charts for 7, 30 or 90 days |
| Insights | **Notifications** | everyone | Alerts and announcements |
| Workspace | **Phone numbers** | `numbers.view` | Numbers and their inbound agents |
| Workspace | **Billing & credits** | `billing.view` | Balance, plan usage and ledger |
| Workspace | **Team** | `members.view` | Seat usage, members, invitations, **Invite** |
| Workspace | **Verification** | `numbers.view` | Business verification (KYC) with document upload |
| Workspace | **Integrations** | `integrations.view` | Explainer with **Open on website** |
| Workspace | **Workspace settings** | `tenant.manage` | Explainer with **Open on website** |

The bottom of the screen has **Sign out** and the installed version (*VoxPilot for mobile · v1.0.5 (6)*), read from the build.

### AI Agents

![AI Agents](/docs/voxpilot/images/app-agents.webp "AI Agents with All, Published, Drafts and Paused filters")
![Agent detail](/docs/voxpilot/images/app-agent-detail.webp "Agent detail: status badges, Test chat, Publish, configuration and opening line")

The list filters **All**, **Published**, **Drafts** and **Paused** (*Build agents on the website — then test and publish them from your phone.*). The agent screen shows the type and direction, the status and an **Unpublished edits** badge, the **Configuration** (**Language**, **Timezone**, **Voice**, **AI model**, **Updated**), the **Opening line** and the **Knowledge sources**.

- **Test chat** opens a text conversation with the real agent runtime, safety rules and knowledge retrieval (*Test conversation · no credits used*). Type in **Reply as the caller…**; **Restart** starts over.
- **Publish** (`agents.manage`) publishes the saved draft as a new version with the note *Published from mobile*.

Editing prompts, tools and call settings happens on the website ([AI Agents](doc:admin/ai-agents)).

### Voice library

**Voice library** lists the voices your agents can use, loaded from your voice provider.

- **Search voices, accents, styles** and filter chips **All**, **Female**, **Male** and **Neutral**.
- Each card shows the name, description and tags (gender, accent, age, use case), a **Your clone** badge for cloned voices and **Used by** with the agents that already use it.
- Tap the play button to hear a **preview**; tap again to stop. Previews play through the phone speaker.
- **Use for an agent** (`agents.manage`) opens *Use "voice" for…* with each agent and its *Current voice*. Pick one: the toast confirms *"Agent now speaks as Voice. Publish the agent to use it on calls."* The change is saved to the agent's draft; publish it from **AI Agents**.

Without a voice provider key the app shows *Showing demo voices. Connect a voice provider on the website for the full catalog.* Cloning a voice (with the consent attestation) is done on the website ([Voice Library](doc:admin/voice-library)).

### Forms

**Forms** lists every form with its field count, total submissions, a **new** count and the time of the last submission. Open a form to see its submissions, filtered **All**, **New**, **Reviewed** or **Archived**. A **Submission** shows the form, the date and source (*via* call, widget, flow or API), every answer, and the contact, agent and call it came from.

Users with `forms.manage` can tap **Mark reviewed**, **Archive** or **Restore**. Forms themselves are created and attached to agents on the website ([Forms](doc:admin/forms)).

### Knowledge base

![Knowledge base](/docs/voxpilot/images/app-knowledge.webp "Storage used, sources with type, chunks, size, attached agents and status")

The screen shows storage used against the plan limit, the number of sources and each source with its type, chunk count, size, **Used by** agents and status. *Agents answer only from sources marked Ready. Pull down to refresh the status.*

**Add knowledge** (`knowledge.manage`) offers four kinds of source:

| Option | What you enter |
|---|---|
| **Upload a document** | A PDF, Word (`.docx`), TXT or Markdown file from the phone, up to 10 MB. The toast reads *Uploaded. Processing …* |
| **Single web page** | A full `https://` address (for example your pricing or FAQ page) and a name |
| **Whole website** | The start address, **Max pages**, **Max link depth** and **Use sitemap.xml**. Only that site is crawled and `robots.txt` is respected. |
| **Write text** | A name and the **Content** (at least 20 characters), for example questions callers ask with the answers |

For web pages and websites, tick *I'm authorized to use this website's content for my AI agents.* Path filters, scheduled re-crawls, chunk views and **Test retrieval** are on the website ([Knowledge Base](doc:admin/knowledge-base)). New sources still have to be switched on for an agent there.

### Website widget

![Website widget](/docs/voxpilot/images/app-widgets.webp "Each widget with its agent, status, chats, qualified count, allowed domains and Copy embed snippet")

Each widget shows its agent, **Active** or **Off**, chats in the last 30 days, qualified chats, all-time chats and the allowed domains. *⚠ Any website can embed* warns when no domain is set, and **Agent not published** when its agent has no live version. **Copy embed snippet** copies the `<script>` tag for your website. Widgets are created and edited on the website ([Website Voice Widget](doc:admin/website-widget)).

### Contacts

![Contacts](/docs/voxpilot/images/app-contacts.webp "Contacts with search, temperature and consent")

Search contacts, **Add contact**, edit details, add notes, see calling consent, call history and pipeline stage, and **Add to Do-Not-Call list**. CSV import stays on the website ([Contacts & Import](doc:admin/contacts)).

### WhatsApp

![WhatsApp](/docs/voxpilot/images/app-whatsapp.webp "WhatsApp inbox")

The inbox and chat threads. Free-text replies (`messaging.send`) are possible only while the 24-hour customer-service window is open; when it is closed, the chat explains that an approved template must be sent from the website first ([WhatsApp Messaging](doc:admin/whatsapp)).

### Analytics

![Analytics](/docs/voxpilot/images/app-analytics.webp "Analytics KPIs and charts")

7, 30 or 90 days: KPIs, call outcomes, caller sentiment, daily minutes, best time to call, top agents and top topics ([Analytics & Reports](doc:admin/analytics)).

### Notifications

![Notifications](/docs/voxpilot/images/app-notifications.webp "Notifications with unread dots and Mark all read")

Alerts such as paused or completed campaigns, low credits, payments and verification results, plus platform announcements. Unread items are highlighted; **Mark all read** clears them. Empty: *You're all caught up*. The same list is behind the bell on the website ([Dashboard](doc:admin/dashboard#the-top-bar-and-notifications)).

### Phone numbers

Each number with its friendly name, country, provider, status and inbound agent (**Inbound → Agent** or *No inbound agent*). When the server runs without telephony the screen shows *Telephony is in simulation mode — calls are simulated, not placed.* ([Call Simulator & Offline Mode](doc:providers/call-simulator)). Numbers are bought and configured on the website ([Phone Numbers](doc:admin/phone-numbers)).

### Billing & credits

![Billing & credits](/docs/voxpilot/images/app-billing.webp "Available credits, plan usage and recent activity")

- **Available credits** with the plan badge, *1 credit ≈ 1 call minute*, credits reserved for live calls, and **This month**, **Lifetime** and **Renews** (or the workspace status).
- **Buy credits or change plan** (`billing.manage`) opens checkout on your website in the browser (*Opens secure checkout on the VoxPilot website. Pull down here to refresh your balance afterwards.*). No payment happens inside the app.
- **Plan usage**: used against the limit for each plan quota (for example agents, campaigns, contacts, phone numbers, team members), with the bar turning amber above 70% and red above 90%.
- **Recent activity**: the last 20 credit ledger entries.

See [Billing, Plans & Credits](doc:admin/billing-credits).

### Team

The title line shows the seats, for example *4 of 10 seats used · 2 held by invitations* (open invitations hold a seat). Below it are the members with their role and last activity, and **Pending invitations** with their expiry. When no seat is free, or the team is over its plan after a downgrade, an amber card explains why and **Invite** is greyed out; tapping it says *No seats left on the … plan* ([Seats](doc:admin/team-roles#seats)). The list refreshes after you send an invitation. **Invite** (`members.manage`) opens *Invite a teammate*: **Email** and **Role** (Admin, Campaign manager, Agent builder, Analyst, Billing manager or Read-only), then **Send invitation**. Custom roles and removing members are on the website ([Team, Roles & Permissions](doc:admin/team-roles)).

### Business verification (KYC)

**Verification** shows the workspace's business verification ([Business Verification (KYC)](doc:admin/verification-kyc)). The status card reads one of:

| Status | Message |
|---|---|
| **Not verified yet** | *Some countries require business verification before you can buy phone numbers.* |
| **Submitted** | *Waiting for review. You can still edit until the review starts.* |
| **In review** | *The VoxPilot team is checking your details.* |
| **Changes needed** | *Update your details or documents and submit again.* Reviewer notes are shown. |
| **Verified** | *Your business is verified. Regulated phone numbers are unlocked.* |
| **Verified · updating** | An approved verification that was re-opened for changes |

Owners and admins (`compliance.manage`) can edit; other roles see *Only workspace owners and admins can change verification details.*

:::steps
### Fill in the details
**Business details**: **Legal business name**, **Business type** (Sole proprietor, Partnership, LLC / private limited, Corporation, Non-profit, Government), **Registration number**, **Tax ID / GST / VAT** and **Website**. **Registered address**: address lines, **City**, **State / region**, **Postal code** and **Country code**. **Contact person**: **Full name**, **Email** and **Phone**. Tap **Save details**.

### Add documents
Tap **Add document**, choose *What kind of document?* (Business registration, Proof of address, Tax certificate, ID document or Other), then **Take a photo**, **Choose from photos** or **Choose a file** (PDF, PNG or JPG, up to 10 MB each).{ios: The first two ask for camera or photo access on iOS.} Remove a document with its delete button.

### Submit
**Submit for review** (or **Submit again** after *Changes needed*) asks *Submit for review?* and sends the details and documents to the platform team. You get a notification when the review is done.

### Update later
On a verified workspace, **Update my details** re-opens the verification (*You can now update your details*). Save and submit again; the status shows **Verified · updating** until the new review finishes.
:::

### Flow builder, Integrations and Workspace settings

These need a larger screen, so the app shows an explainer with an **Open on website** button that opens the matching page (`/app/flows`, `/app/integrations`, `/app/settings`) on your server in the phone's browser. The browser has its own sign-in, so you may need to sign in there once.

| Screen | What it says |
|---|---|
| **Flow builder** | Flows are built on a drag-and-drop canvas on the website; flow agents can still be tested and published from **AI Agents**, and every flow call appears in **Calls** |
| **Integrations** | Google Calendar & Sheets, webhooks and workflows, and API keys are set up on the website |
| **Workspace settings** | Company details, calling hours, compliance and storage are managed on the website; your own profile and theme are under your name in **More** |

## Profile & settings

Tap the profile card on **More** (or the avatar on Home):

- **Account**: **Edit name**, **Change password** (at least 10 characters with letters and numbers), **Sign out of all devices**, and *Verify your email — resend link* for unverified users. **Delete account** (below **Sign out**) permanently deletes your account after a summary of what happens to your workspaces, your password and the word `DELETE` ([Delete your account](doc:admin/settings#delete-your-account)).
- **Workspace**: the current workspace and your role; **Switch** opens *Switch workspace* when you belong to more than one ([Sign-in & Sessions](doc:app/authentication#workspace-switcher)).
- **Appearance**: **System**, **Light** or **Dark**.
- **About**: the **Server** address and **Version**.

## What stays on the website

- Editing agents, prompts, tools and call settings; the flow builder; voice cloning; creating forms and widgets.
- Contact CSV import, advanced campaign options, buying and configuring phone numbers, SIP trunks.
- Checkout for credits and plans (opened from the app), integrations, workspace settings, custom roles.
- The Super Admin console. Platform admins without a workspace cannot sign in to the app.

**Next:** [Release Build & Keystore →](doc:app/deployment)
