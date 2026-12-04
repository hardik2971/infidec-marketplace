---
title: Environment Configuration
description: Every VoxPilot setting in .env explained group by group, with its default and whether it is required: URLs, database, worker, secrets, demo mode, storage, SMTP, telephony, AI providers, Google, WhatsApp, payments, seed accounts, Docker and the Firebase proxy.
---

All server settings live in one file, `.env`, at the **project root** (the folder with `package.json` and `ecosystem.config.cjs`). The template is `.env.example`. The API, the worker and every `npm run db:*` command read it when they start. The rules for each value are in `apps/api/src/config.ts`.

:::warning Restart after every change
`.env` is read only at start-up. After you change it, restart **both** processes:

- server installed with the script: `vpm2 restart all` (or `source ~/.voxpilot/env` and then `pm2 restart all`);
- manual PM2 install: `pm2 restart all`;
- Docker: `docker compose -f infrastructure/docker/docker-compose.yml up -d`;
- local: stop `npm run dev` with <kbd>Ctrl</kbd> + <kbd>C</kbd> and start it again.
:::

## Create the file

```bash title="Terminal"
npm run setup
```

This copies `.env.example` to `.env`, fills `SESSION_SECRET`, `ENCRYPTION_KEY`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with strong random values and sets file mode `600`. You should see `✔ Created .env with freshly generated secrets.` If `.env` already exists, it is left untouched and you see `✔ .env already exists — leaving it untouched`.

:::danger `npm run setup -- --force` replaces the whole file
`--force` copies `.env.example` over your `.env` again and creates **new** secrets. Every setting you added (database, URLs, provider keys) is lost, every user is signed out, and stored provider keys can no longer be decrypted because `ENCRYPTION_KEY` changed. Only use it on a fresh install. Make a copy first: `cp .env .env.backup`.
:::

:::danger Keep `.env` private
Never commit `.env` or paste it into a ticket. Keep a copy, especially `ENCRYPTION_KEY`, in a password manager.
:::

:::tip `.env` or Super Admin?
Provider credentials (Twilio, Plivo, ElevenLabs, OpenAI, Google, WhatsApp, Stripe, PayPal, Razorpay) can be set here **or** in **Super Admin → Providers & Keys**, where they are encrypted with AES-256-GCM and can be health-checked and rotated without a restart. VoxPilot looks for a workspace account first, then a platform account, then `.env`. See [Providers & API Keys](doc:superadmin/providers).
:::

## How to read the tables

- **Required** means the server does not work correctly in production without it. **Optional** means the default is fine for most installs.
- **Default** is the value used when the line is missing or empty.
- Write every line as `KEY=value`, with **no spaces** around `=` and no quotes unless the value contains spaces.
- On/off values accept `true`, `1`, `yes` or `on`. Anything else means off.

## App and URLs

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `NODE_ENV` | Required in production | `development` | `development`, `production` or `test`. In `production` the API refuses to start with weak or missing secrets, turns demo logins and sandbox payments off by default, and refuses `db:reset`. |
| `APP_URL` | Required in production | `http://localhost:5173` | Public address of the web app, for example `https://your-domain.com`. Used in e-mail links and as the default CORS origin. |
| `API_URL` | Required in production | `http://localhost:4000` | Public address of the API. With `SERVE_WEB=true` it is the same as `APP_URL`. Also the base of the default Google OAuth redirect URI. |
| `PUBLIC_WEBHOOK_BASE_URL` | Required for real providers | Falls back to `API_URL` | Public **HTTPS** origin that Twilio, Plivo, payment gateways and Meta call back, for example `https://your-domain.com` (no trailing slash). Webhook signatures are checked against it, and the `wss://` media-stream address for realtime voice is built from it. |
| `API_PORT` | Optional | `4000` | Port the API listens on. The Ubuntu script picks the first free port from 4000 and writes it here. |
| `PORT` | Optional | Empty | Overrides `API_PORT` when set. The Docker image sets `PORT=4000`. |
| `CORS_ORIGINS` | Optional | Falls back to `APP_URL` | Comma-separated list of browser origins allowed to call the API, for example `https://your-domain.com,https://www.your-domain.com`. |
| `SERVE_WEB` | Required in production (`true`) | `false` | `true` makes the API serve the built web app (`apps/web/dist`) on the same port. Locally keep it `false`, because Vite serves the web app on port 5173. |
| `FIREBASE_PROXY_SECRET` | Only for Firebase Hosting | Empty | Only for the [Firebase Hosting](doc:installation/firebase-hosting) layout. A random value of **at least 32 characters**, the same as `VOXPILOT_PROXY_SECRET` in the proxy function. A shorter value stops the API at start-up with *Invalid environment configuration*. When set, all cookies are named `__session`. Not in `.env.example`; add it yourself. |
| `LOG_LEVEL` | Optional | `info` | Pino log level: `fatal`, `error`, `warn`, `info`, `debug` or `trace`. Secrets and tokens are redacted from logs. |

## Demo mode

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `DEMO_MODE` | Optional | On outside production, **off** when `NODE_ENV=production` | Shows the **Demo accounts** buttons on the web sign-in page and the mobile app sign-in screen. Tapping a button fills in the demo e-mail and password. |

What is shown:

| Setting | Web sign-in page | Mobile app sign-in screen |
|---|---|---|
| `DEMO_MODE` empty, `NODE_ENV=development` | Demo workspace owner **and** Super Admin | Demo workspace owner |
| `DEMO_MODE=true`, `NODE_ENV=production` (public demo site) | Demo workspace owner only | Demo workspace owner |
| `DEMO_MODE` empty or `false`, `NODE_ENV=production` | Nothing | Nothing |

The Super Admin login is **never** shown when `NODE_ENV=production`, even with `DEMO_MODE=true`. The buttons use `SEED_DEMO_EMAIL` / `SEED_DEMO_PASSWORD` and, outside production, `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD`.

:::danger Turn it off for a real platform
`DEMO_MODE=true` publishes a working login on your sign-in page. Anyone can open the demo workspace and use your provider credits. On a real customer platform, leave `DEMO_MODE` empty or set `DEMO_MODE=false`. See [Demo Mode & Demo Logins](doc:installation/demo-mode).
:::

## Database

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | Required in production | Empty | PostgreSQL connection string, for example `postgresql://voxpilot:password@127.0.0.1:5432/voxpilot`. **Empty** means the embedded PGlite database. A value starting with `pglite://` also uses PGlite, stored in the path after `pglite://`. |
| `PGLITE_DATA_DIR` | Optional | `./data/pglite` | Folder of the embedded database (local and demo only). Relative paths start at the project root. |
| `DB_POOL_MAX` | Optional | `10` | Maximum PostgreSQL connections **per process**. |

See [Database & Migrations](doc:installation/database).

## Worker

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `RUN_WORKER_IN_PROCESS` | Optional | `true` | Run the job worker inside the API process. In production set `false` and run `voxpilot-worker` separately (the PM2 file and the Ubuntu script do this). With PGlite the worker always runs in-process, whatever this says. |
| `WORKER_CONCURRENCY` | Optional | `4` | How many jobs one worker process runs in parallel. |

## Security

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `SESSION_SECRET` | Required in production | Insecure development value | Session signing secret. At least 32 characters in production. |
| `ENCRYPTION_KEY` | Required in production | Insecure development value | Encrypts stored provider credentials, webhook secrets and workspace bucket keys. **Keep it stable**: if it changes, every stored credential must be entered again. |
| `JWT_ACCESS_SECRET` | Required in production | Insecure development value | Signs the short-lived access tokens. At least 32 characters in production. |
| `JWT_REFRESH_SECRET` | Required in production | Insecure development value | Signs the refresh tokens. At least 32 characters in production. |
| `ACCESS_TOKEN_TTL_MIN` | Optional | `15` | Access token lifetime in minutes. |
| `REFRESH_TOKEN_TTL_DAYS` | Optional | `30` | Refresh token lifetime in days. |

`npm run setup` generates all four secrets. With `NODE_ENV=production` the API stops with *Refusing to start in production with weak/missing secrets* if one of them is missing, too short or still the development value. Changing the JWT or session secrets signs every user out. See [Security & Multi-Tenancy](doc:api/security).

## Private object storage

Recordings, knowledge uploads, KYC documents, branding files and import payloads are private files. By default they are stored on the server's disk; setting a bucket moves new files to S3-compatible storage.

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `STORAGE_DIR` | Optional | `./data/storage` | Local private folder, never served directly. Used when no bucket is configured. |
| `OBJECT_STORAGE_ENDPOINT` | Optional | Empty | Empty for AWS S3; otherwise the provider endpoint, for example `https://<account-id>.r2.cloudflarestorage.com`. |
| `OBJECT_STORAGE_REGION` | Optional | Empty | Bucket region, for example `us-east-1`; `auto` for Cloudflare R2. |
| `OBJECT_STORAGE_BUCKET` | For a bucket | Empty | Bucket name. |
| `OBJECT_STORAGE_ACCESS_KEY` | For a bucket | Empty | Access key. |
| `OBJECT_STORAGE_SECRET_KEY` | For a bucket | Empty | Secret key. |
| `OBJECT_STORAGE_PREFIX` | Optional | Empty | Key prefix inside the bucket, for example `voxpilot/`. |
| `OBJECT_STORAGE_FORCE_PATH_STYLE` | Optional | Empty | `true` for MinIO and most self-hosted endpoints (`https://host/bucket/key`). |
| `OBJECT_STORAGE_DOWNLOAD_MODE` | Optional | `proxy` | `proxy` streams files through the API after checking the signed link; `redirect` sends a short-lived presigned bucket URL. |
| `KNOWLEDGE_CRAWL_MAX_PAGES` | Optional | `500` | Platform cap on pages per website knowledge source (1–5000; one crawl never fetches more than 500). |

Bucket, access key and secret key are **all required** to switch to the bucket. Check the result in **Super Admin → Platform Settings → Storage**. See [Platform Settings & Storage](doc:superadmin/settings-storage).

## SMTP e-mail

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `MAIL_HOST` | Recommended | Empty in code (`smtp.gmail.com` in the template) | SMTP server. Empty means e-mails are not sent. |
| `MAIL_PORT` | Optional | `587` | SMTP port. Port `465` uses implicit TLS. |
| `MAIL_USERNAME` | With `MAIL_HOST` | Empty | SMTP user name. |
| `MAIL_PASSWORD` | With `MAIL_HOST` | Empty | SMTP password, or an app password for Gmail. |
| `MAIL_FROM_ADDRESS` | Recommended | `no-reply@voxpilot.local` | Sender address. Use an address on your own domain. |
| `MAIL_FROM_NAME` | Optional | `VoxPilot` | Sender name. Not in the template; add it to use your brand name. |
| `MAIL_SCHEME` | Not used | – | Present in the template; the API does not read it. |

The older names `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_EMAIL_FROM` and `SMTP_FROM_NAME` also work and win when both are set. Without an SMTP host, e-mails are logged and kept in the Super Admin outbox, and the link (verification, password reset, invitation) is written to the API log. See [Email (SMTP)](doc:superadmin/email-smtp).

## Telephony

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `TWILIO_ACCOUNT_SID` | For Twilio | Empty | Twilio Account SID (`AC...`). |
| `TWILIO_AUTH_TOKEN` | For Twilio | Empty | Twilio Auth Token. Also used to verify Twilio webhook signatures. |
| `TWILIO_DEFAULT_FROM_NUMBER` | Optional | Empty | Default Twilio caller ID in E.164, for example `+15551234567`. |
| `PLIVO_AUTH_ID` | For Plivo | Empty | Plivo Auth ID. |
| `PLIVO_AUTH_TOKEN` | For Plivo | Empty | Plivo Auth Token. |
| `CALL_SIMULATOR` | Optional | `true` | Use the call simulator when no telephony credentials exist. The Ubuntu script sets `false`. |
| `SIMULATOR_SPEED` | Optional | `1` | Speed multiplier for simulated calls. |

Plivo is also switched by the `plivo` feature flag in **Super Admin → Platform Settings → Feature flags** (off by default). See [Twilio](doc:providers/twilio) and [Plivo](doc:providers/plivo).

:::tip Remove the spaces in the `TWILIO_*` lines
In `.env.example` the three `TWILIO_*` lines are written as `TWILIO_ACCOUNT_SID = `, with spaces around `=`. Write them without spaces, for example `TWILIO_ACCOUNT_SID=AC...`, so the install and update scripts (which look for lines starting with `KEY=`) find them reliably.
:::

## AI providers

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `OPENAI_API_KEY` | Strongly recommended | Empty | OpenAI key (`sk-...`) for agent replies, post-call insights, embeddings and OpenAI Realtime. |
| `OPENAI_BASE_URL` | Optional | `https://api.openai.com/v1` | API base URL. Change it only for an OpenAI-compatible endpoint. |
| `OPENAI_EMBEDDING_MODEL` | Optional | `text-embedding-3-small` | Embedding model for the knowledge base. Changing it forces a full re-embed. |
| `OPENAI_PROJECT_ID` | For OpenAI SIP | Empty | OpenAI project ID (`proj_...`) for OpenAI Realtime over SIP (`sip:<project>@sip.api.openai.com`). |
| `OPENAI_SIP_WEBHOOK_SECRET` | For OpenAI SIP | Empty | Signing secret (`whsec_...`) of the OpenAI SIP webhook. |
| `ELEVENLABS_API_KEY` | Recommended | Empty | ElevenLabs key for the voice catalogue, text-to-speech, voice cloning and Conversational AI. Add several keys as a key pool in Super Admin. |

The default chat and summary model is set in **Super Admin → Platform Settings → AI models**, not in `.env`. See [OpenAI](doc:providers/openai) and [ElevenLabs](doc:providers/elevenlabs).

## Google Workspace

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `GOOGLE_CLIENT_ID` | For Google | Empty | OAuth 2.0 web client ID for Calendar two-way sync and Sheets. |
| `GOOGLE_CLIENT_SECRET` | For Google | Empty | OAuth client secret. |
| `GOOGLE_REDIRECT_URI` | Optional | `<API_URL>/api/v1/oauth/google/callback` | Override for the redirect URI. Not in the template. |

Register the redirect URI in Google Cloud Console exactly as VoxPilot uses it. See [Google Calendar & Sheets](doc:admin/google).

## WhatsApp (Meta)

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `WHATSAPP_VERIFY_TOKEN` | For Meta WhatsApp | Empty | Token Meta sends when you register the webhook. Choose any random string and enter the same value in Meta. |
| `META_APP_SECRET` | For Meta WhatsApp | Empty | Meta app secret, used to verify the `X-Hub-Signature-256` header. A workspace can also use its own app secret. |
| `WHATSAPP_configure_id` | Not used | – | Present in the template; the API does not read it. You can delete it. |

See [WhatsApp Messaging](doc:admin/whatsapp).

## Payments

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `STRIPE_SECRET_KEY` | For Stripe | Empty | Stripe secret key (`sk_test_...` or `sk_live_...`). |
| `STRIPE_WEBHOOK_SECRET` | For Stripe | Empty | Stripe webhook signing secret (`whsec_...`). |
| `PAYPAL_CLIENT_ID` | For PayPal | Empty | PayPal REST app client ID. |
| `PAYPAL_CLIENT_SECRET` | For PayPal | Empty | PayPal REST app secret. |
| `PAYPAL_ENV` | Optional | `sandbox` | `sandbox` or `live`. Any other value stops the API at start-up. |
| `PAYPAL_WEBHOOK_ID` | For PayPal | Empty | ID of the PayPal webhook, used to verify its signatures. |
| `RAZORPAY_KEY_ID` | For Razorpay | Empty | Razorpay key ID (`rzp_test_...` or `rzp_live_...`). |
| `RAZORPAY_KEY_SECRET` | For Razorpay | Empty | Razorpay key secret. |
| `RAZORPAY_WEBHOOK_SECRET` | For Razorpay | Empty | Secret you set on the Razorpay webhook. |
| `SANDBOX_PAYMENTS` | Optional | On outside production, off in production | Built-in test gateway (no real money). The Ubuntu script sets `false`. Never offer it to real customers. |

`STRIPE_PUBLISHABLE_KEY`, `STRIPE_CURRENCY`, `PAYPAL_CURRENCY` and `RAZORPAY_CURRENCY` appear in the template but are **not read** by the API: checkout uses the currency of the plan or credit package, and each gateway is offered only for currencies it supports. See [Payment Gateways](doc:superadmin/payment-gateways).

## Seed accounts

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `SEED_SUPERADMIN_EMAIL` | Required in production | `superadmin@voxpilot.test` | E-mail of the first Super Admin. |
| `SEED_SUPERADMIN_PASSWORD` | Required in production (until the first start) | `SuperAdmin@123` | Password of the first Super Admin. In production an empty value or the demo password is **refused** and no Super Admin is created. |
| `SEED_DEMO_EMAIL` | Optional | `demo@voxpilot.test` | Demo workspace owner, used by `npm run db:seed` and by the demo login buttons. |
| `SEED_DEMO_PASSWORD` | Optional | `Demo@1234` | Demo workspace owner password. |

The API creates the first Super Admin on start-up when none exists. After you have signed in and changed the password, delete `SEED_SUPERADMIN_PASSWORD` from `.env`. See [Super Admin & First Workspace](doc:installation/first-workspace).

## Docker Compose only

| Variable | Where | Required? | Default | Purpose |
|---|---|---|---|---|
| `POSTGRES_PASSWORD` | Your shell (`export POSTGRES_PASSWORD=...`) or a `.env` file next to the Compose file | Required | `change_me_in_production` | Password of the `voxpilot` database user in the `db` container. The Compose file builds `DATABASE_URL` from it. |

## Firebase proxy function only

These go in `infrastructure/firebase/functions/.env` (never commit it), not in the server's `.env`.

| Variable | Required? | Purpose |
|---|---|---|
| `VOXPILOT_API_ORIGIN` | Required | Your server address with no trailing slash, for example `https://api.your-domain.com`. |
| `VOXPILOT_PROXY_SECRET` | Required | The same value as `FIREBASE_PROXY_SECRET` on the server, at least 32 characters. |

See [Firebase Hosting (Optional)](doc:installation/firebase-hosting).

## A typical production `.env`

```bash title=".env"
NODE_ENV=production
APP_URL=https://your-domain.com
API_URL=https://your-domain.com
API_PORT=4000
PUBLIC_WEBHOOK_BASE_URL=https://your-domain.com
SERVE_WEB=true
DATABASE_URL=postgresql://voxpilot:<database-password>@127.0.0.1:5432/voxpilot
RUN_WORKER_IN_PROCESS=false
CALL_SIMULATOR=false
SANDBOX_PAYMENTS=false
DEMO_MODE=false
SEED_SUPERADMIN_EMAIL=admin@your-domain.com
SEED_SUPERADMIN_PASSWORD=<strong-password-delete-after-first-sign-in>
MAIL_HOST=smtp.your-mail-provider.com
MAIL_PORT=587
MAIL_USERNAME=<smtp-user>
MAIL_PASSWORD=<smtp-password>
MAIL_FROM_ADDRESS=no-reply@your-domain.com
MAIL_FROM_NAME=Your Brand
# SESSION_SECRET, ENCRYPTION_KEY, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET: generated by npm run setup
# Provider keys: here or in Super Admin → Providers & Keys
```

The Ubuntu script writes every line above for you except `DEMO_MODE` and the `MAIL_*` lines. A missing `DEMO_MODE` also means off in production; writing `DEMO_MODE=false` just makes it explicit. See [Ubuntu Server Deployment](doc:installation/ubuntu-server).

**Next:** [Database & Migrations →](doc:installation/database)
