---
title: Requirements
description: The exact software versions, PHP extensions, server size and third-party accounts you need before installing the OmniConnect API, Customer Platform and Marketing Website.
---

Check this list before you start. The versions come from the package itself: `api/composer.json` and `composer.lock` for the API, and the `package.json` files of `platform/` and `website/` for the two Next.js apps.

You can install OmniConnect and open every screen **without any third-party account**. Channels, payments and AI simply show that they are not connected until you add keys.

## API (Laravel)

| Requirement | Version | Notes |
|---|---|---|
| **PHP** | **8.2 or newer** (`"php": "^8.2"`) | **PHP 8.3 is recommended** for production; the included server templates use `php8.3-fpm`. |
| **Composer** | 2.x | Installs the PHP dependencies from `composer.lock`. |
| **Laravel** | 12 (`laravel/framework ^12.0`, locked at 12.77) | Installed by Composer. |
| **Laravel Reverb** | `^1.14` | The websocket server, installed by Composer. |
| **Laravel Sanctum** | `^4.5` | API tokens, installed by Composer. |
| **MySQL** | **8.0** | Character set `utf8mb4`, collation `utf8mb4_unicode_ci` (the defaults in `config/database.php`). The test suite uses SQLite in memory instead. |
| **Web server** | Nginx (production) | Forwards PHP to PHP-FPM and proxies Reverb. Locally `php artisan serve` is enough. |
| **Process manager** | systemd and cron (production) | For the queue worker, Reverb and the scheduler. |

### PHP extensions

| Extension | Why |
|---|---|
| `pdo_mysql` | MySQL connection |
| `mbstring`, `ctype`, `tokenizer`, `iconv`, `filter`, `hash`, `pcre`, `session`, `json` | Required by Laravel and its dependencies |
| `openssl` | Encryption, signed webhooks, Web Push and APNs signing, the e-mail channel |
| `curl` | Calls to Meta, AI providers, payment gateways, phone providers and connectors |
| `dom`, `xml` (libxml), `fileinfo` | Required by Laravel, the PDF invoice library and the e-mail channel; file type detection for uploads |
| `zip` | Workspace backups, WhatsApp chat import and the e-mail channel library |
| `zlib` | Reading PDF files added to the AI knowledge base |
| `gd` | Recommended: payment QR posters and generated template preview images (skipped when missing) |
| `bcmath`, `intl` | Recommended by the framework |

On Ubuntu with PHP 8.3 these come from packages such as `php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-gd php8.3-bcmath php8.3-intl`.

```bash title="Check your PHP"
php -v
php -m | grep -Ei "pdo_mysql|mbstring|openssl|curl|dom|fileinfo|zip|zlib|gd|bcmath|intl"
composer --version
```

## Customer Platform and Marketing Website (Next.js)

| Requirement | Version | Notes |
|---|---|---|
| **Node.js** | **22 LTS** (`"engines": { "node": "22" }` in both apps) | Next.js 16 itself needs 20.9 or newer, but the package is built and tested on Node.js 22 |
| **npm** | 10 or newer (comes with Node.js 22) | `package-lock.json` is included in both apps; use `npm ci` on servers |
| **Next.js** | 16.5.0 | With React 19.3.1, TypeScript 5 and Tailwind CSS 4.3.3 |
| **PM2** | Latest, only if you run the apps on your own server | The package includes `deployment/ecosystem.config.cjs`. See [Deploy the Platform & Website](doc:installation/frontend-hosting). |

The Customer Platform also uses TanStack Query 5, zustand 5, framer-motion, React Flow (`@xyflow/react`) for the chatbot builder, Recharts for charts, `laravel-echo` with `pusher-js` for realtime, and react-hook-form with zod for forms. Everything is installed by `npm install`.

```bash title="Check your Node.js"
node -v    # v22.x
npm -v
```

## Server sizing

| Use | Suggested server |
|---|---|
| Pilot or small installation (a few workspaces) | **2 vCPU, 4 GB RAM, 40 GB SSD**, Ubuntu 22.04 or 24.04 LTS |
| Growing installation, larger campaigns | 4 vCPU, 8 GB RAM, or MySQL on its own server |
| Next.js apps on the same server | Add about 1 GB RAM for the two apps (the PM2 file restarts them at 700 MB and 500 MB) |

Campaign sending runs on the queue worker in chunks (`CAMPAIGN_CHUNK_SIZE`, default 70 recipients per chunk), so CPU and database speed matter more than raw RAM. You need **root or sudo** access to install packages, Nginx, systemd units and the cron file.

## Network

- A **domain** with DNS you control, for example `api.your-domain.com`, `app.your-domain.com` and `your-domain.com`.
- **Ports 80 and 443** open for HTTPS and the Let's Encrypt challenge. Reverb listens only on `127.0.0.1` and is reached through Nginx, so no extra public port is needed.
- **Public HTTPS** for the API: Meta, Telegram, Twilio, Exotel, Razorpay, Creem, Shopify, WooCommerce and HubSpot only call webhooks over a public address.

## Accounts you may need

Every account below is optional for a first look. You add them when you go live.

| Account | Needed for | Set up |
|---|---|---|
| **Meta for Developers** app and a **Meta Business** account | WhatsApp (Embedded Signup, Cloud API, webhook); Messenger, Instagram, comment-to-DM, social posts and Meta ads | [Meta App & WhatsApp Cloud API](doc:providers/meta-app) |
| **SMTP e-mail** | Sign-in and sign-up codes, two-step verification, password reset codes, invitations, reports, support ticket notices | [E-mail (SMTP)](doc:providers/email-smtp) |
| **AI provider** (OpenAI, Anthropic, Google Gemini or another OpenAI-compatible API) | All AI features (workspaces can also bring their own key) | [AI Providers](doc:providers/ai) |
| **Razorpay** and/or **Creem** | Selling your subscriptions. Businesses connect their own accounts for commerce. | [Payments](doc:providers/payments) |
| **Google Cloud** OAuth client | Google Sheets, Google Calendar and the Google sign-in button | [Google Sign-In & Sheets](doc:providers/google) |
| **HubSpot** developer, **Shopify** Partner, **Salesforce** and **Zoho** apps | The CRM and store integrations. WooCommerce needs no app. | [HubSpot & Shopify Apps](doc:providers/hubspot-shopify), [Integrations](doc:admin/integrations) |
| **Apple Developer** account | The Sign in with Apple button; iOS push for your own app | [Environment Configuration](doc:installation/environment-configuration) |
| **TURN** relay | Reliable browser WhatsApp calls behind strict networks | [WhatsApp Business Calling](doc:providers/calling) |

Telegram bots, Twilio and Exotel accounts and e-mail mailboxes are entered by **each workspace** in the platform; you need nothing in your own `.env` for them. See [Telegram & SMS](doc:providers/telegram-sms) and [Twilio & Exotel](doc:providers/twilio-exotel).

Costs for each are on [Third-Party Service Costs](doc:admin/third-party-costs).

## For local development

Any Windows, macOS or Linux computer with PHP 8.2+, Composer, MySQL 8 and Node.js 22 can run everything. Tools such as Laragon, Herd, XAMPP (with MySQL 8) or Homebrew packages are fine. No WhatsApp number is needed to explore the platform locally, and the sample-data command fills a demo workspace for you ([Sample Data & Demo Reset](doc:installation/sample-data)). Sending only works once a channel is connected through a public HTTPS webhook.

## Related

:::cards
- [Localhost Setup](doc:installation/localhost-setup) Run everything on your computer.
- [Environment Configuration](doc:installation/environment-configuration) Every `.env` value explained.
- [Third-Party Service Costs](doc:admin/third-party-costs) What each external service costs.
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) Put the API online.
:::
