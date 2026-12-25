---
title: Installation Overview
description: The complete VoxPilot installation on one page, from a local test run to a live Ubuntu server with PostgreSQL, Nginx, SSL, provider webhooks and the first workspace.
---

This section installs VoxPilot **from scratch**. Follow the pages in order; each one ends with a link to the next. Plan for about **30 minutes** for a local run and **one to two hours** for a production server, plus the time your providers need to approve accounts and numbers.

:::tip New to servers?
Start with [Easy Setup (Step by Step)](doc:installation/easy-setup). It lists every command in order, from the local quick start to the first workspace, with what you should see after each one. If something goes wrong, see [Troubleshooting](doc:installation/troubleshooting).
:::

## The pieces you will run

| Piece | Runs as | Built from |
|---|---|---|
| **API** (REST API, webhooks, call engine, and the web app when `SERVE_WEB=true`) | PM2 process `voxpilot-api` (`apps/api/dist/index.js`) | `apps/api/` |
| **Worker** (job queue, campaign scheduler every 3 s, maintenance every 10 min) | PM2 process `voxpilot-worker` (`apps/api/dist/worker.js`) | `apps/api/` |
| **Web app** (Marketing Website, Workspace Platform, Super Admin) | Static files in `apps/web/dist`, served by the API | `apps/web/` |
| **Database** | PostgreSQL 14+ with the `vector` extension (embedded PGlite locally) | Migrations in `apps/api/drizzle/` |
| **Reverse proxy** | Nginx with a Let's Encrypt certificate | `infrastructure/nginx/` |
| **Mobile App** | Google Play{ios: and the App Store} | `apps/mobile/` |

`npm run build` builds the web app first and then the API. Both PM2 processes are defined in `ecosystem.config.cjs` at the project root.

## Three ways to deploy

| Option | Best for | Guide |
|---|---|---|
| **Ubuntu script** (`deploy-ubuntu.sh`) | Most installs: one server, safe next to other sites | [Ubuntu Server Deployment](doc:installation/ubuntu-server) |
| **Manual PM2 + Nginx** | Your own layout or another Linux distribution | [Ubuntu Server Deployment](doc:installation/ubuntu-server#manual-install) |
| **Docker Compose** | Container hosts | [Ubuntu Server Deployment](doc:installation/ubuntu-server#docker-compose) |

Optionally, serve the web assets from **Firebase Hosting** in front of any of these. See [Firebase Hosting (Optional)](doc:installation/firebase-hosting).

## Step by step

:::steps
### Requirements
Node.js 22, a Linux server with sudo access, a domain and your provider accounts. See [Requirements](doc:installation/requirements).

### Run it locally
`npm install`, `npm run setup`, `npm run db:migrate`, `npm run db:seed`, `npm run dev`. See [Localhost Setup](doc:installation/localhost-setup).

### Understand the environment
Every setting in `.env`, group by group. See [Environment Configuration](doc:installation/environment-configuration).

### Database and migrations
PostgreSQL with pgvector, migrations and the seed. See [Database & Migrations](doc:installation/database).

### Deploy the server
Point the DNS at your server and run `deploy-ubuntu.sh`. See [Ubuntu Server Deployment](doc:installation/ubuntu-server).

### Domain, Nginx and SSL
What the script configures and how to change it. See [Domain, Nginx & SSL](doc:installation/domains-ssl).

### Connect providers and webhooks
Add Twilio or Plivo, OpenAI, ElevenLabs and a payment gateway, then set their callback URLs. See [Providers Overview](doc:providers/overview) and [Provider Webhooks](doc:installation/provider-webhooks).

### Super Admin and the first workspace
Sign in as Super Admin, review the platform settings and create a workspace. See [Super Admin & First Workspace](doc:installation/first-workspace) and the [Setup Guide](doc:installation/setup-guide).

### Demo logins off (or on for a demo site)
Real platforms must not show demo logins. See [Demo Mode & Demo Logins](doc:installation/demo-mode).

### Keep it running
Updates, backups and monitoring. See [Updates, Backups & Monitoring](doc:installation/backups) and [Troubleshooting](doc:installation/troubleshooting).

### Mobile App
Point the app at your server, re-brand it and publish it. Start at [App Prerequisites](doc:app/prerequisites).
:::

## Commands at a glance

```bash title="Local (any OS)"
npm install
npm run setup        # creates .env with strong random secrets
npm run db:migrate   # embedded PostgreSQL (PGlite + pgvector) in ./data
npm run db:seed      # demo workspace and accounts
npm run dev          # API http://localhost:4000 · Web http://localhost:5173
```

```bash title="Ubuntu server (from the project root, as a sudo user)"
bash infrastructure/deployment/deploy-ubuntu.sh your-domain.com you@your-domain.com [superadmin@your-domain.com]

# later releases (backup, npm ci, build, db:migrate, PM2 reload)
bash infrastructure/deployment/update-ubuntu.sh

# manage the processes (open a new shell after the install)
vpm2 status
vpm2 logs voxpilot-api
vpm2 restart all
```

:::warning Never seed a production server
`npm run db:seed` loads the demo workspaces and the publicly documented demo passwords. On a production server the API creates the plans, credit packages and the first Super Admin by itself on first start. See [Super Admin & First Workspace](doc:installation/first-workspace).
:::

**Next:** [Requirements →](doc:installation/requirements)
