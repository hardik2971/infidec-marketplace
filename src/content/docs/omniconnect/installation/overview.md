---
title: Installation Overview
description: The complete OmniConnect installation on one page, from a local run to a live Ubuntu API with queue, scheduler and Reverb, plus the two Next.js apps and WhatsApp.
---

This section installs OmniConnect **from scratch**. Follow the pages in order; each one links to the next. Plan for about **30–45 minutes** for a local run and **one to two hours** for production, plus the time Meta needs to review your app and your WhatsApp Business details.

These pages are written for a developer or whoever runs your server: they use the terminal, `.env` files, Nginx and systemd.

## The pieces you will run

| Piece | Runs as | Folder | Local address |
|---|---|---|---|
| **API** (REST API, webhooks) | PHP-FPM behind Nginx in production; `php artisan serve` locally | `omniconnect-api/` | `http://localhost:8000/api/v1` |
| **Queue worker** (campaign sending, outgoing webhooks, reports) | `php artisan queue:work` as a systemd service | `omniconnect-api/` | — |
| **Scheduler** (scheduled campaigns, 24-hour windows, auto-solving silent chats, chatbot timers, payment reconciliation, reports) | `php artisan schedule:run` from cron every minute; `php artisan schedule:work` locally | `omniconnect-api/` | — |
| **Reverb** (websockets) | `php artisan reverb:start` as a systemd service, proxied by Nginx | `omniconnect-api/` | `ws://localhost:8080` |
| **Database** | MySQL 8 | Migrations in `omniconnect-api/database/migrations/` | `127.0.0.1:3306` |
| **Customer Platform** | Next.js on Firebase Hosting, or `npm run start` behind Nginx | `omniconnect-front/` | `http://localhost:3001` |
| **Marketing Website** | Next.js on Firebase Hosting, or `npm run start` behind Nginx | `omniconnect-website/` | `http://localhost:3000` |

The API, the queue worker, the scheduler and Reverb all run from the **same Laravel code** and read the **same `.env`**.

## The production layout

```text title="A typical production setup"
https://www.yourdomain.com   Marketing Website   (Firebase Hosting or Node.js + Nginx)
https://app.yourdomain.com   Customer Platform   (Firebase Hosting or Node.js + Nginx)
https://api.yourdomain.com   API                 (Ubuntu: Nginx → PHP-FPM, MySQL 8)
        /api/v1/...          REST API and webhooks
        /app, /apps          Reverb websockets (proxied to 127.0.0.1:8090)
        systemd              omniconnect-queue, omniconnect-reverb
        cron                 * * * * * php artisan schedule:run
```

The `deploy/` folder in the package contains a working release script and the matching server files: the Nginx site, the `omniconnect-queue` and `omniconnect-reverb` systemd units and the scheduler cron line. Releases go to `/var/www/omniconnect-api/releases/<timestamp>`, persistent files live in `/var/www/omniconnect-api/shared` (storage and `.env`), and `/var/www/omniconnect-api/current` points at the live release. See [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server).

## Step by step

:::steps
### Requirements
PHP 8.2+ (8.3 recommended) with the listed extensions, Composer 2, MySQL 8, Node.js 20.9+ (22 LTS recommended), an Ubuntu server and your accounts. See [Requirements](doc:installation/requirements).

### Run it locally
Install the API, create the database, migrate and seed, then start the API, queue worker, scheduler, Reverb and both Next.js apps. See [Localhost Setup](doc:installation/localhost-setup).

### Understand the environment
Every variable in the three `.env.example` files, group by group. See [Environment Configuration](doc:installation/environment-configuration).

### Database, migrations and seeders
Create the MySQL database and user, run the migrations and load the reference data. See [Database, Migrations & Seeders](doc:installation/database).

### Deploy the API
Set up Nginx, PHP-FPM, MySQL, the release folders and the production `.env` on Ubuntu. See [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server).

### Queue, scheduler and realtime
Install the systemd services and the cron line, and put Reverb behind Nginx. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

### Publish the platform and website
Deploy both Next.js apps to Firebase Hosting or run them with Node.js. See [Deploy the Platform & Website](doc:installation/frontend-hosting).

### Domains, Nginx and SSL
Point your DNS, issue Let's Encrypt certificates and set the matching URLs in every `.env`. See [Domains, Nginx & SSL](doc:installation/domains-ssl).

### Connect WhatsApp and providers
Create your Meta app, configure Embedded Signup and the webhook, then add AI, payment and connector keys. See [Providers Overview](doc:providers/overview).

### First workspace and setup
Sign up for the first workspace and work through the first ten steps. See [Create Your First Workspace](doc:installation/first-workspace) and [Setup Guide (First 10 Steps)](doc:installation/setup-guide).

### Keep it running
Updates, backups and monitoring. See [Updates, Backups & Monitoring](doc:installation/backups) and [Troubleshooting](doc:installation/troubleshooting).
:::

## Commands at a glance

```bash title="API (omniconnect-api)"
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000    # API      http://localhost:8000/api/v1
php artisan queue:work           # jobs
php artisan schedule:work        # scheduler
php artisan reverb:start         # websockets on port 8080
```

```bash title="Customer Platform (omniconnect-front) and Marketing Website (omniconnect-website)"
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

:::note The seeders create no users
`php artisan migrate --seed` loads **reference data only**: the WhatsApp template library, the subscription plans, feature flags, chatbot starter templates and the built-in automation rules. It creates no accounts and no demo data, so it is safe on a production server. The first workspace is created by signing up. See [Database, Migrations & Seeders](doc:installation/database).
:::

## Related

:::cards
- [Requirements](doc:installation/requirements) Versions, extensions, server size and accounts.
- [Localhost Setup](doc:installation/localhost-setup) Run everything on your computer.
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) Put the API online.
- [Troubleshooting](doc:installation/troubleshooting) Fixes for common installation problems.
:::
