---
title: Usage, Job Queue & Audit Log
description: Read margins in Usage & Costs, watch live calls and stuck work in Calls & Queue, retry or discard dead-letter jobs, check tenant webhook deliveries and search the audit log.
---

Four Super Admin pages tell you how the platform is doing and what happened:

| Page | Route | Answers |
|---|---|---|
| **Usage & Costs** | `/admin/usage` | Are we making money per minute and per tenant? |
| **Calls & Queue** | `/admin/queue` | What is calling right now, and is background work flowing? |
| **Webhook Monitor** | `/admin/webhooks` | Are customer webhooks being delivered? |
| **Audit Logs** | `/admin/audit` | Who did what, when and from where? |

## Usage & Costs

"Platform credits consumed vs. estimated provider costs (Twilio / ElevenLabs / OpenAI). Provider charges are billed by providers directly."

![Usage & Costs](/docs/voxpilot/images/admin-usage.webp "Usage & Costs with billable minutes, credits, estimated provider cost, revenue and the per-tenant margin table")

Pick **7 days**, **30 days** or **90 days**.

- **KPIs**: Billable minutes, Credits consumed, Est. provider cost, Revenue collected.
- **Daily usage**: minutes and credits per day.
- **By provider**: usage type, quantity and estimated cost for each provider.
- **By tenant**: calls, minutes, credits, provider cost, revenue and **Margin**. Click a tenant to open it.

Provider costs are **estimates** from the per-minute rates in **Platform Settings → Provider cost estimates**, not your real invoices. Keep those rates close to your actual Twilio, ElevenLabs and OpenAI prices so the margin column is meaningful. See [Third-Party Service Costs](doc:admin/third-party-costs).

## Calls & Queue

"System-wide live call monitoring, queue health, stuck-work detection and dead-letter inspection across every tenant." It has four tabs.

![Calls & Queue](/docs/voxpilot/images/admin-queue.webp "The live monitor with live calls, global utilisation and concurrency by tenant")

### Live monitor

KPIs: **Live calls** (of the global limit), **Global utilization**, **Inbound / outbound** and **Tenants with live calls**. The table lists every call in progress with tenant, agent, direction, channel, engine, status, provider and a running duration. Phone numbers are masked for platform staff.

**Concurrency by tenant** compares each workspace's live calls with its plan's **Concurrent calls** limit and flags tenants over the limit. The global limit is **Global max concurrent calls** in Platform Settings.

### Queue health

VoxPilot's background work runs on a durable job queue stored in PostgreSQL (the `jobs` table), processed by the worker. See [Architecture & Job Queue](doc:api/architecture).

| KPI / table | Meaning |
|---|---|
| Ready to run | Pending jobs whose run time has passed |
| Running | Jobs claimed by a worker |
| Completed (24h) | With "Last job …" from the worker |
| Stuck items | Stalled locks plus overdue jobs |
| Queue depth by queue | Ready, Scheduled, Running, Failed, Dead, Done 24h and Oldest ready, per queue (`calls`, `messaging`, `webhooks`, `knowledge`…) |
| Stuck jobs | **Locked** longer than 5 minutes, or **Due** more than 10 minutes ago |
| Stuck calls | Active calls with no status update for 30 minutes |

"Stalled locks are released automatically when the worker restarts. Overdue jobs usually mean the worker is down or saturated." The worker also resets stalled jobs every minute. If **Ready to run** keeps growing, check that the worker process is running (`RUN_WORKER_IN_PROCESS=true`, or a separate `npm run worker` / `start:worker` process) and consider raising `WORKER_CONCURRENCY`.

### Jobs and the dead-letter queue

**Jobs** lists jobs 25 at a time, filterable by queue and status, refreshing every 5 seconds. Chips at the top show counts per queue and status.

| Job status | Meaning |
|---|---|
| `pending` | Waiting for its run time, or waiting for a retry after a failure |
| `running` | Claimed by a worker |
| `completed` | Done |
| `failed` | Used all attempts (default 5). This is the **dead-letter queue** |
| `dead` | Discarded by an admin. Never retried |

A failing job is retried with exponential backoff (10 s, 20 s, 40 s… up to 10 minutes). When attempts run out it becomes `failed` and the dashboard says "Failed jobs are in the dead-letter queue and can be retried."

:::steps
### Filter on failed
Choose status `failed`.

### Open a job
The drawer shows status, queue, attempts, created, run at, completed, tenant, the **Last error** and the JSON **Payload**.

### Fix the cause
Usually credentials, an unreachable endpoint or bad data.

### Retry or Discard
**Retry** resets attempts and runs it now. **Discard** marks it `dead`. **Retry all failed** re-queues every failed job: "Handlers are idempotent, so retries never duplicate calls, credits or webhooks."
:::

Retry, discard and retry-all are Super Admin actions and are audited (`admin.job_retried`, `admin.job_discarded`, `admin.jobs_retried`).

### Call history

Every call across all tenants, newest first, refreshing every 5 seconds: tenant, campaign or agent, status, outcome, provider (simulator calls are amber), masked number, duration, failure reason and start time.

## Webhook Monitor

"Outbound, HMAC-signed tenant webhook deliveries. Failed deliveries retry with exponential backoff; tenants can replay from Integrations."

![Webhook Monitor](/docs/voxpilot/images/admin-webhooks.webp "Tenant webhook deliveries with event, endpoint, status, attempts and HTTP response")

Filter by **All**, **Failed**, **Retrying**, **Succeeded** or **Pending**. Each row shows time, tenant, event, endpoint URL, status, attempts, the HTTP response and the error. The page refreshes every 15 seconds. You cannot replay from here; the customer replays from [Integrations, Webhooks & Workflows](doc:admin/integrations). See also [Outgoing Webhooks & Events](doc:api/webhooks-events).

## Audit Logs

"Append-only record of privileged actions, security events and access to sensitive call content."

![Audit Logs](/docs/voxpilot/images/admin-audit.webp "Audit log entries with time, actor, tenant, action, target and IP address")

Filter by **Action contains…** (for example `recording`, `admin.` or `kyc.`), **Actor email…** and **tenant**. Each row shows **Time**, **Actor** (or System), **Tenant** (or Platform), **Action**, **Target** and **IP**. Click a row to see the full **Metadata** JSON, including the reason you typed for admin actions and the support session ID for actions taken during a support session.

| Action examples | Recorded when |
|---|---|
| `admin.tenant_updated`, `admin.credits_adjusted` | Status, plan or credit changes |
| `admin.user_updated` | Account status or platform role changed |
| `admin.provider_created`, `admin.provider_secret_rotated` | Provider keys added or rotated |
| `admin.plugin_enabled`, `admin.settings_updated` | Plugins and settings |
| `admin.support_session_started` | A support session was opened |
| `kyc.approved`, `kyc.viewed` | KYC decisions and views |
| `admin.job_retried`, `storage.migration_started` | Operations |

Workspace actions appear here too, with the tenant name, for example `calls.recording_accessed`, `contacts.exported` and `roles.updated`. Audit entries cannot be edited or deleted from the console.

## Related

- [Super Admin Overview](doc:superadmin/overview)
- [Architecture & Job Queue](doc:api/architecture)
- [Updates, Backups & Monitoring](doc:installation/backups)
- [Security & Multi-Tenancy](doc:api/security)
