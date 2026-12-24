---
title: API Access & Tokens
description: Create scoped API tokens for the OmniConnect public API, limit them to your IP addresses, watch usage against your plan's quota and rate limits, read the API logs and fetch the OpenAPI document.
---

**Connectors → API access** (`/connectors/api`) lets a workspace connect its own systems, such as a CRM, website or backend, to OmniConnect. Your systems call the **public connector API** with an API token; each token carries **scopes** that decide what it may do. The page opens for the **Owner**, **Administrator** and **Developer** roles.

![API access](/docs/omniconnect/images/platform-api-tokens.webp "API access: usage cards, base URL and the list of tokens with their scopes")

The Connectors area has six tabs: **API access**, **API logs**, **Webhooks**, **Webhook logs**, **API reference** and **Integrations**.

:::note Plans
The developer API is part of **Pro** and **Enterprise** (and the trial). On **Starter**, creating a token is refused with `403 PLAN_UPGRADE_REQUIRED`. The number of active tokens is counted against the plan's **API keys** limit ([Billing, Plans & Limits](doc:admin/billing#limits-per-plan)).
:::

## The API access page

| Element | What it shows |
|---|---|
| **Requests this month** | Calls made with this workspace's tokens this month, *of* the monthly quota included in your plan |
| **Failed requests this month** | Calls that failed this month, with how many of them were rate-limited |
| **Rate limit** | The general rate limit that applies to your tokens, *requests per 10 seconds* |
| **Active tokens** | How many tokens are active (not revoked and not expired) |
| **Base URL** | `https://api.yourdomain.com/api/v1/public`, with **Copy URL** |
| Status tabs | **Active** (the default), **Expired**, **Revoked** and **All**, each with its count |
| Token table | **Token** (name and prefix), **Scopes** (the first three, then *+N*), **Status**, **Last used** (with the number of calls), **Expires** (or the revocation date), **Allowed IPs** (*Any* or *n allowed*) and the **Allowed IPs** and **Revoke** buttons |

The table shows 20 tokens per page. **Search tokens** finds a token by its name or prefix within the selected tab.

Every request sends the token in the `Authorization` header:

```bash
curl https://api.yourdomain.com/api/v1/public/contacts \
  -H "Authorization: Bearer wa_live_xxxxxxxxxxxxxxxx"
```

## Create a token

:::steps
### Open the form
Click **New token**. The **New API token** dialog opens.

### Name it
Enter a **Token name** that says where it is used, for example *CRM sync*.

### Choose scopes
**Scopes** are grouped (**Contacts**, **Messages**, **Conversations**, **Templates**, **Campaigns**, **Segments**, **Analytics**, **Media**, **Operators**), each scope with a short description. Tick the ones you need, or use **Select all** / **Clear** on a group. Give each system only what it needs.

### Set an expiry (optional)
**Expires on (optional)** takes a date from tomorrow onwards. Leave it empty for a token that never expires.

### Limit it to your IP addresses (optional)
In **Allowed IP addresses (optional)**, enter the addresses your servers call from, one per line. Leave it empty to allow any address. You can change this later.

### Copy the token
Click **Create token**. The dialog **Copy your token now** shows the full value once. Click **Copy token**, store it in a secret manager, then **I've saved it**.
:::

:::warning The token is shown only once
OmniConnect stores only a SHA-256 hash of the token plus its prefix (`wa_live_` and the first characters). If you lose the value, revoke the token and create a new one.
:::

## Scopes

| Group | Scope | Allows |
|---|---|---|
| Contacts | `contacts:read` | Read contacts and their attributes |
| | `contacts:write` | Create, update and delete contacts. Deleting a contact also removes its conversations and call history. |
| Messages | `messages:read` | Read messages |
| | `messages:send` | Send messages |
| Conversations | `conversations:read` | Read conversations and transcripts |
| | `conversations:write` | Update conversations (status, notes, tags), mark read, pin and unpin |
| | `conversations:assign` | Assign conversations to operators or teams |
| Templates | `templates:read` | Read message templates |
| | `templates:write` | Create and update message templates |
| | `templates:sync` | Sync message templates with the provider |
| Campaigns | `campaigns:read` | Read campaigns, their status, limits and stats |
| | `campaigns:write` | Create and manage campaigns |
| | `campaigns:send` | Send now or schedule campaigns |
| Segments | `segments:read` / `segments:write` | Read / create and update segments |
| Analytics | `analytics:read` | Read inbox and WhatsApp call analytics |
| Media | `media:read` / `media:write` | Download message media / upload media |
| Operators | `operators:read` | List operators and teams |
| | `operators:assign` | Assign work to operators |

A call to an endpoint whose scope the token lacks is refused with `403 INSUFFICIENT_SCOPE`. The full endpoint list per scope is in [Public Connector API](doc:api/public-api).

## Limit a token to your IP addresses

An IP allow-list makes a leaked token useless outside your own servers. On the token's row click **Allowed IPs**, enter one address or range per line, and click **Save** (*Allowed IPs updated*). Enter nothing to allow any address again.

```text
203.0.113.10
203.0.113.0/24
2001:db8::/32
```

- Up to **50** entries per token: IPv4 or IPv6 addresses, or CIDR ranges.
- The change applies to the next request. Calls from any other address are refused with `403 IP_NOT_ALLOWED`.
- Refused calls appear in the API logs with the caller's IP, at most once a minute per token and address, and don't count towards your monthly quota.
- Setting a list needs the `ip_whitelisting` feature in your plan. Removing one is always possible.

:::tip Find the right address
Use the **public** address your server calls from, not its private one. The **IP** column of the [API logs](#api-logs) shows the address OmniConnect sees.
:::

## Revoke a token

Click **Revoke** on the token row and confirm **Revoke token**. Anything using the token stops working immediately and receives `401 TOKEN_REVOKED`. The token moves to the **Revoked** tab, where it stays for your records. Tokens past their expiry date move to **Expired**.

### Listing tokens through the API

The platform reads the list from `GET /api/v1/connectors/api/tokens` (signed-in Owner, Administrator or Developer). It is paginated and returns **active tokens by default**:

| Query parameter | Values |
|---|---|
| `status` | `active` (default), `expired`, `revoked` or `all` |
| `search` | Part of a token's name or prefix |
| `page`, `per_page` | Page number; page size 1–100 (default 20) |

The response carries the usual pagination block plus `counts`, the number of tokens per status. The full token value is never returned.

| Error code | Status | Meaning |
|---|---|---|
| `TOKEN_MISSING` | 401 | No `Authorization: Bearer …` header |
| `TOKEN_INVALID` | 401 | The token does not exist |
| `TOKEN_REVOKED` | 401 | The token was revoked |
| `TOKEN_EXPIRED` | 401 | The token's expiry date has passed |
| `INSUFFICIENT_SCOPE` | 403 | The token lacks the scope this endpoint needs |
| `IP_NOT_ALLOWED` | 403 | The call came from an address outside the token's **Allowed IPs** |

## Usage, quota and rate limits

Each workspace has a **monthly API call quota** and **rate limits per endpoint group** over a short window (10 seconds by default). The limits come from, in order: a custom override for the workspace, the active subscription plan, or the trial defaults.

| Source | Monthly calls | Per 10-second window |
|---|---|---|
| Enterprise plan | 50,000,000 | 10 for contacts, messages read and conversations; 100 for everything else (sending, templates, campaigns, analytics, media, operators) |
| Pro plan | 20,000,000 | The same as Enterprise |
| Trial | 1,000 | 5 for contacts, messages read and conversations; 10 for everything else |
| No subscription and trial ended | 0 | API access refused |

Every response carries `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers. When a limit is hit:

| Code | Status | What to do |
|---|---|---|
| `API_RATE_LIMIT_EXCEEDED` | 429 | Wait for the number of seconds in `Retry-After`, then retry |
| `MONTHLY_API_LIMIT_EXCEEDED` | 429 | The monthly quota is used up; it resets next month |
| `SUBSCRIPTION_INACTIVE` | 403 | The trial ended or the subscription is inactive; subscribe in [Billing](doc:admin/billing) |

:::tip
Batch your reads, cache contact lookups and back off on `429` responses. Calls that are rate-limited are still recorded in the API logs.
:::

## API logs

**Connectors → API logs** (`/connectors/api/logs`) lists every request made with your tokens, newest first.

| Column | Contents |
|---|---|
| **Status** | HTTP status code, coloured green (2xx), amber (4xx) or red (5xx) |
| **Request** | Method and path |
| **Token** | The token that made the call |
| **Time** | Duration in milliseconds |
| **IP** | Caller's IP address |
| **When** | Date and time |

Use **Search by path**, the token filter (**All tokens** or one token) and the result filter (**All results**, **Successful**, **Failed**) to find a request. Click a row to see the request's details. Sensitive values are removed from stored logs.

## API reference

**Connectors → API reference** (`/connectors/reference`) lists every endpoint your tokens can call, read from the OpenAPI document below. It shows the **Base URL** (with **Copy URL**) and a **Search endpoints** box. Open an endpoint to see its fields (where each goes, its type, whether it is **Required**) and ready-to-copy code in **cURL**, **JavaScript**, **Python** and **PHP**.

## The OpenAPI document

The API publishes a machine-readable description of the public endpoints, no token needed:

```text
https://api.yourdomain.com/api/v1/public/openapi.json
```

Import it into Postman, Insomnia or an OpenAPI code generator to get a ready-made client. To check that a token works, call `GET /api/v1/public/connector-test` (needs `contacts:read`).

## Related

:::cards
- [Public Connector API](doc:api/public-api) Every public endpoint, request and response.
- [Outgoing Webhooks](doc:admin/webhooks) Get events pushed to your server instead of polling.
- [Integrations (CRM, Google, WooCommerce)](doc:admin/integrations) Ready-made connectors.
- [Billing, Plans & Limits](doc:admin/billing) Plans, quotas and what happens after the trial.
:::
