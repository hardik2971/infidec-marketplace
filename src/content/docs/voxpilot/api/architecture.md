---
title: Architecture & Job Queue
description: How a request flows through the VoxPilot API, how the worker schedules campaigns, and how the durable PostgreSQL job queue, outbox events and hooks keep work reliable.
---

VoxPilot is a modular monolith: one API codebase, one PostgreSQL database and one or more worker processes. Reliability comes from the database itself: business changes, events and jobs are written in the same transaction, and workers claim jobs with row locks.

## Components

```text
 Browser / mobile app / API clients            Twilio · Plivo · OpenAI · Stripe …
              │  HTTPS /api/v1                         │ signed webhooks, media WebSockets
              ▼                                        ▼
 ┌──────────────────────────── API process (Express 5) ─────────────────────────────┐
 │ request id → logging → Helmet/CORS → JSON body (raw kept) → rate limit           │
 │ → authenticate (JWT or API key) → plugin gate → maintenance gate → routers        │
 │ media WebSocket server (/media/twilio, /media/plivo)                               │
 └───────────────┬───────────────────────────────────────────────────────────────────┘
                 │ SQL (Drizzle) · enqueue()
                 ▼
        PostgreSQL + pgvector  ◄──── jobs table (durable queue) ────►  Worker process
        (64 tables, tenant_id on business rows)                       queue consumers,
                                                                       campaign scheduler,
                                                                       maintenance, hooks
```

## Request pipeline

Every request to `/api/v1` passes these steps in `apps/api/src/app.ts`:

1. **Request ID**: your `x-request-id` (6–64 characters) or a new UUID, echoed in the response.
2. **Security headers** (Helmet; CSP when the API serves the web app; HSTS in production) and a strict **CORS** allowlist from `CORS_ORIGINS` / `APP_URL`.
3. **Body parsing**: JSON up to 16 MB, with the raw body kept for webhook signature checks.
4. **Auth rate limit** on `/auth/*` (40 per 15 minutes per IP in production).
5. **Authentication**: a JWT access token or a `vp_live_…` API key. API keys are checked against an allowlist of routes.
6. **Plugin gate**: API-key traffic gets `403 plugin_disabled` when the **Public REST API** plugin is off.
7. **Rate limit**: 900 requests/min per user, or the API key's own limit (100/min by default). Provider webhooks are exempt.
8. **Maintenance gate**: tenant traffic gets `503 maintenance` while maintenance mode is on; platform admins, auth, public routes and webhooks keep working.
9. **Routers**, with UUID checks on ID parameters, tenant and permission guards, then the central **error handler**.

## Worker loops

`startWorkers()` in `engine/index.ts` starts:

| Loop | Interval | Work |
|---|---|---|
| Queue consumer | Polls every 0.7 s, woken immediately on enqueue | Runs up to `WORKER_CONCURRENCY` (default 4) jobs at once |
| Campaign scheduler | 3 s | Starts scheduled campaigns, enforces calling windows, concurrency and credits, claims recipients, enqueues `calls.dispatch` |
| Periodic tasks | 5 s | Registered `onInterval` tasks such as Google Calendar pulls and WhatsApp template sync |
| Maintenance | 10 min (first run 15 s after start) | Recording/transcript retention, monthly number rentals, credit expiry, renewals, stuck-call reconciliation |

## The durable job queue

`apps/api/src/queue/queue.ts` stores jobs in the `jobs` table:

- **Claiming** uses `UPDATE … WHERE id IN (SELECT … FOR UPDATE SKIP LOCKED)`, so several workers never take the same job.
- **Dedupe keys** make enqueueing idempotent (for example `finalize:<callId>`).
- **Transactional enqueue**: a job can be inserted inside the same transaction as the business change.
- **Retries** use exponential backoff (`2^attempt × 5 s`, at most 10 minutes) until `maxAttempts` (5 by default), then the job is `failed`.
- **Stale recovery**: `running` jobs locked for more than 5 minutes (a crashed worker) go back to `pending`.

| Job status | Meaning |
|---|---|
| `pending` | Waiting for its `run_at` time |
| `running` | Claimed by a worker |
| `completed` | Finished |
| `failed` | Attempts exhausted (dead letter) |
| `dead` | Discarded by a Super Admin |

### Registered jobs

| Queue | Jobs |
|---|---|
| `calls` | `calls.dispatch`, `calls.finalize`, `simulator.run`, `simulator.step` |
| `events` | `events.dispatch` |
| `webhooks` | `webhooks.deliver` |
| `workflows` | `workflows.run` |
| `hooks` | `hooks.run` |
| `knowledge` | `knowledge.ingest`, `knowledge.crawl` |
| `contacts` | `contacts.import_job` |
| `messaging` | `messages.send`, `messages.sandbox_status`, `whatsapp.template_review` |
| `recordings` | `recordings.fetch` |
| `storage` | `storage.migrate_local` |

Failed jobs are inspected and retried from **Super Admin → Calls & Queue → Jobs** (**Retry**, **Retry all failed**, **Discard**). Handlers are idempotent, so a retry never duplicates calls, credits or webhooks. See [Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit).

![Calls & Queue](/docs/voxpilot/images/admin-queue.webp "Super Admin → Calls & Queue: live monitor, queue health, jobs and call history")

## Events, outbox and hooks

Business changes call `emitEvent()` (`services/events.ts`), which writes a row to `domain_events` **in the same transaction** and enqueues `events.dispatch`. The dispatcher then fans the event out to:

1. **Webhook endpoints** subscribed to that event type: one `webhook_deliveries` row and one `webhooks.deliver` job each.
2. **Workflows** whose trigger matches (`workflows.run`, at most once per workflow and event).
3. **In-process hooks** registered with `onDomainEvent()` in `engine/hooks.ts` (Google sync, forms, messaging …). Each hook runs as its own `hooks.run` job, so one failing integration never blocks the others.

Events caused by workflows carry a depth; chains stop after **3** levels to prevent loops. See [Outgoing Webhooks & Events](doc:api/webhooks-events).

## Scaling out

- Run more worker processes against the same PostgreSQL; jobs and campaign recipients are claimed atomically and calls carry idempotency keys.
- Several API instances behind a load balancer are fine. Rate limits are in memory per process, so move limits to Nginx or a shared store, and set `RUN_WORKER_IN_PROCESS=false` on the API.
- Concurrency knobs: the plan's concurrent-call limit, the campaign's maximum concurrent calls, **Platform Settings → Concurrency & rate limits** (global, per-number and provider calls per second), `WORKER_CONCURRENCY` and `DB_POOL_MAX`.

## Related

- [Backend Overview](doc:api/overview)
- [Call Engine & AI Pipeline](doc:api/call-engine)
- [Updates, Backups & Monitoring](doc:installation/backups)
