---
title: Changelog
description: Release history of OmniConnect, starting with the first release of the API, the Customer Platform and the Marketing Website.
---

OmniConnect follows semantic versioning. Each release lists what changed in the **API** (`api/`), the **Customer Platform** (`platform/`) and the **Marketing Website** (`website/`), and what to do when you update an existing installation.

## v1.0.0 — 24 December 2026

First release of OmniConnect: a multi-tenant omnichannel customer messaging SaaS with WhatsApp at its core, made of a Laravel API, the Customer Platform and the Marketing Website.

**API (Laravel 12)**

- PHP 8.2+ (8.3 recommended), MySQL 8, versioned REST API under `/api/v1` with a single JSON response envelope and a `GET /api/v1/health` check ([REST API Conventions](doc:api/rest-api)).
- Sanctum token authentication, multi-tenant workspaces with strict tenant scoping, roles, and plan limits that the server enforces on every request ([Security, Tenancy, Roles & Plan Limits](doc:api/security)).
- Database queue for campaigns, webhooks, imports and reports; the Laravel scheduler for scheduled campaigns, retries, drips, social posts, voice campaigns, e-mail polling, reports and maintenance; Laravel Reverb websockets for the live inbox, notifications and calls ([Architecture, Queues & Scheduler](doc:api/architecture), [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).
- WhatsApp Cloud API: Embedded Signup, phone numbers, the signed webhook, templates, media, groups, WhatsApp Flows and WhatsApp Business Calling ([Providers Overview](doc:providers/overview)).
- More channels in the same inbox: Instagram and Messenger (one Facebook sign-in), Telegram bots, SMS through Twilio or Exotel, e-mail mailboxes (SMTP and IMAP) and a website chat widget ([Channels](doc:admin/channels), [Telegram & SMS Providers](doc:providers/telegram-sms)).
- Phone calls and numbers through Twilio and Exotel, voice bots and voice campaigns ([Twilio & Exotel (Phone Calls)](doc:providers/twilio-exotel)).
- AI on the operator's keys or each workspace's own keys: Anthropic Claude, OpenAI and OpenAI-compatible providers such as Google Gemini, plus call transcription ([AI Providers](doc:providers/ai)).
- Payments with Razorpay and Creem for workspace commerce (each workspace uses its own account), and subscription billing with GST invoices for the SaaS owner ([Payments (Razorpay & Creem)](doc:providers/payments), [Billing, Plans & Limits](doc:admin/billing)).
- Push notifications: browser Web Push (VAPID), and FCM HTTP v1 (Android) and APNs (iOS) for a mobile app you build yourself ([Push Notifications](doc:providers/push)).
- Public connector API with scoped tokens, IP allow-lists and rate limits; outgoing webhooks with delivery logs ([Public Connector API](doc:api/public-api)).
- Integrations with HubSpot, Salesforce, Zoho, Shopify, WooCommerce, Google Sheets and Google Calendar ([HubSpot, Shopify, Salesforce & Zoho Apps](doc:providers/hubspot-shopify), [Google Sign-In, Sheets & Calendar](doc:providers/google)).
- `php artisan omniconnect:demo-account` and `php artisan omniconnect:demo-data` create a demo workspace filled with fictitious sample data; `--reset` and `DEMO_RESET_EMAIL` keep a public demo fresh ([Demo Account](doc:installation/demo-account)).
- Ready-made Nginx, systemd (queue worker, Reverb) and cron files for an Ubuntu server ([Ubuntu Server Deployment](doc:installation/ubuntu-server)).
- Over 700 automated tests ([Testing & Quality](doc:api/testing)).

**Customer Platform (Next.js 16)**

- Sign up with a free trial, sign in with a password, an e-mail code or Google, team invitations and an onboarding wizard ([Sign Up, Sign In & Onboarding](doc:admin/getting-started)).
- **Dashboard** with a live inbox card, KPIs, charts, campaign results and upcoming bookings ([Dashboard](doc:admin/dashboard)).
- **Team inbox** for every channel: assignment, statuses, notes, canned responses and automatic replies, the reply-window indicator, AI reply suggestions, summaries and tone rewrite ([Team Inbox](doc:admin/team-inbox)).
- **WhatsApp groups**, **WhatsApp calling** in the browser, **phone calls**, **voice bots** and **voice campaigns** ([WhatsApp Groups](doc:admin/groups), [WhatsApp Calling](doc:admin/calling), [Phone Calls & Numbers](doc:admin/phone-calls), [Voice Bots & Voice Campaigns](doc:admin/voice-bots)).
- **Contacts and CRM**: contacts with lifecycle stages, import and export, attributes and segments, ad leads, sales pipelines and deals, calendar and booking links ([Contacts](doc:admin/contacts), [Leads](doc:admin/leads), [Sales Pipelines & Deals](doc:admin/pipelines), [Calendar & Bookings](doc:admin/calendar-bookings)).
- **Campaigns** on WhatsApp, SMS, e-mail, Telegram, Messenger and Instagram with fallback channels, e-mail templates, **Meta ads** and **social posts** ([Campaigns](doc:admin/campaigns), [Meta Ads](doc:admin/meta-ads), [Social Posts](doc:admin/social-posts)).
- **Automation and AI**: visual chatbot builder, AI agents, Comment to DM, automation rules, drips and sequences, WhatsApp Flows, the AI copywriter, the Copilot assistant and a knowledge base that reads files, PDFs and web pages ([Chatbots & Chatbot Builder](doc:admin/chatbots), [AI Agents](doc:admin/ai-agents), [Comment to DM](doc:admin/comment-automations), [AI Assistant & Copywriter](doc:admin/ai-assistant), [Knowledge Base](doc:admin/knowledge-base)).
- **Commerce**: catalog and storefront, orders from every source, checkout, payment links, QR codes, discount codes, order automations, Shopify and WooCommerce stores, abandoned carts ([Orders & Checkout](doc:admin/orders-checkout), [Discount Codes](doc:admin/discounts), [Abandoned Carts & Cart Recovery](doc:admin/abandoned-carts)).
- **Connectors**: integrations, API access tokens with request logs, outgoing webhooks with delivery logs ([Integrations](doc:admin/integrations), [API Access & Tokens](doc:admin/api-access), [Outgoing Webhooks](doc:admin/webhooks)).
- **Analytics**: overview, inbox and operator performance, calls, cart recovery, CSV export and scheduled e-mail reports ([Analytics & Reports](doc:admin/analytics)).
- **Settings**: channels, team members, roles and channel access, teams, inbox settings, notification preferences, profile, two-factor authentication and signed-in devices, interface language, backups and data export ([Team, Teams & Roles](doc:admin/team-roles), [Profile & Security (2FA)](doc:admin/security), [Languages & Translations](doc:admin/languages), [Backups & Data Export](doc:admin/data-backups)).
- **Billing**: Starter, Pro and Enterprise plans, usage, switching plan and cycle, billing details and GST invoices ([Billing, Plans & Limits](doc:admin/billing)).
- **Help and support**: help centre, support tickets, and a support desk for the operator's team ([Support Desk & Help Tickets](doc:admin/support-desk)).
- Optional click-to-fill demo login on the sign-in page (`NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD`). Light and dark themes, responsive layout, role-based navigation.

**Marketing Website (Next.js 16)**

- Home, features, solutions, pricing with a monthly / yearly toggle, integrations, blog, customer stories, chatbot library, ebooks, ROI calculator, about, and legal pages ([Website Overview](doc:web/overview)).
- Sign-up links to the platform with `plan`, `cycle` and `ref` parameters.
- Contact-sales and book-a-demo forms with validation, honeypot, fill-time check, rate limit, optional Cloudflare Turnstile and signed webhook delivery ([Lead Forms & Spam Protection](doc:web/lead-forms)).
- Metadata, Open Graph images, JSON-LD, generated `sitemap.xml` and `robots.txt`, cookie consent with Google Analytics 4 and Microsoft Clarity loaded only after consent ([Branding, SEO, Consent & Analytics](doc:web/branding-seo)).

**Deployment**

- One `firebase.json` that deploys the Customer Platform and the Marketing Website to two Firebase Hosting sites with server-side rendering, or run both with `npm run build && npm run start` behind Nginx ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

:::note No mobile app in this release
OmniConnect 1.0.0 contains no mobile app. The API already supports mobile push (FCM and APNs) and the full REST API, so you can build your own app on top of it.
:::

## Updating an existing installation

Each future release lists its own upgrade notes here. The general procedure:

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
