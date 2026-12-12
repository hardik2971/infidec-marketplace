---
title: Changelog
description: Release history of OmniConnect: the 1.0.2 and 1.0.1 fixes and new features, and every module shipped in the first release of the API, platform and website.
---

OmniConnect follows semantic versioning. Each release lists what changed in the **API** (`omniconnect-api`), the **Customer Platform** (`omniconnect-front`) and the **Marketing Website** (`omniconnect-website`), and what to do when you update an existing installation.

## v1.0.2 — 10 December 2026

Three settings that were stored but not applied now work: automatic campaign retries, the monthly AI reply limit, and IP allow-lists for API tokens.

**Fixed**

- **Campaigns**: **Retry failed messages automatically** now does what it says, for broadcasts and drip campaigns. Temporary failures (WhatsApp busy, unreachable or rate-limiting) are retried up to 4 times, 15 minutes, 1 hour, 4 hours and 12 hours after the last failure. Permanent failures, such as a wrong number or a rejected template, are never resent. The new `campaigns:retry-failed` command runs every 5 minutes ([Broadcast Campaigns](doc:admin/campaigns#automatic-retries)).
- **AI agent**: the plan's monthly AI replies (`ai_replies_per_month`) are now enforced. When they are used up, the agent hands its chats to your team and the owner is notified once that month. A workspace whose trial or subscription has ended gets no AI agent replies ([AI Assistant & Copywriter](doc:admin/ai-assistant#the-monthly-reply-limit)).

**New**

- **API tokens**: **Allowed IP addresses** limits a token to up to 50 IPv4 or IPv6 addresses or CIDR ranges, set when you create the token or later with **Allowed IPs** on its row. Calls from any other address get `403 IP_NOT_ALLOWED` ([API Access & Tokens](doc:admin/api-access#limit-a-token-to-your-ip-addresses)).
- **Main API**: `PATCH /connectors/api/tokens/{id}` changes a token's `allowed_ips`, and `POST /connectors/api/tokens` accepts it ([REST API Conventions](doc:api/rest-api)). The OpenAPI document lists the new error code.
- **Tests**: Creem subscription billing, automatic retries, the AI reply limit and IP allow-lists are covered; the API suite now has 260 tests ([Testing & Quality](doc:api/testing)).

**Upgrade notes**

- Two additive migrations: `retry_count` on `campaign_contacts` and `drip_recipient_messages`, and `allowed_ips` on `connector_api_tokens`. Run `php artisan migrate --force` ([Database](doc:installation/database)).
- Deploy the API first, then the Customer Platform. No new environment variables. The Marketing Website is unchanged.
- The scheduler must be running for automatic retries ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).
- After the update, campaigns with automatic retries on also retry temporary failures from the previous 24 hours.
- Existing API tokens have no allow-list and keep working from any address.

## v1.0.1 — 9 December 2026

A fix-and-finish release. Every screen of the Customer Platform now sends what the API accepts and shows what it returns, the warnings and workarounds in these docs are gone, and several features that were API-only are now in the platform.

**Fixed**

- **Contacts**: **Add a contact** saves tags, source and campaign consent; the segment builder's *has*, *has no value*, *is set* and *is not set* operators, attribute rules, preview and save work; dropdown options show only for the Dropdown attribute type ([Contacts](doc:admin/contacts), [Attributes & Segments](doc:admin/segments-attributes)).
- **Campaigns**: the wizard supports all four audiences (all contacts, a contact list, tags, a segment), creates the campaign and then sends it or schedules it; the daily-limit card and the **Sending** / **Completed** tabs work ([Broadcast Campaigns](doc:admin/campaigns)).
- **Dashboard**: the live inbox card, the messages-by-day chart and the 7 / 30 / 90-day range ([Dashboard](doc:admin/dashboard)).
- **Templates**: **Save draft** works without a connected number, and a notice links to Settings › WhatsApp channel when none is connected ([Message Templates](doc:admin/message-templates)).
- **Drips & sequences**: saving, pause and resume, and the text, template, image, video and sticker sequence steps ([Drips & Sequences](doc:admin/drips-sequences)).
- **Automation rules**: every trigger, condition and action is in the editor; built-in rules show When / Then and only their reply and on/off can be changed ([Automation Rules](doc:admin/automation-rules)).
- **Chatbot builder**: all 22 step types are in the palette, new steps are placed clear of others and connected automatically, and button and list options branch per option ([Chatbots & Chatbot Builder](doc:admin/chatbots)).
- **AI**: every AI feature works when a provider is configured and is hidden when none is (`features.ai_enabled`, `GET /auth/config`, `GET /ai/status`) ([AI Assistant & Copywriter](doc:admin/ai-assistant)).
- **Commerce**: order automations, order statuses (pending, processing, completed, cancelled) and payment statuses (unpaid, paid, refunded); payment links and QR codes can be created, listed, cancelled and sent in chat ([Orders & Checkout](doc:admin/orders-checkout), [Payment Links, QR & Transactions](doc:admin/payments)).
- **Analytics**: inbox and calls analytics, filters by operator, team, agent and date range (including Today), and CSV export by type ([Analytics & Reports](doc:admin/analytics)).
- **Settings**: inbox and chatbot settings are saved on the server; notification preferences (bell, push, sound, per-event options, muted types) are applied by the server; the business-hours time zone list includes current names such as Asia/Kolkata and defaults to the business or browser time zone; profile (`GET` / `PATCH /users/me`) works for every role ([Inbox Settings](doc:admin/inbox-settings), [Notification Settings](doc:admin/notification-settings)).
- **Billing**: Switch plan shows the real plans, prices, cycles and currencies; a switch takes effect at the end of the current period, with no proration; payment rows are dated ([Billing, Plans & Limits](doc:admin/billing)).
- **Backups**: choose the modules to export, restore from a `.zip` file, and the chat import fields ([Backups & Data Export](doc:admin/data-backups)).
- **Members & teams**: the team member picker, and the default **General** team now includes the Owner ([Team, Teams & Roles](doc:admin/team-roles)).
- **Stability**: each section of the platform has its own error screen with **Try again**, and navigating away recovers.
- **Links**: the platform links to `/legal/terms`, `/legal/privacy` and `/contact-sales`; old platform paths (`/login`, `/register`, `/invitation`) and old website paths (`/terms`, `/privacy`, `/contact`) redirect.
- **`.env.example`**: `DB_PORT=3306` and `OPENAI_MODEL=gpt-4o-mini` ([Environment Configuration](doc:installation/environment-configuration)).

**New**

- **Inbox**: **New chat** (pick a contact or enter a number, then send a template), sending reactions from the hover picker, the typing indicator, and notification links that open `/inbox?c=<id>` ([Team Inbox](doc:admin/team-inbox)).
- **Inbox settings**: auto-assign (off, round robin or least busy), maximum open chats per member, auto-solve after N silent hours (the `inbox:auto-resolve` command runs every 15 minutes), sign replies with my name, and the welcome message from the built-in Welcome Message rule ([Inbox Settings](doc:admin/inbox-settings)).
- **WhatsApp calls card** in notification settings: **Available to take calls** and **Ringtone for incoming calls**. Incoming calls ring only available owners, administrators and operators ([Notification Settings](doc:admin/notification-settings)).
- **Contacts**: **Block number** and unblock on the **Blocked** tab; import from `.csv` or `.xlsx`, up to 10,000 rows, with a four-card review ([Import & Export Contacts](doc:admin/contact-import)).
- **Groups**: a **New group** button ([WhatsApp Groups](doc:admin/groups)). **Calls**: search the call list ([WhatsApp Calling](doc:admin/calling)).
- **Templates**: drafts can be submitted for review later ([Message Templates](doc:admin/message-templates)).
- **Campaigns**: **Unschedule** (back to draft), link clicks in the report, and deep links `/campaigns/new?type=drip&drip_id=` and `?segment_id=` ([Broadcast Campaigns](doc:admin/campaigns)).
- **Sequences**: enrol contacts manually (`POST /sequences/{id}/enroll`) ([Drips & Sequences](doc:admin/drips-sequences)).
- **Chatbots**: new bots, templates, imports and AI-generated flows start as **Draft**; going Live is refused with a list of problems when the flow is incomplete (422 `CHATBOT_NOT_READY`); `POST /bot/flows` always creates a draft; new **Google Sheet** step ([Chatbots & Chatbot Builder](doc:admin/chatbots)).
- **Google Sheets**: the rule action **Add a row to Google Sheets** (`append-google-sheet`) and the bot step append rows; the connector card checks a spreadsheet, picks a tab and shows a preview ([Integrations](doc:admin/integrations), [Google](doc:providers/google)).
- **Knowledge base**: active entries feed the AI agent, with an on/off switch per entry ([Knowledge Base](doc:admin/knowledge-base)).
- **Catalog**: products store a sale price, stock, catalog content ID and active flag, the currency defaults to the store currency, and **Sync to WhatsApp** pushes products to the WhatsApp catalog (`POST /products/catalog-sync`) ([Catalog & Storefront](doc:admin/catalog-storefront)).
- **Storefront** page with WhatsApp links, a QR code and a share message, with no Shopify needed (`GET /checkout/storefront`).
- **Orders**: **New order** for manual orders (`POST /orders`) ([Orders & Checkout](doc:admin/orders-checkout)).
- **Payments**: the buyer page `/pay/complete` after a Creem or Razorpay payment, backed by public status endpoints; the Creem connect form asks for currency, tax mode and tax category ([Payment Links, QR & Transactions](doc:admin/payments), [Payments (Razorpay & Creem)](doc:providers/payments)).
- **Shopify**: the **Commerce › Shopify store** page, connection completed on `/shopify/finish`, a separate **Install from Shopify App Store** button, the add-on returning to `/commerce/shopify`, and an **Abandoned carts** page with stats, recovery settings and the carts table ([Shopify & Abandoned Carts](doc:admin/shopify)).
- **Members**: **Resend invitation** (`POST /users/{id}/resend-invitation`) and **Disable access** / **Enable access**; invitations open `/accept-invite?token=` and existing users accept with the token only ([Team, Teams & Roles](doc:admin/team-roles)).
- **Two-factor authentication**: a QR code at setup, 10 recovery codes (shown and downloadable once, regenerable, accepted at sign-in), and turning 2FA off with a code or a recovery code ([Profile & Security (2FA)](doc:admin/security)).
- **Sign-in**: **Forgot password** with an e-mailed code; a sign-up e-mail code step (`SIGNUP_EMAIL_OTP`); Google, Facebook and Apple sign-in buttons when their `NEXT_PUBLIC_*` variables are set; onboarding progress is stored and only Owners who haven't finished it are sent there; the website's `plan` / `cycle` sign-up parameters carry through to onboarding and billing ([Sign Up, Sign In & Onboarding](doc:admin/getting-started)).
- **Scheduled reports**: a send time (HH:MM), plus a time zone on account schedules ([Analytics & Reports](doc:admin/analytics)).
- **API tokens**: grouped scopes, status tabs (active, expired, revoked, all), search and pagination; `GET /connectors/api/tokens` is paginated and lists active tokens by default ([API Access & Tokens](doc:admin/api-access), [Public Connector API](doc:api/public-api)).
- **Webhooks**: a name, a signing secret you can regenerate, and **Send test delivery** (`POST /connectors/webhooks/{id}/test`) ([Outgoing Webhooks](doc:admin/webhooks)).
- **Tests**: the API suite now has 239 tests ([Testing & Quality](doc:api/testing)).

**Marketing Website**

- The integrations list shows only the real integrations: WhatsApp Cloud API, Shopify, HubSpot, Google Sheets, Razorpay, Creem, Gemini, OpenAI, Claude, and Webhooks & REST API.
- Pricing is one Pro plan, monthly or yearly, in USD, INR or EUR, matching the platform's plan catalogue.
- Sample testimonials, statistics, SLA and CSAT copy were removed; `/resources/customers` is now **Use cases**; old paths redirect ([Website Overview](doc:web/overview), [Website Content](doc:web/content)).

**Upgrade notes**

- Eight additive migrations: webhook name, 2FA recovery codes, report send time, the default-team owner fix, the `inbox_settings` table, commerce product, order and store-currency fields, knowledge base entry `is_active`, and `onboarding_completed_at` (existing workspaces are marked as onboarded). Run `php artisan migrate --force` ([Data Model](doc:api/data-model), [Database](doc:installation/database)).
- Optional new variables: `SIGNUP_EMAIL_OTP` in the API `.env`, and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_FACEBOOK_APP_ID`, `NEXT_PUBLIC_APPLE_CLIENT_ID` and `NEXT_PUBLIC_APPLE_REDIRECT_URI` in the Customer Platform ([Environment Configuration](doc:installation/environment-configuration)).
- Make sure the scheduler runs, so that `inbox:auto-resolve` can solve silent chats ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).
- Per-tab analytics report schedules are now weekly, with a send time and time zone.

## v1.0.0 — 12 December 2026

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

- Home, features (11 pages), solutions (3 teams, 6 industries), pricing with a monthly / yearly toggle, integrations (index, library, overview, 16 pages), blog (6 posts), customer stories, chatbot library, ebooks, ROI calculator, about, and privacy, terms, refund and cookie pages ([Website Overview](doc:web/overview)).
- Sign-up links to the platform with `plan`, `cycle` and `ref` parameters.
- Contact-sales and book-a-demo forms with validation, honeypot, fill-time check, rate limit, optional Cloudflare Turnstile and signed webhook delivery ([Lead Forms & Spam Protection](doc:web/lead-forms)).
- Metadata, Open Graph images, JSON-LD, generated `sitemap.xml` and `robots.txt`, cookie consent with Google Analytics 4 and Microsoft Clarity loaded only after consent ([Branding, SEO, Consent & Analytics](doc:web/branding-seo)).

**Deployment**

- One `firebase.json` that deploys the Customer Platform and the Marketing Website to two Firebase Hosting sites with server-side rendering, or run both with `npm run build && npm run start` behind Nginx ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

:::note No mobile app in this release
OmniConnect 1.0.0 contains no mobile app. The API already supports mobile push (FCM and APNs) and the full REST API, so you can build your own app on top of it.
:::

## Updating an existing installation

Each release above lists its own upgrade notes. The general procedure:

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
