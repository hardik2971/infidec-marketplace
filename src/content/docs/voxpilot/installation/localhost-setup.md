---
title: Localhost Setup
description: Run VoxPilot on your own computer in about five minutes with the embedded database, the call simulator and the seeded demo workspace. No PostgreSQL or API keys are needed.
---

You can run the whole platform locally: the API, the worker, the Marketing Website, the Workspace Platform and the Super Admin console. Without any keys VoxPilot uses its built-in fallbacks: the **call simulator**, a **demo voice catalogue**, **offline reasoning with local embeddings** and a **sandbox payment gateway**. Every feature is usable end to end.

## Quick start

:::steps
### Install dependencies
From the project root (the folder with `package.json` and `ecosystem.config.cjs`):

```bash title="Terminal"
npm install
```

### Create `.env`
```bash title="Terminal"
npm run setup
```
This copies `.env.example` to `.env` and fills `SESSION_SECRET`, `ENCRYPTION_KEY`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with strong random values. You should see `✔ Created .env with freshly generated secrets.` An existing `.env` is never overwritten. `npm run setup -- --force` replaces the **whole** file with a fresh copy of the template and new secrets, so only use it when you want to start over.

### Create the database
```bash title="Terminal"
npm run db:migrate
```
With `DATABASE_URL` empty, this creates the embedded PostgreSQL (PGlite + pgvector) in `./data/pglite` and applies every migration. You should see `✔ Migrations applied (embedded PGlite at …)`.

### Load the demo data
```bash title="Terminal"
npm run db:seed
```
Creates the plans, credit packages, the Super Admin, the **Brightline Solar** demo workspace (agents, knowledge, contacts, campaigns, about 400 calls, a CRM pipeline and billing history) and five more demo tenants. You should see `✔ Demo data ready` and a box with the demo logins and a demo API key.

### Start the API and the web app
```bash title="Terminal"
npm run dev
```
The API starts on `http://localhost:4000` and the web app on `http://localhost:5173`. You should see `VoxPilot API listening on http://localhost:4000 (db: embedded PGlite, simulator: on)`. Keep the terminal open; <kbd>Ctrl</kbd> + <kbd>C</kbd> stops both.
:::

Open `http://localhost:5173/login`. Under **Demo accounts**, click a button: it fills in the e-mail and password. Then click **Sign in**. You can also type the logins by hand:

| Account | E-mail | Password |
|---|---|---|
| Workspace owner (Brightline Solar) | `demo@voxpilot.test` | `Demo@1234` |
| Super Admin | `superadmin@voxpilot.test` | `SuperAdmin@123` |

More team accounts are listed in [Demo Instructions](doc:admin/demo-instructions#local-demo-accounts).

The **Demo accounts** buttons are controlled by `DEMO_MODE`. Locally it is on by default because `NODE_ENV=development`; add `DEMO_MODE=false` to `.env` to hide them. The mobile app shows the same workspace-owner button when it is connected to this server. See [Demo Mode & Demo Logins](doc:installation/demo-mode).

![Local sign-in page](/docs/voxpilot/images/public-login.webp "http://localhost:5173/login with the one-click demo accounts")

## Useful local URLs

| URL | Page |
|---|---|
| `http://localhost:5173/` | Marketing Website |
| `http://localhost:5173/login` | Sign in |
| `http://localhost:5173/register` | Create an account and a new workspace |
| `http://localhost:5173/app` | Workspace Platform |
| `http://localhost:5173/admin` | Super Admin console |
| `http://localhost:4000/api/docs` | Swagger playground for the REST API |
| `http://localhost:4000/health/ready` | Health check (database reachable) |

The Vite dev server forwards `/api`, `/widget.js`, `/robots.txt` and `/sitemap.xml` to the API on port 4000, so the browser only talks to port 5173.

:::note E-mails stay local
Without SMTP settings, e-mails (verification, password reset, invitations) are not sent. A copy is kept in the Super Admin e-mail outbox and the link is written to the API log, so you can still complete those flows.
:::

## Everyday commands

| Command | What it does |
|---|---|
| `npm run dev` | API (with file watching) and web dev server together |
| `npm run dev:api` / `npm run dev:web` | Only the API, or only the web app |
| `npm run worker` | A separate worker in development (PostgreSQL only) |
| `npm run db:seed -- --force` | Rebuild the demo data |
| `npm run db:reset` | Wipe the database and private storage (refused in production), then run `db:migrate` and `db:seed` again |
| `npm run typecheck` | Strict TypeScript across `shared`, `api` and `web` |
| `npm test` | API unit and integration tests |
| `node scripts/e2e-smoke.mjs` | Headless-Chrome smoke test of the main screens (needs the dev server running) |
| `npm run brand` | Re-render the logo PNGs and social card from SVG |

## Run a production build locally

To check the exact production behaviour (one port, API serving the web app):

```bash title="Terminal"
npm run build
```

Then set `SERVE_WEB=true` in `.env` and start the API:

```bash title="Terminal"
npm start
```

Open `http://localhost:4000`. With the embedded database the worker runs inside this process, so do not start a second process. Set `SERVE_WEB=false` again before going back to `npm run dev`.

## Use a local PostgreSQL instead

To develop against PostgreSQL (needed to run a separate worker), install PostgreSQL 14+ with pgvector, create a database and set:

```bash title=".env"
DATABASE_URL=postgresql://voxpilot:password@localhost:5432/voxpilot
```

Then run `npm run db:migrate` and `npm run db:seed` again. See [Database & Migrations](doc:installation/database).

## Test real providers locally

Twilio, Plivo, payment gateways and Meta must reach your computer over HTTPS. Start a tunnel (for example ngrok or cloudflared) to port **4000** and set the tunnel address:

```bash title=".env"
PUBLIC_WEBHOOK_BASE_URL=https://your-tunnel.example.com
```

Restart `npm run dev`. Webhook signatures are checked against this exact address, so it must match the URL the provider calls. See [Provider Webhooks](doc:installation/provider-webhooks).

## Troubleshooting

| Problem | Fix |
|---|---|
| Port 5173 already in use | The dev server uses a fixed port. Stop the other process using it. |
| Errors when a second VoxPilot process starts | Only one process may open the embedded PGlite database. Stop any other `npm start`, `npm run dev` or `npm run worker`. |
| Demo data looks old | Run `npm run db:seed -- --force`, or `npm run db:reset` followed by `db:migrate` and `db:seed`. |
| `.cmd` or path errors on Windows | Run the npm scripts as given; they use `scripts/bin.mjs`. Do not call tools in `node_modules/.bin` directly. |
| No **Demo accounts** buttons on `/login` | `DEMO_MODE=false` or `NODE_ENV=production` in `.env`. Remove those lines and restart `npm run dev`. |
| Demo button fills the form but sign-in fails | The demo data is missing. Run `npm run db:seed`. |
| `npm start` shows *VoxPilot web app is not built on this server* | Run `npm run build` first, then `npm start` again. See [Troubleshooting](doc:installation/troubleshooting#web-app-is-not-built-503). |

**Next:** [Environment Configuration →](doc:installation/environment-configuration)
