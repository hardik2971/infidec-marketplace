---
title: REST API & API Keys
description: Use the VoxPilot REST API at /api/v1: sessions and API keys, scopes, the deny-by-default key surface, errors, pagination, rate limits, idempotency and the Swagger playground.
---

Everything the web app and the mobile app do goes through the versioned JSON API at **`/api/v1`**. Integrations use the same API with a workspace **API key**. The OpenAPI 3.1 document is served at `GET /api/v1/openapi.json`, and an interactive Swagger UI playground at **`/api/docs/`**.

![API docs](/docs/voxpilot/images/platform-api-docs.webp "Integrations → API docs: base URL, authentication, the playground and the endpoint list from the live OpenAPI document")

## Authentication

| Method | Used by | Header |
|---|---|---|
| Access token (JWT, 15 minutes) | Web app, mobile app | `Authorization: Bearer <accessToken>` |
| Workspace API key | Integrations, scripts, Zapier-style tools | `Authorization: Bearer vp_live_…` |

### Sessions (dashboard users)

- `POST /auth/login` returns `{ accessToken, expiresIn, user, tenant, memberships }` and sets an HttpOnly refresh cookie scoped to `/api/v1/auth`.
- `POST /auth/refresh` rotates the refresh token and returns a new access token. Cookie endpoints require the header `X-Requested-With: voxpilot`.
- The access token lifetime is `ACCESS_TOKEN_TTL_MIN` (15) minutes and the refresh token lifetime `REFRESH_TOKEN_TTL_DAYS` (30) days.
- `POST /auth/switch-tenant` changes the active workspace. The workspace always comes from the token or key, never from request parameters.

### Create an API key

:::steps
### Open API keys
In the workspace go to **Integrations → API keys** and click **Create key**.

### Name, expiry and scopes
Enter a **Name**, optionally an **Expires** date, and tick the scopes in the **Read** and **Write** columns. Write scopes do not imply read scopes.

### Limits
Set the **Rate limit** (10–1,000 requests per minute, default 100) and, optionally, an **IP allowlist** of up to 20 IPv4/IPv6 addresses or CIDR ranges.

### Copy the key
The key (`vp_live_…`) is shown **once**. VoxPilot stores only its SHA-256 hash. Keep it in a secrets manager and never put it in browser or mobile code.
:::

Keys can be rotated (the old key is revoked immediately and a new one with the same scopes, allowlist and limit is created) and revoked. Keys act only on the workspace that created them. The **Public REST API** plugin in **Super Admin → Plugins** switches all API-key traffic off (`403 plugin_disabled`).

### Scopes

| Scope | Grants |
|---|---|
| `contacts:read` | List and read contacts, leads and the do-not-call list |
| `contacts:write` | Create and update contacts, leads and do-not-call entries |
| `campaigns:read` | List campaigns, recipients, live status and analytics |
| `campaigns:write` | Create, edit, launch, pause, resume and cancel campaigns |
| `calls:read` | List calls, call details, transcripts and AI insights |
| `calls:write` | Trigger single outbound calls and hang up live calls |
| `agents:read` | List agents, versions and templates; export agents |
| `agents:write` | Create, edit, publish, duplicate and import agents |
| `analytics:read` | Dashboard and analytics metrics |
| `credits:read` | Credit balance, usage and ledger |
| `webhooks:read` | Webhook endpoints and delivery logs |
| `webhooks:write` | Create, update, test and delete endpoints; replay deliveries |
| `forms:read` | Forms and form submissions |
| `messages:write` | Send WhatsApp messages |

### Deny-by-default key surface

Besides scopes, `middleware/auth.ts` keeps API keys to an explicit list of routes (`API_KEY_ROUTES`): contacts, suppression, leads, appointments, tasks, campaigns, calls, agents, analytics (read), voices (read), billing summary and ledger (read), webhook endpoints and deliveries, forms (read), messages, plus the public routes. Anything else, such as members, roles, billing checkout, API-key management, workflows, provider connections, KYC and `/admin`, returns `403 api_key_not_allowed`, even if a scope would otherwise match.

| Response | Meaning |
|---|---|
| `401 unauthorized` | Missing, revoked or expired key or token |
| `403 forbidden` | The key lacks the scope (*API key is missing the required scope*) or the user's role lacks the permission |
| `403 api_key_not_allowed` | The endpoint is for dashboard sessions only |
| `403 ip_not_allowed` | The request IP is not in the key's allowlist |

## Conventions

- **IDs** are UUIDs. Phone numbers are E.164 (`+14155550123`). Money is integer minor units plus an ISO currency. Credits are integers.
- **Pagination**: list endpoints take `page` (1-based) and `pageSize` (default 25, maximum 200) and return:

```json
{ "items": [], "total": 134, "page": 1, "pageSize": 25, "pageCount": 6 }
```

- **Errors** always use one shape, with a standard HTTP status:

```json
{ "error": { "code": "bad_request", "message": "phone: Phone number is not valid", "details": [{ "path": "phone", "message": "…" }] } }
```

| Code | Status |
|---|---|
| `bad_request`, `bad_json` | 400 |
| `unauthorized` | 401 |
| `insufficient_credits` | 402 |
| `forbidden`, `plan_limit`, `plugin_disabled`, `kyc_required` | 403 |
| `not_found` | 404 |
| `conflict` | 409 |
| `too_large` | 413 |
| `unprocessable`, `call_blocked` | 422 |
| `rate_limited` | 429 |
| `internal` (includes `requestId`) | 500 |
| `maintenance` | 503 |

- **Request IDs**: every response has `x-request-id`; send your own (6–64 characters) to correlate logs.
- **Idempotency**: `POST /calls`, `POST /agents/import`, `POST /contacts/batch`, webhook replays and admin credit adjustments accept an `Idempotency-Key` header. A replay returns the original response with `Idempotent-Replayed: true`; the same key with a different body returns `422 idempotency_key_reused`.

## Rate limits

| Scope | Limit |
|---|---|
| `/auth/*` per IP | 40 per 15 minutes in production (`/auth/me` and `/auth/refresh` excluded) |
| Signed-in user | 900 requests per minute |
| API key | The key's limit, 100 per minute by default |
| `/public/contact` | 10 per hour per IP |

Limits are returned in the IETF draft-7 `RateLimit` headers.

## Endpoint groups

| Group | Examples |
|---|---|
| Auth | `/auth/login`, `/auth/refresh`, `/auth/me`, `/auth/switch-tenant` |
| Workspace & team | `/tenants/current`, `/tenants/current/members`, `/tenants/current/roles` |
| Agents & flows | `/agents`, `/agents/:id/publish`, `/agents/:id/export`, `/agents/import`, `/flows` |
| Contacts & CRM | `/contacts`, `/contacts/batch`, `/contacts/import-jobs`, `/suppression`, `/leads/pipeline`, `/appointments`, `/tasks` |
| Campaigns | `/campaigns`, `/campaigns/:id/validate`, `/campaigns/:id/start`, `/campaigns/:id/live` |
| Calls | `/calls` (`POST` places one call), `/calls/:id`, `/calls/:id/transcript`, `/calls/:id/hangup` |
| Knowledge, forms, widget, WhatsApp | `/knowledge/sources`, `/forms`, `/widgets`, `/messages` |
| Integrations | `/webhook-endpoints`, `/webhook-deliveries`, `/api-keys`, `/workflows` |
| Billing | `/billing/summary`, `/billing/ledger`, `/billing/checkout` |
| Super Admin | `/admin/*` (platform role required) |

The full list with request and response schemas is in the playground and in `docs/API.md`.

## Examples

```bash title="Terminal"
# Verify the key (needs agents:read)
curl https://your-domain.com/api/v1/agents -H "Authorization: Bearer vp_live_xxx"

# Hot leads, 50 per page
curl "https://your-domain.com/api/v1/contacts?temperature=hot&pageSize=50" \
  -H "Authorization: Bearer vp_live_xxx"

# Place one outbound call (calls:write); retries are safe with the same key
curl -X POST https://your-domain.com/api/v1/calls \
  -H "Authorization: Bearer vp_live_xxx" -H "Content-Type: application/json" \
  -H "Idempotency-Key: order-1042-call" \
  -d '{"agentId":"<agent-uuid>","phone":"+14155550123"}'
```

`POST /calls` goes through the same consent, do-not-call, calling-hours, country and credit checks as campaigns. A blocked call returns `422 call_blocked` with the reason.

## Using the playground

Open **Integrations → API docs → Open API playground** (or `https://your-domain.com/api/docs/`), click **Authorize**, paste `vp_live_…` and try any endpoint against your workspace. The playground calls your real data, so use a test workspace or read-only scopes when exploring.

## Related

- [Outgoing Webhooks & Events](doc:api/webhooks-events)
- [Integrations, Webhooks & Workflows](doc:admin/integrations)
- [Security & Multi-Tenancy](doc:api/security)
