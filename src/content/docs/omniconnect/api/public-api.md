---
title: Public Connector API
description: Integrate your CRM, website or backend with OmniConnect through /api/v1/public: scoped tokens, rate limits and usage, the OpenAPI document, endpoints and curl examples.
---

The public connector API lets your own systems (a CRM, an online store, a back office, Zapier-style tools) work with an OmniConnect workspace without signing in as a user. It lives under **`/api/v1/public`**, uses its own **scoped tokens** instead of Sanctum sessions, and every call is logged and counted against the workspace's plan.

Tokens are created in the Customer Platform under **Connectors → API access** by an **Owner**, **Administrator** or **Developer**. See [API Access & Tokens](doc:admin/api-access) for the screen.

![API access](/docs/omniconnect/images/platform-api-tokens.webp "Connectors → API access: base URL, active tokens with their scopes and usage, and the Create token button")

## At a glance

| Item | Value |
|---|---|
| Base URL | `https://api.yourdomain.com/api/v1/public` |
| Authentication | `Authorization: Bearer wa_live_…` |
| OpenAPI 3 document | `GET /api/v1/public/openapi.json` (no token needed) |
| Envelope | Same as the main API: `{ success, message, data }`, lists add `pagination` |
| Pagination | `page`, `per_page` (or `limit`), default 20, maximum 100 |
| Workspace | Fixed by the token; you never send a `business_id` |

## Create a token

:::steps
### Open API access
In the Customer Platform go to **Connectors → API access** and click **Create token**.

### Name, scopes and expiry
Enter a **Token name** (unique among the workspace's live tokens), tick the **Scopes** the integration needs, and optionally set an expiry date and **Allowed IP addresses (optional)**. Grant only what the integration uses.

### Copy the token
The token (`wa_live_` followed by 43 random characters) is shown **once** under **Copy your token now**. OmniConnect stores only its SHA-256 hash and the first characters as a prefix, so it cannot show it again. Keep it in a secrets manager on your server.

### Test it
```bash title="Terminal"
curl https://api.yourdomain.com/api/v1/public/connector-test \
  -H "Authorization: Bearer wa_live_xxx"
```
The response echoes the `token_id`, `business_id` and `scopes`. This call needs `contacts:read`.
:::

To stop an integration, click **Revoke** next to the token. Anything using it stops working immediately (`401 TOKEN_REVOKED`).

:::warning Keep tokens on the server
A token acts on the whole workspace within its scopes. Never put it in browser JavaScript, a mobile app or a public repository. Create one token per integration so you can revoke them separately, and [limit each token to your servers' IP addresses](doc:admin/api-access#limit-a-token-to-your-ip-addresses).
:::

The same management is available to signed-in users through the main API: `GET /connectors/api/scopes`, `GET|POST /connectors/api/tokens`, `PATCH|DELETE /connectors/api/tokens/{id}`, `GET /connectors/api/logs`, `GET /connectors/api/usage` and `GET /connectors/api/limits`.

`GET /connectors/api/tokens` is paginated like other lists (`page`, `per_page` up to 100, `search` on the name or prefix) and returns **active** tokens by default. Pass `status=expired`, `revoked` or `all` for the others. Each row has a `usage_count`, and the response adds `counts` with the number of tokens per status (`active`, `expired`, `revoked`, `all`). `GET /connectors/api/logs` rows carry the `token_name`.

## Scopes

| Group | Scope | Grants |
|---|---|---|
| Contacts | `contacts:read` | Read contacts and their attributes |
| Contacts | `contacts:write` | Create, update and delete contacts. Deleting a contact also removes its conversations and call history |
| Messages | `messages:read` | Read messages |
| Messages | `messages:send` | Send messages |
| Conversations | `conversations:read` | Read conversations and transcripts |
| Conversations | `conversations:write` | Update conversations (status, teams, favourite, chatbot on/off), mark read, pin |
| Conversations | `conversations:assign` | Assign conversations to operators or teams |
| Templates | `templates:read` | Read message templates |
| Templates | `templates:write` | Create and update message templates |
| Templates | `templates:sync` | Sync message templates with Meta |
| Campaigns | `campaigns:read` | Read campaigns, limits and stats |
| Campaigns | `campaigns:write` | Create campaigns |
| Campaigns | `campaigns:send` | Send now or schedule campaigns |
| Segments | `segments:read`, `segments:write` | Read, create and update segments |
| Analytics | `analytics:read` | Inbox and WhatsApp-calls analytics |
| Media | `media:read` | Download message media |
| Media | `media:write` | Upload media for sending |
| Operators | `operators:read` | List operators and teams |
| Operators | `operators:assign` | Assign work to operators |

:::note
`templates:write`, `templates:sync`, `segments:read`, `segments:write` and `operators:assign` can be granted today but no public endpoint uses them yet. They are reserved so tokens do not need to be recreated when those endpoints are added.
:::

## Endpoints

All paths are relative to `/api/v1/public`.

| Method and path | Scope | Does |
|---|---|---|
| `GET /openapi.json` | none | OpenAPI 3 document of this API |
| `GET /connector-test` | `contacts:read` | Check a token |
| `GET /contacts` | `contacts:read` | List contacts. Filters: `search`, `source`, `campaign_opt_in`, `created_from`, `created_to` |
| `GET /contacts/{id}` | `contacts:read` | One contact |
| `POST /contacts` | `contacts:write` | Create a contact |
| `PATCH /contacts/{id}` | `contacts:write` | Update a contact |
| `DELETE /contacts/{id}` | `contacts:write` | Delete a contact |
| `GET /message-templates`, `GET /message-templates/{id}` | `templates:read` | Templates |
| `GET /conversations`, `GET /conversations/{id}` | `conversations:read` | Conversations. Filters include `status`, `unread_only`, `window_state` (`open`, `expired`, `awaiting_reply`), `from_date`, `to_date` |
| `GET /conversations/{id}/transcript` | `conversations:read` | Full transcript |
| `PATCH /conversations/{id}` | `conversations:write` | Update a conversation |
| `POST /conversations/{id}/read`, `/pin`, `/unpin` | `conversations:write` | Mark read, pin, unpin |
| `POST /conversations/{id}/assign` | `conversations:assign` | Assign to an operator or team |
| `GET /messages` | `messages:read` | Messages |
| `GET /messages/{messageId}/media` | `media:read` | Download a message's media |
| `POST /messages/send` | `messages:send` | Send a text, template, media or interactive message |
| `POST /media` | `media:write` | Upload a file and get a URL to send |
| `GET /operators`, `GET /teams` | `operators:read` | Operators and teams |
| `GET /campaigns`, `GET /campaigns/{id}` | `campaigns:read` | Campaigns |
| `GET /campaigns/overview/limits`, `/overview/stats` | `campaigns:read` | Monthly limit and totals |
| `POST /campaigns` | `campaigns:write` | Create a campaign |
| `POST /campaigns/{id}/send-now`, `/schedule` | `campaigns:send` | Launch a campaign |
| `GET /analytics/inbox/filters`, `/overview`, `/charts`, `/messages`, `/operator-performance` | `analytics:read` | Inbox analytics |
| `GET /analytics/whatsapp-calls/filters`, `/overview`, `/charts`, `/agent-performance` | `analytics:read` | WhatsApp-calls analytics |

Contacts and messages created through the API get the source `API: <token name>` unless you send your own `source`. Campaigns launched through the API count against the plan's monthly campaign limit just like campaigns from the Customer Platform.

## Rate limits and usage

Every call passes three checks in this order: token authentication (with audit log and usage counter), the scope, then the quota and rate limit.

| Limit | How it works |
|---|---|
| Monthly quota | Calls per calendar month for the workspace: **Pro** 20,000,000, **Enterprise** 50,000,000, a trial 1,000. **Starter** has no developer API (no API keys and no calls) |
| Rate limit | A fixed window (10 seconds by default) per token and per **group**: `contacts`, `messages_read`, `messages_send`, `conversations`, `templates`, `campaigns`, `analytics`, `media`, `operators`, `general` |
| Overrides | A row in `connector_api_business_limits` can give one workspace a custom quota and custom limits for a period |

Per-group limits on the seeded plans, per 10-second window:

| Group | Pro and Enterprise | Trial |
|---|---|---|
| `contacts`, `messages_read`, `conversations` | 10 | 5 |
| `messages_send`, `templates`, `campaigns`, `analytics`, `media`, `operators`, `general` | 100 | 10 |

The values are stored on each plan row in `subscription_plans` (`connector_*` columns), written by the plan seeder from `config/plans.php` (the `connector` entry of each tier) and `PlanCatalog`. Change them there and run the plan seeder again.

### Response headers

| Header | Meaning |
|---|---|
| `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` | Current window for the endpoint's group (reset as a Unix timestamp) |
| `X-MonthlyLimit-Limit`, `X-MonthlyLimit-Used`, `X-MonthlyLimit-Remaining` | Monthly quota |
| `Retry-After` | Seconds to wait, sent with a rate-limit `429` |

Usage is visible under **Connectors → API access** (**Requests today**, **Requests this month**) and every call appears in the API logs with method, endpoint, status, time and IP.

## Errors

Public API errors carry a machine-readable `code` next to `message`:

```json
{ "success": false, "message": "This API token is missing the required scope: messages:send.", "code": "INSUFFICIENT_SCOPE" }
```

| Status | `code` | Meaning |
|---|---|---|
| `401` | `TOKEN_MISSING` | No `Authorization: Bearer` header |
| `401` | `TOKEN_INVALID` | Unknown token |
| `401` | `TOKEN_REVOKED` | The token was revoked |
| `401` | `TOKEN_EXPIRED` | The token passed its expiry date |
| `403` | `INSUFFICIENT_SCOPE` | The token lacks the endpoint's scope |
| `403` | `IP_NOT_ALLOWED` | The call came from an address outside the token's IP allow-list |
| `403` | `SUBSCRIPTION_INACTIVE` | The trial expired or the subscription is inactive |
| `429` | `MONTHLY_API_LIMIT_EXCEEDED` | Monthly quota used up |
| `429` | `API_RATE_LIMIT_EXCEEDED` | Too many requests in the current window; wait for `Retry-After` |

Validation errors return `422` with `errors`, unknown records `404`, an existing phone number on create `409`, and business-rule failures `400` with an explanation (for example *Provide one of conversation_id, contact_id, or phone.*).

## Examples

### Create a contact

```bash title="Terminal"
curl -X POST https://api.yourdomain.com/api/v1/public/contacts \
  -H "Authorization: Bearer wa_live_xxx" \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543210",
    "name": "Asha Patel",
    "email": "asha@example.com",
    "campaign_opt_in": true,
    "attributes": { "city": "Pune", "plan": "gold" }
  }'
```

| Field | Notes |
|---|---|
| `phone` | Required. With country code, or add `country_code` |
| `name`, `email`, `source` | Optional. `name` defaults to `Unknown` |
| `campaign_opt_in` | Optional, default `true`. Stored as the contact's campaign permission |
| `attributes` | Optional key-value pairs (values up to 1,000 characters) |

The response is `201` with the contact (`id`, `name`, `phone`, `country_code`, `contact_no`, `email`, `source`, `campaign_opt_in`, `is_blocked`, `attributes`, timestamps).

### Send a message

Address the recipient with exactly one of `conversation_id`, `contact_id` or `phone`. Sending to an unknown phone number creates the contact.

```bash title="Terminal"
# Approved template with positional body variables
curl -X POST https://api.yourdomain.com/api/v1/public/messages/send \
  -H "Authorization: Bearer wa_live_xxx" \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{
    "type": "template",
    "phone": "+919876543210",
    "template_name": "order_update",
    "language": "en",
    "parameters": { "body": ["Asha", "#1042"] }
  }'

# Free-form text (only inside the 24-hour customer service window)
curl -X POST https://api.yourdomain.com/api/v1/public/messages/send \
  -H "Authorization: Bearer wa_live_xxx" \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"type":"text","contact_id":"<contact-uuid>","text":"Your order has shipped."}'
```

| Field | Notes |
|---|---|
| `type` | `text`, `template`, `interactive`, `image`, `video`, `audio`, `document` or `sticker` |
| `text` | Required for `text` (up to 4,096 characters) |
| `template_id` or `template_name` | One of them for `template`; add `language` to pick a language. Only approved templates are sent |
| `parameters` | Template variables: `{ "body": [...], "header": [...], "buttons": [...] }` (positional) or named keys such as `{ "first_name": "Asha" }` |
| `media_url`, `caption`, `filename` | For media types. Upload first with `POST /media` (multipart field `file`, up to 100 MB, scope `media:write`) and send the returned `url` |
| `interactive` | WhatsApp interactive object for `interactive` |

A successful send returns `Message sent.` with the message. If WhatsApp refuses it, the API returns `400` with Meta's reason and the failed message in `data`.

:::tip Explore with Swagger
Load `https://api.yourdomain.com/api/v1/public/openapi.json` into Swagger UI, Postman or Insomnia to browse every endpoint with its fields. The document's `servers` entry is set to your API's own URL automatically.
:::

## Related

:::cards
- [API Access & Tokens](doc:admin/api-access) Create and revoke tokens in the Customer Platform.
- [Outgoing Webhooks](doc:admin/webhooks) Receive events instead of polling.
- [REST API Conventions](doc:api/rest-api) The full API used by the Customer Platform.
- [Billing, Plans & Limits](doc:admin/billing) Plans and their API quotas.
:::
