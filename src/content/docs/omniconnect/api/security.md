---
title: Security, Tenancy, Roles & Plan Limits
description: How OmniConnect isolates workspaces, checks roles and plan entitlements, encrypts secrets, verifies webhooks and limits requests, plus a production hardening checklist.
---

OmniConnect is multi-tenant: many businesses (workspaces) share one API and one database. This page explains the layers that keep each workspace's data separate and protected, and what you must configure before going live. It is written for the developer or administrator who runs the installation.

## Tenant isolation

Every business table has a `business_id` column, and tenant models extend `TenantModel`, which adds the `BelongsToBusiness` trait:

- A **global scope** adds `WHERE <table>.business_id = <active business>` to every query.
- On insert, `business_id` is stamped automatically from the active business.
- The active business comes from `App\Support\Tenant`, set once per request by the `ResolveBusiness` middleware from the **token**, never from a request parameter.

Requesting another workspace's record by ID therefore returns `404 Record not found.`, exactly as if it did not exist.

Code without a request (queued jobs, webhooks, scheduled commands) resolves the business first and runs inside `Tenant::run($businessId, …)`. Webhook inboxes (`whatsapp_webhook_events` and the payment and Shopify webhook tables) are not tenant-scoped; the processor finds the business from the payload (for example the WhatsApp `phone_number_id`) before touching tenant data.

:::warning When you extend the code
New business tables must have `business_id` (foreign key with cascade delete) and a model that extends `TenantModel`. Raw `DB::table()` queries bypass the global scope, so always add the `business_id` condition yourself when you use them.
:::

## Authentication and tokens

| Item | Behaviour |
|---|---|
| Passwords | Hashed with bcrypt (`BCRYPT_ROUNDS`, 12 by default). New passwords need at least 8 characters with letters and numbers |
| Session tokens | Sanctum personal access tokens, valid 30 days, stored hashed, bound to one business, with IP and user agent recorded |
| Brute force | Sign-in, registration, OTP, password reset and invitation routes allow 10 requests per minute |
| E-mail codes | 6-digit codes stored as hashes, valid 10 minutes, 5 attempts, 30-second resend cooldown. Used for sign-in by code, the sign-up e-mail check (when `SIGNUP_EMAIL_OTP` is on, or by default when a real mailer is configured) and **Forgot password** (`POST /otp/send` with `purpose: password_reset`, which answers the same whether or not the e-mail has an account) |
| Invitations | The e-mail links to `/accept-invite?token=…`; administrators can resend it, which issues a new token. Accepting never re-enables a disabled account |
| Revocation | Sign-out deletes the token; a password reset deletes all tokens; a password change deletes all other tokens; **Log out sessions** deletes a member's tokens for the workspace; `tokens_invalidated_at` on the user or business rejects older tokens |
| Disabled users | `users.is_active = false` and inactive memberships are refused on every request |

### Two-step verification (2FA)

2FA is switched on per **workspace** by an administrator (`/2fa/*`, throttled to 20 requests per minute) with one of two methods:

| Method | How |
|---|---|
| `email` | A 6-digit code is e-mailed at each sign-in |
| `totp` | An authenticator app (RFC 6238 TOTP), set up by scanning a QR code or typing the key; the secret is stored encrypted in `businesses.two_factor_secret` |

When 2FA is on, `POST /auth/login` returns an encrypted **challenge** valid for 10 minutes instead of a token, and the token is issued only by `POST /auth/verify-2fa`. Users manage it under **Settings → Security**, see [Profile & Security (2FA)](doc:admin/security).

Turning 2FA on issues **10 single-use recovery codes** (format `xxxxx-xxxxx`). They are returned once, stored only as SHA-256 hashes in `businesses.two_factor_recovery_codes`, and each one works once. A recovery code is accepted wherever a code is asked for: at sign-in (`verify-2fa`), to turn 2FA off and to generate a new set (`POST /2fa/recovery-codes`, which replaces the old codes). Turning 2FA off needs a current code or a recovery code and deletes the remaining codes. Because 2FA belongs to the workspace, the recovery codes are shared by its members, so keep them with the workspace owner.

## Roles

Each membership (`business_user.roles`) holds one or more roles. The API checks them with the `role:` middleware; the Customer Platform uses the same roles to show or hide modules (`platform/src/lib/rbac.ts`).

| Role | Opens in the Customer Platform | Typical API gates |
|---|---|---|
| `owner` | Everything | Passes every gate; cannot be assigned or removed, only transferred |
| `administrator` | Everything | Passes every gate; required for users (including resending invitations), teams, backups, workspace settings, channels and connected accounts, website chat widgets, AI provider keys, phone lines, Meta ad accounts, booking staff and links, 2FA, feature flags, Google/HubSpot/Shopify/WooCommerce connections, calling settings, business hours, workspace inbox rules (`PUT /inbox-settings`), finishing onboarding |
| `broadcast_manager` | Campaigns, templates | `/campaigns`, drips, sequences, campaign simulation, contact export, Meta ads, social posts, voice campaigns, e-mail templates, discount codes |
| `template_manager` | Templates | `/message-templates` writes, WhatsApp Flows, e-mail templates |
| `contact_manager` | Contacts, CRM (pipelines, calendar, ad leads) | Contact, attribute, source and segment writes, tags, pipelines and deals, appointments, ad leads |
| `operator` | Inbox (also groups, calls, notifications), CRM | `/conversations`, `/messages`, `/groups`, answering and placing WhatsApp and phone calls, tags, deals and appointments, ad leads, materials, discount codes, blocking and unblocking numbers |
| `developer` | Connectors | `/connectors/api` (tokens), `/connectors/webhooks`, campaign simulation |
| `dashboard_viewer` | Dashboard, analytics | `/dashboard`, `/analytics/*`, call logs |
| `billing_manager` | Billing | `/subscriptions`, `/billing` |
| `automation_manager` | Automation, commerce | Chatbots (`/bot`), rules, AI agents and knowledge bases, Comment to DM, voice bots, drips, sequences, WhatsApp Flows, materials, products, orders, checkout, order automations, WooCommerce |

![Team members and roles](/docs/omniconnect/images/platform-settings-team.webp "Settings → Team: members with their roles; the API enforces the same roles")

Every role can read and edit its own profile (`GET`/`PATCH /users/me`), change its own password, open and answer its own support tickets (`/support-tickets`) and use the AI copilot (`/copilot`), whose answers only cover areas the member's roles can see. A request without a matching role gets `403 You do not have permission to perform this action.` See [Team, Teams & Roles](doc:admin/team-roles) for managing members.

### Channel access

A membership can also be limited to some channels (`business_user.channel_access`): the WhatsApp number (`whatsapp`), website chat (`webchat`) and individual channel connections (a Telegram bot, an SMS number, a Facebook Page, an Instagram account). Not set (`null`) means every channel; owners and administrators always have every channel. Conversation lists, threads and call notifications only include chats the member may open; a chat outside the member's channels answers `404`, as if it did not exist. For the same reason the shared realtime channel carries ids only ([Realtime Events (Reverb)](doc:api/realtime)).

### Support agents

`SUPPORT_AGENTS` in the API `.env` lists the sign-in e-mails of **your own** support team. Those users get the **Support desk** routes (`/support-desk/tickets`, `support.agent` middleware), which read the tickets of **every** workspace. Add someone only after they have their own account with a verified e-mail. Another help desk can post answers to `POST /support-desk/tickets/{id}/reply` with the `x-support-desk-secret` header (`SUPPORT_DESK_SECRET`); without `SUPPORT_DESK_SECRET` set the route answers `404`, and a wrong secret `401`.

### Phone number masking

When **phone number masking** is enabled for the workspace, restricted roles see masked phone numbers in the inbox and campaigns, optionally except in the team inbox (`phone_masking_except_team_inbox`).

## Plan entitlements and limits

Every workspace has a 14-day trial from sign-up on the **Pro** tier. After that, access depends on an active subscription (`active` or `authenticated`). There are three tiers, defined in `config/plans.php` and written to `subscription_plans` by the plan seeder: **Starter**, **Pro** and **Enterprise**. Each plan row carries an `entitlements` JSON:

- `features`: on/off switches: `catalog`, `team_inbox_multi_operator`, `auto_routing`, `chatbot_builder`, `whatsapp_flows`, `knowledge_base`, `developer_api`, `webhooks`, `ai_agent`, `advanced_analytics`, `scheduled_reports`, `phone_number_masking`, `ip_whitelisting`, `granular_roles`, `premium_templates`, `conversion_tracking`, `campaign_analytics`, `dynamic_segments`, `voice`, `call_recordings`, `meta_ads`, `comment_to_dm`, `own_ai_keys`, `multi_channel_campaigns`, `crm_integrations`. Pro and Enterprise have all of them; Starter has only the ones `config/plans.php` switches on.
- `limits`: numbers (null = unlimited, 0 = none): `contacts_max`, `seats_included`, `campaigns_per_month`, `campaign_messages_per_month`, `automation_triggers_per_month`, `ai_replies_per_month`, `chatbots_max`, `knowledge_bases_max`, `segments_max`, `channels_max`, `integrations_max`, `api_keys_max`, `api_calls_per_month`, `webhook_endpoints`, `phone_lines_max`, `voice_minutes_per_month`. Monthly limits reset on the 1st of the month.
- `channel_types` (which channels can be connected) and `chatbot_nodes_excluded` (chatbot steps the tier may not use).

| Limit | Starter | Pro | Enterprise |
|---|---|---|---|
| Contacts | 5,000 | Unlimited | Unlimited |
| Team members (owner included) | 3 | Unlimited | Unlimited |
| Automation runs a month | 1,000 | 5,000 | 25,000 |
| AI replies a month | 200 | 1,000 | 5,000 |
| Developer API calls a month | none | 20,000,000 | 50,000,000 |
| Channels | WhatsApp, website chat, Telegram | All | All |

Starter's other limits (30 campaigns, 5,000 campaign messages, 5 chatbots, 1 knowledge base, 10 segments, 2 extra channels and 2 integrations; no API keys, webhooks or phone lines) are in `config/plans.php`, which marks them as proposals to review before you sell that tier. See [Billing, Plans & Limits](doc:admin/billing).

They are enforced in two places:

| Where | Examples |
|---|---|
| `EnsureEntitlement` middleware on routes | `access` (an active trial or subscription, on writes such as ads, social posts, lead forms, channel connections and the copilot), `scheduled_reports`, `advanced_analytics`, `knowledge_base`, `knowledge_bases_max`, `webhooks`, `webhook_endpoints`, `meta_ads`, `comment_to_dm`, `crm_integrations`, `own_ai_keys`, `voice`, `phone_lines_max`, `voice_minutes_per_month`, `integration:google`, `integration:hubspot`, `integration:woocommerce` |
| `EntitlementService` checks in services | Seats on invite, accept and reactivate (pending invitations count); campaigns and campaign messages, including the public API; contacts on create and import (only new contacts count); segments and the `dynamic_segments` feature; chatbots and the chatbot steps allowed by the tier; channels and channel types; integrations; API keys; monthly automation runs; AI agent replies (chat and phone) and Comment to DM AI checks; API token IP allow-lists (`ip_whitelisting`) |

A downgrade is refused while the workspace uses more than the smaller tier allows for a standing limit (contacts, seats, chatbots, knowledge bases, segments, channels, integrations, API keys, webhook endpoints, phone lines).

### Limit error codes

| Status | `data.code` | Meaning | Platform reaction |
|---|---|---|---|
| `402` | `SUBSCRIPTION_REQUIRED` | Trial ended and no active subscription | Send the user to **Billing** |
| `403` | `PLAN_LIMIT_REACHED` | A count cap is reached; `data` has `feature`, `limit`, `used` | Show the limit and an upgrade prompt |
| `403` | `PLAN_UPGRADE_REQUIRED` | The feature is not in the plan | Show an upgrade prompt |

```json
{ "success": false, "message": "Your current plan does not include this feature. Please upgrade to access it.",
  "data": { "code": "PLAN_UPGRADE_REQUIRED", "feature": "scheduled_reports" } }
```

Reconnecting an integration that is already connected is always allowed. An unknown feature key fails open so a typo never locks a working feature. Current usage is returned by `GET /subscriptions/usage` and shown on the billing page.

![Billing and usage](/docs/omniconnect/images/platform-billing.webp "Billing: the current plan and usage against each limit")

See [Billing, Plans & Limits](doc:admin/billing) for plans and upgrades.

## Encryption at rest

Secrets are stored with Laravel's `encrypted` cast (AES-256 with `APP_KEY`) and excluded from JSON output with `$hidden`:

- `businesses.access_token` (WhatsApp Cloud API token) and `businesses.two_factor_secret`
- channel credentials (`channel_connections.credentials`: Telegram bot tokens, Twilio and Exotel keys, mailbox passwords, Page tokens) and phone line credentials (`phone_lines.credentials`)
- call recording links (`phone_calls.recording_url`)
- a workspace's own AI provider keys (`ai_provider_keys.api_key`; only the last four characters are shown)
- the merchant's Razorpay, Creem and WooCommerce keys and webhook secrets
- Google, HubSpot, Shopify, Meta, Salesforce and Zoho OAuth access and refresh tokens (`connected_accounts` and the connection tables)
- outgoing webhook signing secrets (`connector_webhooks.secret`)

One-way hashes: user passwords (bcrypt), OTP codes, 2FA recovery codes (SHA-256, hidden from JSON), Sanctum tokens, website chat visitor tokens and public API tokens (SHA-256; only a short prefix is kept for display).

## Webhook signature verification

Every inbound webhook is verified against the raw request body before anything is processed.

| Source | Endpoint | Check |
|---|---|---|
| Meta (WhatsApp) | `GET /api/v1/webhooks/whatsapp` | `hub.verify_token` must equal `WHATSAPP_WEBHOOK_VERIFY_TOKEN` (503 when not set) |
| Meta (WhatsApp) | `POST /api/v1/webhooks/whatsapp` | `X-Hub-Signature-256` = `sha256=` HMAC-SHA256 of the body with `META_APP_SECRET`; `401` on mismatch. Without `META_APP_SECRET` the endpoint refuses with `503` outside `APP_ENV=local`. Re-delivered payloads are ignored by a unique payload hash |
| Meta (Messenger, Instagram) | `GET`/`POST /api/v1/webhooks/meta` | The same verify token, and `X-Hub-Signature-256` with `META_APP_SECRET`; `503` when the secret is not set |
| Telegram | `POST /api/v1/webhooks/channels/{id}` | `X-Telegram-Bot-Api-Secret-Token` must equal the secret OmniConnect registered with the bot |
| Twilio (SMS and phone numbers) | `POST /api/v1/webhooks/channels/{id}`, `/api/v1/webhooks/phone/{line}/…` | `X-Twilio-Signature` with the number's auth token; voice-flow audio files are fetched through short-lived signed URLs |
| Exotel (SMS and phone numbers) | `/api/v1/webhooks/channels/{id}/exotel/{token}`, `/api/v1/webhooks/exotel/{line}/{token}/{step}` | Exotel does not sign requests, so each address carries a long random token per number |
| WooCommerce | `POST /api/v1/connectors/woocommerce/webhook/{id}` | `X-WC-Webhook-Signature` with the store's webhook secret |
| Razorpay | merchant and subscription webhooks | `X-Razorpay-Signature` with the webhook secret |
| Creem | merchant and billing webhooks | `creem-signature` HMAC-SHA256 |
| Shopify | order and GDPR compliance webhooks | `X-Shopify-Hmac-Sha256` with `SHOPIFY_API_SECRET`; replayed webhook IDs are ignored |
| HubSpot | webhook and workflow action | `X-HubSpot-Signature-v3` with `X-HubSpot-Request-Timestamp` (rejected when older than 5 minutes), v1 fallback |

### Outgoing webhooks

Webhooks that OmniConnect sends to your systems carry `X-OmniConnect-Event`, `X-OmniConnect-Delivery`, `X-OmniConnect-Timestamp` and `X-OmniConnect-Signature: sha256=<hex HMAC-SHA256(secret, "<timestamp>.<raw body>")>`. Verify the signature with the endpoint's secret and reject old timestamps. Delivery is tried up to 3 times. See [Outgoing Webhooks](doc:admin/webhooks).

## CORS

`config/cors.php` allows browser calls to `api/*`, `sanctum/csrf-cookie` and `broadcasting/auth` only from `FRONTEND_URL` (Customer Platform) and `WEBSITE_URL` (Marketing Website), with any method and header and no credentials (the API uses bearer tokens, not cookies). Set both to your real HTTPS origins in production. Server-to-server calls, such as the public connector API, are not affected by CORS.

The website chat widget routes (`/api/v1/widget/{key}/*`) are the exception: they answer any origin (`WidgetCors`), and the widget itself checks the page's `Origin` against the widget's allowed domains (empty = any website). Each visitor gets its own token, sent as `X-Visitor-Token` and stored only as a SHA-256 hash.

## Rate limiting

| Scope | Limit |
|---|---|
| Sign-in, registration, OTP, password reset, invitations | 10 per minute |
| `GET /auth/config` | 60 per minute |
| Payment status for the buyer's `/pay/complete` page (`…/requests/{id}/public-status`) | 30 per minute |
| 2FA changes, AI summary | 20 per minute |
| Template, Flow and group sync, Embedded Signup, profile sync, AI summary regenerate, push test | 10 per minute |
| Send message, typing, channel auth, short-link redirects | 120 per minute |
| Batch send, outgoing calls | 30 per minute |
| Uploads, push mark-read action | 60 per minute |
| Marketing Website push subscriptions | 60 per minute per IP |
| Website chat widget | 240 config reads, 600 message reads, 120 sends, 30 uploads and 20 new sessions per minute |
| Public booking pages (`/booking/{slug}`) | 60 reads and 10 bookings per minute |
| Support tickets | 10 new tickets and 20 replies per minute |
| AI copilot | 15 questions per minute |
| Public connector API | Monthly quota and per-group window from the plan (see [Public Connector API](doc:api/public-api)) |

Signed-in users get one counter per route (`ThrottlePerRoute`), so a burst on one screen never blocks another; signed-out requests share one counter per address. Throttled requests get `429` (with `Retry-After` where available). Limits use the cache store (`CACHE_STORE=database` by default).

## Production hardening checklist

:::steps
### Run in production mode
`APP_ENV=production`, `APP_DEBUG=false`, a unique `APP_KEY` (`php artisan key:generate`), and `php artisan optimize` after each deploy. With debug off, errors return a generic message and details stay in `storage/logs`.

### Serve only over HTTPS
Terminate TLS in Nginx, redirect HTTP to HTTPS, send HSTS, and set `APP_URL`, `FRONTEND_URL` and `WEBSITE_URL` to the `https://` origins. Point Nginx's root at `public/` and deny dotfiles so `.env` is never served.

### Lock down secrets
Keep `.env` readable only by the web user, never commit it, and back up `APP_KEY` with the database: without it encrypted tokens cannot be read. Use long random values for `REVERB_APP_SECRET`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, `PUSH_ACTION_SECRET`, `LANDING_PUSH_ADMIN_SECRET` and `SUPPORT_DESK_SECRET`. Keep `SUPPORT_AGENTS` to your own support staff.

### Verify webhooks
Set `META_APP_SECRET` (required for the WhatsApp webhook outside local), and the Razorpay, Creem, Shopify and HubSpot secrets for the integrations you use. Channel and WooCommerce webhook secrets are created per connection by OmniConnect.

### Restrict the database and Reverb
MySQL listens on localhost or a private network only, with a dedicated user for the `omniconnect` database. Reverb listens on `127.0.0.1` behind Nginx (`/app`, `/apps`).

### Run the background services
Keep the queue worker and Reverb under systemd (or Supervisor) with automatic restart, and the scheduler cron line installed. Run `php artisan queue:restart` after each deploy.

### Use real mail
Set `MAIL_MAILER=smtp` and a verified sender. With the default `log` mailer, sign-in codes, password-reset codes and invitations are only written to the log, and the sign-up e-mail code step stays off unless `SIGNUP_EMAIL_OTP=true`.

### Enable 2FA and review roles
Turn on 2FA for your own workspace, give members the smallest roles they need, and create one public API token per integration with minimal scopes.

### Back up and monitor
Schedule MySQL dumps and copy `storage/app` off the server; watch `storage/logs` and the `failed_jobs` table. See [Updates, Backups & Monitoring](doc:installation/backups).
:::

## Related

:::cards
- [Team, Teams & Roles](doc:admin/team-roles) Assign roles to members.
- [Billing, Plans & Limits](doc:admin/billing) Plans, usage and upgrades.
- [Profile & Security (2FA)](doc:admin/security) Turn on two-step verification.
- [Domains, Nginx & SSL](doc:installation/domains-ssl) HTTPS and Nginx configuration.
:::
