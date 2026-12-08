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
    "business": { "id": "…", "name": "Acme Store" },
    "roles": ["owner"],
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

`POST /auth/resend-2fa-email` sends a new e-mail code.

### Send the token on every request
```http
Authorization: Bearer 12|AbCdEf…
```

### Sign out
`POST /auth/logout` deletes the current token. `GET /auth/me` returns `{ user, business, roles, accounts }` for the current token.
:::

Other sign-in routes: `POST /auth/register` (creates a user and a workspace with a 14-day trial), `POST /auth/login-otp-request` + `POST /auth/verify-otp-login` (e-mail code), `POST /auth/google`, `/auth/facebook`, `/auth/apple`, `GET /auth/invitation` + `POST /auth/invitation/accept`, `POST /auth/reset-password` and `PUT /auth/change-password`.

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
| `409` | No workspace selected, WhatsApp not connected, or a duplicate record | `Select a business account first.` |
| `422` | Validation failed | See below |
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

### Throttled routes

| Route | Limit per minute |
|---|---|
| `/auth/*` sign-in routes, `/otp/*` | 10 |
| `/2fa/*` changes | 20 |
| Send message `POST …/messages`, typing, `/broadcasting/auth`, short links `/r/{code}` | 120 |
| Batch send `POST …/messages/batch`, `POST /calling/initiate` | 30 |
| Uploads | 60 |
| AI conversation summary | 20 (regenerate: 10) |
| Template, flow and group sync, Embedded Signup, profile sync | 10 |

## Endpoint groups

All paths are relative to `/api/v1`. Unless noted, they need a bearer token and an active workspace, and the role gates described in [Security, Tenancy, Roles & Plan Limits](doc:api/security).

| Group | Purpose |
|---|---|
| `/auth`, `/otp`, `/2fa` | Sign-in, registration, social sign-in, invitations, password reset, e-mail codes, workspace 2FA (public except `me`, `logout`, `select-account`, `change-password` and `/2fa`) |
| `/users`, `/teams` | Members, invitations, roles, ownership transfer, profile pictures; teams and team members |
| `/dashboard` | Dashboard overview |
| `/conversations`, `/messages` | Team inbox: list, summary, assign, tags, pin, block, read/unread, transcript, AI summary, typing, start a call; send, batch send, retry, react, pin messages, media |
| `/conversation-notes`, `/conversation-tags`, `/blocked-contacts` | Internal notes, conversation tags, blocked numbers |
| `/groups` | WhatsApp groups, messages, participants, invite links, join requests |
| `/calling` | Calling settings, permissions, readiness, call log, initiate, answer, end |
| `/notifications`, `/notification-preferences`, `/push` | Notification centre, preferences, Web Push and mobile push subscriptions |
| `/contacts`, `/attribute-keys`, `/contact-sources`, `/tags`, `/segments` | Contacts, import (validate + import), export, bulk delete, attributes, sources, tags, segments and preview |
| `/message-templates`, `/template-catalog` | Templates: create, import, sync with Meta; ready-made catalog |
| `/campaigns`, `/campaign-simulation` | Broadcast campaigns, audience counts, schedule, send now, recipients, resend failed, export; dry-run simulations |
| `/drips`, `/sequences` | Drip campaigns and sequences |
| `/bot`, `/chatbot-templates` | Chatbot flows (save graph, duplicate, import, media, trigger), chatbot settings, webhook test; templates |
| `/rules` | Automation rules: toggle, duplicate |
| `/whatsapp-flows` | WhatsApp Flows: create, sync, publish |
| `/ai` | Copywriter, compliance check, flow generation, image generation, AI agent knowledge, ask, suggest reply |
| `/knowledge-bases` | Knowledge bases, categories and entries (including from messages) |
| `/team-inbox-settings`, `/business-hours`, `/canned-responses`, `/text-materials`, `/media-materials`, `/contact-attribute-materials`, `/user-assignment-materials`, `/team-assignment-materials`, `/notification-materials` | Inbox settings and reusable materials |
| `/products`, `/orders`, `/checkout`, `/order-automations` | Catalog products, orders (status, payment request, refund, COD collected), checkout settings and address flow, order notifications |
| `/payments/razorpay`, `/payments/creem` | Payment links and QR codes, transactions, refunds |
| `/connectors/razorpay`, `/connectors/creem` | Connect the merchant's own payment accounts; their webhooks (public) |
| `/connectors/shopify` | Install/OAuth, orders, abandoned checkouts, settings, templates, add-on billing, webhooks and GDPR compliance endpoints (public, HMAC-signed) |
| `/connectors/google`, `/connectors/hubspot` | OAuth connections, Google Sheets operations, HubSpot sync, webhook and workflow action |
| `/connectors/api` | Public API tokens, scopes, logs, usage, limits |
| `/connectors/webhooks` | Outgoing webhooks, events, numbers, delivery logs |
| `/analytics/inbox`, `/analytics/whatsapp-calls`, `/account-report-schedules` | Analytics, CSV export and scheduled e-mail reports |
| `/settings/whatsapp-business-account` | WhatsApp channel: Embedded Signup, manual connect, status, profile and picture, catalog connection, disconnect |
| `/subscriptions`, `/billing` | Plans (public), current plan, entitlements, usage, subscribe, change, cancel, invoices, provider webhooks (public); billing details and Meta charge estimates |
| `/backups` | Workspace export and import, chat import |
| `/uploads` | File uploads (single and batch) |
| `/feature-flags` | Feature flags (administrators) |
| `/landing-notifications` | Marketing Website push subscriptions (public, rate-limited) |
| `/webhooks/whatsapp` | Meta webhook verify (`GET`) and receive (`POST`), public and signed |
| `/r/{code}` | Tracked short-link redirect (public) |
| `/public/*` | Public connector API with scoped tokens |
| `/broadcasting/auth` | Private channel authorisation for Reverb |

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
