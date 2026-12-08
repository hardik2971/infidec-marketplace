---
title: Changelog
description: Release history of OmniConnect, with every module shipped in the first release of the API, the Customer Platform and the Marketing Website.
---

OmniConnect follows semantic versioning. Each release lists what changed in the **API** (`omniconnect-api`), the **Customer Platform** (`omniconnect-front`) and the **Marketing Website** (`omniconnect-website`), and what to do when you update an existing installation.

## v1.0.0 — 8 December 2026

First release of OmniConnect: a multi-tenant WhatsApp Business automation SaaS made of a Laravel API, the Customer Platform and the Marketing Website.

**API (Laravel 12)**

- PHP 8.2+ (8.3 recommended), MySQL 8, versioned REST API under `/api/v1` with a single JSON response envelope and a `GET /api/v1/health` check ([REST API Conventions](doc:api/rest-api)).
- Sanctum token authentication, multi-tenant workspaces (businesses) with strict tenant scoping, ten roles and plan-limit checks (`PLAN_LIMIT_REACHED`, `PLAN_UPGRADE_REQUIRED`, `SUBSCRIPTION_REQUIRED`) ([Security, Tenancy, Roles & Plan Limits](doc:api/security)).
- Database queue for campaigns, webhooks, imports and reports; the Laravel scheduler for scheduled campaigns, drips, reports and maintenance; Laravel Reverb websockets for live inbox, notifications and calls ([Architecture, Queues & Scheduler](doc:api/architecture), [Realtime Events (Reverb)](doc:api/realtime)).
- WhatsApp Cloud API integration: Embedded Signup, phone numbers, the signed WhatsApp webhook, templates, media, groups, WhatsApp Flows and WhatsApp Business Calling ([Providers Overview](doc:providers/overview)).
- AI provider switch `AI_PROVIDER` = `anthropic` or `openai` (any OpenAI-compatible endpoint, such as Google Gemini) ([AI Providers](doc:providers/ai)).
- Payments with Razorpay and Creem for workspace commerce, and subscription billing for the SaaS owner ([Payments (Razorpay & Creem)](doc:providers/payments)).
- Push notifications: browser Web Push (VAPID), and FCM HTTP v1 (Android) and APNs (iOS) for a mobile app you build yourself ([Push Notifications](doc:providers/push)).
- Public connector API with scoped tokens and rate limits, outgoing webhooks with logs ([Public Connector API](doc:api/public-api)).
- `php artisan omniconnect:demo-account` to create or reset a public demo workspace ([Demo Account](doc:installation/demo-account)).
- Ready-made Nginx, systemd (queue worker, Reverb) and cron files for an Ubuntu server ([Ubuntu Server Deployment](doc:installation/ubuntu-server)).

**Customer Platform (Next.js 16)**

- Create a workspace with a **14-day trial**, sign in with a password or an e-mail code, team invitations and an onboarding wizard ([Sign Up, Sign In & Onboarding](doc:admin/getting-started)).
- **Dashboard** with a live inbox card, KPIs, message volume and latest activity ([Dashboard](doc:admin/dashboard)).
- **Team inbox** with assignment, statuses, notes, canned responses, the 24-hour window indicator, AI reply suggestions and summaries ([Team Inbox](doc:admin/team-inbox)).
- **WhatsApp groups** ([WhatsApp Groups](doc:admin/groups)) and **WhatsApp calling** in the browser (WebRTC audio) with a call log ([WhatsApp Calling](doc:admin/calling)).
- **Notifications** centre and per-user notification preferences with browser push ([Notifications](doc:admin/notifications)).
- **Contacts**, CSV / XLSX import and export, custom attributes and segments ([Contacts](doc:admin/contacts), [Import & Export Contacts](doc:admin/contact-import), [Attributes & Segments](doc:admin/segments-attributes)).
- **Message templates** with a builder and live WhatsApp preview, submitted to Meta for approval ([Message Templates](doc:admin/message-templates)).
- **Broadcast campaigns**: wizard, scheduling, delivery reports ([Broadcast Campaigns](doc:admin/campaigns)).
- **Chatbots** with a visual drag-and-drop builder, **automation rules**, **drips & sequences** and **WhatsApp Flows** ([Chatbots & Chatbot Builder](doc:admin/chatbots), [Automation Rules](doc:admin/automation-rules), [Drips & Sequences](doc:admin/drips-sequences), [WhatsApp Flows](doc:admin/whatsapp-flows)).
- **AI assistant**: reply suggestions, conversation summaries, copywriter, compliance check, flow generation and a **knowledge base** ([AI Assistant & Copywriter](doc:admin/ai-assistant), [Knowledge Base](doc:admin/knowledge-base)).
- **Commerce**: catalog and storefront, orders, checkout settings, payment links, QR codes and transactions, order automations, Shopify orders and abandoned carts ([Catalog & Storefront](doc:admin/catalog-storefront), [Orders & Checkout](doc:admin/orders-checkout), [Payment Links, QR & Transactions](doc:admin/payments), [Order Automations](doc:admin/order-automations), [Shopify & Abandoned Carts](doc:admin/shopify)).
- **Connectors**: HubSpot, Google Sheets and Shopify integrations, API access tokens with request logs, outgoing webhooks with delivery logs ([Integrations](doc:admin/integrations), [API Access & Tokens](doc:admin/api-access), [Outgoing Webhooks](doc:admin/webhooks)).
- **Analytics**: overview, inbox and operator performance, WhatsApp calls, and scheduled e-mail reports ([Analytics & Reports](doc:admin/analytics)).
- **Settings**: WhatsApp channel, team members and roles, teams, inbox settings, canned responses, materials, tags, business hours, contact sources, blocked contacts, notification preferences, profile and two-factor authentication, backups and data export ([WhatsApp Channel](doc:admin/channel), [Team, Teams & Roles](doc:admin/team-roles), [Profile & Security (2FA)](doc:admin/security), [Backups & Data Export](doc:admin/data-backups)).
- **Billing**: your plan and usage, switch plan (monthly or yearly), payments, invoices and usage charges ([Billing, Plans & Limits](doc:admin/billing)).
- **Help centre** inside the app.
- Optional click-to-fill demo access card on the sign-in page (`NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD`).
- Light and dark themes, responsive layout, role-based navigation.

**Marketing Website (Next.js 16)**

- Home, features (11 pages), solutions (3 teams, 6 industries), pricing with a monthly / yearly toggle, integrations (index, library, overview, 16 pages), blog (6 posts), customer stories, chatbot library, ebooks, ROI calculator, about, careers, and privacy, terms, refund and cookie pages ([Website Overview](doc:web/overview)).
- Sign-up links to the platform with `plan`, `cycle` and `ref` parameters.
- Contact-sales and book-a-demo forms with validation, honeypot, fill-time check, rate limit, optional Cloudflare Turnstile and signed webhook delivery ([Lead Forms & Spam Protection](doc:web/lead-forms)).
- Metadata, Open Graph images, JSON-LD, generated `sitemap.xml` and `robots.txt`, cookie consent with Google Analytics 4 and Microsoft Clarity loaded only after consent ([Branding, SEO, Consent & Analytics](doc:web/branding-seo)).

**Deployment**

- One `firebase.json` that deploys the Customer Platform and the Marketing Website to two Firebase Hosting sites with server-side rendering, or run both with `npm run build && npm run start` behind Nginx ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

:::note No mobile app in this release
OmniConnect 1.0.0 contains no mobile app. The API already supports mobile push (FCM and APNs) and the full REST API, so you can build your own app on top of it.
:::

## Updating an existing installation

Future releases will be listed above with their upgrade notes. The general procedure:

1. Back up the MySQL database and your `storage/` folder ([Updates, Backups & Monitoring](doc:installation/backups)), and commit your own changes in Git.
2. Merge the new release into your copy, keeping your `.env`, `.env.local` / `.env.production.local` files, `firebase.json`, `.firebaserc` and brand assets.
3. API: `composer install --no-dev --optimize-autoloader`, `php artisan migrate --force`, `php artisan optimize`, then restart the queue worker and Reverb ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).
4. Customer Platform and Marketing Website: `npm ci`, delete `.next`, rebuild and deploy ([Deploy the Platform & Website](doc:installation/frontend-hosting), [Build & Deploy](doc:web/deployment)).

## Related

:::cards
- [Introduction](doc:intro) What OmniConnect is and what is in the package.
- [Updates, Backups & Monitoring](doc:installation/backups) Back up before every update.
- [Support](doc:support) How to report an issue.
:::
