---
title: Installation Overview
description: The complete OmniConnect installation on one page, from a local run to a live Ubuntu API with queue, scheduler and Reverb, plus the two Next.js apps and WhatsApp.
---

This section installs OmniConnect **from scratch**, starting from the download. The download has five folders:

| Folder | Contents |
|---|---|
| `api/` | Laravel 12 API: webhooks, queue worker, scheduler, Reverb websockets, tests, `.env.example` |
| `platform/` | Next.js 16 Customer Platform, `.env.example` |
| `website/` | Next.js 16 Marketing Website, `.env.example` |
| `deployment/` | Nginx, systemd, cron and PM2 templates for one Ubuntu server |
| `documentation/` | An offline copy of the guide, screenshots and `THIRD-PARTY-LICENSES.md` |

It contains no API keys, no `.env` files, no database and no installed dependencies: `composer install` and `npm install` fetch them.

 Follow the pages in order; each one links to the next. Plan for about **30–45 minutes** for a local run and **one to two hours** for production, plus the time Meta needs to review your app and your WhatsApp Business details.

These pages are written for a developer or whoever runs your server: they use the terminal, `.env` files, Nginx and systemd.

## The pieces you will run

| Piece | Runs as | Folder | Local address |
|---|---|---|---|
| **API** (REST API, webhooks) | PHP-FPM behind Nginx in production; `php artisan serve` locally | `api/` | `http://localhost:8000/api/v1` |
| **Queue worker** (incoming channel events, campaign sending, outgoing webhooks, imports, reports) | `php artisan queue:work` as a systemd service | `api/` | — |
| **Scheduler** (scheduled campaigns and posts, voice campaigns, e-mail polling, 24-hour windows, auto-solving silent chats, chatbot timers, payment reconciliation, reports) | `php artisan schedule:run` from cron every minute; `php artisan schedule:work` locally | `api/` | — |
| **Reverb** (websockets) | `php artisan reverb:start` as a systemd service, proxied by Nginx | `api/` | `ws://localhost:8080` |
| **Database** | MySQL 8 | Migrations in `api/database/migrations/` | `127.0.0.1:3306` |
| **Customer Platform** | Next.js under PM2 behind Nginx, or another Node.js host | `platform/` | `http://localhost:3001` |
| **Marketing Website** | Next.js under PM2 behind Nginx, or another Node.js host | `website/` | `http://localhost:3000` |

The API, the queue worker, the scheduler and Reverb all run from the **same Laravel code** and read the **same `.env`**.

## The production layout

```text title="A typical production setup"
https://www.yourdomain.com   Marketing Website   (Node.js + PM2 + Nginx, or another Node.js host)
https://app.yourdomain.com   Customer Platform   (Node.js + PM2 + Nginx, or another Node.js host)
https://api.yourdomain.com   API                 (Ubuntu: Nginx → PHP-FPM, MySQL 8)
        /api/v1/...          REST API and webhooks
        /app, /apps          Reverb websockets (proxied to 127.0.0.1:8090)
        systemd              omniconnect-queue, omniconnect-reverb
        cron                 * * * * * php artisan schedule:run
```

The `deployment/` folder contains the matching server templates: the Nginx sites (`omniconnect-api.http.conf`, `omniconnect-api.conf`, `omniconnect-web.conf`), the `omniconnect-queue` and `omniconnect-reverb` systemd units, the scheduler cron file and the PM2 file for the two Next.js apps. The recommended layout puts each API version in `/var/www/omniconnect-api/releases/<timestamp>`, keeps persistent files in `/var/www/omniconnect-api/shared` (storage and `.env`), and points `/var/www/omniconnect-api/current` at the live release. See [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server).

## Step by step

:::steps
### Requirements
PHP 8.2+ (8.3 recommended) with the listed extensions, Composer 2, MySQL 8, Node.js 22 LTS, an Ubuntu server and your accounts. See [Requirements](doc:installation/requirements).

### Run it locally
Install the API, create the database, migrate and seed, then start the API, queue worker, scheduler, Reverb and both Next.js apps. See [Localhost Setup](doc:installation/localhost-setup).

### Optional: sample data
Create a demo login and fill its workspace with fictitious data to see every screen in use. See [Sample Data & Demo Reset](doc:installation/sample-data).

### Understand the environment
Every variable in the three `.env.example` files, group by group. See [Environment Configuration](doc:installation/environment-configuration).

### Database, migrations and seeders
Create the MySQL database and user, run the migrations and load the reference data. See [Database, Migrations & Seeders](doc:installation/database).

### Deploy the API
Set up Nginx, PHP-FPM, MySQL, the release folders and the production `.env` on Ubuntu. See [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server).

### Queue, scheduler and realtime
Install the systemd services and the cron line, and put Reverb behind Nginx. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

### Publish the platform and website
Build both Next.js apps and run them with PM2 behind Nginx, or on another Node.js host. See [Deploy the Platform & Website](doc:installation/frontend-hosting).

### Domains, Nginx and SSL
Point your DNS, issue Let's Encrypt certificates and set the matching URLs in every `.env`. See [Domains, Nginx & SSL](doc:installation/domains-ssl).

### Connect WhatsApp and providers
Create your Meta app, configure Embedded Signup and the webhook, then add AI, payment and connector keys. See [Providers Overview](doc:providers/overview).

### First workspace and setup
Sign up for the first workspace and work through the first ten steps. See [Create Your First Workspace](doc:installation/first-workspace) and [Setup Guide (First 10 Steps)](doc:installation/setup-guide).

### Keep it running
Backups, monitoring and new versions. See [Updates, Backups & Monitoring](doc:installation/backups), [Updating to a New Version](doc:installation/updating) and [Troubleshooting](doc:installation/troubleshooting).
:::

## Commands at a glance

```bash title="API (api/)"
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000    # API      http://localhost:8000/api/v1
php artisan queue:work           # jobs
php artisan schedule:work        # scheduler
php artisan reverb:start         # websockets on port 8080

php artisan omniconnect:demo-account   # optional: demo login
php artisan omniconnect:demo-data      # optional: sample data
```

```bash title="Customer Platform (platform/) and Marketing Website (website/)"
npm install
cp .env.example .env.local
npm run dev                      # platform http://localhost:3001 · website http://localhost:3000
```

```bash title="Production release of the API (on the server, in the new release folder)"
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan db:seed --force      # reference data only; safe on every release
php artisan optimize
php artisan queue:restart
```

The full update procedure is on [Updating to a New Version](doc:installation/updating).

:::note The seeders create no users
`php artisan migrate --seed` loads **reference data only**: the WhatsApp template library, the subscription plans, feature flags, chatbot starter templates and the built-in automation rules. It creates no accounts and no demo data, so it is safe on a production server. Sample data is added only when you run `omniconnect:demo-data` yourself. The first workspace is created by signing up. See [Database, Migrations & Seeders](doc:installation/database).
:::

## Related

:::cards
- [Requirements](doc:installation/requirements) Versions, extensions, server size and accounts.
- [Localhost Setup](doc:installation/localhost-setup) Run everything on your computer.
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) Put the API online.
- [Troubleshooting](doc:installation/troubleshooting) Fixes for common installation problems.
:::
