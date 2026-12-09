---
title: Requirements
description: The exact software versions, PHP extensions, server size and third-party accounts you need before installing the OmniConnect API, Customer Platform and Marketing Website.
---

Check this list before you start. The versions come from the package itself: `omniconnect-api/composer.json` and `composer.lock` for the API, and the `package.json` files of `omniconnect-front` and `omniconnect-website` for the two Next.js apps.

## API (Laravel)

| Requirement | Version | Notes |
|---|---|---|
| **PHP** | **8.2 or newer** (`"php": "^8.2"`) | **PHP 8.3 is recommended** for production; the included server files use `php8.3-fpm`. |
| **Composer** | 2.x | Installs the PHP dependencies from `composer.lock`. |
| **Laravel** | 12 (`laravel/framework ^12.0`, locked at 12.75) | Installed by Composer. |
| **Laravel Reverb** | `^1.14` | The websocket server, installed by Composer. |
| **Laravel Sanctum** | `^4.5` | API tokens, installed by Composer. |
| **MySQL** | **8.0** | Character set `utf8mb4`, collation `utf8mb4_unicode_ci` (the defaults in `config/database.php`). |
| **Web server** | Nginx (production) | Forwards PHP to PHP-FPM and proxies Reverb. Locally `php artisan serve` is enough. |
| **Process manager** | systemd and cron (production) | For the queue worker, Reverb and the scheduler. |

### PHP extensions

| Extension | Why |
|---|---|
| `pdo_mysql` | MySQL connection |
| `mbstring`, `ctype`, `tokenizer`, `iconv`, `filter`, `hash`, `pcre`, `session`, `json` | Required by Laravel and its dependencies |
| `openssl` | Encryption, signed webhooks, Web Push and APNs signing |
| `curl` | Calls to Meta, AI providers, payment gateways and connectors |
| `dom`, `xml` (libxml), `fileinfo` | Required by Laravel; file type detection for uploads |
| `zip` | Workspace backups and WhatsApp chat import (`ZipArchive`) |
| `gd` | Recommended: payment QR posters and generated template preview images (skipped when missing) |
| `bcmath`, `intl` | Recommended by the framework |

On Ubuntu with PHP 8.3 these come from packages such as `php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-gd php8.3-bcmath php8.3-intl`.

```bash title="Check your PHP"
php -v
php -m | grep -Ei "pdo_mysql|mbstring|openssl|curl|dom|fileinfo|zip|gd|bcmath|intl"
composer --version
```

## Customer Platform and Marketing Website (Next.js)

| Requirement | Version | Notes |
|---|---|---|
| **Node.js** | **20.9 or newer** (Next.js 16 requirement); **22 LTS recommended** | Both apps |
| **npm** | Comes with Node.js | `package-lock.json` is included in both apps |
| **Next.js** | 16.5.0 | With React 19.3.1, TypeScript 5 and Tailwind CSS 4.3.3 |
| **Firebase CLI** | Latest, only if you deploy to Firebase Hosting | Needs the web frameworks experiment and the **Blaze** plan. See [Deploy the Platform & Website](doc:installation/frontend-hosting). |

The Customer Platform also uses TanStack Query 5, zustand 5, framer-motion, React Flow (`@xyflow/react`) for the chatbot builder, Recharts for charts, `laravel-echo` with `pusher-js` for realtime, and react-hook-form with zod for forms. Everything is installed by `npm install`.

```bash title="Check your Node.js"
node -v    # v20.9.0 or newer
npm -v
```

## Server sizing

| Use | Suggested server |
|---|---|
| Pilot or small installation (a few workspaces) | **2 vCPU, 4 GB RAM, 40 GB SSD**, Ubuntu 22.04 or 24.04 LTS |
| Growing installation, larger campaigns | 4 vCPU, 8 GB RAM, or MySQL on its own server |
| Next.js apps on the same server (instead of Firebase Hosting) | Add about 1 GB RAM per app |

Campaign sending runs on the queue worker in chunks (`CAMPAIGN_CHUNK_SIZE`, default 70 recipients per chunk), so CPU and database speed matter more than raw RAM. You need **root or sudo** access to install packages, Nginx, systemd units and the cron line.

## Network

- A **domain** with DNS you control, for example `api.yourdomain.com`, `app.yourdomain.com` and `www.yourdomain.com`.
- **Ports 80 and 443** open on the API server for HTTPS and the Let's Encrypt challenge. Reverb listens only on `127.0.0.1` and is reached through Nginx, so no extra public port is needed.
- **Public HTTPS** for the API: Meta, Razorpay, Creem, Shopify and HubSpot only call webhooks over HTTPS.

## Accounts you need

| Account | Required? | Used for |
|---|---|---|
| **Meta for Developers** app with WhatsApp, and a **Meta Business** account | Required | Embedded Signup, the WhatsApp Cloud API and the webhook. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app). |
| **SMTP e-mail** | Required for real users | Sign-in and sign-up codes, two-step verification, password reset codes, invitations, reports. See [E-mail (SMTP)](doc:providers/email-smtp). |
| **AI provider** (Anthropic, or OpenAI / Google Gemini / another OpenAI-compatible API) | Optional | All AI features. See [AI Providers](doc:providers/ai). |
| **Razorpay** and/or **Creem** | Optional | Selling your subscriptions. Businesses connect their own accounts for commerce. See [Payments](doc:providers/payments). |
| **Google Cloud** OAuth client | Optional | Google Sheets integration and the optional Google sign-in button. See [Google Sign-In & Sheets](doc:providers/google). |
| **HubSpot** developer and **Shopify** Partner accounts | Optional | The HubSpot and Shopify integration apps. See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify). |
| **Apple Developer** account | Optional | The Sign in with Apple button (a Services ID). Facebook sign-in uses your Meta app. See [Environment Configuration](doc:installation/environment-configuration). |
| **Firebase** project on the Blaze plan | Optional | Hosting the two Next.js apps |
| **TURN** relay | Optional | Reliable browser calls behind strict networks. See [WhatsApp Business Calling](doc:providers/calling). |

Costs for each are on [Third-Party Service Costs](doc:admin/third-party-costs).

## For local development

Any Windows, macOS or Linux computer with PHP 8.2+, Composer, MySQL 8 and Node.js 20.9+ can run everything. Tools such as Laragon, Herd, XAMPP (with MySQL 8) or Homebrew packages are fine. A WhatsApp number is not needed to explore the platform locally; sending only works once a number is connected through a public HTTPS webhook.

## Related

:::cards
- [Localhost Setup](doc:installation/localhost-setup) Run everything on your computer.
- [Environment Configuration](doc:installation/environment-configuration) Every `.env` value explained.
- [Third-Party Service Costs](doc:admin/third-party-costs) What each external service costs.
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) Put the API online.
:::
