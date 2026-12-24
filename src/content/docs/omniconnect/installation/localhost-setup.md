---
title: Localhost Setup
description: Run the complete OmniConnect stack on your own computer, step by step: the Laravel API, queue worker, scheduler, Reverb websockets and both Next.js apps.
---

This page runs the whole of OmniConnect on your computer: the **API** with its queue worker, scheduler and Reverb, the **Customer Platform** and the **Marketing Website**. It is the quickest way to try your copy, make changes and check them before you deploy.

You need PHP 8.2+ with the required extensions, Composer 2, MySQL 8 and Node.js 22 (see [Requirements](doc:installation/requirements)). The commands work on Windows (PowerShell or Git Bash), macOS and Linux.

## What you will have at the end

| Piece | Address | Started with |
|---|---|---|
| API | `http://localhost:8000/api/v1` | `php artisan serve --port=8000` |
| Queue worker | — | `php artisan queue:work` |
| Scheduler | — | `php artisan schedule:work` |
| Reverb websockets | `ws://localhost:8080` | `php artisan reverb:start` |
| Customer Platform | `http://localhost:3001` | `npm run dev` in `platform` |
| Marketing Website | `http://localhost:3000` | `npm run dev` in `website` |

You will keep **six terminals** open, one per process.

## Set up the API

:::steps
### Create the database
In MySQL 8, create an empty database and a user for it:

```sql title="MySQL"
CREATE DATABASE omniconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'omniconnect'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT ALL PRIVILEGES ON omniconnect.* TO 'omniconnect'@'localhost';
FLUSH PRIVILEGES;
```

More detail: [Database, Migrations & Seeders](doc:installation/database).

### Install the PHP dependencies
```bash title="Terminal"
cd api
composer install
```

### Create the .env file
```bash title="api"
cp .env.example .env
php artisan key:generate
```

`key:generate` writes a random `APP_KEY` into `.env`. Keep it: it encrypts stored secrets such as connected payment keys, and changing it later makes them unreadable.

### Point .env at your database
Open `api/.env` and set the database lines. The template already uses port **3306**; change the database name, user and password to the ones you just created:

```ini title="api/.env"
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=omniconnect
DB_USERNAME=omniconnect
DB_PASSWORD=choose-a-strong-password
```

### Give Reverb its keys
Reverb needs an app ID, key and secret. Any random values work. Generate them with PHP:

```bash title="api"
php -r "echo bin2hex(random_bytes(8)), PHP_EOL, bin2hex(random_bytes(16)), PHP_EOL, bin2hex(random_bytes(32)), PHP_EOL;"
```

Put the three lines into `.env` as the ID, key and secret. Leave the host, port and scheme as they are for local use:

```ini title="api/.env"
REVERB_APP_ID=<first value>
REVERB_APP_KEY=<second value>
REVERB_APP_SECRET=<third value>
REVERB_HOST="localhost"
REVERB_PORT=8080
REVERB_SCHEME=http
```

You will copy `REVERB_APP_KEY` into the platform's `.env.local` later.

### Check the URLs
The defaults already match the local addresses, so you normally change nothing:

```ini title="api/.env"
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3001
WEBSITE_URL=http://localhost:3000
SANCTUM_STATEFUL_DOMAINS=localhost:3001
```

`FRONTEND_URL` and `WEBSITE_URL` are the only browser origins the API accepts (CORS). If you open the platform on another address, change them to match.

### Migrate and seed
```bash title="api"
php artisan migrate --seed
php artisan storage:link
```

`migrate --seed` creates every table and loads the reference data: the WhatsApp template library, the subscription plans, feature flags, chatbot starter templates and the built-in automation rules. You should see `Template catalog: 76 entries.` near the end. `storage:link` makes uploaded media reachable at `http://localhost:8000/storage/…`.
:::

## Start the API processes

Open **four terminals** in `api` and run one command in each:

```bash title="Terminal 1: API"
php artisan serve --port=8000
```

```bash title="Terminal 2: queue worker (campaigns, webhooks, reports)"
php artisan queue:work
```

```bash title="Terminal 3: scheduler"
php artisan schedule:work
```

```bash title="Terminal 4: websockets"
php artisan reverb:start
```

Check the API is up:

```bash title="Terminal"
curl http://localhost:8000/api/v1/health
```

You should see `{"success":true,"message":"OK","data":{"status":"ok"}}`.

:::warning Restart the worker after code or .env changes
`queue:work` and `reverb:start` load the code and `.env` once when they start. After you edit PHP files or `.env`, stop them with <kbd>Ctrl</kbd> + <kbd>C</kbd> and start them again. If you changed `.env` and ever ran `php artisan config:cache`, run `php artisan config:clear` first.
:::

## Start the Customer Platform

:::steps
### Install and create .env.local
```bash title="Terminal 5"
cd platform
npm install
cp .env.example .env.local
```

### Fill in .env.local
The defaults point at the local API. Add the Reverb key so realtime works:

```ini title="platform/.env.local"
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_REVERB_APP_KEY=<same value as REVERB_APP_KEY in the API .env>
NEXT_PUBLIC_REVERB_HOST=localhost
NEXT_PUBLIC_REVERB_PORT=8080
NEXT_PUBLIC_REVERB_SCHEME=http
NEXT_PUBLIC_WEBSITE_URL=http://localhost:3000
```

Leave `NEXT_PUBLIC_REVERB_APP_KEY` empty to run without realtime. The other variables (Meta Embedded Signup, Google/Facebook/Apple sign-in, VAPID, TURN, demo login) are optional; see [Environment Configuration](doc:installation/environment-configuration).

### Run it
```bash title="Terminal 5"
npm run dev
```

Open `http://localhost:3001`. You are sent to the sign-in page.
:::

## Start the Marketing Website

```bash title="Terminal 6"
cd website
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The defaults (`NEXT_PUBLIC_SITE_URL=http://localhost:3000`, `NEXT_PUBLIC_APP_URL=http://localhost:3001`) already link **Log in** and **Start free trial** to your local platform.

## Create your first workspace

:::steps
### Sign up
On `http://localhost:3001`, click through to **Create your workspace** (or open `http://localhost:3001/signup`). Fill in **Your name**, **Business name**, **Work email**, **Phone (optional)** and a **Password** of at least 8 characters with an uppercase letter and a number. The workspace starts with a 14-day trial.

With `MAIL_MAILER=log` there is no e-mail code step, so **Create workspace** creates the account straight away. With a real mailer (or `SIGNUP_EMAIL_OTP=true`) the button reads **Continue** and asks for the 6-digit **Verification code** sent to the work e-mail first.

### Finish onboarding
The onboarding wizard opens: **Connect WhatsApp**, **Business profile** and **Invite your team**. Use **Skip for now** or **I'll connect later** to come back to them later.

### Explore
Every module opens. Sending messages, campaigns and calls needs a connected WhatsApp number, which in turn needs a public HTTPS webhook; do that on your server. See [Create Your First Workspace](doc:installation/first-workspace).
:::

:::tip Reading e-mails locally
With `MAIL_MAILER=log` (the default) nothing is sent. E-mails such as sign-in codes and invitations are written to `api/storage/logs/laravel.log`, so you can copy codes from there. Set real SMTP values to send them. See [E-mail (SMTP)](doc:providers/email-smtp).
:::

:::tip A local demo with sample data
Run `php artisan omniconnect:demo-account` to create the `demo@omniconnect.test` / `Demo@12345` login with the workspace **Lumen Living**, then `php artisan omniconnect:demo-data` to fill it with fictitious contacts, chats, campaigns, chatbots, deals, orders and bookings. To show the click-to-fill card, set `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` in the platform's `.env.local` and restart `npm run dev`. See [Sample Data & Demo Reset](doc:installation/sample-data) and [Demo Account](doc:installation/demo-account).
:::

## Common local problems

| Symptom | Fix |
|---|---|
| `SQLSTATE[HY000] [2002]` or *Connection refused* on migrate | MySQL is not running, or `DB_HOST` / `DB_PORT` are wrong. Local MySQL normally uses `3306`. |
| `Access denied for user` | Check `DB_USERNAME` / `DB_PASSWORD` and that the user has rights on the database. |
| Browser shows a CORS error | The platform address does not match `FRONTEND_URL` exactly (scheme, host and port). |
| New messages and badges only update on reload | Reverb is not running, or `NEXT_PUBLIC_REVERB_APP_KEY` does not match `REVERB_APP_KEY`. Restart `npm run dev` after changing `.env.local`. |
| Campaigns stay *queued*, reports never arrive | The queue worker is not running. |
| Scheduled campaigns never start | The scheduler (`schedule:work`) is not running. |
| Uploaded images do not load | Run `php artisan storage:link`. |
| No AI buttons anywhere | No AI provider is configured, so the platform hides AI. Add an AI key to the API `.env`, restart, and reload the page. See [AI Providers](doc:providers/ai). |

More in [Troubleshooting](doc:installation/troubleshooting).

## Related

:::cards
- [Environment Configuration](doc:installation/environment-configuration) Every variable in the three `.env` files.
- [Database, Migrations & Seeders](doc:installation/database) What the migrations and seeders create.
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) Move from localhost to a server.
- [Create Your First Workspace](doc:installation/first-workspace) Sign up and connect WhatsApp.
:::
