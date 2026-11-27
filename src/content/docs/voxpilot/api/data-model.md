---
title: Data Model (PostgreSQL)
description: The VoxPilot PostgreSQL schema grouped by domain: identity, billing, providers, agents, CRM, campaigns, calls, knowledge, automation, platform and the feature tables.
---

The schema is defined with Drizzle ORM in `apps/api/src/db/schema.ts` (64 tables) and applied by the SQL migrations in `apps/api/drizzle/`. This page summarises the tables by domain; read `schema.ts` for every column.

## Conventions

- **Primary keys** are UUIDs. Route parameters must be UUIDs, so malformed IDs never reach the database.
- **Tenant scoping**: every business table has a `tenant_id` column referencing `tenants`, and every query filters on it. Platform-wide rows (plans, platform provider accounts, platform SIP trunks, settings) have no tenant or a `NULL` tenant.
- **Timestamps** are `timestamptz` (`created_at`, `updated_at`).
- **Money** is stored as integer minor units with an ISO currency; **credits** are integers; **phone numbers** are E.164.
- **Flexible settings** (agent config, compliance, recording policy, flow graphs) are `jsonb`.
- **Idempotency**: unique keys on `calls.idempotency_key`, `credit_ledger.idempotency_key`, event and job dedupe keys and provider event IDs make retries safe.
- **Secrets** (provider credentials, SIP passwords, webhook signing secrets, workspace bucket keys) are stored AES-256-GCM encrypted; API keys and refresh tokens only as SHA-256 hashes.

## Tables by domain

| Domain | Tables | What they hold |
|---|---|---|
| **Identity & access** | `users`, `tenants`, `tenant_members`, `invitations`, `tenant_roles`, `sessions`, `email_tokens`, `email_outbox` | Accounts (with optional platform role), workspaces (status, plan, timezone, compliance, recording policy, KYC status), memberships with built-in or custom roles and permission overrides, refresh-token sessions, verification/reset tokens, queued e-mails |
| **Billing & credits** | `plans`, `credit_packages`, `subscriptions`, `payments`, `payment_events`, `credit_accounts`, `credit_ledger` | Plans with limits, one-off credit packages, subscriptions, gateway payments and verified webhook events, the per-workspace balance and an append-only ledger (grants, reservations, consumption, refunds) |
| **Providers & numbers** | `provider_accounts`, `provider_usage`, `phone_numbers` | Encrypted provider credentials (mode, status, load, pool flag, health), usage and estimated cost per provider, numbers with provider, owner workspace, inbound agent, business hours and linked SIP trunk |
| **Agents** | `agents`, `agent_versions` | Prompt, flow and incoming agents with their draft `config`, and immutable published versions |
| **Contacts & CRM** | `contacts`, `contact_imports`, `suppression_entries`, `appointments`, `tasks` | Contacts with consent, lead stage, score and temperature, CSV import runs, the do-not-call list, appointments with reschedule/cancel history, follow-up tasks |
| **Campaigns** | `campaigns`, `campaign_contacts`, `campaign_events` | Campaign settings, schedule and retry policy; one row per recipient with attempt status; the campaign activity log |
| **Calls** | `calls`, `call_events`, `recordings`, `transcripts`, `call_insights` | Each call (direction, channel, engine, provider, status, disposition, credits, conversation), the status/engine timeline, recording files with retention and legal hold, transcripts and AI insights |
| **Knowledge** | `knowledge_sources`, `knowledge_chunks`, `knowledge_pages` | Files, URLs, text and crawled websites; chunks with a 1536-dimension `vector` embedding; per-page crawl status |
| **Automation & developer API** | `domain_events`, `workflows`, `workflow_versions`, `workflow_runs`, `webhook_endpoints`, `webhook_deliveries`, `api_keys`, `api_idempotency_keys` | The event outbox, no-code workflows and their runs, outgoing webhook endpoints and every delivery attempt, hashed API keys with scopes, stored idempotent responses |
| **Platform** | `audit_logs`, `announcements`, `notifications`, `platform_settings`, `support_grants`, `jobs`, `stored_objects`, `plugins`, `translations`, `tenant_storage_settings` | Audit trail, announcements, in-app notifications, key/value platform settings, time-bound support sessions, the job queue, stored file metadata, plugin switches, UI translations, per-workspace S3 bucket settings |
| **Feature tables** | `flow_executions`, `forms`, `form_submissions`, `integration_connections`, `integration_sync_logs`, `message_templates`, `messages`, `widgets`, `sip_trunks`, `kyc_submissions`, `voice_clones` | Flow run logs, forms and submissions, Google connections and sync logs, WhatsApp templates and messages, website widgets, SIP trunks, business verification, cloned voices |

## Key statuses

| Entity | Values |
|---|---|
| Workspace (`tenants.status`) | `trial` (default), `active`, `suspended`, `closed` |
| Campaign | `draft`, `scheduled`, `queued`, `running`, `paused`, `completed`, `cancelled`, `failed` |
| Campaign recipient | `pending`, `queued`, `in_progress`, `retry_scheduled`, `completed`, `failed`, `skipped`, `cancelled` |
| Call | `queued`, `initiated`, `ringing`, `in_progress`, then a final `completed`, `busy`, `no_answer`, `failed` or `canceled` |
| Call disposition | `qualified`, `appointment_booked`, `callback_requested`, `interested`, `not_interested`, `voicemail`, `wrong_number`, `do_not_call`, `escalated`, `no_answer`, `busy`, `failed`, `completed` |
| KYC (`tenants.kyc_status`) | `none`, `submitted`, `in_review`, `approved`, `rejected` |
| Job | `pending`, `running`, `completed`, `failed`, `dead` |
| Webhook delivery | `pending`, `retrying`, `succeeded`, `failed` |

## How the main tables relate

```text
tenants ─┬─ tenant_members ── users
         ├─ agents ── agent_versions
         ├─ contacts ─┬─ appointments, tasks
         │            └─ campaign_contacts ── campaigns ── agents
         ├─ calls ─┬─ call_events
         │         ├─ transcripts, call_insights, recordings
         │         └─ (agent, contact, campaign, sip_trunk)
         ├─ knowledge_sources ── knowledge_chunks (vector)
         ├─ credit_accounts + credit_ledger
         └─ domain_events ─┬─ webhook_deliveries ── webhook_endpoints
                           └─ workflow_runs ── workflows
```

## Migrations and seeds

| Command | Effect |
|---|---|
| `npm run db:migrate` | Applies pending migrations. With embedded PGlite the API also applies them on start |
| `npm run db:generate` | Generates a new migration after you change `schema.ts` |
| `npm run db:seed` | Seeds the demo workspace, data and accounts (`-- --force` rebuilds) |
| `npm run db:reset` | Wipes the database (development only) |

:::warning Do not edit the schema on a live database by hand
Change `schema.ts`, run `npm run db:generate`, review the SQL in `apps/api/drizzle/`, then run `npm run db:migrate` on each environment. Back up first. See [Database & Migrations](doc:installation/database).
:::

## Related

- [Architecture & Job Queue](doc:api/architecture)
- [Security & Multi-Tenancy](doc:api/security)
- [Updates, Backups & Monitoring](doc:installation/backups)
