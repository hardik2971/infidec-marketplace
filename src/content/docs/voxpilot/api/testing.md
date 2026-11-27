---
title: Testing & Quality
description: Run VoxPilot's automated checks: the hermetic Vitest suite for the API, strict TypeScript type checks across packages and the headless-browser smoke test of every screen.
---

VoxPilot ships with three layers of automated checks. Run them after any customisation and before every deployment.

| Check | Command | Needs |
|---|---|---|
| Unit and integration tests | `npm test` | Node.js only (embedded database) |
| Type check | `npm run typecheck` | Node.js only |
| Browser smoke test | `node scripts/e2e-smoke.mjs` | A running, seeded app and Chrome or Edge |

## Unit and integration tests

```bash title="Terminal"
npm test
```

This runs Vitest for `apps/api` (`apps/api/test/**/*.test.ts`): about 280 tests in 20 files.

### Hermetic by design

The suite never touches your real database or providers (`apps/api/vitest.config.ts`):

- `NODE_ENV=test` with an **in-memory PGlite** database (including pgvector), created fresh for the run.
- Every provider variable (Twilio, Plivo, OpenAI, ElevenLabs, Google, WhatsApp, Stripe, PayPal, Razorpay, SMTP, object storage, `PUBLIC_WEBHOOK_BASE_URL`) is blanked, so keys in your `.env` are never used.
- `CALL_SIMULATOR=true` and `SIMULATOR_SPEED=500`, so simulated calls finish in milliseconds; `SANDBOX_PAYMENTS=true`.
- External services such as OpenAI Realtime are replaced by local fake servers.

### What is covered

| Area | Examples |
|---|---|
| Security | Sessions and refresh rotation, tenant isolation (IDOR), RBAC matrix, custom roles, API key scopes, IP allowlists, per-key rate limits, encryption at rest, CSV formula injection, SSRF guard |
| Webhooks | Provider signature checks (Twilio, Plivo V3, OpenAI SIP), forgery and replay, payment idempotency |
| Calls | Call lifecycle and campaigns end to end, engine selection, media stream tokens, SIP trunks, OpenAI Realtime bridge, `POST /calls` |
| Money | Credit ledger idempotency, payments |
| Features | Knowledge base and RAG helpers, contact import and the developer API, flows and the flow builder, forms, Google, WhatsApp, KYC, widget, scheduling, reports, storage and website crawling, voice audio and cloning |
| Platform | Demo seed, health, OpenAPI document and playground, Firebase proxy client IP |

### Run part of the suite

```bash title="Terminal"
# Only files whose name matches "telephony"
npm run test -w @voxpilot/api -- telephony
```

:::tip Write tests for your changes
Add new files under `apps/api/test/` ending in `.test.ts`; they are picked up automatically. Use the existing files as templates for setting up data and calling the API.
:::

:::note Windows paths
If the project folder contains characters such as `&`, run tools through the npm scripts shown here. They go through `scripts/bin.mjs`, which avoids the broken `.cmd` shims.
:::

## Type check

```bash title="Terminal"
npm run typecheck
```

Runs `tsc --noEmit` in strict mode for `packages/shared`, `apps/api` and `apps/web`, in that order. A change to a shared schema or constant that breaks the API or web app fails here before it reaches a build.

## Browser smoke test

`scripts/e2e-smoke.mjs` drives a real headless Chrome or Edge (through `playwright-core`) against a running instance. It signs in through the real login form as the demo owner (`demo@voxpilot.test`) and the Super Admin (`superadmin@voxpilot.test`), visits every workspace and admin screen, and also checks the Swagger playground, `widget.js`, `openapi.json`, `robots.txt` and `sitemap.xml`. A page fails on uncaught page errors, console errors or any `5xx` API response.

:::steps
### Start the app with demo data
```bash
npm run db:seed
npm run dev
```

### Run the smoke test
```bash
node scripts/e2e-smoke.mjs
```

### Read the results
Each page prints ✓ or ✗ with its issues. Screenshots and `report.json` are written to `./e2e-output`. The script exits with code 1 when any page fails.
:::

| Option | Default | Effect |
|---|---|---|
| `--base <url>` | `http://localhost:5173` | App to test, for example a staging server |
| `--out <dir>` | `./e2e-output` | Where screenshots and `report.json` go |
| `--mobile` | Off | Uses a 390 × 844 phone viewport |
| `CHROME_PATH` (env) | Auto-detected | Path to Chrome or Edge if it is not found automatically |

:::warning Demo accounts only
The smoke test logs in with the seeded demo accounts. Run it against local or staging servers with demo data, not against production.
:::

## A pre-deployment checklist

1. `npm run typecheck`
2. `npm test`
3. `npm run build`
4. `node scripts/e2e-smoke.mjs --base https://staging.your-domain.com`
5. Deploy, then check `GET /health/ready` and **Super Admin → Calls & Queue** for failed jobs. See [Updates, Backups & Monitoring](doc:installation/backups).

## Related

- [Backend Overview](doc:api/overview)
- [Security & Multi-Tenancy](doc:api/security)
- [Localhost Setup](doc:installation/localhost-setup)
