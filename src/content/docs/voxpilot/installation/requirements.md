---
title: Requirements
description: What you need before installing VoxPilot: Node.js, a Linux server with PostgreSQL and pgvector, a domain, provider accounts and the tools for building the Flutter mobile app.
---

VoxPilot runs on **Node.js** and **PostgreSQL**. For a local test you need nothing but Node.js: the embedded database and the built-in simulators cover everything else. For production you need a Linux server, a domain and accounts with the providers you want to use.

## Tools on your computer

| Tool | Version | Used for | Check with |
|---|---|---|---|
| **Node.js** | 22 LTS recommended (minimum `>=20.11` in `package.json`) | API, worker, web build, npm scripts | `node -v` |
| **npm** | Comes with Node.js | Installing the workspaces (`apps/*`, `packages/*`) | `npm -v` |
| **Git** | Any | Version control and `git pull` updates | `git --version` |
| **Flutter SDK** | Stable with Dart `^3.11.1` | Mobile App only | `flutter --version` |
| **Android Studio{ios: / Xcode}** | Latest | Mobile App builds{ios: (Xcode needs a Mac)} | – |
| **Firebase CLI** | Latest (run with `npx firebase-tools`) | Only for the optional Firebase Hosting layout | `npx firebase-tools --version` |

No local PostgreSQL is needed: with an empty `DATABASE_URL`, VoxPilot uses **PGlite**, an embedded PostgreSQL with `pgvector`, stored in `./data/pglite`.

:::note Windows and the `&` in the folder name
The package folder name contains `&`. All npm scripts run their tools through `scripts/bin.mjs`, which avoids the Windows `.cmd` shims that break on such paths, so `npm run …` works normally. Flutter and Gradle do break on it: map a drive letter with `subst` before building the app. See [Run the App](doc:app/run-the-app).
:::

## Production server

| Item | Requirement |
|---|---|
| **Operating system** | Ubuntu **22.04** or **24.04** for the included script (x86-64 or ARM64). Any Linux with Node.js 22, PostgreSQL and Nginx works for a manual install; Docker hosts can use the Compose file. |
| **Access** | SSH as a **normal user with sudo rights** (for example `ubuntu`). The script refuses to run as `root`. |
| **Memory** | PM2 restarts each process at 1 GB, and the API and worker are separate processes next to PostgreSQL. Plan for at least **4 GB RAM** and **2 vCPU**; more for many concurrent calls. |
| **Disk** | Room for the database, the build and call recordings (`STORAGE_DIR`), unless you use an S3-compatible bucket. |
| **Ports** | **80** and **443** reachable from the internet. The API listens on port 4000 (the script picks the next free port if 4000 is taken) and Nginx forwards to it on `127.0.0.1`. Do not open the API port in your firewall. |
| **PostgreSQL** | **14 or newer** with the `vector` (pgvector) extension. The script reuses an existing PostgreSQL 13+ cluster or installs PostgreSQL 16. |
| **Outbound internet** | To reach Twilio, Plivo, OpenAI, ElevenLabs, payment gateways and SMTP. |

The sizing above is a starting point, not a measured benchmark. Watch memory and CPU during your first campaigns and scale up if needed. See [Updates, Backups & Monitoring](doc:installation/backups).

## Domain and DNS

You need a domain (or sub-domain) such as `app.your-domain.com` with an **A record** pointing at the server **before** you run the install script, because Let's Encrypt verifies the domain over HTTP. Providers (Twilio, Plivo, Stripe, Meta and others) must reach this domain over **HTTPS**. See [Domain, Nginx & SSL](doc:installation/domains-ssl).

## Provider accounts

None of these are needed to try VoxPilot. For real customers you need at least telephony and OpenAI.

| Provider | Needed for | Required in production? |
|---|---|---|
| **Twilio** or **Plivo**, or your own SIP trunk | Real calls and phone numbers | Yes |
| **OpenAI** | Agent replies, insights, embeddings, OpenAI Realtime | Strongly recommended |
| **ElevenLabs** | Voices, voice cloning, Conversational AI | Recommended |
| **SMTP** mailbox | Verification, password reset and invitation e-mails | Recommended |
| **Stripe**, **PayPal** or **Razorpay** | Selling plans and credits online | Optional |
| **Meta WhatsApp Cloud API** | WhatsApp messaging | Optional |
| **Google Cloud OAuth client** | Google Calendar and Sheets | Optional |
| **S3-compatible bucket** | Off-server storage for recordings | Optional |

See [Third-Party Service Costs](doc:admin/third-party-costs) for what each one costs, and [Providers Overview](doc:providers/overview) for setting them up.

## Package contents

:::mp
```text title="VoxPilot/"
apps/api/                 Express API + worker (src/index.ts, src/worker.ts)
  src/db/                 Drizzle schema, migrations runner, seeders
  src/engine/             dialler, call state machine, insights, simulator, RAG, workflows, webhooks
  src/providers/          telephony / voice / llm / payments / messaging adapters
  src/modules/            REST routes (/api/v1)
  drizzle/                SQL migrations
apps/web/                 React app: marketing site, workspace app (/app), Super Admin (/admin)
apps/mobile/              Flutter app for Android and iOS
packages/shared/          roles and permissions, Zod schemas, constants
infrastructure/
  deployment/             deploy-ubuntu.sh, update-ubuntu.sh
  nginx/                  voxpilot.conf, voxpilot-proxy.conf
  docker/                 Dockerfile, docker-compose.yml
  firebase/functions/     optional Firebase Hosting proxy (voxpilotProxy)
docs/                     API.md, WEBHOOKS.md, SECURITY.md, RUNBOOK.md
scripts/                  setup.mjs, bin.mjs, e2e-smoke.mjs, build-brand.mjs
.env.example              environment template
ecosystem.config.cjs      PM2 processes (voxpilot-api, voxpilot-worker)
firebase.json             optional Firebase Hosting configuration
```
:::

:::cc
```text title="VoxPilot/ (CodeCanyon download)"
README.md                 quick start
documentation/            this guide (index.html, guide/), screenshots, videos, THIRD-PARTY-LICENSES.md
platform/                 the web platform: run every npm command in this folder
  apps/api/               Express API + worker (src/index.ts, src/worker.ts)
    src/db/               Drizzle schema, migrations runner, seeders
    src/engine/           dialler, call state machine, insights, simulator, RAG, workflows, webhooks
    src/providers/        telephony / voice / llm / payments / messaging adapters
    src/modules/          REST routes (/api/v1)
    drizzle/              SQL migrations
  apps/web/               React app: marketing site, workspace app (/app), Super Admin (/admin)
  packages/shared/        roles and permissions, Zod schemas, constants
  infrastructure/
    deployment/           deploy-ubuntu.sh, update-ubuntu.sh
    nginx/                voxpilot.conf, voxpilot-proxy.conf
    docker/               Dockerfile, docker-compose.yml
    firebase/functions/   optional Firebase Hosting proxy (voxpilotProxy)
  docs/                   API.md, WEBHOOKS.md, SECURITY.md, RUNBOOK.md
  scripts/                setup.mjs, bin.mjs, e2e-smoke.mjs, build-brand.mjs
  .env.example            environment template
  ecosystem.config.cjs    PM2 processes (voxpilot-api, voxpilot-worker)
  firebase.json           optional Firebase Hosting configuration
mobile_app/               Flutter app for Android (applicationId com.example.voxpilot)
```
:::

:::danger Do not ship secrets
Never commit `.env`, `infrastructure/firebase/functions/.env`, keystores or any file with real keys. `npm run setup` creates `.env` with file mode `600`; keep a copy of it, especially `ENCRYPTION_KEY`, in a password manager.
:::

**Next:** [Localhost Setup →](doc:installation/localhost-setup)
