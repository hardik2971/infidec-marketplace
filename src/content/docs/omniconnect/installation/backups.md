---
title: Updates, Backups & Monitoring
description: Update OmniConnect to a new version safely, back up the MySQL database and uploaded files, use in-app workspace backups and monitor the API in production.
---

This page is for the person who runs the OmniConnect server. It covers four routine jobs: installing a new version, backing up the database and files, the in-app **Backups** feature for workspace owners, and keeping an eye on the running services.

## Updating to a new version

Each OmniConnect release is installed into a new folder under `/var/www/omniconnect-api/releases/` and switched live with the `current` symlink. Your `.env` and `storage/` live in `shared/` and are never overwritten.

:::steps
### Read the changelog
Check the [Changelog](doc:changelog) for new environment variables, new providers or manual steps.

### Back up the database first
Run the backup command from [Database backups](#database-backups) below. Migrations change the schema; a fresh dump is your way back.

### Release the API
With the included script, from the project root on your computer:
```bash title="Your computer"
node deploy/deploy-api.mjs
```
It uploads the code, runs `composer install --no-dev`, `artisan migrate --force` and `artisan optimize`, switches `current`, reloads PHP-FPM, restarts the queue worker and Reverb, keeps the 3 newest releases and prints the status.

By hand, repeat the steps of [Manual first release](doc:installation/ubuntu-server#manual-first-release) into a new release folder, then:
```bash title="Server"
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan migrate --force
sudo -u www-data php8.3 artisan db:seed --force      # idempotent reference data
sudo -u www-data php8.3 artisan optimize
sudo systemctl reload php8.3-fpm
sudo systemctl restart omniconnect-queue omniconnect-reverb
sudo -u www-data php8.3 artisan queue:restart
```

### Redeploy the web apps
Rebuild and redeploy the Customer Platform and the Marketing Website (see [Deploy the Platform & Website](doc:installation/frontend-hosting)). Delete each `.next` folder first if any `NEXT_PUBLIC_*` value changed.

### Check
```bash title="Your computer"
node deploy/deploy-api.mjs --status
```
or open `https://api.yourdomain.com/api/v1/health` and sign in to the platform.
:::

### Rolling back the API

The previous releases are still on disk. Point `current` back at one and restart:

```bash title="Server"
ls -1dt /var/www/omniconnect-api/releases/*
sudo ln -sfn /var/www/omniconnect-api/releases/<previous> /var/www/omniconnect-api/current
sudo systemctl reload php8.3-fpm
sudo systemctl restart omniconnect-queue omniconnect-reverb
```

:::warning Rollback and migrations
Switching the code back does not undo database migrations. If the new release added columns or tables the old code does not expect, restore the database dump you made before updating.
:::

## Database backups

All workspace data (users, conversations, messages, contacts, campaigns, orders, settings) lives in MySQL. Back it up every day and keep copies off the server.

:::steps
### Create a credentials file for the backup
```ini title="/root/.omniconnect-backup.cnf"
[client]
user=omniconnect
password=choose-a-strong-password
host=127.0.0.1
```
```bash title="Server"
sudo chmod 600 /root/.omniconnect-backup.cnf
sudo mkdir -p /var/backups/omniconnect
```

### Test a backup
```bash title="Server"
sudo mysqldump --defaults-extra-file=/root/.omniconnect-backup.cnf \
  --single-transaction --routines --triggers omniconnect \
  | gzip > /var/backups/omniconnect/omniconnect-$(date +%F).sql.gz
```
`--single-transaction` takes a consistent copy without locking the tables, so the platform keeps working during the backup.

### Schedule it with cron
```text title="/etc/cron.d/omniconnect-backup"
# Daily MySQL dump at 02:30, keep 14 days
30 2 * * * root mysqldump --defaults-extra-file=/root/.omniconnect-backup.cnf --single-transaction --routines --triggers omniconnect | gzip > /var/backups/omniconnect/omniconnect-$(date +\%F).sql.gz && find /var/backups/omniconnect -name 'omniconnect-*.sql.gz' -mtime +14 -delete
```
In cron files `%` must be escaped as `\%`.

### Copy the backups off the server
Sync `/var/backups/omniconnect` to object storage or another machine (for example with `rclone` or `rsync`). A backup that lives only on the same disk is lost with the server.
:::

### Restoring a dump

```bash title="Server"
sudo systemctl stop omniconnect-queue omniconnect-reverb
gunzip < /var/backups/omniconnect/omniconnect-2026-12-08.sql.gz \
  | sudo mysql --defaults-extra-file=/root/.omniconnect-backup.cnf omniconnect
sudo systemctl start omniconnect-queue omniconnect-reverb
```

## Storage and configuration backups

Back these up together with the database:

| Path | Contains |
|---|---|
| `/var/www/omniconnect-api/shared/.env` | All settings and secrets, including `APP_KEY` |
| `/var/www/omniconnect-api/shared/storage/app/` | Uploaded media, product images, imports and exports |
| `/var/www/omniconnect-api/shared/firebase-sa.json` | FCM service account (if used) |

```bash title="Server"
sudo tar -czf /var/backups/omniconnect/storage-$(date +%F).tgz \
  -C /var/www/omniconnect-api/shared .env storage/app
```

:::danger Keep `APP_KEY` safe
`APP_KEY` encrypts stored secrets such as WhatsApp access tokens, and the in-app backup files. A database restored with a different `APP_KEY` cannot decrypt them. Store a copy of the `.env` in a password manager or vault.
:::

## In-app Backups (workspace export and import)

Workspace Owners and Administrators have their own backup tool in **Settings → Backups** (*Keep a copy of your workspace, move data between workspaces, or bring in old chats*). It is a convenience for one workspace, not a replacement for server backups.

| Card | API endpoint | What it does |
|---|---|---|
| **Export a backup** | `POST /api/v1/backups/export` | Downloads one encrypted `.zip` with the parts you tick: **Conversations** (messages, notes and tags), **Contacts**, **Tags**, **Canned responses** and **Text materials**. All are ticked by default; API clients pass them as `modules`. API clients can also pass an `email` to receive the file by e-mail. |
| **Restore from a backup** | `POST /api/v1/backups/import` | Imports a `.zip` exported from this workspace (only `.zip` files, max 100 MB). **Merge** skips what already exists; **Replace** replaces the conversations and overwrites matching records. |
| **Import a WhatsApp chat** | `POST /api/v1/backups/import-chat` | Imports a chat exported from the WhatsApp phone app (**More → Export chat**, `.txt` or `.zip`). Choose the **Contact**, **Your name in the chat**, the **Date format in the file** and the **From**/**To** dates; messages from the last 2 months can be imported. |

All three routes require the `administrator` role (owners pass every role check).

:::note
Backup files are encrypted with a key derived from the server's `APP_KEY`, and an import is accepted only for the business that exported it. A file from another installation fails with *Invalid backup file: it could not be decrypted*.
:::

Step-by-step instructions for workspace owners: [Backups & Data Export](doc:admin/data-backups).

## Monitoring

### Health checks

| URL | Answer when healthy |
|---|---|
| `https://api.yourdomain.com/api/v1/health` | `200` with `{"success":true,"message":"OK","data":{"status":"ok"}}` |
| `https://api.yourdomain.com/up` | `200` (Laravel's built-in health page) |

Point an uptime monitor (UptimeRobot, Better Stack, a cloud monitor …) at `/api/v1/health` every few minutes, and at the platform's `/signin` page.

### Services

```bash title="Server"
systemctl is-active omniconnect-queue omniconnect-reverb php8.3-fpm nginx mysql
systemctl status omniconnect-queue --no-pager
readlink /var/www/omniconnect-api/current          # active release
```

`node deploy/deploy-api.mjs --status` shows the same, plus the health code and the last lines of today's log.

### Logs

| What | Where |
|---|---|
| Application errors | `/var/www/omniconnect-api/shared/storage/logs/laravel-YYYY-MM-DD.log` (daily, `LOG_LEVEL=warning`) |
| Queue worker | `/var/www/omniconnect-api/shared/storage/logs/queue.log` |
| Reverb | `/var/www/omniconnect-api/shared/storage/logs/reverb.log` |
| Nginx | `/var/log/nginx/omniconnect-api.access.log` and `.error.log` |

The daily channel keeps 14 days of logs (change with `LOG_DAILY_DAYS`).

### Failed jobs

```bash title="Server"
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan queue:failed          # list
sudo -u www-data php8.3 artisan queue:retry all       # retry after fixing the cause
sudo -u www-data php8.3 artisan queue:flush           # delete all failed jobs
```

A growing number of failed jobs usually means a provider key is wrong (Meta token, payment keys) or the database was unavailable. The job's exception is stored with it and printed by `queue:failed`.

### Scheduler

```bash title="Server"
sudo -u www-data php8.3 artisan schedule:list         # next run of each task
grep CRON /var/log/syslog | tail                      # cron is firing every minute
```

### Certificates

Certbot renews Let's Encrypt certificates automatically. Check the timer and do a test run now and then:

```bash title="Server"
systemctl list-timers | grep certbot
sudo certbot renew --dry-run
sudo certbot certificates                             # expiry dates
```

### Disk space

Media uploads, logs and backups grow over time. Check with `df -h` and `du -sh /var/www/omniconnect-api/shared/storage/* /var/backups/omniconnect`.

## Related

:::cards
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) the release layout and deploy script.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) the background services you are monitoring.
- [Backups & Data Export](doc:admin/data-backups) the in-app backup tool, for workspace owners.
- [Troubleshooting](doc:installation/troubleshooting) fixes for common production problems.
:::
