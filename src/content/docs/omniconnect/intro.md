---
title: Introduction
description: OmniConnect is a multi-tenant WhatsApp Business automation SaaS with a Laravel API, a Next.js Customer Platform and a Next.js Marketing Website that you host yourself.
---

Welcome to the **OmniConnect** documentation. OmniConnect is a ready-to-launch, multi-tenant **WhatsApp Business automation SaaS**. Businesses sign up, connect their own WhatsApp Business number through the official WhatsApp Cloud API and then run everything from one place: a shared team inbox, broadcast campaigns, message templates, drips and sequences, no-code chatbots, automation rules, WhatsApp Flows, WhatsApp groups, browser-based WhatsApp calling, an AI assistant, commerce with payment links, connectors and analytics.

This guide takes you from the downloaded package to a live SaaS. You run the **API** (Laravel) on your own Ubuntu server, publish the **Customer Platform** and the **Marketing Website** (both Next.js), connect your own Meta app and add the AI, payment and connector keys you want to offer.

:::warning No mobile app in the package
OmniConnect is a **web product**. The package contains the API, the Customer Platform and the Marketing Website. **There is no mobile app.** The API already supports mobile push notifications (Firebase Cloud Messaging HTTP v1 for Android, APNs for iOS) for a mobile app you build yourself, as well as browser Web Push.
:::

:::note Version
This guide covers **OmniConnect v1.0.2**, released 10 December 2026. See the [Changelog](doc:changelog).
:::

## What is included

| Part | Technology | Folder | What it does |
|---|---|---|---|
| **API** | Laravel 12, PHP 8.2+ (8.3 recommended), MySQL 8, Laravel Sanctum (tokens), Laravel Reverb (websockets), database queue, task scheduler | `omniconnect-api/` | REST API under `/api/v1`, the WhatsApp webhook, payment and connector webhooks, queued jobs (campaigns, webhooks, reports), scheduled tasks and realtime events |
| **Customer Platform** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, framer-motion, TanStack Query, zustand, React Flow, Recharts | `omniconnect-front/` | The web app every business uses: dashboard, team inbox, contacts, campaigns, templates, automations, commerce, connectors, analytics, billing and settings (port `3001` in development) |
| **Marketing Website** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, framer-motion | `omniconnect-website/` | Your public product site: features, solutions, integrations, pricing, blog, book-a-demo and contact-sales forms, legal pages (port `3000` in development) |
| **API contract** | Markdown | `docs/API_CONTRACT.md` | The shared contract: base URL, response envelope, auth, roles, realtime events and every endpoint group |
| **Deploy kit** | Node.js scripts, Nginx, systemd and cron files | `deploy/` | A working release script plus the Nginx site, the queue and Reverb services and the scheduler cron line |

![Marketing website](/docs/omniconnect/images/website-home.webp "The Marketing Website home page")

## Technical requirements

| Requirement | Version |
|---|---|
| **PHP** | 8.2 or newer (`"php": "^8.2"` in `composer.json`); **8.3 recommended** |
| **Composer** | 2.x |
| **MySQL** | 8.0, `utf8mb4` with `utf8mb4_unicode_ci` |
| **Node.js** | 20.9 or newer (required by Next.js 16); Node.js 22 LTS recommended |
| **Server** | Ubuntu with Nginx, PHP-FPM, MySQL, systemd and cron |

Full list, including PHP extensions and server sizing: [Requirements](doc:installation/requirements).

## Your own server and accounts

The package does **not** connect to our servers. Every `.env.example` file ships with empty keys or `localhost` addresses. You create your own server, database, Meta app, AI provider key and payment accounts, and put their values in your own `.env` files. Use addresses such as `https://api.yourdomain.com` (API), `https://app.yourdomain.com` (Customer Platform) and `https://www.yourdomain.com` (Marketing Website). See [Environment Configuration](doc:installation/environment-configuration).

## Third-party services and costs

Your server and domain, Meta's WhatsApp message charges, your AI provider, payment gateway fees (Razorpay, Creem), an SMTP e-mail service and, if you use them, Firebase Hosting, a TURN relay for calls and developer accounts for Google, HubSpot and Shopify are billed by their providers, in your own name.

:::warning Not included in the purchase price
External services involve **additional costs that are not covered by the purchase price**. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

## Use of AI tools

AI coding assistants were used to help write and refactor parts of the source code and this documentation. All code was reviewed, tested and integrated by the author.

The **in-app AI features** (reply suggestions, conversation summaries, the campaign copywriter, the compliance check, AI-generated WhatsApp Flows and the knowledge-base AI agent) call the AI provider **you** configure: Anthropic, or any OpenAI-compatible API such as OpenAI or Google Gemini. When no AI key is set, the platform hides these features and the rest of OmniConnect works normally. See [AI Providers](doc:providers/ai).

## How OmniConnect is put together

- **Tenancy.** Every business is a **workspace** (a row in `businesses`). Every business table carries a `business_id`, and every query is scoped to the signed-in user's active workspace. One person can belong to several workspaces with different roles and switch between them. See [Security, Tenancy, Roles & Plan Limits](doc:api/security).
- **API.** The Customer Platform talks to the Laravel API at `/api/v1` with a **Sanctum bearer token**. Every response uses the same envelope: `{ "success": true|false, "message": "…", "data": … }`. External systems use the separate **public connector API** (`/api/v1/public/*`) with scoped tokens. See [REST API Conventions](doc:api/rest-api).
- **Customer Platform.** A Next.js app. It shows each user only the modules their roles allow, and redirects the rest to an access-denied page.
- **Marketing Website.** A separate Next.js app with links to sign-up and sign-in on the platform. Its lead forms can post to your own webhook. See [Website Overview](doc:web/overview).
- **Realtime.** **Laravel Reverb** (Pusher protocol) pushes inbox, notification and call events on a private channel per workspace (`business.{id}`), so new messages, delivery ticks and incoming calls appear without a refresh. See [Realtime Events](doc:api/realtime).
- **Queues and scheduler.** Campaign sending, outgoing webhooks and e-mail reports run as **queued jobs** on the `database` queue (`php artisan queue:work`). A **scheduler** (`php artisan schedule:run` every minute) dispatches scheduled campaigns, closes 24-hour reply windows, auto-solves silent chats, runs chatbot timers, reconciles payments and sends scheduled reports. See [Architecture, Queues & Scheduler](doc:api/architecture).
- **WhatsApp.** Each business connects its own WhatsApp Business number through **Meta Embedded Signup**. Meta delivers incoming messages and status updates to the API webhook at `/api/v1/webhooks/whatsapp`. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app).

![Customer Platform dashboard](/docs/omniconnect/images/platform-dashboard.webp "The Customer Platform dashboard: live inbox, KPIs, message volume and latest activity")

## Key features

- **Team inbox** with assignment to agents and teams (manual, round robin or least busy), auto-solve for silent chats, tags, internal notes, canned responses, the 24-hour reply window, template sending and AI reply suggestions and summaries.
- **WhatsApp groups** and **WhatsApp Business Calling** in the browser (WebRTC audio), with a call log and call analytics.
- **Contacts** with custom attributes, segments, tags, CSV and Excel (.xlsx) import, CSV export, and blocked contacts.
- **Message templates**: a library of ready-made templates plus a builder with a live WhatsApp preview, submitted to Meta for approval.
- **Broadcast campaigns** with a five-step wizard (basics, audience, message, schedule, review), scheduling, delivery reports and resend of failed messages.
- **Automation**: automation rules, a visual **chatbot builder** with starter templates, drips, sequences and **WhatsApp Flows**.
- **AI assistant**: reply suggestions, conversation summaries, a campaign copywriter, a compliance check, flow generation and a knowledge base for the AI agent.
- **Commerce**: catalog and storefront (with **Sync to WhatsApp** for the WhatsApp catalog), orders including manual orders, checkout settings, **payment links and QR codes** via Razorpay or Creem, transactions, order automations, **Shopify orders and abandoned carts**.
- **Connectors**: HubSpot, Google Sheets and Shopify integrations, a public REST API with scoped tokens and logs, and outgoing webhooks with delivery logs.
- **Analytics** for the inbox and WhatsApp calls, plus **scheduled e-mail reports**.
- **Subscriptions and billing**: a 14-day trial on sign-up, monthly and yearly plans paid through Razorpay or Creem, invoices with GST details and plan limits.
- **Team and security**: ten roles, teams, two-step verification with recovery codes, sign-in with an e-mail code, password reset by e-mail code, optional Google, Facebook and Apple sign-in, notification preferences with browser push, workspace backups and restore, and WhatsApp chat import.
- **Global search** (<kbd>Ctrl</kbd> + <kbd>K</kbd>) and a light and dark theme.

## The recommended path

:::steps
### Read the requirements and costs
Check [Requirements](doc:installation/requirements) and [Third-Party Service Costs](doc:admin/third-party-costs) so every account is ready.

### Run it locally
Follow [Localhost Setup](doc:installation/localhost-setup), with [Environment Configuration](doc:installation/environment-configuration) and [Database, Migrations & Seeders](doc:installation/database) at hand.

### Deploy the API
[Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) → [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) → [Domains, Nginx & SSL](doc:installation/domains-ssl).

### Publish the platform and website
[Deploy the Platform & Website](doc:installation/frontend-hosting) to Firebase Hosting or your own Node.js server.

### Connect WhatsApp and go live
[Meta App & WhatsApp Cloud API](doc:providers/meta-app) → [Create Your First Workspace](doc:installation/first-workspace) → [Setup Guide (First 10 Steps)](doc:installation/setup-guide).
:::

## Where to go next

:::cards
- [Platform Overview](doc:admin/overview) What the Customer Platform contains and how roles work.
- [Demo Instructions](doc:admin/demo-instructions) Live demo links and a 15-minute tour.
- [Installation Overview](doc:installation/overview) The full install, step by step.
- [FAQs](doc:faqs) Quick answers to common setup questions.
:::
