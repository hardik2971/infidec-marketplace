---
title: Introduction
description: OmniConnect is a self-hosted, multi-tenant WhatsApp-first omnichannel SaaS with a Laravel API, a Next.js Customer Platform and a Next.js Marketing Website.
---

Welcome to the **OmniConnect** documentation. OmniConnect is a self-hosted, multi-tenant SaaS that puts **WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail, website chat and phone calls** in one team inbox, then automates the work around it with chatbots, AI agents, campaigns, a CRM pipeline, bookings and in-chat payments.

You install OmniConnect on your own server and sell it to businesses. Each business signs up on your website, gets its own **workspace** with a 14-day free trial, connects its own WhatsApp number and other channels, invites its team and pays you a monthly or yearly subscription. Workspaces are fully isolated from each other.

:::warning No mobile app in the package
OmniConnect is a **web product**: a Laravel REST API, a Next.js Customer Platform and a Next.js Marketing Website. It runs in any modern desktop or mobile browser. **No native Android or iOS app is included.** The API supports browser Web Push, and mobile push (Firebase Cloud Messaging for Android, APNs for iOS) for a mobile app you build yourself.
:::

:::note Version
This guide covers **OmniConnect 1.0.0**. See the [Changelog](doc:changelog).
:::

## What is in the download

| Folder | Part | Technology | What it does |
|---|---|---|---|
| `api/` | **API** | Laravel 12, PHP 8.2+ (8.3 recommended), MySQL 8, Sanctum, Reverb, database queue, scheduler | REST API under `/api/v1`, webhooks for every channel, payment and connector, queued jobs, scheduled tasks and realtime events. Includes the automated tests and `.env.example`. |
| `platform/` | **Customer Platform** | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | The web app every business uses: inbox, calls, contacts, CRM, campaigns, automations, commerce, connectors, analytics, billing and settings (port `3001`) |
| `website/` | **Marketing Website** | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | Your public product site: features, solutions, integrations, pricing, blog, book-a-demo and contact-sales forms, legal pages (port `3000`) |
| `deployment/` | **Server templates** | Nginx, systemd, cron, PM2 | Nginx sites for the API and the two apps, the queue worker and Reverb services, the scheduler cron file and the PM2 file |
| `documentation/` | **Offline guide** | HTML | An offline copy of the guide, screenshots and `THIRD-PARTY-LICENSES.md` |

In this guide, `api/`, `platform/` and `website/` always mean these three folders.

The download contains **no API keys, no `.env` files, no database and no installed dependencies**. `composer install` and `npm install` fetch the open-source packages. There is no purchase-code lock and no call to the author's servers.

![Marketing website](/docs/omniconnect/images/website-home.webp "The Marketing Website home page")

## Technical requirements

| Requirement | Version |
|---|---|
| **PHP** | 8.2 or newer (`"php": "^8.2"`); **8.3 recommended** |
| **Composer** | 2.x |
| **MySQL** | 8.0, `utf8mb4` with `utf8mb4_unicode_ci` |
| **Node.js** | 22 LTS (`"engines": { "node": "22" }`) with npm 10+ |
| **Server** | Ubuntu 22.04 or 24.04 with Nginx, PHP-FPM, MySQL, systemd and cron |

Full list, including PHP extensions and server sizing: [Requirements](doc:installation/requirements).

## Your own server and accounts

You create your own server, database, Meta app, AI provider key, payment and other accounts, and put their values in your own `.env` files. Use addresses such as `https://api.your-domain.com` (API), `https://app.your-domain.com` (Customer Platform) and `https://your-domain.com` (Marketing Website). See [Environment Configuration](doc:installation/environment-configuration).

You can install OmniConnect and open every screen **without any third-party account**. Channels, payments and AI show that they are not connected until keys are added. To see every screen with data, load the fictitious sample workspace with one command ([Sample Data & Demo Reset](doc:installation/sample-data)).

## Third-party services and costs

WhatsApp messaging (billed by Meta), SMS and call minutes (Twilio, Exotel), AI usage (OpenAI, Anthropic or another provider), Meta ad spend, payment gateway fees (Razorpay, Creem), e-mail sending, hosting and domains are charged by those providers. Every integration is optional.

:::warning Not included in the purchase price
External services involve **additional costs that are not covered by the purchase price**. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

## Use of AI tools

AI coding assistants were used to help write and refactor parts of the source code and this documentation. The author reviewed, tested and integrated all of it; the API has **739 automated tests**. No AI-generated images, audio or other media are sold as part of the download: the logo, icons and illustrations are hand-made SVG and the screenshots show the real product with fictitious sample data.

The **in-app AI features** (AI agents that answer chats and calls from a knowledge base, reply suggestions and summaries, the copilot, the campaign copywriter and compliance check, AI-generated chatbots and WhatsApp Flows, comment classification and call transcripts) call the AI provider **you** or each workspace configure: OpenAI, Anthropic or any OpenAI-compatible API such as Google Gemini. They are optional. Without a key the platform hides them and everything else works. See [AI Providers](doc:providers/ai).

## How OmniConnect is put together

- **Tenancy.** Every business is a **workspace** (a row in `businesses`). Every business table carries a `business_id`, and every query is scoped to the signed-in user's active workspace. One person can belong to several workspaces with different roles and switch between them. See [Security, Tenancy, Roles & Plan Limits](doc:api/security).
- **API.** The Customer Platform talks to the Laravel API at `/api/v1` with a **Sanctum bearer token**. Every response uses the same envelope: `{ "success": true|false, "message": "…", "data": … }`. External systems use the separate **public connector API** (`/api/v1/public/*`) with scoped tokens. See [REST API Conventions](doc:api/rest-api).
- **Customer Platform.** A Next.js app. It shows each user only the modules their roles allow, and the API checks the role on every request. The interface is available in **English, Spanish and Hindi**.
- **Marketing Website.** A separate Next.js app with links to sign-up and sign-in on the platform. Its lead forms can post to your own webhook. See [Website Overview](doc:web/overview).
- **Realtime.** **Laravel Reverb** (Pusher protocol) pushes inbox, notification and call events on private channels, so new messages, delivery ticks and incoming calls appear without a refresh. See [Realtime Events](doc:api/realtime).
- **Queues and scheduler.** Incoming channel events, campaign sending, outgoing webhooks, imports and e-mail reports run as **queued jobs** on the `database` queue (`php artisan queue:work`). A **scheduler** (`php artisan schedule:run` every minute) dispatches scheduled campaigns, posts and voice campaigns, reads e-mail mailboxes, closes 24-hour reply windows, auto-solves silent chats, runs chatbot timers, reconciles payments and sends scheduled reports. See [Architecture, Queues & Scheduler](doc:api/architecture).
- **Channels.** Each business connects its own WhatsApp Business number through **Meta Embedded Signup**, and its other channels from **Settings → Channels** with its own accounts. Meta delivers WhatsApp events to `/api/v1/webhooks/whatsapp`. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app) and [Channels](doc:admin/channels).

![Customer Platform dashboard with sample data](/docs/omniconnect/images/platform-dashboard-sample.webp "The dashboard of the sample workspace Lumen Living (fictitious data)")

## Key features

- **Team inbox** for WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail and website chat: assignment to people and teams (manual, round robin or least busy), per-member channel access, tags, internal notes, canned responses, AI reply suggestions and summaries, the 24-hour window, auto-solve and business hours.
- **Calls**: WhatsApp calling in the browser, phone numbers through Twilio or Exotel, voice bots and voice campaigns, call transcripts and call analytics.
- **Automation**: rules, a visual chatbot builder with starter templates, AI agents with a knowledge base (including PDF files), comment-to-DM for Instagram and Facebook, drips, sequences and WhatsApp Flows.
- **Campaigns**: WhatsApp template broadcasts, SMS and e-mail campaigns with fallback to the next channel, scheduling, automatic retries, Meta click-to-WhatsApp ads, social posts and a template library.
- **CRM**: contacts, segments, custom attributes, CSV and Excel import, Meta ad leads, sales pipelines with deals, appointments with booking links and staff calendars.
- **Commerce**: product catalogue and storefront, orders, checkout in chat, payment links and QR codes via Razorpay or Creem, discount codes, abandoned-cart recovery, Shopify and WooCommerce stores.
- **Connectors**: a REST API with scoped keys and a built-in reference, signed outgoing webhooks, Google Sheets and Google Calendar, HubSpot, Salesforce and Zoho CRM.
- **Analytics**: dashboard, inbox performance, WhatsApp calls and cart recovery, plus scheduled e-mail reports.
- **SaaS**: sign-up with an e-mail code or Google, Facebook and Apple sign-in, a 14-day trial, three plan tiers (Starter, Pro, Enterprise) with limits enforced by the server, Razorpay and Creem subscriptions, PDF invoices with GST details, a help centre with support tickets and a support desk for your own team.
- **Team and security**: ten roles, teams, two-step verification with recovery codes, notification preferences with browser push, workspace backups and restore, WhatsApp chat import, global search (<kbd>Ctrl</kbd> + <kbd>K</kbd>) and a light and dark theme.

## The recommended path

:::steps
### Read the requirements and costs
Check [Requirements](doc:installation/requirements) and [Third-Party Service Costs](doc:admin/third-party-costs) so every account is ready.

### Run it locally
Follow [Localhost Setup](doc:installation/localhost-setup), with [Environment Configuration](doc:installation/environment-configuration) and [Database, Migrations & Seeders](doc:installation/database) at hand. Load [sample data](doc:installation/sample-data) to explore every screen.

### Deploy the API
[Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) → [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) → [Domains, Nginx & SSL](doc:installation/domains-ssl).

### Publish the platform and website
[Deploy the Platform & Website](doc:installation/frontend-hosting) with PM2 and Nginx, or on another Node.js host. Make them yours with [Rebranding the Platform & Website](doc:web/rebranding).

### Connect channels and go live
[Meta App & WhatsApp Cloud API](doc:providers/meta-app) → [Create Your First Workspace](doc:installation/first-workspace) → [Setup Guide (First 10 Steps)](doc:installation/setup-guide).
:::

## Where to go next

:::cards
- [Platform Overview](doc:admin/overview) What the Customer Platform contains and how roles work.
- [Demo Instructions](doc:admin/demo-instructions) The live demo and a 15-minute tour.
- [Installation Overview](doc:installation/overview) The full install, step by step.
- [FAQs](doc:faqs) Quick answers to common setup questions.
:::
