---
title: Ubuntu Server Deployment (API)
description: Deploy the OmniConnect Laravel API on Ubuntu 22.04 or 24.04 with Nginx, PHP 8.3-FPM and MySQL 8, by hand or with the included release script.
---

The **API** (`omniconnect-api`, Laravel 12) is the only part of OmniConnect that needs a real server. It serves the REST API under `/api/v1`, receives the WhatsApp, payment and connector webhooks, runs the **queue worker**, the **scheduler** and the **Reverb** websocket server that pushes live inbox updates to the Customer Platform.

This page is for the developer or system administrator who installs OmniConnect. The two Next.js apps (Customer Platform and Marketing Website) are deployed separately, see [Deploy the Platform & Website](doc:installation/frontend-hosting).

## What you will end up with

| Component | Runs as | Listens on |
|---|---|---|
| **Nginx** | system service | `80` / `443` for `api.yourdomain.com`, TLS terminates here |
| **PHP 8.3-FPM** | `www-data` | `unix:/run/php/php8.3-fpm.sock` |
| **MySQL 8** | system service | `127.0.0.1:3306` |
| **Queue worker** | systemd unit `omniconnect-queue` (`www-data`) | none, polls the `jobs` table |
| **Reverb websockets** | systemd unit `omniconnect-reverb` (`www-data`) | `127.0.0.1:8090`, proxied by Nginx at `/app` and `/apps` |
| **Scheduler** | cron line in `/etc/cron.d/omniconnect` | none, runs `schedule:run` every minute |

The queue, Reverb and cron files are explained in [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## Before you start

- [ ] An Ubuntu **22.04** or **24.04** server with sudo access. See [Requirements](doc:installation/requirements).
- [ ] A DNS **A record** for the API host (for example `api.yourdomain.com`) that points at the server, and ports **80** and **443** open. See [Domains, Nginx & SSL](doc:installation/domains-ssl).
- [ ] The OmniConnect package on your computer, with `omniconnect-api/.env` already working locally. See [Localhost Setup](doc:installation/localhost-setup) and [Environment Configuration](doc:installation/environment-configuration).

## Server layout

OmniConnect uses a release-folder layout, so a new version is switched in with one symlink and the previous release stays on disk for a quick rollback:

```text title="/var/www/omniconnect-api"
releases/
  20261208101500/          one folder per release (code + vendor/)
  20261208143000/
shared/
  .env                     production environment (chmod 640, owner www-data)
  storage/                 uploads, logs, cache, sessions (kept across releases)
  firebase-sa.json         optional FCM service-account file
current -> releases/20261208143000   active release; Nginx root = current/public
```

Each release links `storage` and `.env` back to `shared/`, so uploads and settings survive every deploy.

## Install the server packages

:::steps
### Update the system
```bash title="Server"
sudo apt update && sudo apt upgrade -y
sudo apt install -y software-properties-common curl git unzip ca-certificates
```

### Install PHP 8.3 with the required extensions
Ubuntu 24.04 ships PHP 8.3. On 22.04, add the `ondrej/php` PPA first.
```bash title="Server"
# Ubuntu 22.04 only:
sudo add-apt-repository -y ppa:ondrej/php && sudo apt update

sudo apt install -y php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml \
  php8.3-curl php8.3-zip php8.3-bcmath php8.3-intl php8.3-gd
```
`zip` is needed for workspace backups and chat imports, `gd` for QR posters and template preview images.

### Install Nginx, MySQL 8 and Certbot
```bash title="Server"
sudo apt install -y nginx mysql-server certbot
```

### Install Composer
```bash title="Server"
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer
composer --version
```
:::

## Create the database

:::steps
### Create a database and a user
```bash title="Server"
sudo mysql
```
```sql title="MySQL"
CREATE DATABASE omniconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'omniconnect'@'127.0.0.1' IDENTIFIED BY 'choose-a-strong-password';
GRANT ALL PRIVILEGES ON omniconnect.* TO 'omniconnect'@'127.0.0.1';
FLUSH PRIVILEGES;
EXIT;
```

### Keep MySQL private
MySQL only needs to listen on `127.0.0.1`. Do not open port `3306` in the firewall. More details in [Database, Migrations & Seeders](doc:installation/database).
:::

## Production `.env`

Start from your local `omniconnect-api/.env` (or from `.env.example`) and change the values below. Every other key (Meta, AI, payments, SMTP, push) is described in [Environment Configuration](doc:installation/environment-configuration).

```ini title="/var/www/omniconnect-api/shared/.env"
APP_NAME=OmniConnect
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...            # keep the same key for the life of the installation
APP_URL=https://api.yourdomain.com
LOG_CHANNEL=daily
LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=omniconnect
DB_USERNAME=omniconnect
DB_PASSWORD=choose-a-strong-password

QUEUE_CONNECTION=database
BROADCAST_CONNECTION=reverb

# Reverb: browsers connect with wss:// through Nginx; the daemon listens on loopback
REVERB_APP_ID=your-reverb-app-id
REVERB_APP_KEY=your-reverb-app-key
REVERB_APP_SECRET=your-reverb-app-secret
REVERB_HOST=api.yourdomain.com
REVERB_PORT=443
REVERB_SCHEME=https
REVERB_SERVER_HOST=127.0.0.1
REVERB_SERVER_PORT=8090

# CORS: the two web apps that may call the API
FRONTEND_URL=https://app.yourdomain.com
WEBSITE_URL=https://www.yourdomain.com
SANCTUM_STATEFUL_DOMAINS=app.yourdomain.com
SESSION_SECURE_COOKIE=true

# Optional: Android push (FCM HTTP v1) service-account file
FCM_CREDENTIALS=/var/www/omniconnect-api/shared/firebase-sa.json
```

| Key | Why it matters |
|---|---|
| `APP_ENV=production`, `APP_DEBUG=false` | Hides stack traces. API errors return *Something went wrong. Please try again.* instead. |
| `APP_KEY` | Encrypts stored secrets such as WhatsApp access tokens. Changing it later makes them unreadable. Generate it once with `php artisan key:generate --show`. |
| `REVERB_HOST` / `REVERB_PORT=443` / `REVERB_SCHEME=https` | Where Laravel publishes broadcasts: through Nginx at `https://api.yourdomain.com/apps`. |
| `REVERB_SERVER_HOST` / `REVERB_SERVER_PORT` | Where the Reverb daemon itself listens. Must match the Nginx `proxy_pass` (`127.0.0.1:8090`). |
| `FRONTEND_URL` / `WEBSITE_URL` | The only origins allowed by CORS (`config/cors.php`). Also used to build links in e-mails and OAuth returns. |
| `FCM_CREDENTIALS` | A file path or the raw service-account JSON. Leave empty if you do not build a mobile app. |

:::warning Webhook security in production
With `APP_ENV=production` the WhatsApp webhook **requires** `META_APP_SECRET` (to check the `X-Hub-Signature-256` header) and `WHATSAPP_WEBHOOK_VERIFY_TOKEN`. Without them Meta's calls are answered with `503`. See [WhatsApp Webhook](doc:providers/whatsapp-webhook).
:::

## Manual first release

These are the same commands the included deploy script runs. Use them if you prefer to control each step, or to understand what the script does.

:::steps
### Create the folders
```bash title="Server"
sudo mkdir -p /var/www/omniconnect-api/{releases,shared/storage/logs} /var/www/certbot
sudo mkdir -p /var/www/omniconnect-api/shared/storage/app/{public,private} \
  /var/www/omniconnect-api/shared/storage/framework/{cache/data,sessions,views}
```

### Upload the code into a new release folder
Upload only the application folders (`app`, `bootstrap`, `config`, `database`, `public`, `resources`, `routes`, `artisan`, `composer.json`, `composer.lock`). Never upload `vendor/`, `node_modules/`, `storage/` or your local `.env`.
```bash title="Server"
REL=/var/www/omniconnect-api/releases/$(date +%Y%m%d%H%M%S)
sudo mkdir -p $REL
sudo tar -xzf ~/omniconnect-api.tgz -C $REL
```

### Link the shared `.env` and storage
Copy your production `.env` to `/var/www/omniconnect-api/shared/.env` first.
```bash title="Server"
sudo ln -sfn /var/www/omniconnect-api/shared/storage $REL/storage
sudo ln -sfn /var/www/omniconnect-api/shared/.env $REL/.env
sudo mkdir -p $REL/bootstrap/cache
```

### Install PHP dependencies
```bash title="Server"
cd $REL
sudo COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction
```

### Set owner and permissions
```bash title="Server"
sudo chown -R www-data:www-data $REL /var/www/omniconnect-api/shared
sudo chmod 640 /var/www/omniconnect-api/shared/.env
```

### Migrate, seed reference data, link storage and cache
```bash title="Server"
sudo -u www-data -H php8.3 artisan migrate --force
sudo -u www-data -H php8.3 artisan db:seed --force
sudo ln -sfn ../storage/app/public $REL/public/storage
sudo -u www-data -H php8.3 artisan optimize
```
`db:seed` loads idempotent reference data (subscription plans, feature flags, the WhatsApp template catalog, chatbot templates and built-in rules). It is safe to run again on every release.

The relative `public/storage` link replaces `php artisan storage:link`, so it keeps working when the release folder changes.

### Switch the release live
```bash title="Server"
sudo ln -sfn $REL /var/www/omniconnect-api/current
sudo systemctl reload php8.3-fpm
```
Then install the Nginx site (below), the systemd units and the cron line from [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).
:::

## Nginx server block

The package includes `deploy/nginx/omniconnect-api.conf`. Replace `__API_HOST__` with your API host name:

```nginx title="/etc/nginx/sites-available/omniconnect-api"
# OmniConnect API (Laravel 12 + Reverb). TLS terminates here.
#   PHP-FPM 8.3   -> /var/www/omniconnect-api/current/public
#   Reverb (WS)   -> 127.0.0.1:8090   (/app = client sockets, /apps = server publish API)
server {
    listen 80;
    listen [::]:80;
    server_name api.yourdomain.com;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 301 https://$host$request_uri; }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;

    root /var/www/omniconnect-api/current/public;
    index index.php;
    charset utf-8;
    client_max_body_size 32m;

    gzip on;
    gzip_types application/json text/css application/javascript image/svg+xml;

    access_log /var/log/nginx/omniconnect-api.access.log;
    error_log  /var/log/nginx/omniconnect-api.error.log;

    # Reverb websockets (Pusher protocol)
    location /app {
        proxy_pass http://127.0.0.1:8090;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }

    # Reverb HTTP publish API (Laravel broadcasts through it)
    location /apps {
        proxy_pass http://127.0.0.1:8090;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    location ~ ^/index\.php(/|$) {
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        fastcgi_split_path_info ^(.+\.php)(/.*)$;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        fastcgi_param DOCUMENT_ROOT $realpath_root;
        fastcgi_hide_header X-Powered-By;
        fastcgi_read_timeout 120s;
    }

    location ~ /\.(?!well-known).* { deny all; }
}
```

The certificate does not exist yet on a new server. Install the HTTP-only file `deploy/nginx/omniconnect-api.http.conf` first, request the certificate, then switch to the full file. The exact commands are in [Domains, Nginx & SSL](doc:installation/domains-ssl).

```bash title="Server"
sudo ln -sfn /etc/nginx/sites-available/omniconnect-api /etc/nginx/sites-enabled/omniconnect-api
sudo nginx -t && sudo systemctl reload nginx
```

:::warning Shared servers: always run `nginx -t` first
If the server already hosts other sites, a broken OmniConnect file would stop Nginx from reloading **for all of them**. Run `sudo nginx -t` before every `systemctl reload nginx`. If the test fails, remove the `sites-enabled/omniconnect-api` link, run `nginx -t` again and reload, then fix the file. `$realpath_root` is used on purpose: it resolves the `current` symlink, so PHP-FPM picks up a new release immediately.
:::

## The included deploy script

`deploy/deploy-api.mjs` automates everything above from your own computer over SSH. It is a Node.js script; run `npm install` inside `omniconnect-api/` once so its `ssh2` dependency is available.

```bash title="Your computer (project root)"
node deploy/deploy-api.mjs --setup    # once: nginx site, TLS cert, systemd units (queue, reverb), cron
node deploy/deploy-api.mjs            # each release: upload, composer, migrate, optimize, switch, restart
node deploy/deploy-api.mjs --status   # services + /api/v1/health
```

### Configure it for your server

| Setting | Where |
|---|---|
| API host name | Environment variable `OMNI_API_HOST=api.yourdomain.com` when you run the script (the same variable is read by `deploy/make-web-env.mjs`) |
| Platform and website URLs | The `PLATFORM_URL` and `WEBSITE_URL` constants at the top of `deploy/deploy-api.mjs` and `deploy/make-web-env.mjs`. Set them to `https://app.yourdomain.com` and `https://www.yourdomain.com`. |
| SSH and database credentials | A git-ignored credentials `.env` that the script reads (`SSH_HOST`, `SSH_PORT`, `SSH_USER`, `SSH_PASSWORD`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`). Its path is defined near the top of the script; keep it out of version control. |
| App settings | Your local `omniconnect-api/.env`. The script rewrites it for production **in memory** and uploads the result as `shared/.env`. |

The SSH user must be able to write to `/var/www`, `/etc/nginx`, `/etc/systemd/system` and `/etc/cron.d` (in practice `root` or a user with passwordless sudo).

### What `--setup` does

1. Creates `/var/www/omniconnect-api/{releases,shared/storage/logs}` and `/var/www/certbot`.
2. Uploads `omniconnect-queue.service` and `omniconnect-reverb.service` to `/etc/systemd/system/` and `omniconnect.cron` to `/etc/cron.d/omniconnect`.
3. If no certificate exists yet, installs the HTTP-only site, runs `certbot certonly --webroot -w /var/www/certbot -d <host>` and then installs the full site.
4. Tests **every** Nginx change with `nginx -t`. If the test fails it removes the OmniConnect site again and reloads Nginx, so other sites on the server are never affected.
5. Sets the owner to `www-data` and runs `systemctl daemon-reload`.

### What a release does

| Step | Details |
|---|---|
| Pack | Archives `app`, `bootstrap`, `config`, `database`, `public`, `resources`, `routes`, `artisan`, `composer.json`, `composer.lock` (no `vendor`, `storage` or `node_modules`) |
| Production `.env` | Copies your local `.env`, replaces `localhost:8000` / `:3001` / `:3000` URLs with the API, platform and website URLs, and forces `APP_ENV=production`, `APP_DEBUG=false`, `LOG_CHANNEL=daily`, `LOG_LEVEL=warning`, `DB_HOST=127.0.0.1`, the `REVERB_*` values shown above, `QUEUE_CONNECTION=database`, `FRONTEND_URL`, `WEBSITE_URL`, `SANCTUM_STATEFUL_DOMAINS`, `SESSION_SECURE_COOKIE=true` and `FCM_CREDENTIALS`. It stops if `APP_KEY` is empty. |
| Install | Unpacks into `releases/<timestamp>`, links `storage` and `.env`, runs `composer install --no-dev --optimize-autoloader` |
| Database | `php8.3 artisan migrate --force` as `www-data` |
| Switch | Links `public/storage`, runs `artisan optimize`, points `current` at the new release, reloads `php8.3-fpm` |
| Restart | Enables and restarts `omniconnect-queue` and `omniconnect-reverb`, runs `artisan queue:restart` |
| Clean up | Keeps the **3 newest** releases |
| Status | Shows `systemctl is-active` for the queue, Reverb, PHP-FPM and Nginx, the active release, the `/api/v1/health` HTTP code and the last lines of today's log |

:::note
The release step does not run `db:seed`. On a brand-new database run `sudo -u www-data php8.3 artisan db:seed --force` once inside `/var/www/omniconnect-api/current` after the first release.
:::

## Check the installation

```bash title="Server"
curl -s https://api.yourdomain.com/api/v1/health
# {"success":true,...,"data":{"status":"ok"}}
systemctl is-active omniconnect-queue omniconnect-reverb php8.3-fpm nginx
```

Laravel's own health route `https://api.yourdomain.com/up` also answers `200` when the framework boots.

| Symptom | Fix |
|---|---|
| `502 Bad Gateway` | PHP-FPM is not running or the socket path differs. Check `systemctl status php8.3-fpm` and the `fastcgi_pass` line. |
| `500` with a blank page | Read `/var/www/omniconnect-api/shared/storage/logs/laravel-YYYY-MM-DD.log`. Common causes: wrong DB credentials, empty `APP_KEY`, `storage` not writable by `www-data`. |
| *Permission denied* in the log | Run `sudo chown -R www-data:www-data /var/www/omniconnect-api/shared /var/www/omniconnect-api/current/`. |
| Old behaviour after a release | Run `php8.3 artisan optimize` again and `sudo systemctl restart omniconnect-queue omniconnect-reverb`. |

More fixes are in [Troubleshooting](doc:installation/troubleshooting).

## Related

:::cards
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) systemd units, cron line and Reverb behind Nginx.
- [Deploy the Platform & Website](doc:installation/frontend-hosting) Firebase Hosting or a Node.js server for the two Next.js apps.
- [Domains, Nginx & SSL](doc:installation/domains-ssl) DNS, Let's Encrypt and the URLs to update everywhere.
- [Updates, Backups & Monitoring](doc:installation/backups) new releases, database backups and health checks.
:::
