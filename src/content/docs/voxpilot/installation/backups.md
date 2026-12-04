---
title: Updates, Backups & Monitoring
description: Keep a VoxPilot server healthy: apply new releases with the update script, back up PostgreSQL, recordings and .env, rehearse a restore, and monitor health, logs, the job queue and webhooks.
---

Once VoxPilot is live, three routines keep it safe: **updating** to new releases, **backing up** everything you cannot recreate, and **monitoring** so you notice problems before your customers do.

## Updating to a new release

:::steps
### Read the changelog
Check the [Changelog](doc:changelog) for new environment variables or manual steps.

### Put the new code in place
In the project folder, run `git pull`, or unpack the new release over the existing folder. Keep your `.env`, the `data/` folder and any files you customised.

### Run the update script
```bash title="Server"
bash infrastructure/deployment/update-ubuntu.sh
```

### Check the result
The script ends with *Updated and healthy*. If it reports *Health check failed*, read `vpm2 logs voxpilot-api`.
:::

The update script:

1. loads VoxPilot's private Node.js and PM2 from `~/.voxpilot/env`;
2. backs up the database to `~/voxpilot-backups/voxpilot-YYYYMMDD-HHMMSS.sql.gz`;
3. runs `npm ci`, `npm run build` and `npm run db:migrate`;
4. reloads both PM2 processes with `pm2 reload ecosystem.config.cjs --update-env` and saves the process list;
5. calls `/health/ready`.

It leaves `.env` and your data untouched. If you use [Firebase Hosting](doc:installation/firebase-hosting), also rebuild and redeploy the web app from your computer.

To do the same by hand (manual PM2 install, or a server installed with the script), run as the **same user that runs PM2**, never with `sudo`:

```bash title="Server"
cd ~/voxpilot
source ~/.voxpilot/env   # only on servers installed with the script
git pull
npm ci
npm run build            # rebuilds the web app AND the API (apps/api/dist)
npm run db:migrate       # back up first
pm2 restart all
```

For Docker, run `docker compose -f infrastructure/docker/docker-compose.yml up -d --build`; the API container migrates on start.

:::warning Common update mistakes
- Building as `root` (or with `sudo`): PM2 cannot read the files and the site shows *VoxPilot web app is not built on this server*.
- Rebuilding only the web app: the old `apps/api/dist` keeps running.
- Forgetting `npm run db:migrate`: new features fail with database errors.
- Forgetting the restart: the old code stays in memory.

See [Troubleshooting](doc:installation/troubleshooting).
:::

## What to back up

| What | Where | Why |
|---|---|---|
| **Database** | PostgreSQL database `voxpilot` | Every workspace, user, call, lead, ledger entry and setting |
| **Private files** | `STORAGE_DIR` (default `./data/storage`), or your S3-compatible bucket | Call recordings, knowledge uploads, KYC documents, branding files |
| **`.env`** | Project root | Secrets, URLs and provider keys. **`ENCRYPTION_KEY` is essential**: without it, stored provider credentials and webhook secrets cannot be decrypted. |
| **Proxy settings** | `infrastructure/firebase/functions/.env` on your computer | Only for the Firebase Hosting layout |

Keep `.env` in a password manager or secrets manager, not next to the database backups.

## Database backups

The update script makes a backup before every update, but you also need **scheduled** backups. Use your managed database's automated backups with point-in-time recovery, or a nightly `pg_dump`:

```bash title="Server"
mkdir -p ~/voxpilot-backups
sudo -u postgres pg_dump -Fc voxpilot > ~/voxpilot-backups/voxpilot-$(date +%F).dump
```

If PostgreSQL does not run on the default port 5432, add `-p <port>`; the port is in `DATABASE_URL`. Run it from `cron` every night, **encrypt** the files and copy them **off the server**. Neither script deletes old backups, so prune `~/voxpilot-backups/` regularly.

Back up `STORAGE_DIR` with the same schedule and retention, for example with `rsync` or your hosting provider's volume snapshots. With an S3-compatible bucket, use the bucket's versioning or replication instead.

## Restore drill (every quarter)

A backup you have never restored is not a backup. Rehearse it on a staging server:

```bash title="Staging server"
createdb voxpilot_restore
pg_restore -d voxpilot_restore voxpilot-YYYY-MM-DD.dump
DATABASE_URL=postgresql://…/voxpilot_restore npm run db:migrate   # should report no pending migrations
```

Point a staging API at the restored database with the **same `ENCRYPTION_KEY`**, then check `/health/ready`, sign in and open a call recording.

To restore one of the update script's `.sql.gz` files instead:

```bash title="Server"
gunzip -c ~/voxpilot-backups/voxpilot-YYYYMMDD-HHMMSS.sql.gz | sudo -u postgres psql -d voxpilot_restore
```

## Monitoring

| Signal | Where |
|---|---|
| Process is up | `GET /health/live` |
| Database reachable | `GET /health/ready` (returns `503` when not). Used by the Docker health check and both scripts. |
| Logs | `vpm2 logs voxpilot-api` and `vpm2 logs voxpilot-worker`, or `docker compose logs -f api worker`. Structured JSON with an `x-request-id` on every request; secrets are redacted. |
| Platform health | **Super Admin → Overview**: calls, failures, live calls, queue counts, provider status and failed webhooks |
| Job queue | **Super Admin → Calls & Queue** |
| Outgoing webhooks | **Super Admin → Webhook Monitor** |
| Storage | **Super Admin → Platform Settings → Storage**: active driver, connection test and where recordings are stored |

Point an uptime monitor at `https://your-domain.com/health/ready` and alert on:

- `/health/ready` failures;
- a growing number of **failed** jobs, or a backlog of **pending** jobs;
- failed webhook deliveries;
- low balances at Twilio, Plivo, OpenAI or ElevenLabs;
- unusual call volume.

![Calls & Queue](/docs/voxpilot/images/admin-queue.webp "Super Admin → Calls & Queue: live calls and the job queue with retry and discard actions")

## Handling failed jobs

Jobs move from `pending` to `running` to `completed`. After their maximum attempts they become `failed`. Jobs left `running` by a crashed worker are reset after 5 minutes.

1. Open **Super Admin → Calls & Queue**, go to the jobs and filter by `failed`.
2. Read the last error and the job data, and fix the cause (credentials, endpoint, data).
3. **Retry** a single job or **Retry all failed**. **Discard** marks a job `dead`.

Calls that never reached the provider within 10 minutes, or never got a final status within 2 hours, are failed automatically and their reserved credits released.

## Routine maintenance

The worker runs maintenance every 10 minutes. It deletes recordings past their retention date (unless on legal hold) and transcripts older than each workspace's retention, expires bonus credits, charges monthly phone number rentals and renews sandbox subscriptions. You do not need a cron job for this.

## Rotating secrets

| Secret | How |
|---|---|
| Provider keys | **Super Admin → Providers & Keys → Rotate secret**, then **Health check**. For ElevenLabs, add the new key to the pool before disabling the old one. |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `SESSION_SECRET` | Change in `.env` and `vpm2 restart all`. Every user must sign in again and signed file links expire. |
| `ENCRYPTION_KEY` | Only with a plan: afterwards, re-enter every provider credential and rotate webhook signing secrets. |
| Workspace webhook secrets and API keys | Rotated by each workspace in **Integrations**. |

## Scaling up

- Run more worker processes against the same PostgreSQL. Jobs are claimed with `FOR UPDATE SKIP LOCKED`, so they never run twice.
- Several API instances can run behind a load balancer; keep `RUN_WORKER_IN_PROCESS=false`.
- Concurrency is controlled by the plan's concurrent calls, each campaign's maximum, **Platform Settings → Concurrency & rate limits**, `WORKER_CONCURRENCY` and `DB_POOL_MAX`.

## Incident checklist

1. Check `/health/ready`, the API and worker logs and **Super Admin → Overview**.
2. Provider outage? Pause affected campaigns and check the provider health.
3. Runaway calling? Pause campaigns, suspend the tenant, or turn on **maintenance mode** in **Platform Settings**.
4. Payment issues? Check the gateway dashboard; webhooks can be resent safely.
5. Possible data exposure? Review **Audit Logs**, revoke API keys and sessions, rotate secrets.

## Related

- [Ubuntu Server Deployment](doc:installation/ubuntu-server)
- [Database & Migrations](doc:installation/database)
- [Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit)
- [Architecture & Job Queue](doc:api/architecture)
