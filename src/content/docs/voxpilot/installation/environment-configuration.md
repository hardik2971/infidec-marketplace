---
title: Environment Configuration
description: Every VoxPilot setting in .env explained group by group: URLs, database, worker, secrets, storage, SMTP, telephony, AI providers, Google, WhatsApp, payments and seed accounts.
---

All server settings live in one file, `.env`, at the **project root**. The template is `.env.example`. Both the API and the worker read it at start-up, so **restart both** after any change (`vpm2 restart all` on a server installed with the script).

```bash title="Terminal"
npm run setup             # creates .env from .env.example with strong random secrets
npm run setup -- --force  # regenerates the secrets (signs every user out)
```

:::danger Keep `.env` private
Never commit `.env` or paste it into a ticket. `npm run setup` and the Ubuntu script create it with file mode `600`. Keep a copy, especially `ENCRYPTION_KEY`, in a password manager.
:::

:::tip `.env` or Super Admin?
Provider credentials (Twilio, Plivo, ElevenLabs, OpenAI, Google, WhatsApp, Stripe, PayPal, Razorpay) can be set here **or** in **Super Admin → Providers & Keys**, where they are encrypted with AES-256-GCM and can be health-checked and rotated. VoxPilot looks for a workspace account first, then a platform account, then `.env`. See [Providers & API Keys](doc:superadmin/providers).
:::

## App and URLs

| Variable | Default | Purpose |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `production` or `test`. In `production` the API refuses to start with weak or missing secrets, hides the demo buttons and turns sandbox payments off by default. |
| `APP_URL` | `http://localhost:5173` | Public address of the web app. Used in e-mail links and as the default CORS origin. |
| `API_URL` | `http://localhost:4000` | Public address of the API. Also the base of the default Google OAuth redirect URI. |
| `API_PORT` | `4000` | Port the API listens on. `PORT` overrides it when set (Docker uses `PORT=4000`). |
| `PUBLIC_WEBHOOK_BASE_URL` | Falls back to `API_URL` | Public **HTTPS** origin that Twilio, Plivo, payment gateways and Meta call back, for example `https://your-domain.com`. Webhook signatures are checked against it, and the `wss://` media-stream address for realtime voice is derived from it. |
| `CORS_ORIGINS` | Falls back to `APP_URL` | Comma-separated list of browser origins allowed to call the API. |
| `SERVE_WEB` | `false` | `true` makes the API serve the built web app (`apps/web/dist`) on the same port. Always `true` in production. |
| `FIREBASE_PROXY_SECRET` | Empty | Only for the [Firebase Hosting](doc:installation/firebase-hosting) layout. A random value of at least 32 characters, shared with the proxy function. Not in `.env.example`; add it yourself. |
| `LOG_LEVEL` | `info` | Pino log level. Secrets and tokens are redacted from logs. |

## Database

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | Empty | PostgreSQL connection string, for example `postgresql://voxpilot:password@127.0.0.1:5432/voxpilot`. **Empty** means the embedded PGlite database. |
| `PGLITE_DATA_DIR` | `./data/pglite` | Folder of the embedded database (local and demo only). |
| `DB_POOL_MAX` | `10` | Maximum PostgreSQL connections per process. |

See [Database & Migrations](doc:installation/database).

## Worker

| Variable | Default | Purpose |
|---|---|---|
| `RUN_WORKER_IN_PROCESS` | `true` | Run the job worker inside the API process. Set `false` in production and run `voxpilot-worker` separately. With PGlite the worker always runs in-process. |
| `WORKER_CONCURRENCY` | `4` | How many jobs one worker process handles in parallel. |

## Security

| Variable | Purpose |
|---|---|
| `SESSION_SECRET` | Session signing secret. At least 32 characters in production. |
| `ENCRYPTION_KEY` | Encrypts stored provider credentials, webhook secrets and workspace bucket keys. **Keep it stable**: if it changes, every stored credential must be entered again. |
| `JWT_ACCESS_SECRET` | Signs the short-lived access tokens. At least 32 characters in production. |
| `JWT_REFRESH_SECRET` | Signs the refresh tokens. At least 32 characters in production. |
| `ACCESS_TOKEN_TTL_MIN` | Access token lifetime in minutes (default `15`). |
| `REFRESH_TOKEN_TTL_DAYS` | Refresh token lifetime in days (default `30`). |

`npm run setup` generates all four secrets. Changing the JWT or session secrets signs every user out. See [Security & Multi-Tenancy](doc:api/security).

## Private object storage

Recordings, knowledge uploads, KYC documents, branding files and import payloads are private files. By default they are stored on the server's disk; setting a bucket moves new files to S3-compatible storage.

| Variable | Default | Purpose |
|---|---|---|
| `STORAGE_DIR` | `./data/storage` | Local private folder, never served directly. Used when no bucket is configured. |
| `OBJECT_STORAGE_ENDPOINT` | Empty | Empty for AWS S3; otherwise the provider endpoint, for example `https://<account-id>.r2.cloudflarestorage.com`. |
| `OBJECT_STORAGE_REGION` | Empty | Bucket region, for example `eu-west-1`; `auto` for Cloudflare R2. |
| `OBJECT_STORAGE_BUCKET` | Empty | Bucket name. |
| `OBJECT_STORAGE_ACCESS_KEY` | Empty | Access key. |
| `OBJECT_STORAGE_SECRET_KEY` | Empty | Secret key. |
| `OBJECT_STORAGE_PREFIX` | Empty | Optional key prefix inside the bucket, for example `voxpilot/`. |
| `OBJECT_STORAGE_FORCE_PATH_STYLE` | Empty | `true` for MinIO, Cloudflare R2 and most self-hosted endpoints. |
| `OBJECT_STORAGE_DOWNLOAD_MODE` | `proxy` | `proxy` streams files through the API; `redirect` sends a short-lived presigned bucket URL. |
| `KNOWLEDGE_CRAWL_MAX_PAGES` | `500` | Platform cap on pages per website knowledge source (the API never crawls more than 500 at once). |

Bucket, access key and secret key are **all required** to switch to the bucket. Check the result in **Super Admin → Platform Settings → Storage**. See [Platform Settings & Storage](doc:superadmin/settings-storage).

## SMTP e-mail

| Variable | Default | Purpose |
|---|---|---|
| `MAIL_HOST` | `smtp.gmail.com` | SMTP server. Leave empty to disable sending. |
| `MAIL_PORT` | `587` | SMTP port. Port `465` uses implicit TLS. |
| `MAIL_USERNAME` | Empty | SMTP user name. |
| `MAIL_PASSWORD` | Empty | SMTP password or app password. |
| `MAIL_FROM_ADDRESS` | `no-reply@your-domain.com` | Sender address. |
| `MAIL_FROM_NAME` | `VoxPilot` | Sender name (not in the template; add it if you need a different name). |
| `MAIL_SCHEME` | `smtp` | Present in the template; the API does not read it. |

The older names `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_EMAIL_FROM` and `SMTP_FROM_NAME` also work and win when both are set. Without an SMTP host, e-mails are logged and kept in the Super Admin outbox. See [Email (SMTP)](doc:superadmin/email-smtp).

## Telephony

| Variable | Default | Purpose |
|---|---|---|
| `TWILIO_ACCOUNT_SID` | Empty | Twilio Account SID (`AC...`). |
| `TWILIO_AUTH_TOKEN` | Empty | Twilio Auth Token. Also used to verify Twilio webhook signatures. |
| `TWILIO_DEFAULT_FROM_NUMBER` | Empty | Default Twilio caller ID in E.164, for example `+15551234567`. |
| `PLIVO_AUTH_ID` | Empty | Plivo Auth ID. |
| `PLIVO_AUTH_TOKEN` | Empty | Plivo Auth Token. |
| `CALL_SIMULATOR` | `true` | Use the call simulator when no telephony credentials exist. The Ubuntu script sets `false`. |
| `SIMULATOR_SPEED` | `1` | Speed multiplier for simulated calls. |

Plivo is also switched by the `plivo` feature flag in **Super Admin → Platform Settings → Feature flags** (off by default). See [Twilio](doc:providers/twilio) and [Plivo](doc:providers/plivo).

:::tip Write `KEY=value` without spaces
In `.env.example` the three `TWILIO_*` lines are written as `TWILIO_ACCOUNT_SID = `, with spaces around `=`. Write them without spaces, for example `TWILIO_ACCOUNT_SID=AC...`, so the install and update scripts (which look for lines starting with `KEY=`) and tools such as `grep` find them reliably.
:::

## AI providers

| Variable | Default | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | Empty | OpenAI key (`sk-...`) for agent replies, post-call insights, embeddings and OpenAI Realtime. |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | API base URL. Change it only for an OpenAI-compatible endpoint. |
| `OPENAI_EMBEDDING_MODEL` | `text-embedding-3-small` | Embedding model for the knowledge base. Changing it forces a full re-embed. |
| `OPENAI_PROJECT_ID` | Empty | OpenAI project ID (`proj_...`) for OpenAI Realtime over SIP (`sip:<project>@sip.api.openai.com`). Optional. |
| `OPENAI_SIP_WEBHOOK_SECRET` | Empty | Signing secret (`whsec_...`) of the OpenAI SIP webhook. Optional. |
| `ELEVENLABS_API_KEY` | Empty | ElevenLabs key for the voice catalogue, text-to-speech, voice cloning and Conversational AI. Add several keys as a key pool in Super Admin. |

The default chat and summary model (`gpt-4o-mini`) is set in **Super Admin → Platform Settings → AI models**, not in `.env`. See [OpenAI](doc:providers/openai) and [ElevenLabs](doc:providers/elevenlabs).

## Google Workspace

| Variable | Purpose |
|---|---|
| `GOOGLE_CLIENT_ID` | OAuth 2.0 web client ID for Calendar two-way sync and Sheets. |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret. |
| `GOOGLE_REDIRECT_URI` | Optional. Defaults to `<API_URL>/api/v1/oauth/google/callback`. Not in the template. |

Register the redirect URI in Google Cloud Console exactly as VoxPilot uses it. See [Google Calendar & Sheets](doc:admin/google).

## WhatsApp (Meta)

| Variable | Purpose |
|---|---|
| `WHATSAPP_VERIFY_TOKEN` | Token Meta sends when you register the webhook. Choose any random string and enter the same value in Meta. |
| `META_APP_SECRET` | Meta app secret, used to verify the `X-Hub-Signature-256` header. A workspace can also use its own app secret. |
| `WHATSAPP_configure_id` | Present in the template; the API does not read it. |

See [WhatsApp Messaging](doc:admin/whatsapp).

## Payments

| Variable | Default | Purpose |
|---|---|---|
| `STRIPE_SECRET_KEY` | Empty | Stripe secret key (`sk_test_...` or `sk_live_...`). |
| `STRIPE_WEBHOOK_SECRET` | Empty | Stripe webhook signing secret (`whsec_...`). |
| `PAYPAL_CLIENT_ID` | Empty | PayPal REST app client ID. |
| `PAYPAL_CLIENT_SECRET` | Empty | PayPal REST app secret. |
| `PAYPAL_ENV` | `sandbox` | `sandbox` or `live`. |
| `PAYPAL_WEBHOOK_ID` | Empty | ID of the PayPal webhook, used to verify its signatures. |
| `RAZORPAY_KEY_ID` | Empty | Razorpay key ID (`rzp_test_...` or `rzp_live_...`). |
| `RAZORPAY_KEY_SECRET` | Empty | Razorpay key secret. |
| `RAZORPAY_WEBHOOK_SECRET` | Empty | Secret you set on the Razorpay webhook. |
| `SANDBOX_PAYMENTS` | On outside production | Built-in test gateway (no real money). The Ubuntu script sets `false`. |

`STRIPE_PUBLISHABLE_KEY`, `STRIPE_CURRENCY`, `PAYPAL_CURRENCY` and `RAZORPAY_CURRENCY` appear in the template but are not read by the API: checkout uses the **currency of the plan or credit package**, and each gateway is offered only for currencies it supports. See [Payment Gateways](doc:superadmin/payment-gateways).

## Seed accounts

| Variable | Default | Purpose |
|---|---|---|
| `SEED_SUPERADMIN_EMAIL` | `superadmin@voxpilot.test` | E-mail of the first Super Admin. |
| `SEED_SUPERADMIN_PASSWORD` | `SuperAdmin@123` | Password of the first Super Admin. In production the demo password is **refused** and no Super Admin is created. |
| `SEED_DEMO_EMAIL` | `demo@voxpilot.test` | Demo workspace owner (`npm run db:seed` only). |
| `SEED_DEMO_PASSWORD` | `Demo@1234` | Demo workspace owner password. |

The API creates the first Super Admin on start-up when none exists. After you have signed in and changed the password, delete `SEED_SUPERADMIN_PASSWORD` from `.env`. See [Super Admin & First Workspace](doc:installation/first-workspace).

## A typical production `.env`

```bash title=".env"
NODE_ENV=production
APP_URL=https://your-domain.com
API_URL=https://your-domain.com
API_PORT=4000
PUBLIC_WEBHOOK_BASE_URL=https://your-domain.com
SERVE_WEB=true
DATABASE_URL=postgresql://voxpilot:<password>@127.0.0.1:5432/voxpilot
RUN_WORKER_IN_PROCESS=false
CALL_SIMULATOR=false
SANDBOX_PAYMENTS=false
# secrets generated by npm run setup
# providers: here or in Super Admin → Providers & Keys
```

The Ubuntu script writes all of these lines for you. See [Ubuntu Server Deployment](doc:installation/ubuntu-server).

**Next:** [Database & Migrations →](doc:installation/database)
