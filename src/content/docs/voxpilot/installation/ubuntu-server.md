---
title: Ubuntu Server Deployment
description: Install VoxPilot on Ubuntu 22.04 or 24.04 with the included script, safely alongside other sites, plus manual PM2 + Nginx and Docker Compose alternatives.
---

The fastest way to production is `infrastructure/deployment/deploy-ubuntu.sh`. In one run it installs PostgreSQL with pgvector, a private Node.js 22 and PM2, writes a production `.env`, creates the database, builds and migrates, issues an SSL certificate, adds an Nginx site and starts the API and worker so they come back after a reboot.

## Safe on a server that already hosts other sites

The script is written to **add** VoxPilot to a server without disturbing what is already there:

| Area | What the script does | What it leaves alone |
|---|---|---|
| **Node.js and PM2** | Installs Node.js 22 and PM2 **privately** in `~/.voxpilot/node`, with their own PM2 home `~/.pm2-voxpilot` and their own systemd unit `pm2-voxpilot` | The system Node.js and any existing PM2 and its apps |
| **PostgreSQL** | **Reuses** an online PostgreSQL cluster (13 or newer) and adds the matching `pgvector` package; installs PostgreSQL 16 only if none is running | Other databases and roles. It only creates a `voxpilot` role and a `voxpilot` database. |
| **Nginx** | Adds **one** site file, `/etc/nginx/sites-available/voxpilot`, for your domain, plus the snippet `/etc/nginx/snippets/voxpilot-proxy.conf` | Other sites and the default site |
| **API port** | Uses port **4000**, or the first free port above it, and keeps that port on re-runs | Ports used by other apps |
| **Firewall** | Allows `Nginx Full` **only if UFW is already active** | UFW is never enabled or reconfigured otherwise |
| **Certificates** | Requests a Let's Encrypt certificate only for your domain, and adds a renewal hook that reloads Nginx | Certificates of other domains |

The script is also **safe to re-run**: it keeps the existing `.env`, database password, API port and certificate.

## Before you start

- [ ] An Ubuntu **22.04** or **24.04** server (x86-64 or ARM64). See [Requirements](doc:installation/requirements).
- [ ] A **normal user with sudo rights**, for example `ubuntu`. Do **not** run the script as `root`: it stops with *"Run as a normal sudo user, not root"*, because PM2 runs under this user.
- [ ] Your domain's **A record** points at the server, and ports **80** and **443** are open in any cloud firewall.
- [ ] The VoxPilot package is on the server, for example in `~/voxpilot`, uploaded with `scp`/SFTP or cloned with Git.

## Run the install script

:::steps
### Connect and go to the project root
```bash title="Server"
ssh ubuntu@your-server
cd ~/voxpilot
```
The script checks that `package.json` and `ecosystem.config.cjs` are in the current folder.

### Run the script
```bash title="Server"
bash infrastructure/deployment/deploy-ubuntu.sh your-domain.com you@your-domain.com superadmin@your-domain.com
```

| Argument | Meaning |
|---|---|
| `your-domain.com` | The domain VoxPilot will answer on |
| `you@your-domain.com` | E-mail for Let's Encrypt expiry notices |
| `superadmin@your-domain.com` | Optional. Super Admin login e-mail; defaults to the Let's Encrypt e-mail |

### Note the Super Admin password
At the end the script prints the Super Admin e-mail and a **random password, shown once**. It is also stored in `.env` as `SEED_SUPERADMIN_PASSWORD`. Sign in at `https://your-domain.com/login`, change the password, then delete that line from `.env`.

### Open a new shell
The script adds a `vpm2` alias to `~/.bashrc`. Open a new SSH session (or run `source ~/.bashrc`) to use it.
:::

## What the script does, step by step

| Step | Details |
|---|---|
| **System packages** | `apt-get install` of `curl`, `ca-certificates`, `gnupg`, `nginx`, `certbot`, `openssl`, `xz-utils` and `postgresql-common`, and adds the official PostgreSQL (PGDG) repository |
| **PostgreSQL + pgvector** | Reuses an online cluster or installs `postgresql-16` and `postgresql-16-pgvector` |
| **Node.js 22 + PM2** | Downloads the latest Node.js 22 from nodejs.org, verifies its SHA-256 checksum and unpacks it into `~/.voxpilot/node`; installs PM2 there; writes `~/.voxpilot/env` |
| **Configuration** | `npm ci`, then `npm run setup` (creates `.env` with strong secrets if it does not exist) |
| **Production `.env`** | Sets `NODE_ENV=production`, `APP_URL`, `API_URL` and `PUBLIC_WEBHOOK_BASE_URL` to `https://your-domain.com`, `API_PORT`, `DATABASE_URL` with a random password, `SERVE_WEB=true`, `RUN_WORKER_IN_PROCESS=false`, `CALL_SIMULATOR=false`, `SANDBOX_PAYMENTS=false`, the Super Admin e-mail and a random Super Admin password; `chmod 600 .env` |
| **Database** | Creates or updates the `voxpilot` role, creates the `voxpilot` database and the `vector` extension |
| **Build + migrate** | `npm run build` and `npm run db:migrate` |
| **Firewall** | `ufw allow 'Nginx Full'` only when UFW is active |
| **HTTPS + Nginx** | Temporary HTTP site for the Let's Encrypt challenge, `certbot certonly --webroot`, then the real site from `infrastructure/nginx/voxpilot.conf` with your domain and API port filled in |
| **Start** | `pm2 startOrReload ecosystem.config.cjs`, `pm2 save` and a systemd unit `pm2-voxpilot` for boot start-up |
| **Health check** | `curl http://127.0.0.1:<port>/health/ready` and prints *API is healthy* |

If `.env` already contains a real `https://` `APP_URL` or `API_URL` (for example the [Firebase Hosting](doc:installation/firebase-hosting) address), the script keeps it. `PUBLIC_WEBHOOK_BASE_URL` always points at this server, because providers call it directly.

## After the install

1. **Add provider keys**, either in **Super Admin → Providers & Keys** (recommended) or in `.env`. After editing `.env`, restart with `vpm2 restart all`.
2. **Set the webhook URLs** in each provider console. See [Provider Webhooks](doc:installation/provider-webhooks).
3. **Configure SMTP** so users receive verification and invitation e-mails. See [Environment Configuration](doc:installation/environment-configuration#smtp-e-mail).
4. **Review platform settings and create the first workspace.** See [Super Admin & First Workspace](doc:installation/first-workspace).

## Managing the processes

VoxPilot's PM2 is separate from any other PM2 on the server. Use the `vpm2` alias, or load the environment first:

```bash title="Server"
vpm2 status                  # voxpilot-api and voxpilot-worker
vpm2 logs voxpilot-api       # live API logs
vpm2 logs voxpilot-worker    # live worker logs
vpm2 restart all             # after changing .env

# or, for plain "pm2" and "npm" commands in this shell:
source ~/.voxpilot/env
```

| PM2 process | Runs | Notes |
|---|---|---|
| `voxpilot-api` | `apps/api/dist/index.js` | API, webhooks, media streams and the web app (`SERVE_WEB=true`). Restarted at 1 GB of memory. |
| `voxpilot-worker` | `apps/api/dist/worker.js` | Job queue, campaign scheduler and maintenance. Requires PostgreSQL. |

## Updating to a new version

Put the new code in place (`git pull`, or unpack the new release over the folder, keeping `.env` and `data/`), then run:

```bash title="Server"
bash infrastructure/deployment/update-ubuntu.sh
```

It backs up the database to `~/voxpilot-backups/`, runs `npm ci`, `npm run build` and `npm run db:migrate`, reloads PM2 and checks `/health/ready`. See [Updates, Backups & Monitoring](doc:installation/backups).

## Manual install

Use this on another distribution, or if you prefer to control each step.

```bash title="Server"
npm ci
npm run setup                  # then edit .env: NODE_ENV=production, URLs, DATABASE_URL, SERVE_WEB=true,
                               # RUN_WORKER_IN_PROCESS=false, CALL_SIMULATOR=false, SANDBOX_PAYMENTS=false
npm run build                  # web (apps/web/dist) and API (apps/api/dist)
npm run db:migrate
pm2 start ecosystem.config.cjs # voxpilot-api and voxpilot-worker
pm2 save && pm2 startup
```

Create the database as shown in [Database & Migrations](doc:installation/database), set a strong `SEED_SUPERADMIN_PASSWORD` before the first start, and configure Nginx and Certbot as described in [Domain, Nginx & SSL](doc:installation/domains-ssl).

## Docker Compose

`infrastructure/docker/docker-compose.yml` runs PostgreSQL 16 with pgvector (`pgvector/pgvector:pg16`), the API and a separate worker from one image.

```bash title="Server"
npm run setup   # then edit .env: NODE_ENV=production, APP_URL/API_URL, PUBLIC_WEBHOOK_BASE_URL, providers
export POSTGRES_PASSWORD='choose-a-strong-password'
docker compose -f infrastructure/docker/docker-compose.yml up -d --build
docker compose -f infrastructure/docker/docker-compose.yml logs -f api worker
```

- The API container runs migrations on start and listens on `127.0.0.1:4000` only. Put Nginx with TLS in front of it.
- Recordings and uploads are stored in the `storage` volume, the database in the `pgdata` volume.
- The database port is not published to the host.
- If you do not set `POSTGRES_PASSWORD`, the Compose file falls back to a placeholder password. Always set your own.

:::warning Do not seed a production stack
The Compose file mentions `node dist/seed.js` for optional demo data. Use it only for demos, never on a live platform.
:::

## Troubleshooting

| Symptom | Fix |
|---|---|
| *Run as a normal sudo user, not root* | Log in as your sudo user (for example `ubuntu`) and run the script again. |
| *Run this from the VoxPilot project root* | `cd` into the folder that contains `package.json` and `ecosystem.config.cjs`. |
| *PostgreSQL X is too old for pgvector packages* | The existing cluster is older than 13. Upgrade it, or stop it so the script installs PostgreSQL 16. |
| Certbot fails | Check that the domain's A record points at this server and that port 80 is reachable from the internet. |
| *API health check failed* | Run `vpm2 logs voxpilot-api`. A common cause is a missing or weak secret in `.env`. |
| No Super Admin can sign in | The demo password is refused in production. Set a strong `SEED_SUPERADMIN_PASSWORD` in `.env` and run `vpm2 restart all`. |

**Next:** [Firebase Hosting (Optional) →](doc:installation/firebase-hosting)
