---
title: Backend Overview
description: The VoxPilot backend at a glance: the Express 5 API, the job worker, PostgreSQL with pgvector, the source layout, the main commands and where to read further.
---

The VoxPilot backend is a single TypeScript codebase in `apps/api` that runs as two processes: the **API** and the **worker**. Both share the PostgreSQL database, which also holds the durable job queue. There is no Redis or separate message broker to run.

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 22 LTS or newer, TypeScript |
| HTTP | Express 5, Zod validation, Helmet, CORS allowlist, `express-rate-limit`, Pino logging |
| Database | PostgreSQL 14+ with the `vector` (pgvector) extension, via Drizzle ORM. Embedded PGlite when `DATABASE_URL` is empty |
| Jobs | PostgreSQL-backed queue (`jobs` table, `FOR UPDATE SKIP LOCKED`) |
| Realtime audio | WebSocket server on `/media/{twilio,plivo}/<token>` |
| Shared code | `packages/shared`: roles and permissions, Zod schemas, constants, webhook events |

## Source layout

```text title="apps/api/src"
index.ts          API entry: HTTP server, migrations (PGlite), media WebSockets, in-process worker
worker.ts         Standalone worker entry (PostgreSQL only)
app.ts            Express app: security headers, CORS, rate limits, auth, route mounting
config.ts         Environment parsing and production secret checks
db/               schema.ts (Drizzle, 65 tables), client, migrate, seed/
modules/          REST routes under /api/v1 (auth, agents, campaigns, calls, admin …)
engine/           dialer, call state machine, post-call insights, simulator, RAG,
                  flow runtime, workflows and webhooks, hooks, maintenance
providers/        telephony, voice, llm, realtime, payments, messaging, google adapters
queue/queue.ts    durable job queue
services/         credits, billing, events, permissions, settings, plugins, storage …
middleware/       auth.ts (JWT, API keys, scopes), http.ts (errors, paging), params.ts
lib/              crypto, ssrf, phone, csv, s3, errors, logger
widget/embed.js   website widget script
```

Migrations live in `apps/api/drizzle/` and tests in `apps/api/test/`.

## The two processes

| Process | Start | Does |
|---|---|---|
| **API** (PM2 `voxpilot-api`) | `npm start` (production), `npm run dev:api` | REST API, provider webhooks, media streams, Swagger UI, and the web app when `SERVE_WEB=true` |
| **Worker** (PM2 `voxpilot-worker`) | `npm run start:worker` | Queue consumers, campaign scheduler every 3 s, periodic tasks every 5 s, maintenance every 10 min |

With embedded PGlite only one process can open the database, so the worker always runs inside the API process. On PostgreSQL you can run the worker separately and set `RUN_WORKER_IN_PROCESS=false` on the API. See [Architecture & Job Queue](doc:api/architecture).

## Main commands

| Command | Purpose |
|---|---|
| `npm run dev` | API (watch mode) and web dev server together |
| `npm run build` | Build the web app and the API (`apps/api/dist`) |
| `npm start` / `npm run start:worker` | Run the built API / worker |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Seed the demo workspace and Super Admin |
| `npm run db:reset` | Wipe the database (development only) |
| `npm test` | API unit and integration tests |
| `npm run typecheck` | Strict TypeScript across shared, API and web |

## Health endpoints

| Endpoint | Returns |
|---|---|
| `GET /health/live` | The process is up |
| `GET /health/ready` | The database is reachable (`503` otherwise) |

## Further reading

:::cards
- [Architecture & Job Queue](doc:api/architecture) Request flow, worker loops and the durable queue.
- [Data Model (PostgreSQL)](doc:api/data-model) The main tables grouped by domain.
- [REST API & API Keys](doc:api/rest-api) Authentication, scopes, conventions and the Swagger playground.
- [Outgoing Webhooks & Events](doc:api/webhooks-events) Events, signatures, retries and replays.
- [Call Engine & AI Pipeline](doc:api/call-engine) Dialer, state machine, engines and post-call insights.
- [Security & Multi-Tenancy](doc:api/security) Sessions, tenant isolation, encryption and SSRF guards.
- [Testing & Quality](doc:api/testing) Tests, type checks and the browser smoke test.
:::

The repository also contains `docs/API.md`, `docs/WEBHOOKS.md`, `docs/SECURITY.md` and `docs/RUNBOOK.md`, which these pages summarise.
