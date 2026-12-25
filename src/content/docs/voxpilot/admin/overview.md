---
title: Platform Overview
description: A tour of the three VoxPilot apps: the Workspace Platform at /app, the Super Admin console at /admin and the Flutter Mobile App, with the roles that use each one.
---

VoxPilot has three places where people work. They all run on the same API and the same database, so a change made in one appears in the others straight away.

| App | Address | Who uses it | What it is for |
|---|---|---|---|
| **Workspace Platform** | `https://your-domain.com/app` | Your customers: workspace owners and their team | Building AI agents, running campaigns, working leads and reviewing calls |
| **Super Admin console** | `https://your-domain.com/admin` | You, the platform owner (Super Admin and Support users) | Running VoxPilot as a SaaS: tenants, plans, payments, providers and settings |
| **Mobile App** | Google Play{ios: and the App Store} | Workspace users on the go | The workspace on a phone. Super Admins use the web console. |

The **Marketing Website** (`/`, `/pricing`, `/contact`, legal pages), **sign-in** (`/login`) and **registration** (`/register`) are served from the same domain. See [Website Overview](doc:web/overview).

## The Workspace Platform

Every customer business gets its own **workspace**. The sidebar is grouped the same way as these docs:

| Group | Menu items | Docs |
|---|---|---|
| **Overview** | Dashboard | [Dashboard](doc:admin/dashboard) |
| **Build** | AI Agents, Flow Builder, Voice Library, Knowledge Base, Forms, Website Widget | [AI Agents](doc:admin/ai-agents), [Flow Builder](doc:admin/flow-builder), [Voice Library](doc:admin/voice-library), [Knowledge Base](doc:admin/knowledge-base), [Forms](doc:admin/forms), [Website Voice Widget](doc:admin/website-widget) |
| **Engage** | Campaigns, Contacts, Leads & CRM, Calls, WhatsApp | [Campaigns](doc:admin/campaigns), [Contacts & Import](doc:admin/contacts), [Leads & CRM Pipeline](doc:admin/leads-crm), [Calls](doc:admin/calls), [WhatsApp](doc:admin/whatsapp) |
| **Insights** | Analytics | [Analytics & Reports](doc:admin/analytics) |
| **Configure** | Phone Numbers, Business Verification, Integrations, Billing & Credits, Team, Settings | [Phone Numbers](doc:admin/phone-numbers), [Business Verification (KYC)](doc:admin/verification-kyc), [Integrations](doc:admin/integrations), [Billing, Plans & Credits](doc:admin/billing-credits), [Team, Roles & Permissions](doc:admin/team-roles), [Workspace Settings & Storage](doc:admin/settings) |

Menu items appear only when the user's role has the matching permission. Some items (Flow Builder, Forms, Website Widget, WhatsApp, Business Verification) also disappear when the Super Admin switches the matching plugin off. See [Plugins](doc:superadmin/plugins).

![Workspace dashboard](/docs/voxpilot/images/platform-dashboard.webp "The Workspace Platform dashboard: sidebar, workspace switcher, notifications bell, KPIs and charts")

### Workspace roles

| Role | What it can do |
|---|---|
| **Owner** | Full control of the workspace, billing, users and integrations |
| **Admin** | Manage users, agents, contacts, campaigns and knowledge bases |
| **Campaign Manager** | Manage contacts, campaigns, schedules, leads and reports |
| **Agent Builder** | Create and edit agents, prompts, voices and knowledge bases |
| **Analyst** | Read dashboards, calls, transcripts and reports |
| **Billing Manager** | View plans, usage, invoices and payment status |
| **Read-only** | Read dashboards, agents and campaigns |

Workspaces can also create **custom roles** under **Settings → Roles & permissions**. See [Team, Roles & Permissions](doc:admin/team-roles).

One user can belong to several workspaces and switch between them under **Settings → Workspaces**.

## The Super Admin console

The Super Admin console is where you run the business behind VoxPilot. Its sidebar has five groups:

| Group | Menu items |
|---|---|
| **Platform** | Overview |
| **Customers** | Tenants, Users, KYC Review |
| **Commerce** | Plans & Pricing, Credit Packages, Usage & Costs |
| **Operations** | Providers & Keys, Phone Inventory, SIP Trunks, Calls & Queue, Webhook Monitor |
| **Governance** | Announcements, Audit Logs, Plugins, Languages, Platform Settings |

The **Overview** shows tenants, recurring revenue, users, calls, billable minutes, failed calls, live calls and which providers are connected. A user with the platform role **Super Admin** can change everything; a **Support** user has read access. See [Super Admin Overview](doc:superadmin/overview).

![Super Admin dashboard](/docs/voxpilot/images/admin-overview.webp "Super Admin → Overview: platform health, revenue and usage across every workspace")

:::tip Switching between the two
A platform user who is also a member of a workspace sees a **Super Admin** link under *Platform* at the bottom of the workspace sidebar. A platform user without a workspace lands on the console straight after signing in.
:::

## The Mobile App

The Flutter app (package `com.infidec.voxpilot`, version `1.0.5+6`) is for **workspace users only**. It uses the same REST API as the web app and shows only the actions the user's role allows. It covers:

- **Home**: credits and plan, live calls, KPIs, call trend, campaigns, appointments and recent calls.
- **Calls**: search, filters, call detail with AI insights, transcript, recording player, live transcript and ending a live call.
- **Leads & CRM**: the pipeline by stage, hot, warm and cold filters, appointments and tasks.
- **Campaigns**: progress and live results, start, pause, resume and cancel, and **creating a new campaign**.
- **More**: AI agents (publish, test chat), voice library, forms, knowledge base (add files, pages, websites and text), website widgets, contacts, WhatsApp, analytics, notifications, phone numbers, billing, team, business verification (KYC) with document upload, and profile. Flow builder, integrations and workspace settings open on the website.

![Mobile App home](/docs/voxpilot/images/app-dashboard.webp "The Mobile App home screen")

See [App Features Tour](doc:app/features-tour).

## How a call flows through VoxPilot

1. A workspace user builds and **publishes** an AI agent and imports **contacts** with consent.
2. A **campaign** links the agent, a caller ID and the contacts, and sets the calling window, concurrency and retries.
3. The **worker** checks consent, Do-Not-Call and calling hours, reserves credits and places the call through Twilio, Plivo, a SIP trunk or the simulator.
4. The **call engine** runs the conversation with the agent's voice engine and knowledge base.
5. After the call, VoxPilot writes the **transcript**, summary, sentiment and lead score, updates the **CRM**, books appointments and fires **webhooks**.
6. Credits are charged per billable minute and the call appears in **Calls**, **Leads & CRM** and **Analytics**.

See [Call Engine & AI Pipeline](doc:api/call-engine) for the technical detail.

## Next steps

- [Demo Instructions](doc:admin/demo-instructions)
- [Third-Party Service Costs](doc:admin/third-party-costs)
- [Installation Overview](doc:installation/overview)
