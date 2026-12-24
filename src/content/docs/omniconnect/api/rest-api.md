---
title: REST API Conventions
description: Call the OmniConnect REST API at /api/v1: sign in for a bearer token, pick a workspace, read the envelope and pagination, handle errors and find every endpoint group.
---

Everything the Customer Platform does goes through the versioned JSON API at **`/api/v1`**. You can use the same API from a mobile app, a script or a back-office tool by signing in as a user. For server-to-server integrations with scoped, revocable keys, use the [Public Connector API](doc:api/public-api) instead.

The Customer Platform reads the base URL from `NEXT_PUBLIC_API_URL` (for example `https://api.yourdomain.com/api/v1`).

## Base URL and health

| Item | Value |
|---|---|
| Base URL | `https://api.yourdomain.com/api/v1` (locally `http://localhost:8000/api/v1`) |
| Format | JSON in and out. Send `Accept: application/json` and `Content-Type: application/json` (multipart for uploads) |
| Health | `GET /api/v1/health` returns `{ "success": true, "data": { "status": "ok" } }`; Laravel's `/up` also answers |
| CORS | Browsers are allowed from `FRONTEND_URL` and `WEBSITE_URL` only. Server-side calls are not affected |

## Authentication

The API uses **Laravel Sanctum personal access tokens**. Each token is bound to one workspace (business) and lasts 30 days.

:::steps
### Sign in
`POST /auth/login` with `email`, `password` and optionally `business_id`. Login, registration, OTP and invitation endpoints are limited to 10 requests per minute per client.

```bash title="Terminal"
curl -X POST https://api.yourdomain.com/api/v1/auth/login \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"owner@example.com","password":"your-password"}'
```

### Read the response
On success `data` holds the token and the session context:

```json
{
  "success": true,
  "message": "Signed in",
  "data": {
    "token": "12|AbCdEf…",
    "user": { "id": "…", "name": "…", "email": "owner@example.com" },
    "business": { "id": "…", "name": "Acme Store", "onboarding_completed": true },
    "roles": ["owner"],
    "features": { "ai_enabled": true, "ai_image_enabled": false, "signup_email_otp": true },
    "requires_2fa": false,
    "requires_account_selection": false,
    "accounts": [{ "business_id": "…", "business_code": "AB12CD34", "name": "Acme Store", "roles": ["owner"] }]
  }
}
```

### Complete two-step verification if asked
When the workspace has 2FA enabled, login returns `requires_2fa: true`, a `challenge` (also as `challenge_token`) and the `method` (`email` or `totp`). For e-mail the code is sent automatically. Post it within 10 minutes:

```bash title="Terminal"
curl -X POST https://api.yourdomain.com/api/v1/auth/verify-2fa \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"challenge":"<challenge>","code":"123456"}'
```

`POST /auth/resend-2fa-email` sends a new e-mail code. If the code can't be received, send one of the workspace's single-use **recovery codes** instead, as `recovery_code` (or in `code`; a value like `k3f9q-x7m2p` is recognised as a recovery code).

### Send the token on every request
```http
Authorization: Bearer 12|AbCdEf…
```

### Sign out
`POST /auth/logout` deletes the current token. `GET /auth/me` returns `{ user, business, roles, features, accounts }` for the current token.
:::

`features` tells a client what the server can do before it calls an endpoint: `ai_enabled` (an AI provider is configured), `ai_image_enabled` and `signup_email_otp`. The same object is public at **`GET /auth/config`** (no token, 60 requests per minute), so a sign-up screen can read it first. `business.onboarding_completed` is `false` until the workspace finishes onboarding.

Other sign-in routes:

| Route | Does |
|---|---|
| `POST /auth/register` | Creates a user and a workspace with a 14-day trial and a default **General** team with the owner in it. When `signup_email_otp` is on, first call `POST /otp/send` with `{ "email", "purpose": "email_verification" }` and send the 6-digit code as `otp`; without it, register answers `422` on `otp` |
| `POST /auth/login-otp-request` + `POST /auth/verify-otp-login` | Sign in with an e-mail code |
| `POST /auth/google`, `/auth/facebook`, `/auth/apple` | Social sign-in |
| `GET /auth/invitation` + `POST /auth/invitation/accept` | Read and accept an invitation by its `token` (the e-mail links to `/accept-invite?token=…` in the platform). A user who already has an account accepts with the token only; a disabled account stays disabled (`403`) |
| `POST /otp/send` with `purpose: "password_reset"`, then `POST /auth/reset-password` | **Forgot password**: send a code, then post `email`, `otp`, `password` and `password_confirmation`. `/otp/send` answers the same whether or not the account exists. A reset signs out every session |
| `PUT /auth/change-password` | Change the password with `current_password` |

`signup_email_otp` follows `SIGNUP_EMAIL_OTP` in the API `.env`. When that is unset, it is on only if a real mailer is configured (`MAIL_MAILER` other than `log` or `array`).

### Account selection

A user can belong to several workspaces. Each token carries one `business_id`, and every tenant route works on that workspace only; the workspace never comes from request parameters.

- If login did not name a `business_id`, the API signs in to the last used workspace and sets `requires_account_selection: true` when the user has more than one. The Customer Platform then shows the account picker.
- `POST /auth/select-account` with `{"business_id":"<uuid>"}` deletes the current token and returns a **new** token for that workspace. Replace the stored token with it.
- A tenant route called without an active workspace returns `409 Select a business account first.`

### Token invalidation

Tokens stop working with `401` when they expire, after a password reset (all tokens), after a password change (all other tokens), or when an administrator uses **Log out sessions** for a member. A deactivated membership returns `403`.

:::note Outside the 24-hour window
Free-form messages can only be sent while the WhatsApp customer service window is open. Outside it, sending a text returns `400` with `meta_code: 131047` and *The 24-hour customer service window is closed. Send an approved template to re-open the conversation.* When the workspace has no WhatsApp number connected, sending returns `409`.
:::

## Response envelope

Every JSON response has the same shape:

```json
{ "success": true, "message": "OK", "data": { } }
```

Failures set `success: false` and an explanatory `message`. Some errors add `data` (plan limits) or `errors` (validation).

### Pagination

Lists return `data` as an array plus `pagination`:

```json
{
  "success": true,
  "message": "OK",
  "data": [ { "id": "…", "name": "VIP" } ],
  "pagination": { "page": 1, "per_page": 20, "total": 134, "total_pages": 7 }
}
```

### List query parameters

| Parameter | Meaning |
|---|---|
| `page` | Page number, 1-based |
| `per_page` | Page size, default 20, maximum 100 |
| `search` | Free-text search on the resource's searchable columns |
| `sort` | A sortable column such as `created_at`, `updated_at` or `name` |
| `order` | `asc` or `desc` (default `desc`) |
| Feature filters | Resource-specific filters, for example `status` or `tag_id` |

Most resources also offer `GET /<resource>/names`, a lightweight ID and name list for dropdowns.

### Conventions

- IDs are UUIDs; invalid UUIDs in the path return `404`.
- JSON keys are `snake_case`; timestamps are ISO-8601 (`created_at`, `updated_at`).
- Phone numbers are stored as `country_code` + `phone` and the WhatsApp ID `wa_id` (digits with country code).

## Errors

| Status | When | Example message |
|---|---|---|
| `400` | The request is not possible in the current state, for example a free-form message outside the 24-hour window | Explanation of the rule |
| `401` | Missing, invalid or expired token | `Unauthenticated.` / `Session expired. Please sign in again.` |
| `402` | The free trial has ended and there is no active subscription | `data.code = "SUBSCRIPTION_REQUIRED"` |
| `403` | The role does not allow the action, the account or membership is disabled, or the plan blocks it | `You do not have permission to perform this action.`, `PLAN_LIMIT_REACHED`, `PLAN_UPGRADE_REQUIRED` |
| `404` | Unknown record or route | `Record not found.` / `Endpoint not found.` |
| `409` | No workspace selected, WhatsApp not connected (or no catalog connected for a catalog sync), or a duplicate record | `Select a business account first.` |
| `422` | Validation failed, or a chatbot that isn't ready was set live | See below |
| `429` | Too many requests (route throttle) or the AI provider is rate-limited | `Too Many Attempts.` |
| `500` | Unexpected error (details only in the log when `APP_DEBUG=false`) | `Something went wrong. Please try again.` |
| `502` / `503` | An external service failed or is not configured (Meta, AI, payments …) | Names what is missing |

### Validation errors

```json
{
  "success": false,
  "message": "The email field must be a valid email address.",
  "errors": { "email": ["The email field must be a valid email address."] }
}
```

### Plan limit errors

```json
{
  "success": false,
  "message": "You've reached your plan's limit (5). Upgrade to add more.",
  "data": { "code": "PLAN_LIMIT_REACHED", "feature": "segments_max", "limit": 5, "used": 5 }
}
```

Handle `data.code` rather than the message text. See [Security, Tenancy, Roles & Plan Limits](doc:api/security).

### Chatbot not ready

`POST /bot/flows` always creates a chatbot as a **Draft** (`is_active: false`), whatever the body says. Turning it live with `PATCH /bot/flows/{id}` and `{"is_active": true}` is refused while the flow can't run (no steps, no step connected to Start, or a step missing its settings):

```json
{
  "success": false,
  "message": "This chatbot can't go live yet. Connect a step to Start. The \"Ask email\" step needs the question text.",
  "data": { "code": "CHATBOT_NOT_READY", "problems": ["Connect a step to Start.", "The \"Ask email\" step needs the question text."] }
}
```

The status is `422`. A chatbot that is already live can still be edited or turned off.

### Throttled routes

| Route | Limit per minute |
|---|---|
| `/auth/*` sign-in routes, `/otp/*` | 10 |
| `GET /auth/config` | 60 |
| Payment `public-status` (the buyer's `/pay/complete` page) | 30 |
| `/2fa/*` changes | 20 |
| Send message `POST …/messages`, typing, `/broadcasting/auth`, short links `/r/{code}` | 120 |
| Batch send `POST …/messages/batch`, `POST /calling/initiate` | 30 |
| Uploads | 60 |
| AI conversation summary | 20 (regenerate: 10) |
| Template, flow and group sync, Embedded Signup, profile sync | 10 |
| Copilot question `POST /copilot/messages` | 15 (confirm an action: 20) |
| New support ticket / ticket reply | 10 / 20 |
| Phone: start a test call / call export | 5 / 20 |
| Public booking page: read and slots / book | 60 / 10 |
| Chat widget `/widget/{key}`: config / read messages / send / upload / session and profile | 240 / 600 / 120 / 30 / 20 |
| Exotel channel webhook / Exotel phone webhook | 600 / 240 |

For signed-in users each route has its own counter, so a busy screen does not use up the limit of another route.

## Endpoint groups

All paths are relative to `/api/v1`. Unless noted, they need a bearer token and an active workspace, and the role gates described in [Security, Tenancy, Roles & Plan Limits](doc:api/security).

| Group | Purpose |
|---|---|
| `/auth`, `/otp`, `/2fa` | Sign-in, registration, server features (`/auth/config`), social sign-in, invitations, password reset, e-mail codes, workspace 2FA and recovery codes (public except `me`, `logout`, `select-account`, `change-password` and `/2fa`) |
| `/onboarding` | First-run onboarding state; mark it complete |
| `/users`, `/teams` | Own profile (`/users/me`), members, invitations and resend, roles, enable/disable, ownership transfer, profile pictures; teams and team members |
| `/dashboard` | Dashboard overview |
| `/conversations`, `/messages` | Team inbox: list, summary, assign, tags, pin, block, read/unread, transcript, AI summary, typing, start a call; send, batch send, retry, react, pin messages, media |
| `/conversation-notes`, `/conversation-tags`, `/blocked-contacts` | Internal notes, conversation tags, blocked numbers (list, block a number, unblock) |
| `/groups` | WhatsApp groups, messages, participants, invite links, join requests |
| `/calling` | Calling settings, permissions, readiness, call log, initiate, answer, end |
| `/notifications`, `/notification-preferences`, `/push` | Notification centre, preferences, Web Push and mobile push subscriptions |
| `/contacts`, `/attribute-keys`, `/contact-sources`, `/tags`, `/segments` | Contacts, import (validate + import), export, bulk delete, attributes, sources, tags, segments and preview |
| `/message-templates`, `/template-catalog` | Templates: create, import, sync with Meta; ready-made catalog |
| `/campaigns`, `/campaign-simulation` | Broadcast campaigns, audience counts, schedule, unschedule, send now, recipients, resend failed, export; dry-run simulations |
| `/drips`, `/sequences` | Drip campaigns and sequences, enrolling contacts by hand |
| `/ai/chatbots` | AI chatbots: settings, usage, logs; their knowledge sources (`/knowledge-bases/{id}/sources`, chunks, reindex) and test questions (`/knowledge-bases/{id}/query`) |
| `/ai-providers` | The workspace's own AI provider keys: settings, test, models, usage and spend limits |
| `/copilot` | Copilot threads and questions; suggested changes are confirmed or cancelled with `/copilot/actions/{id}/confirm` and `/cancel` |
| `/bot`, `/chatbot-templates` | Chatbot flows (create as Draft, save graph, go live, duplicate, import, media, trigger), chatbot settings, webhook test; templates |
| `/rules` | Automation rules: toggle, duplicate |
| `/whatsapp-flows` | WhatsApp Flows: create, sync, publish |
| `/ai` | Status, copywriter, compliance check, flow generation, image generation, AI agent knowledge, ask, suggest reply |
| `/knowledge-bases` | Knowledge bases, categories and entries (including from messages); entries switch on and off |
| `/inbox-settings`, `/team-inbox-settings`, `/business-hours`, `/canned-responses`, `/text-materials`, `/media-materials`, `/contact-attribute-materials`, `/user-assignment-materials`, `/team-assignment-materials`, `/notification-materials` | Workspace inbox rules, personal inbox settings, business hours and reusable materials |
| `/channels`, `/connected-accounts` | Extra channels (Telegram, SMS through Twilio or Exotel, Messenger, Instagram, e-mail), the main WhatsApp number on or off; connected Meta, Google Calendar, Salesforce and Zoho accounts, CRM field mapping and sync |
| `/chat-widgets`, `/widget/{key}` | Website chat widgets (Administrator); the widget's own public routes for config, session, profile, messages and uploads |
| `/email-templates`, `/channels/email/test`, `/email/unsubscribe` | E-mail templates, merge tags, preview and test send; mailbox test and sync; the public unsubscribe page |
| `/ads`, `/leads`, `/social-posts`, `/comment-automations` | Meta ad accounts, campaigns, ad sets, ads, analytics, estimates, targeting, audiences, lead forms and drafts; collected leads and export; scheduled social posts; comment reply rules and activity |
| `/pipelines`, `/pipeline-stages`, `/deals` | Sales pipelines, stages, a board view and stats; deals, moving them between stages and closing them |
| `/staff`, `/scheduling-links`, `/appointments`, `/booking/{slug}` | Staff and their Google Calendar, booking links, appointments; the public booking page (read, free slots, book) |
| `/phone` | Phone lines, voice bots and voices, calls (list, live, export, recordings, voicemail, test call, end), voice campaigns and usage |
| `/products`, `/orders`, `/checkout`, `/order-automations` | Catalog products and WhatsApp catalog sync, orders (manual orders, status, payment request, refund, COD collected), checkout settings, storefront and address flow, order notifications |
| `/payments/razorpay`, `/payments/creem` | Payment links and QR codes, sending them in chat, transactions, refunds |
| `/connectors/razorpay`, `/connectors/creem` | Connect the merchant's own payment accounts; their webhooks and the buyer's payment status (public) |
| `/connectors/shopify` | Install/OAuth, orders, abandoned checkouts, settings, templates, add-on billing, webhooks and GDPR compliance endpoints (public, HMAC-signed) |
| `/orders/all`, `/discount-codes` | One read-only list of own, Shopify and WooCommerce orders; discount codes and a code check |
| `/connectors/woocommerce` | Connect a WooCommerce store, settings, orders, sync, disconnect and its signed webhook |
| `/connectors/google`, `/connectors/hubspot` | OAuth connections, Google Sheets operations, HubSpot sync, webhook and workflow action |
| `/connectors/api` | Public API tokens (paginated, filtered by status), scopes, logs, usage, limits |
| `/connectors/webhooks` | Outgoing webhooks, events, numbers, test delivery, delivery logs |
| `/analytics/inbox`, `/analytics/whatsapp-calls`, `/account-report-schedules` | Analytics, CSV export and scheduled e-mail reports |
| `/settings/whatsapp-business-account` | WhatsApp channel: Embedded Signup, manual connect, status, profile and picture, catalog connection, disconnect |
| `/settings/workspace` | Workspace details (Administrator to change) |
| `/support-tickets`, `/support-desk/tickets` | Tickets to the product's support team: open, reply, close, attachments; the support desk for the team's agents (`SUPPORT_AGENTS`) |
| `/subscriptions`, `/billing` | Plans (public), current plan, entitlements, usage, subscribe, change, cancel, invoices, provider webhooks (public); billing details and Meta charge estimates |
| `/backups` | Workspace export and import, chat import |
| `/uploads` | File uploads (single and batch) |
| `/feature-flags` | Feature flags (administrators) |
| `/landing-notifications` | Marketing Website push subscriptions (public, rate-limited) |
| `/webhooks/whatsapp`, `/webhooks/meta` | Meta webhook verify (`GET`) and receive (`POST`) for WhatsApp, and for Messenger and Instagram on `/webhooks/meta`; public and signed |
| `/webhooks/channels/{id}` | Inbound messages for an extra channel (Telegram, Twilio SMS), checked with the provider's signature or secret; Exotel uses `/webhooks/channels/{id}/exotel/{token}` |
| `/webhooks/phone/{line}`, `/webhooks/exotel/{line}/{token}/{step}` | Call events from Twilio (signed) and Exotel (token in the URL) for phone lines and voice bots |
| `/r/{code}` | Tracked short-link redirect (public) |
| `/public/*` | Public connector API with scoped tokens |
| `/broadcasting/auth` | Private channel authorisation for Reverb |

## Selected endpoints

The routes below are the ones clients most often need beyond plain list, create, update and delete. Roles are the minimum; Owner and Administrator always pass.

### Account, members and security

| Endpoint | Body | Does |
|---|---|---|
| `GET /auth/config` (public) | | `{ ai_enabled, ai_image_enabled, signup_email_otp }` |
| `GET /onboarding` | | `{ onboarding_completed, onboarding_completed_at }`. The platform sends an owner here until it is `true` |
| `POST /onboarding/complete` (Administrator) | | Marks onboarding done; repeat calls keep the first time |
| `GET /users/me`, `PATCH /users/me` (any role) | `name`, `phone`, `country_code` | Your own profile. Password: `PUT /auth/change-password`; photo: `POST`/`DELETE /users/profile-picture` |
| `POST /users/{id}/resend-invitation` (Administrator) | | New invitation token and e-mail for a pending member |
| `GET /2fa/status` | | `enabled`, `method` and `recovery_codes_remaining` |
| `POST /2fa/setup-totp` (Administrator) | | The secret, the `otpauth_url` and `qr_code` (an SVG data URI to show as an image) |
| `POST /2fa/verify-totp`, `POST /2fa/verify-email-otp` (Administrator) | `code` (for e-mail, optional when it was already checked with `POST /2fa/preverify-email`) | Turns 2FA on and returns 10 single-use `recovery_codes`, shown once |
| `POST /2fa/recovery-codes` (Administrator) | `code` (current code or a recovery code) | Replaces the recovery codes and returns the new set |
| `POST /2fa/disable` (Administrator) | `code` (current code or a recovery code) | Turns 2FA off and deletes the recovery codes |

Two-factor authentication is set **per workspace**, not per member: when it is on, everyone signing in to that workspace is asked for the code.

### Inbox and contacts

| Endpoint | Body | Does |
|---|---|---|
| `GET /inbox-settings`, `PUT /inbox-settings` (Administrator) | `auto_assign_mode` (`off`, `round_robin`, `least_busy`), `max_open_per_agent` (0 = no cap), `auto_resolve_hours` (0 = off, up to 720), `welcome_enabled`, `welcome_message` | Workspace inbox rules. The welcome message is the built-in **Welcome Message** automation rule (`welcome_rule_id`) |
| `POST /blocked-contacts` (Operator, Contact manager) | `phone` with country code, or `country_code` + `contact_no`; optional `name` | Blocks a number, creating the contact if it is new (without running welcome automations) and blocking it on WhatsApp when a number is connected |
| `DELETE /blocked-contacts/{id}` | | Unblocks by contact ID (`DELETE /blocked-contacts/{waId}` also works) |
| `GET /ai/status` | | `configured`, `image_configured` and a `features` map (`campaign_copy`, `compliance_check`, `generate_flow`, `agent`, `suggest_reply`, `conversation_summary`, `generate_image`) |
| `PATCH /knowledge-bases/entries/{entryId}` | `is_active` | Switches an entry on or off. Only active entries feed the AI agent; lists show `active_entries_count` |

### Campaigns, sequences and chatbots

| Endpoint | Body | Does |
|---|---|---|
| `POST /campaigns/{id}/unschedule` (Broadcast manager) | | Moves a scheduled campaign back to **Draft** and clears its send time. Fails if sending has started |
| `POST /sequences/{id}/enroll` (Automation or Broadcast manager) | `contact_ids` (1–500) | Starts the sequence for these contacts now, on their latest conversation (one is opened if needed). Returns `enrolled` and `skipped` with a reason each. The sequence must be active and have an enabled step |
| `POST /bot/flows` | | Creates a **Draft** chatbot |
| `PATCH /bot/flows/{id}` | `is_active: true` | Goes live, or `422 CHATBOT_NOT_READY` with `problems` |

### Commerce and payments

| Endpoint | Body | Does |
|---|---|---|
| `POST /orders` | `contact_id`, `items` (`product_id`, `quantity`), optional `shipping_amount`, `shipping_address`, `note`, `status`, `payment_status` (`unpaid`, `paid`), `payment_method` (`online`, `cod`), `notify` | Adds an order by hand from catalog products (all in one currency); with `notify` the customer gets the "order placed" message |
| `POST /products/catalog-sync` | optional `ids` (up to 500) | Pushes products to the connected WhatsApp (Meta) catalog. Returns `synced`, `failed` and `errors`; `409` when no WhatsApp account or catalog is connected |
| `GET /checkout/storefront` | | The workspace's `chat_link` (`wa.me/<number>`), `catalog_link` (`wa.me/c/<number>`, when a catalog is connected), `share_link`, `share_text`, a `qr_svg` data URI, product counts and the store `currency`. Works without Shopify |
| `POST /payments/razorpay/requests/{id}/send`, `POST /payments/creem/requests/{id}/send` | `conversation_id` or `contact_id` | Sends a payment link in chat; with a contact it goes to their latest conversation |
| `GET /connectors/razorpay/requests/{id}/public-status`, `GET /connectors/creem/requests/{id}/public-status` (public) | | What the buyer's `/pay/complete` page shows: `result` (`paid`, `pending`, `failed`), `amount`, `currency`, `description`, `merchant`, `paid_at`. Read from the workspace's records, which the verified provider webhook updates |

Products also take `sale_price` (not above `price`), `stock` (sets availability when given), `retailer_id` and `is_active`. A new product without a `currency` uses the store currency. Order statuses are `pending`, `processing`, `completed` and `cancelled`; payment statuses are `unpaid`, `paid` and `refunded`.

### Connectors

| Endpoint | Body | Does |
|---|---|---|
| `GET /connectors/api/tokens` | `status` (`active` by default, `expired`, `revoked`, `all`), `search`, `page`, `per_page` | Paginated tokens with `usage_count`, plus `counts` per status ([Public Connector API](doc:api/public-api)) |
| `POST /connectors/api/tokens` (Developer) | `name`, `scopes`, optional `expires_at` and `allowed_ips` (up to 50 IPv4/IPv6 addresses or CIDR ranges) | Creates a token; its value is returned once |
| `PATCH /connectors/api/tokens/{id}` (Developer) | `allowed_ips` (an empty list allows any address) | Replaces the token's IP allow-list. `404` for an unknown or revoked token, `422` for an invalid entry, `403 PLAN_UPGRADE_REQUIRED` when the plan lacks `ip_whitelisting` (clearing is always allowed) |
| `POST /connectors/webhooks`, `PATCH /connectors/webhooks/{id}` (Developer) | adds an optional `name` | Webhook endpoints can be named; the list search matches the name or URL |
| `POST /connectors/webhooks/{id}/test` (Developer) | | Sends one signed `test` event now, whatever the endpoint's status or events, logs it like any delivery and returns the log row with `success` |

## Examples

```bash title="Terminal"
TOKEN="12|AbCdEf…"
API="https://api.yourdomain.com/api/v1"

# Current user, workspace and roles
curl "$API/auth/me" -H "Authorization: Bearer $TOKEN" -H "Accept: application/json"

# Switch workspace (returns a new token)
curl -X POST "$API/auth/select-account" -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"business_id":"<business-uuid>"}'

# Search contacts, 50 per page, oldest first
curl "$API/contacts?search=asha&per_page=50&sort=created_at&order=asc" \
  -H "Authorization: Bearer $TOKEN" -H "Accept: application/json"

# Create a tag
curl -X POST "$API/tags" -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"name":"VIP","color":"#10A37F"}'
```

:::tip Mobile apps
There is no mobile app in the package, but the API is ready for one: sign in as above, register the device with `POST /push/subscribe` for FCM (Android) or APNs (iOS) notifications, and subscribe to realtime events as described in [Realtime Events (Reverb)](doc:api/realtime).
:::

## Related

:::cards
- [Public Connector API](doc:api/public-api) Scoped tokens for integrations.
- [Realtime Events (Reverb)](doc:api/realtime) Live updates over websockets.
- [Security, Tenancy, Roles & Plan Limits](doc:api/security) Roles per route and plan limit codes.
- [API Access & Tokens](doc:admin/api-access) Create tokens in the Customer Platform.
:::
