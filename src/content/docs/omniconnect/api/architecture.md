---
title: Architecture, Queues & Scheduler
description: How a request flows through the OmniConnect API, which jobs run on the database queue, every scheduled command, and how Reverb, storage, mail and external clients fit in.
---

OmniConnect's backend is a modular Laravel monolith: one codebase, one MySQL database and three long-running processes next to PHP-FPM (the queue worker, the Reverb websocket server and the scheduler). There is no Redis or separate message broker to run; the queue, cache and sessions all use MySQL by default.

## Components

```text
 Customer Platform / website chat / mobile app / integrations     Meta · Telegram · Twilio · Exotel · Razorpay
              │  HTTPS /api/v1 (Bearer token)                       Creem · Shopify · WooCommerce · HubSpot
              ▼                                                            │ signed webhooks
 ┌──────────────────────── Nginx → PHP-FPM (Laravel 12) ───────────────────▼───────┐
 │ CORS → auth:sanctum → ResolveBusiness → EnsureBusiness → role → entitlement     │
 │ → controller → service → ApiResponse envelope                                   │
 └───────┬──────────────────────────────┬───────────────────────────────┬─────────┘
         │ SQL                          │ dispatch()                    │ broadcast()
         ▼                              ▼                               ▼
   MySQL 8 (tenant tables      jobs table ──► queue worker ──► Reverb (Pusher protocol)
   with business_id)                  ▲      (php artisan        ▲   private-business.{id}
                                      │       queue:work)        │   private-user.{id}
                    cron: schedule:run every minute               └── browsers (laravel-echo)
```

## Request lifecycle

Every authenticated tenant request to `/api/v1` goes through the same chain. The aliases are registered in `bootstrap/app.php`.

:::steps
### CORS
`config/cors.php` allows the paths `api/*`, `sanctum/csrf-cookie` and `broadcasting/auth` from `FRONTEND_URL` and `WEBSITE_URL` only. CSRF checks are disabled for `api/*` because the API uses bearer tokens, not cookies. The website chat widget routes (`/widget/{key}/*`) answer any origin through their own `WidgetCors` middleware and check the widget's allowed domains themselves.

### auth:sanctum
The `Authorization: Bearer <token>` header is resolved to a user through Sanctum's `personal_access_tokens` table. Missing or invalid tokens get `401 Unauthenticated.`

### business (ResolveBusiness)
Reads the business bound to the token (`personal_access_tokens.business_id`, falling back to `users.current_business_id`), then checks that:
- the user is active (`403 Your account is disabled.`),
- the membership in `business_user` exists and is active (`403 You no longer have access to this business.`),
- the token was created after any `tokens_invalidated_at` cut-off on the user or the business (`401 Session expired. Please sign in again.`).

It then calls `Tenant::set($businessId)` and stores the business and the membership `roles` on the request.

### business.required (EnsureBusiness)
Routes that need a workspace return `409 Select a business account first.` when no business is active.

### role:… (EnsureRole) and support.agent
`role:broadcast_manager`, `role:operator,contact_manager` and so on. A request passes when the membership holds one of the listed roles, or `owner` / `administrator` (they pass every gate). Otherwise `403 You do not have permission to perform this action.` The support desk routes use `support.agent` instead, which lets through only the e-mails listed in `SUPPORT_AGENTS`.

### EnsureEntitlement (plan features)
Applied to plan-gated routes, for example `EnsureEntitlement::class.':scheduled_reports'`, `:meta_ads`, `:voice`, `:comment_to_dm`, `:crm_integrations`, `:knowledge_base`, `:webhook_endpoints`, `:integration:google`. Count limits (contacts, segments, seats, campaigns, channels, integrations) are enforced inside the services. See [Security, Tenancy, Roles & Plan Limits](doc:api/security).

### throttle (ThrottlePerRoute)
`throttle:10,1` style limits. Signed-in users get one counter per route, so a burst on one screen never blocks another; signed-out requests share one counter per address.

### Controller, service, envelope
The controller validates input, calls a service in `app/Services`, and returns an `ApiResponse`. Exceptions on `api/*` are rendered as JSON envelopes: `422` with `errors`, `401`, `404` (`Record not found.` or `Endpoint not found.`), any HTTP exception with its own status, and a generic `500 Something went wrong. Please try again.` when `APP_DEBUG=false`.
:::

The public connector API (`/api/v1/public/*`) uses a different chain: connector token → scope → monthly quota and rate limit. See [Public Connector API](doc:api/public-api).

## Tenancy in jobs and webhooks

Tenant models filter by `Tenant::id()` through a global scope. Code that runs outside a request (jobs, webhooks, scheduled commands) resolves the business first and wraps its work in `Tenant::run($businessId, fn () => …)`, which restores the previous tenant afterwards. Queued jobs receive the business ID and do this inside `handle()`.

## Queue

The queue uses the **database** driver: jobs are rows in the `jobs` table, failures go to `failed_jobs`. `retry_after` is 90 seconds (`DB_QUEUE_RETRY_AFTER`).

```bash title="Production worker (systemd)"
php artisan queue:work database --sleep=3 --tries=3 --max-time=3600 --memory=256
```

:::warning Realtime needs the worker
All realtime events implement `ShouldBroadcast`, so they are queued before Reverb receives them. If the worker is stopped, the inbox stops updating live, campaigns stop sending, e-mail is not read and webhooks pile up as pending.
:::

### Jobs

| Area | Job (in `app/Jobs`) | What it does |
|---|---|---|
| Inbox | `Inbox\ProcessWhatsAppWebhook` | Processes a stored Meta webhook event (messages, statuses, calls, groups, templates). 3 tries, backoff 10 s / 60 s |
| Inbox | `Inbox\ProcessChannelEvent` | Processes an incoming Telegram, SMS, Messenger or Instagram event |
| Inbox | `Inbox\PollEmailChannel` | Reads new mail of one connected mailbox (IMAP) |
| Calls | `Calling\TranscribeCall` | Writes out a recorded call (OpenAI transcription) |
| Calls | `Phone\PlaceCampaignCall` | Places one call of a voice campaign |
| Campaigns | `Campaigns\DispatchCampaign` | Resolves the audience and splits recipients into chunks (`CAMPAIGN_CHUNK_SIZE`, default 70) |
| Campaigns | `Campaigns\SendCampaignChunk` | Sends one chunk of messages on the campaign's channel |
| Campaigns | `Campaigns\ContinueCampaignFallback` | Sends a message on the next channel when the first one did not deliver |
| Campaigns | `Campaigns\RunCampaignSimulationChunk` | Runs a campaign simulation without sending |
| Campaigns | `Campaigns\PublishSocialPost` | Publishes a post to Facebook Pages and Instagram accounts |
| Drips | `Campaigns\EnrollDripCampaign`, `Campaigns\SendDripStep` | Enrols contacts in a drip and sends each step |
| Sequences | `Sequences\SendSequenceStep` | Sends a delayed sequence step |
| Chatbot | `Bot\ResumeBotDelayJob` | Resumes a chatbot session parked on a Time Delay node |
| Automation | `Automation\ProcessCustomerUnresponsiveJob` | Fires the "customer unresponsive" follow-up rule (`CUSTOMER_UNRESPONSIVE_DELAY_SECONDS`, default 600) |
| Comment to DM | `Social\ProcessCommentEvent` | Handles a new Facebook or Instagram comment against the workspace's rules |
| AI | `Knowledge\IndexKnowledgeSource` | Reads a file, web page or Google Sheet into knowledge base chunks |
| Ads | `Ads\FetchMetaLead` | Fetches one Meta Instant Form lead |
| Connectors | `Connectors\DeliverConnectorWebhook` | Delivers a signed outgoing webhook; 3 attempts, backoff 30 s / 120 s. **Send test** (`POST /connectors/webhooks/{id}/test`) makes one signed attempt right away, without the queue |
| Connectors | `Connectors\SyncHubspotContact`, `Connectors\ProcessHubspotWebhookEvents` | HubSpot contact sync in both directions |
| Connectors | `Connectors\SyncCrmContact`, `Connectors\SyncCrmContacts` | Salesforce and Zoho CRM contact sync |
| Connectors | `Connectors\PushAppointmentToCalendar` | Writes an appointment to Google Calendar |
| Payments | `Payments\ProcessRazorpayWebhookEvent`, `Payments\ProcessCreemWebhookEvent` | Process stored payment webhooks |
| Shopify | `Shopify\ProcessShopifyWebhookJob`, `Shopify\RegisterShopifyWebhooksJob`, `Shopify\ProcessAbandonedCartJob`, `Shopify\SyncShopifyOrders`, `Shopify\SyncShopifyProducts` | Shopify order webhooks, webhook registration, abandoned-cart reminders, order and product sync |
| WooCommerce | `WooCommerce\ProcessWooCommerceWebhook`, `WooCommerce\SyncWooCommerceStore` | WooCommerce order webhooks and store sync |
| Analytics | `Analytics\SendWeeklyAnalyticsReport`, `Analytics\SendAccountReport` | Build and e-mail scheduled reports |
| Website | `Landing\BroadcastLandingNotification`, `Landing\SendLandingWelcomePush` | Web Push to Marketing Website visitors |
| Broadcasts | Every realtime event | Published to Reverb |

### Domain events and listeners

Services raise domain events (`ContactCreated`, `ConversationAssigned`, `InboundMessageReceived`, `MessageStatusUpdated`) and listeners in `app/Listeners` (Automation, Campaigns, Commerce, Connectors, Inbox, Shopify) react to them: automatic assignment of unassigned chats (round robin or least busy, skipping members at the open-chat cap, from `/inbox-settings`), inbound automation, chatbot and AI agent handling, unresponsive follow-ups, stopping drips and sequences on a customer reply, syncing campaign recipient statuses, catalog orders and gated checkouts, Shopify COD replies, outgoing connector webhooks and the HubSpot, Salesforce and Zoho contact sync.

## Scheduler

`routes/console.php` defines every scheduled command. All of them use `withoutOverlapping()`, so a slow run is never started twice.

| Command | Frequency | Purpose |
|---|---|---|
| `inbox:expire-windows` | Every minute (in background) | Marks conversations whose 24-hour WhatsApp window has closed as expired and broadcasts `conversation.updated` |
| `inbox:auto-resolve` | Every 15 minutes | Solves open and pending chats that have been silent longer than the workspace's **auto-solve** hours (`inbox_settings.auto_resolve_hours`; 0 = off) |
| `ai:prune-logs` | Daily at 03:30 | Deletes AI agent history older than 90 days |
| `email:poll` | Every 2 minutes | Reads new mail of every connected e-mail channel (one queued job per mailbox) |
| `model:prune` (`CommentEvent`) | Daily at 03:40 | Deletes Comment to DM activity older than 90 days |
| `campaigns:dispatch-scheduled` | Every minute | Dispatches scheduled campaigns that are due |
| `campaigns:retry-failed` | Every 5 minutes | Resends temporary failures of broadcast and drip campaigns with automatic retries on: up to 4 retries, after 15 minutes, 1, 4 and 12 hours |
| `campaigns:continue-fallbacks` | Every minute | Sends campaign messages on the next channel when the first one did not deliver |
| `campaigns:reap-stuck` | Every 15 minutes | Finalises or re-dispatches broadcast campaigns stuck in sending (idle for 15 minutes by default) |
| `drips:reconcile` | Every 15 minutes | Closes stranded drip recipients and finalises their campaigns |
| `social:publish-scheduled` | Every minute | Publishes social posts whose time has come |
| `ads:sync-leads` | Every 30 minutes | Fetches new Meta Instant Form leads of the forms in use (a backstop for the lead webhook) |
| `voice:run-campaigns` | Every minute | Starts due voice campaigns and places the next calls of running ones |
| `bot:process-delays` | Every 15 seconds | Resumes chatbot sessions paused on a Time Delay node that are now due (backstop to the delayed job) |
| `bot:process-timers` | Every minute | Ends chatbot sessions idle longer than the configured timer and sends exit notices |
| `payments:reconcile-razorpay` | Every minute | Reconciles active Razorpay payment requests and re-processes stale webhook rows |
| `payments:reconcile-creem` | Every minute | Same for Creem |
| `orders:flush-gated-checkouts` | Every minute | Releases catalog checkouts waiting on their order-placed delivery status and captures finished chatbot addresses |
| `shopify:retention` | Twice a day (03:00 and 15:00) | Purges Shopify customer data past retention and stale unclaimed stores, renews expiring Shopify refresh tokens |
| `shopify:sync-products` | Daily at 02:30 | Refreshes the products of Shopify stores whose owner copied them once |
| `subscriptions:apply-creem-switches` | Every 5 minutes | Moves Creem subscriptions onto their scheduled billing cycle near period end |
| `subscriptions:apply-shopify-cancels` | Every 5 minutes | Cancels Shopify-billed plans flagged to cancel at cycle end |
| `landing:prune-devices` | Twice a day (03:00 and 15:00) | Deletes website push devices that cannot receive push and have not visited for 13 months |
| `analytics:dispatch-due-reports` | Every minute | Queues due inbox, WhatsApp-calls and account e-mail reports |
| `omniconnect:demo-data --reset` | Daily at 04:00, **only when `DEMO_RESET_EMAIL` is set** | Refreshes the sample data of that owner's demo workspace (fresh dates, no due campaigns). Off on a normal installation |

In production one cron line drives all of them:

```text title="/etc/cron.d/omniconnect"
* * * * * www-data cd /var/www/omniconnect-api/current && /usr/bin/php8.3 artisan schedule:run >> /dev/null 2>&1
```

During development run `php artisan schedule:work` instead. The `bot:process-delays` entry runs every 15 seconds, which `schedule:run` handles by staying alive for the rest of the minute. `php artisan schedule:list` shows every entry with its next run time.

## Realtime (Reverb)

`BROADCAST_CONNECTION=reverb`. Laravel publishes events to the Reverb server over its HTTP API; browsers connect over websockets with the Pusher protocol and join private channels authorised at `/broadcasting/auth` with their Sanctum token. With the server templates in `deployment/`, Reverb listens on `127.0.0.1:8090` and Nginx proxies `/app` (client sockets) and `/apps` (server publish API) to it. Details in [Realtime Events (Reverb)](doc:api/realtime) and [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## Storage

| Disk | Root | Used for |
|---|---|---|
| `public` | `storage/app/public`, URL `{APP_URL}/storage` | Uploaded media, chatbot media, group media, user and business profile pictures |
| `local` | `storage/app/private` | Workspace backups (`backups/{business_id}`), knowledge source files, support ticket attachments |

Run `php artisan storage:link` (or create the `public/storage` symlink) so public files are served. The `s3` disk is available through the standard Laravel `AWS_*` variables if you move files to object storage. Uploaded media is sent to WhatsApp by URL or uploaded to Meta to get a media ID.

## Mail

Mail uses Laravel's mailer (`MAIL_MAILER`, `log` by default; use `smtp` in production). Mailables in `app/Mail`: `InvitationMail`, `OtpMail` (sign-in codes, e-mail verification, password reset, 2FA), `EmailChangedMail`, `InvoiceMail` (subscription invoices as PDF), report mails (inbox, WhatsApp calls, account) and the Shopify data-request mail. The **e-mail channel** does not use this mailer: each workspace's own mailbox sends replies and e-mail campaigns over its own SMTP and is read over IMAP. See [E-mail (SMTP)](doc:providers/email-smtp).

## External HTTP clients

All external calls use Laravel's `Http` client with timeouts and live in `app/Services`.

| Client | Endpoint | Configuration |
|---|---|---|
| Meta Graph API (`WhatsAppCloudService`, `WabaService`, `MetaFlowClient`, Pages, Instagram, ads) | `https://graph.facebook.com/{META_GRAPH_VERSION}` (default `v23.0`); the ads API uses `META_ADS_VERSION` (default `v27.0`) | `META_APP_ID`, `META_APP_SECRET`, `META_CONFIG_ID`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, `META_FLOW_JSON_VERSION`, `META_ADS_VERSION` |
| Telegram Bot API | `api.telegram.org` with each workspace's bot token | Per channel, nothing in `.env` |
| Twilio, Exotel | SMS and phone calls (voice bots speak through Twilio `<Say>` and listen through `<Gather>`) | Per channel or phone line, nothing in `.env` |
| Mailboxes | IMAP (`webklex/php-imap`) and SMTP of each connected mailbox | Per channel; `EMAIL_CHANNEL_ALLOW_PRIVATE_HOSTS` only for local testing |
| AI (`ClaudeClient`) | Anthropic Messages API, or any OpenAI-compatible `/chat/completions`; 90 s timeout | `AI_PROVIDER`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_BASE_URL`, or the workspace's own keys |
| Call transcripts | OpenAI `audio/transcriptions` | `OPENAI_TRANSCRIPTION_KEY` (or `OPENAI_API_KEY`), `OPENAI_TRANSCRIPTION_MODEL` (default `whisper-1`) |
| AI images | NVIDIA image API (`/ai/generate-image` returns 501 when unset) | `NVIDIA_API_KEY`, `NVIDIA_IMAGE_API_BASE`, `NVIDIA_IMAGE_MODEL` |
| Razorpay, Creem | Payment requests, refunds and platform subscriptions | `RAZORPAY_*`, `CREEM_*` (merchants connect their own keys per workspace) |
| Shopify, WooCommerce, HubSpot, Google, Salesforce, Zoho | OAuth apps and store APIs (WooCommerce uses each store's REST keys) | `SHOPIFY_*`, `HUBSPOT_*`, `GOOGLE_*`, `SALESFORCE_*`, `ZOHO_*` |
| Push | Web Push (VAPID), FCM HTTP v1, APNs | `VAPID_*`, `FCM_*`, `APNS_*` |

### AI provider switch

`AiProviderResolver` decides which provider, key and model each AI call uses:

1. The workspace's own choice for that feature, then its default provider, each only while that provider's key (added under **Settings → AI providers**, stored in `ai_provider_keys`) is switched on. Workspaces can add keys for OpenAI, Anthropic, Google Gemini, Groq, DeepSeek, xAI, Mistral and OpenRouter. Calls on a workspace's own keys count against the monthly token or cost limits it sets (`ai_provider_settings`), not against the plan.
2. Otherwise the platform's key from `.env`: `AI_PROVIDER=anthropic` or `openai` wins when set; else Anthropic if `ANTHROPIC_API_KEY` is set, else OpenAI.

With `openai`, requests go to `https://api.openai.com/v1/chat/completions`, or to `OPENAI_BASE_URL` + `/chat/completions` for any OpenAI-compatible provider (for example Google Gemini at `https://generativelanguage.googleapis.com/v1beta/openai`). When no provider is available, AI features report "not configured": `features.ai_enabled` is `false` in `/auth/me` and `GET /auth/config`, `GET /ai/status` lists each AI feature as off, and the Customer Platform hides its AI actions. Provider errors become `502` (or `429` when the provider rate-limits). See [AI Providers](doc:providers/ai).

## Related

:::cards
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) Install the worker, cron and Reverb as services.
- [Realtime Events (Reverb)](doc:api/realtime) Channels, events and payloads.
- [Security, Tenancy, Roles & Plan Limits](doc:api/security) Middleware and entitlement details.
- [Data Model (MySQL)](doc:api/data-model) The tables behind every module.
:::
