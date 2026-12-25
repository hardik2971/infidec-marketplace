---
title: Introduction
description: VoxPilot is a multi-tenant SaaS for AI voice calling agents, outbound and inbound campaigns, lead qualification and a built-in CRM, with a Super Admin console and a Flutter mobile app.
---

Welcome to the **VoxPilot** documentation. VoxPilot is a ready-to-run SaaS platform for businesses that sell, book or qualify over the phone. Workspaces build **AI voice agents**, run compliant **outbound and inbound calling campaigns**, qualify leads automatically and work them in a built-in **CRM**. You, as the platform owner, run the whole service from the **Super Admin** console: tenants, plans, credits, payments, providers and phone numbers.

This guide takes you from the downloaded package to a live platform. You run it on your own computer first (no database or API keys needed), deploy it to an Ubuntu server with the included script, connect telephony and AI providers, then re-brand and publish the Mobile App.

:::note Version
These docs cover **VoxPilot v1.4.3** (Mobile App build `1.0.5+6`). See the [Changelog](doc:changelog).
:::

## What is included

| Part | Technology | Folder | What it does |
|---|---|---|---|
| **API and worker** | Node.js 22 LTS+, Express 5, TypeScript, Zod, Drizzle ORM | `apps/api/` | REST API (`/api/v1`), call engine, campaign dialler, provider webhooks, durable job queue, post-call AI insights, outgoing webhooks |
| **Database** | PostgreSQL 14+ with `pgvector`, or embedded PGlite for local use and demos | `apps/api/src/db/`, `apps/api/drizzle/` | All tenant data, knowledge-base embeddings and the job queue |
| **Workspace Platform** | React 19, Vite, Tailwind CSS 4, TanStack Query | `apps/web/` (route `/app`) | Agents, Flow Builder, voices, knowledge, campaigns, contacts, leads, calls, WhatsApp, analytics, numbers, billing, team and settings |
| **Super Admin console** | Same React app | `apps/web/` (route `/admin`) | Tenants, users, plans, credit packages, providers and keys, phone inventory, SIP trunks, queue, webhooks, plugins, languages and platform settings |
| **Marketing Website** | Same React app | `apps/web/src/pages/public/` | Landing, pricing, legal and contact pages, plus sign-in and registration |
| **Mobile App** | Flutter (Android{ios: and iOS}) | `apps/mobile/` (package{ios: / bundle ID} `com.infidec.voxpilot`) | The workspace on a phone: dashboard, calls, leads, campaigns, agents, contacts, voices, knowledge, forms, business verification, WhatsApp and more |
| **Shared package** | TypeScript | `packages/shared/` | Roles and permissions, Zod schemas and constants used by both the API and the web app |
| **Infrastructure** | Bash, Nginx, Docker, Firebase | `infrastructure/` | Ubuntu install and update scripts, Nginx site, Docker Compose stack and an optional Firebase Hosting proxy |

:::cc note Where things are in the CodeCanyon download
The download has three folders: `documentation/` (this guide), `platform/` (the web platform: API, worker, web app, deployment kit) and `mobile_app/` (the Android app). Paths in this guide such as `apps/api/…`, `infrastructure/…` or `.env.example` are inside `platform/`, and every `npm` command runs in `platform/`. The mobile app is provided for **Android only**; iOS is not included.
:::

## How VoxPilot is put together

VoxPilot is a **monorepo** with one API, one web app and one mobile app:

- Every customer business is a **workspace** (tenant). Each row in the database carries its tenant ID and every request is checked against the signed-in user's workspace and role. See [Security & Multi-Tenancy](doc:api/security).
- The **API process** serves the REST API and, in production, the built web app too (`SERVE_WEB=true`), so the Marketing Website, the Workspace Platform and the Super Admin console all live on **one domain**.
- A separate **worker process** runs the job queue: campaign scheduling, dialling, post-call analysis, knowledge indexing, webhook deliveries and maintenance. With the embedded PGlite database the worker runs inside the API process instead.
- **Providers sit behind adapters**: Twilio or Plivo (and SIP trunks) for telephony, ElevenLabs for voices, OpenAI for the LLM, embeddings and realtime voice, and Stripe, PayPal or Razorpay for payments. Keys are stored encrypted in **Super Admin → Providers & Keys** or read from `.env`.
- Without provider keys VoxPilot still works end to end: a **call simulator**, a demo voice catalogue, offline reasoning with local embeddings and a **sandbox payment gateway** take over. See [Call Simulator & Offline Mode](doc:providers/call-simulator).
- **Demo logins** on the web and mobile sign-in screens are switched by the `DEMO_MODE` setting: on for local installs, off in production unless you turn it on for a public demo site. See [Demo Mode & Demo Logins](doc:installation/demo-mode).
- **Nginx** terminates HTTPS in front of the API. Optionally, the web assets can be served from **Firebase Hosting** with a small proxy function that forwards everything else to your server. See [Firebase Hosting (Optional)](doc:installation/firebase-hosting).

![VoxPilot workspace dashboard](/docs/voxpilot/images/platform-dashboard.webp "The workspace dashboard: KPIs against the previous period, call performance and lead status")

## Key features

- **AI agents** built from templates or from scratch, with prompt, voice, knowledge, tools, qualification rules and immutable published versions.
- **Three voice engines**: the standard pipeline (speech-to-text, LLM, ElevenLabs text-to-speech), **OpenAI Realtime** speech-to-speech and **ElevenLabs Conversational AI**.
- **Flow Builder** for visual, node-based conversations with branching, tools and form steps, plus **incoming (inbound) agents** on your phone numbers.
- **Knowledge base (RAG)** from files, web pages, whole-site crawls and text, embedded into `pgvector` per workspace.
- **Campaigns** with calling windows, concurrency, retries and a live monitor, gated by consent, Do-Not-Call and calling-hour checks.
- **Leads & CRM**: automatic summaries, sentiment, lead score and temperature, a pipeline by stage, appointments and tasks.
- **Calls** with transcripts, recordings, AI insights and PDF reports.
- **Channels**: WhatsApp messaging, an embeddable **website voice widget** and forms.
- **Integrations**: Google Calendar and Sheets, signed outgoing webhooks, workflows and a public REST API with API keys.
- **SaaS billing**: plans, credit packages, a credit ledger and Stripe, PayPal or Razorpay checkout.
- **Team roles**: Owner, Admin, Campaign Manager, Agent Builder, Analyst, Billing Manager and Read-only, plus custom roles.
- **Super Admin**: tenants, users, KYC review, providers, phone inventory, SIP trunks, job queue, webhook monitor, plugins, branding, SEO, languages and audit logs.

![VoxPilot marketing website](/docs/voxpilot/images/public-landing.webp "The built-in marketing website served from the same domain")

## Recommended path

New to servers? Follow [Easy Setup (Step by Step)](doc:installation/easy-setup), which lists every command in order. The short version:

:::steps
### Try it locally
Install Node.js, then run `npm install`, `npm run setup`, `npm run db:migrate`, `npm run db:seed` and `npm run dev`. Sign in with the demo accounts. See [Localhost Setup](doc:installation/localhost-setup).

### Check the requirements and costs
Choose a server, a domain and the providers you need. See [Requirements](doc:installation/requirements) and [Third-Party Service Costs](doc:admin/third-party-costs).

### Deploy to Ubuntu
Run `deploy-ubuntu.sh` with your domain. It installs PostgreSQL with pgvector, Nginx, an SSL certificate and PM2. See [Ubuntu Server Deployment](doc:installation/ubuntu-server).

### Connect providers
Add Twilio or Plivo, OpenAI and ElevenLabs, then set the webhook URLs. See [Providers Overview](doc:providers/overview) and [Provider Webhooks](doc:installation/provider-webhooks).

### Create the first workspace
Sign in as Super Admin, review plans and settings, then register a workspace. See [Super Admin & First Workspace](doc:installation/first-workspace).

### Publish the Mobile App
Point the app at your server, re-brand it and publish it. See [App Prerequisites](doc:app/prerequisites).
:::

## Where to go next

:::cards
- [Demo Instructions](doc:admin/demo-instructions) See VoxPilot in action with the live demo or local demo accounts.
- [Installation Overview](doc:installation/overview) Every installation step on one page.
- [Platform Overview](doc:admin/overview) A tour of the workspace app, Super Admin console and Mobile App.
- [Super Admin Overview](doc:superadmin/overview) Run VoxPilot as a SaaS business.
- [Backend Overview](doc:api/overview) Architecture, data model, REST API and webhooks.
- [Support](doc:support) How to get help.
:::
