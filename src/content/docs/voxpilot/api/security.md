---
title: Security & Multi-Tenancy
description: How VoxPilot protects accounts and data: sessions and refresh-token rotation, RBAC and tenant isolation, API keys, encryption, signed webhooks, SSRF guards and known limitations.
---

This page summarises the controls implemented in the API (see `docs/SECURITY.md` in the package). Compliance features are technical safeguards, **not legal advice**.

## Authentication and sessions

| Control | Detail |
|---|---|
| Passwords | bcrypt (cost 12). At least 8 characters with upper case, lower case and a digit |
| Account enumeration | Unknown e-mails are checked against a dummy hash, and login errors are identical for unknown users and wrong passwords |
| Lockout | 8 consecutive failed logins lock the account for 15 minutes |
| Access tokens | JWT (HS256, issuer and audience checked), 15 minutes, kept in memory by the web app (never `localStorage`) |
| Refresh tokens | Random 48-byte tokens stored as SHA-256 hashes, sent as an `HttpOnly`, `SameSite=Strict` cookie (`Secure` in production) scoped to `/api/v1/auth` |
| Rotation | A new refresh token on every refresh, grouped in a session family |
| Reuse detection | Presenting an already rotated token revokes the whole family and is audited. A 30-second grace window covers parallel tabs |
| CSRF | Cookie endpoints require `X-Requested-With: voxpilot` |
| Resets | Password-reset tokens expire in 1 hour, are single use and revoke all sessions; e-mail verification tokens expire in 3 days. Users can sign out of all devices |

The mobile app keeps its refresh token in secure storage. Behind Firebase Hosting all cookies use the name `__session`, because Hosting forwards only that cookie.

## Authorisation

- **Deny-by-default RBAC** with seven built-in workspace roles (Owner, Admin, Campaign Manager, Agent Builder, Analyst, Billing Manager, Read-only), plus custom roles and per-member grants and revokes. Permissions are checked in API middleware on every route; the UI only mirrors them. See [Team, Roles & Permissions](doc:admin/team-roles).
- Effective permissions are loaded from the database on each request (tokens carry no role claims), so changes apply immediately.
- Nobody can grant a permission they do not hold (`privilege_escalation`), owner-only powers cannot be delegated (`owner_only`), and a workspace always keeps at least one owner.
- **Platform roles** (`super_admin`, `support`) are separate from workspace roles. Platform staff see call metadata with masked numbers. Opening a workspace's content needs a **support session**: time-bound (5–120 minutes), reason-coded, read-only, cannot open recordings, notified to the workspace and audited.
- **API keys**: SHA-256 hashed, scoped, optional expiry and IP allowlist, rotation and revocation, per-key rate limit, and a fixed allowlist of routes (`API_KEY_ROUTES`) outside which keys get `403 api_key_not_allowed`. See [REST API & API Keys](doc:api/rest-api).

## Tenant isolation

- The workspace is taken from the access token or API key, **never** from request parameters or bodies.
- Every business query filters by `tenant_id`. IDs from another workspace return `404`, so their existence is not revealed.
- Route parameters must be UUIDs; malformed IDs never reach the database.
- Suspended or closed workspaces can reach only billing, workspace status and notifications.
- References to another workspace's agents or flows are dropped when an agent is saved, SIP trunks must belong to the workspace or the platform, and knowledge retrieval is filtered to the workspace and the agent's selected sources.
- Integration tests cover IDOR attempts, campaign recipient injection, using another workspace's agent and cross-workspace knowledge retrieval.

:::note Application-level isolation
PostgreSQL row-level security is not enabled. Isolation is enforced in the application layer and covered by tests.
:::

## Data protection

| Data | Protection |
|---|---|
| Provider credentials, SIP passwords, webhook signing secrets, workspace bucket keys | AES-256-GCM with a key derived from `ENCRYPTION_KEY`. Shown once; only a short hint is displayed |
| API keys, refresh tokens | SHA-256 hashes only |
| Recordings and uploads | Private storage outside the web root (local disk or S3-compatible bucket), served only through HMAC-signed URLs valid for 5 minutes after a permission check; recording access is audited |
| Retention | Maintenance deletes expired recordings and transcripts unless they are on legal hold |
| Logs | Pino redacts authorisation headers, cookies, provider signatures, passwords, tokens, secrets and card fields |
| Payments | Hosted checkouts only; card data never touches VoxPilot |

:::danger Keep ENCRYPTION_KEY stable
Changing `ENCRYPTION_KEY` makes every stored provider secret unreadable; you would have to re-enter them all. Back it up in a secrets manager. In production the API refuses to start with default or short JWT/session secrets or without `ENCRYPTION_KEY`. `npm run setup` generates strong values.
:::

## Input and request hardening

- **Validation**: Zod on every input; SQL only through Drizzle's parameterised queries.
- **SSRF guard** (`lib/ssrf.ts`) for knowledge URLs, website crawls, webhook endpoints, workflow webhooks and flow webhook nodes: `http(s)` only, no credentials in URLs, limited ports, DNS results checked against loopback, private, CGNAT, link-local, multicast, documentation and cloud-metadata ranges (IPv4 and IPv6), every redirect hop re-validated, 10–15 second timeouts and size limits. Webhook deliveries never follow redirects.
- **Uploads**: extension allowlist, magic-byte check, 10 MB limit, per-plan storage quota.
- **CSV injection**: exported cells starting with `=`, `+`, `-`, `@`, tab or CR are prefixed with `'`.
- **Prompt injection**: platform rules come before workspace prompts; knowledge and caller speech are wrapped as untrusted data.
- **Headers and limits**: Helmet (CSP when serving the web app, HSTS in production), strict CORS allowlist, body limits, rate limits, and Nginx rate limiting on auth routes.

## Signed webhooks and replay protection

| Direction | Verification | Replay protection |
|---|---|---|
| Outgoing (VoxPilot → you) | `VoxPilot-Signature: t=…,v1=…` (HMAC-SHA256 over `t.body`) | Reject timestamps older than 5 minutes; deduplicate on the event ID |
| Twilio | `X-Twilio-Signature` over the full public URL | Each call event stored once by dedupe key |
| Plivo | `X-Plivo-Signature-V3` with nonce | As above |
| OpenAI SIP | Standard Webhooks headers, 5-minute tolerance | Seen `webhook-id` values are ignored |
| Media streams | HMAC-signed token bound to the call, valid 120 seconds | Token expiry |
| Stripe / Razorpay / PayPal | Gateway signature (PayPal via its verification API) | Stored by provider event ID; a repeat returns `duplicate: true` and grants nothing |

Invalid signatures are rejected (`403` for telephony, `400` for payments). Payment success comes only from verified webhooks, never from browser redirects, and refunds or chargebacks reverse credits.

## Compliance gates

Outbound campaigns cannot launch until the workspace acknowledges the calling terms, confirms its do-not-call review, enables the AI disclosure and selects destination countries. Every dial re-checks suppression, consent, destination country and local calling hours, and a do-not-call request during a call adds the number to the suppression list automatically. See [Compliance & Do-Not-Call](doc:admin/compliance).

## Known limitations

- MFA and SSO are not implemented.
- Rate limits are in memory per process; use Nginx limits or a shared store when running several API instances.
- PostgreSQL row-level security is not enabled.
- Webhook signing secrets must be recoverable by the server to sign, so they are protected only by `ENCRYPTION_KEY`.
- Uploaded documents are not scanned for malware.

## Related

- [Data Model (PostgreSQL)](doc:api/data-model)
- [Outgoing Webhooks & Events](doc:api/webhooks-events)
- [Testing & Quality](doc:api/testing)
