---
title: Dashboard
description: The workspace home screen: the setup checklist, compliance and credit warnings, call KPIs, live calls, recent calls, campaigns, appointments, provider status, the workspace switcher and the notifications bell.
---

The **Dashboard** (`/app`) is the first page a workspace user sees after signing in. It answers three questions at a glance: is everything set up, what is happening right now and how did the last few days go. It is built in `apps/web/src/pages/app/Dashboard.tsx` and needs the `dashboard.view` permission, which every built-in role has.

The header greets you by first name with today's date. On the right are a period switch (**7 days**, **30 days**, **90 days**) and, if you can manage campaigns, a **New campaign** button that opens the [campaign wizard](doc:admin/campaigns).

![Dashboard](/docs/voxpilot/images/platform-dashboard.webp "The workspace dashboard: period switch, KPI cards, call performance and lead status")

## Get your AI calling live

New workspaces see a collapsible **Get your AI calling live** card with a progress bar ("n of 8 steps complete"). Each step links to the page where you finish it and ticks itself once the real action has happened. The card disappears when all eight are done.

| Step | Opens | Done when |
|---|---|---|
| Complete compliance setup | `/app/settings?tab=compliance` | No compliance gaps remain (see below) |
| Create your first AI agent | `/app/agents/new` | At least one agent exists |
| Add knowledge | `/app/knowledge` | At least one knowledge source exists |
| Publish an agent | `/app/agents` | At least one agent has a published version |
| Get a phone number | `/app/numbers` | The workspace has a number. Without telephony keys the hint reads "Simulator mode works without one." |
| Import contacts | `/app/contacts/import` | At least one contact exists |
| Launch a campaign | `/app/campaigns/new` | At least one campaign exists |
| Review your first call | `/app/calls` | At least one call exists |

## Warnings

Two banners can appear above the KPIs.

- **Outbound calling is blocked until compliance setup is complete** (amber). It lists every gap and has a **Review** button that opens the compliance settings. The gaps are:
  - acknowledge the calling compliance terms;
  - confirm your do-not-call list has been reviewed;
  - enable the automated/AI voice disclosure;
  - select at least one permitted destination country;
  - the workspace status is `suspended`, `closed` or `past_due`.
- **Low credits: n remaining** (red). It shows when the available balance drops below the workspace's low-credit threshold and you can view billing. **Add credits** opens [Billing](doc:admin/billing-credits). Running campaigns pause automatically when credits run out.

See [Compliance & Do-Not-Call](doc:admin/compliance) for how to clear the compliance gaps.

## KPI cards

Four cards summarise the selected period and show the change against the previous period of the same length.

| Card | What it counts |
|---|---|
| **Total calls** | Calls attempted in the period |
| **Qualified leads** | Calls the AI marked as qualified |
| **Connection rate** | Connected calls divided by attempted calls |
| **Appointments** | Appointments booked from calls |

## Charts and lists

- **Call performance**: attempted, connected and qualified calls over the period, in the workspace timezone. A link opens [Analytics](doc:admin/analytics).
- **Lead status**: a donut of hot, warm and cold leads from analysed calls, plus average duration, completion and credits used.
- **Live calls**: calls in progress right now, refreshed every few seconds, with an **All calls** link.
- **Recent calls**: the latest calls with the contact, lead temperature, AI summary, outcome, duration and age. Each row opens the [call detail](doc:admin/calls); **View all** opens the call list. Live calls and recent calls need the `calls.view` permission.
- **Campaigns**: your campaigns with progress. If there are none, **Create campaign** opens the wizard.
- **Upcoming appointments**: the next bookings, with a link to **Leads & CRM → Appointments**. Agents with the booking tool add them automatically.
- **Agents & providers**: up to four agents with their direction, call count and status, then each provider (telephony, voice, LLM) marked **Connected** or **Fallback mode**. **Manage** opens [AI Agents](doc:admin/ai-agents).

:::tip Fallback mode is normal on a fresh install
Without provider keys VoxPilot runs on the [call simulator](doc:providers/call-simulator), demo voices and the offline language engine. The dashboard says **Fallback mode** for those providers until a Super Admin adds keys under [Providers & API Keys](doc:superadmin/providers).
:::

## The top bar and notifications

The bar above every workspace page holds:

- **Workspace switcher**: the workspace name, a green **Verified** badge once [business verification](doc:admin/verification-kyc) is approved, and your role. Open it to switch to another workspace you belong to (a toast confirms *Switched to …*) or choose **Create workspace**.
- **Notifications** (the bell). A red counter shows unread items (**9+** above nine). The panel lists the latest 40 notifications for the workspace, newest first, with a coloured dot for the level (green success, amber warning, red error, purple info). Click one to open the related page. **Mark all read** clears the counter. Active platform **Announcements** from the Super Admin are pinned at the top ([Announcements](doc:superadmin/announcements)). With nothing new it reads *You're all caught up.* The list refreshes every 30 seconds.
- **Account menu** (your avatar): **Profile & security**, **Super Admin console** (platform admins only), language and **Sign out**.

Typical notifications:

| Notification | Raised when |
|---|---|
| **Campaign "…" paused** | A running campaign stops by itself, for example because credits ran out |
| **Campaign "…" completed** | Every contact in a campaign has been processed |
| **Credits are running low** / **n credits added** | The balance drops below the low-credit threshold, or a Super Admin adds or removes credits |
| **Payment received** / **Payment failed** / **Payment past due** / **Subscription canceled** | Payment gateway events ([Billing](doc:admin/billing-credits)) |
| **You're on the … plan** | The plan changes |
| **Business verification approved** / **needs changes** / **in review** | The platform reviews your [business verification](doc:admin/verification-kyc) |
| **Platform support accessed your workspace** | A platform admin opened your workspace with a support grant |
| **Workspace status changed to …** | A Super Admin suspends, reactivates or closes the workspace |

The mobile app shows the same list under **More → Notifications** ([App Features Tour](doc:app/features-tour)).

## Related

:::cards
- [Setup Guide (First 10 Steps)](doc:installation/setup-guide) The recommended order for a new workspace.
- [AI Agents](doc:admin/ai-agents) Create and publish your first agent.
- [Campaigns](doc:admin/campaigns) Launch outbound calling.
- [Analytics & Reports](doc:admin/analytics) Deeper charts and exports.
:::
