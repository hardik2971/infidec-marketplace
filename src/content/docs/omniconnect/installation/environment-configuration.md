---
title: Environment Configuration
description: Every OmniConnect environment variable explained group by group, with defaults: the API .env, the Customer Platform .env.local and the Marketing Website .env.local.
---

OmniConnect has three environment files, one per app. Each app ships a `.env.example` template that you copy and fill in:

| App | Template | Your file | Read by |
|---|---|---|---|
| **API** | `omniconnect-api/.env.example` | `omniconnect-api/.env` | The API, the queue worker, the scheduler, Reverb and every `php artisan` command |
| **Customer Platform** | `omniconnect-front/.env.example` | `.env.local` locally, `.env.production.local` for a production build | `npm run dev` / `npm run build` |
| **Marketing Website** | `omniconnect-website/.env.example` | `.env.local` locally, `.env.production.local` for a production build | `npm run dev` / `npm run build` |

The meaning and default of each API variable come from the files in `omniconnect-api/config/`, mostly `config/services.php`.

:::danger Keep every .env file private
Never commit `.env`, `.env.local` or `.env.production.local`, and never paste them into a ticket. Keep a copy of the API `APP_KEY` in a password manager: it encrypts stored secrets (connected payment, Google, HubSpot and webhook credentials), and a new key makes them unreadable.
:::

:::warning Apply changes
- **API**: `.env` is read when each process starts. After a change, restart the queue worker and Reverb, reload PHP-FPM, and if you use `php artisan optimize` or `config:cache` in production, run it again.
- **Next.js apps**: every `NEXT_PUBLIC_*` value is **built into** the JavaScript. Change it, then rebuild (`npm run build`) or restart `npm run dev`. When a changed value does not show up, delete the `.next` folder and build again.
:::

## How to read the tables

- **Default** is the value used when the line is missing or empty. "—" means there is no default and the feature stays off until you set it.
- Write every line as `KEY=value` with no spaces around `=`. Quote values that contain spaces.
- Empty optional values switch the matching feature off; OmniConnect keeps working without it.

## API: application

| Variable | Default | Purpose |
|---|---|---|
| `APP_NAME` | `OmniConnect` (template) | Name used by Laravel, for example as the e-mail sender name via `MAIL_FROM_NAME="${APP_NAME}"`. |
| `APP_ENV` | `local` (template) | Use `production` on a server. |
| `APP_KEY` | — | Encryption key. Create it with `php artisan key:generate`. **Required.** |
| `APP_DEBUG` | `true` (template) | Shows detailed errors. **Must be `false` in production**; then API errors return *Something went wrong. Please try again.* |
| `APP_URL` | `http://localhost:8000` | Public address of the API, without `/api/v1`, for example `https://api.yourdomain.com`. Used for public file URLs (`/storage/…`), tracked links and the default callback URLs of Google, HubSpot and Shopify. |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE`, `APP_FAKER_LOCALE` | `en`, `en`, `en_US` | Laravel locale settings. Leave as they are. |
| `APP_MAINTENANCE_DRIVER` | `file` | Where `php artisan down` stores maintenance mode. |
| `PHP_CLI_SERVER_WORKERS` | (commented) | Optional number of workers for `php artisan serve` locally. |
| `BCRYPT_ROUNDS` | `12` | Password hashing cost. |
| `LOG_CHANNEL`, `LOG_STACK` | `stack`, `single` | Logs go to `storage/logs/laravel.log`. Use `LOG_STACK=daily` for one file per day. |
| `LOG_LEVEL` | `debug` (template) | Use `warning` or `error` in production. |
| `LOG_DEPRECATIONS_CHANNEL` | `null` | Leave as it is. |

## API: database

| Variable | Default | Purpose |
|---|---|---|
| `DB_CONNECTION` | `mysql` | Keep `mysql`. OmniConnect targets **MySQL 8**. |
| `DB_HOST` | `127.0.0.1` | MySQL host. On a server with local MySQL keep `127.0.0.1`. |
| `DB_PORT` | `3306` | MySQL port. Change it only if your MySQL server listens on another port. |
| `DB_DATABASE` | — | Database name, for example `omniconnect`. |
| `DB_USERNAME` | `root` (template) | Use a dedicated user, not `root`. |
| `DB_PASSWORD` | — | That user's password. Quote it if it contains `#` or spaces. |

Charset and collation are `utf8mb4` / `utf8mb4_unicode_ci` by default (`DB_CHARSET`, `DB_COLLATION`). See [Database, Migrations & Seeders](doc:installation/database).

## API: sessions, cache, queue and storage

| Variable | Default | Purpose |
|---|---|---|
| `SESSION_DRIVER` | `database` | Sessions table. The platform itself authenticates with bearer tokens. |
| `SESSION_LIFETIME` | `120` | Minutes. |
| `SESSION_ENCRYPT`, `SESSION_PATH`, `SESSION_DOMAIN` | `false`, `/`, `null` | Leave as they are. |
| `SESSION_SECURE_COOKIE` | (not in template) | Set `true` in production over HTTPS. |
| `BROADCAST_CONNECTION` | `reverb` | Realtime events go to Reverb. Set `null` to switch realtime off. |
| `QUEUE_CONNECTION` | `database` | Jobs are stored in the `jobs` table and run by `php artisan queue:work`. Keep `database`. |
| `CACHE_STORE` | `database` | Cache in the `cache` table. |
| `FILESYSTEM_DISK` | `local` | Default disk. Uploaded media are stored on the `public` disk in `storage/app/public`, served at `{APP_URL}/storage` after `php artisan storage:link`. |
| `MEMCACHED_HOST`, `REDIS_*` | — | Not used by the default setup. |
| `AWS_*` | — | Only needed if you switch a disk or the mailer to Amazon S3 / SES yourself. |
| `VITE_*` | — | Laravel template leftovers; the API has no front end of its own. Ignore. |

## API: e-mail

| Variable | Default | Purpose |
|---|---|---|
| `MAIL_MAILER` | `log` | `log` writes e-mails to `storage/logs/laravel.log` instead of sending them. Use `smtp` in production. |
| `MAIL_SCHEME` | `null` | `smtps` for implicit TLS (port 465); leave empty for STARTTLS (port 587). |
| `MAIL_HOST`, `MAIL_PORT` | `127.0.0.1`, `2525` | Your SMTP server, for example port `587`. |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | — | SMTP login. |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | `hello@example.com`, `${APP_NAME}` | Sender of every e-mail. Use an address on a domain your SMTP provider is allowed to send for. |
| `SIGNUP_EMAIL_OTP` | — | `true` makes sign-up confirm the e-mail address with a 6-digit code before the account is created; `false` skips that step. Empty means: on when `MAIL_MAILER` is a real mailer, off when it is `log` or `array`, so a server without mail still lets people sign up. |

E-mails sent: sign-in codes, the sign-up verification code, two-step verification codes, password reset codes, team invitations, scheduled reports and some connector notices. See [E-mail (SMTP)](doc:providers/email-smtp).

## API: Reverb (websockets)

| Variable | Default | Purpose |
|---|---|---|
| `REVERB_APP_ID`, `REVERB_APP_KEY`, `REVERB_APP_SECRET` | — | Credentials of your Reverb app. Any random strings. **The key is public** (the platform needs it as `NEXT_PUBLIC_REVERB_APP_KEY`); the secret is not. |
| `REVERB_HOST` | `localhost` | Host the API uses to publish events to Reverb, and that browsers connect to. In production, the API's public host, for example `api.yourdomain.com`. |
| `REVERB_PORT` | `8080` (template) | Port for that host. `443` in production behind Nginx. |
| `REVERB_SCHEME` | `http` (template) | `https` in production. |
| `REVERB_SERVER_HOST` | `0.0.0.0` | Address `reverb:start` listens on. In production use `127.0.0.1` so it is reachable only through Nginx. Not in the template; add it. |
| `REVERB_SERVER_PORT` | `8080` | Port `reverb:start` listens on, for example `8090` in production. Not in the template; add it. |

In production Nginx forwards the websocket paths `/app` and `/apps` on the API domain to `127.0.0.1:<REVERB_SERVER_PORT>`. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## API: URLs and CORS

| Variable | Default | Purpose |
|---|---|---|
| `FRONTEND_URL` | `http://localhost:3001` | Address of the **Customer Platform**, for example `https://app.yourdomain.com`. Used in e-mail links (invitations, reports), connector redirects back to the platform, and as an allowed CORS origin. |
| `WEBSITE_URL` | `http://localhost:3000` | Address of the **Marketing Website**, for example `https://www.yourdomain.com`. The second allowed CORS origin, and used in some e-mail links. |
| `SANCTUM_STATEFUL_DOMAINS` | `localhost:3001` (template) | Host (and port) of the platform, without scheme, for example `app.yourdomain.com`. |

:::warning CORS must match exactly
The API only accepts browser requests from `FRONTEND_URL` and `WEBSITE_URL`. Scheme, host and port must match the address in the browser exactly, with no trailing slash. A mismatch shows up as a CORS error in the browser console.
:::

## API: Meta and WhatsApp

| Variable | Default | Purpose |
|---|---|---|
| `META_GRAPH_VERSION` | `v23.0` | Graph API version used for WhatsApp Cloud API calls. |
| `META_APP_ID` | — | Your Meta app ID. Needed for Embedded Signup (exchanging the code a business gets when it connects its number). |
| `META_APP_SECRET` | — | Your Meta app secret. Also verifies the `X-Hub-Signature-256` header on every webhook call from Meta. **Required.** |
| `META_CONFIG_ID` | — | Embedded Signup configuration ID. The platform uses it as `NEXT_PUBLIC_META_CONFIG_ID`; keep both the same. |
| `META_FLOW_JSON_VERSION` | `7.3` | Flow JSON version stamped on WhatsApp Flows built in the platform. |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | — | A random string you also enter in the Meta app's webhook settings. Meta's verification call to `GET /api/v1/webhooks/whatsapp` must present it. |

The webhook URL is `https://api.yourdomain.com/api/v1/webhooks/whatsapp`. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app) and [WhatsApp Webhook](doc:providers/whatsapp-webhook).

## API: AI

| Variable | Default | Purpose |
|---|---|---|
| `AI_PROVIDER` | — | `anthropic` or `openai`. Empty means: Anthropic if `ANTHROPIC_API_KEY` is set, otherwise OpenAI-compatible. |
| `ANTHROPIC_API_KEY` | — | Anthropic API key. |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | Anthropic model name. |
| `OPENAI_API_KEY` | — | Key for OpenAI or any OpenAI-compatible provider. |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model name at that provider. With `OPENAI_BASE_URL` set, use that provider's model name, for example `gemini-2.5-flash` for Gemini. |
| `OPENAI_BASE_URL` | — (OpenAI) | Base URL of an OpenAI-compatible API, for example Google Gemini `https://generativelanguage.googleapis.com/v1beta/openai`, Groq `https://api.groq.com/openai/v1`, OpenRouter `https://openrouter.ai/api/v1` or a local Ollama `http://localhost:11434/v1`. |
| `NVIDIA_API_KEY` | — | Optional AI **image** generation. Without it, image generation answers *AI image generation is not configured on the server.* |
| `NVIDIA_IMAGE_API_BASE` | `https://ai.api.nvidia.com/v1/genai` | NVIDIA image API base. |
| `NVIDIA_IMAGE_MODEL` | `black-forest-labs/flux.1-schnell` | Image model. |

With no key for the selected provider, the platform hides its AI features; everything else works. See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

## API: payments (your subscriptions)

These keys belong to **your own** Razorpay and Creem accounts, used to sell OmniConnect subscriptions to businesses. Each business connects its **own** gateway account for commerce inside the platform; those keys are stored per workspace, not here.

| Variable | Default | Purpose |
|---|---|---|
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | — | Your Razorpay API keys. Both are needed for Razorpay subscriptions. |
| `RAZORPAY_WEBHOOK_SECRET` | — | Secret of the Razorpay webhook pointing at `https://api.yourdomain.com/api/v1/subscriptions/webhook`. |
| `RAZORPAY_PLAN_MONTHLY`, `RAZORPAY_PLAN_ANNUAL` | — | Razorpay plan IDs for the monthly and yearly plans. An empty ID means that plan cannot be bought through Razorpay. |
| `CREEM_API_KEY` | — | Your Creem API key. |
| `CREEM_WEBHOOK_SECRET` | — | Secret of the Creem webhook pointing at `https://api.yourdomain.com/api/v1/subscriptions/creem-webhook`. |
| `CREEM_PRODUCT_MONTHLY_USD`, `CREEM_PRODUCT_ANNUAL_USD`, `CREEM_PRODUCT_MONTHLY_EUR`, `CREEM_PRODUCT_ANNUAL_EUR` | — | Creem product IDs per cycle and currency. |

The plan and product IDs are copied into the plans table by the seeder, so run `php artisan db:seed --force` after you change them. See [Payments (Razorpay & Creem)](doc:providers/payments).

## API: Google

| Variable | Default | Purpose |
|---|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | — | Google Cloud OAuth client for the **Google Sheets** integration. The API also checks Google sign-in tokens against this client ID. |
| `GOOGLE_SHEETS_REDIRECT_URI` | `{APP_URL}/api/v1/connectors/google/callback` | OAuth redirect URI; add the same value to the OAuth client in Google Cloud. |

See [Google Sign-In & Sheets](doc:providers/google).

## API: HubSpot

| Variable | Default | Purpose |
|---|---|---|
| `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET` | — | Your HubSpot app's credentials. |
| `HUBSPOT_REDIRECT_URI` | `{APP_URL}/api/v1/connectors/hubspot/callback` | OAuth redirect URI of the app. |
| `HUBSPOT_WEBHOOK_URL` | Request URL | Exact public URL of the HubSpot webhook (`…/api/v1/connectors/hubspot/webhook`), used to check HubSpot's signature behind a proxy. |
| `HUBSPOT_WORKFLOW_ACTION_URL` | Request URL | Exact public URL of the workflow action (`…/api/v1/connectors/hubspot/workflow-action`), same purpose. |
| `HUBSPOT_TIMELINE_EVENT_TYPE` | — | Optional timeline event type ID; when set, WhatsApp activity is written to the HubSpot contact timeline. |

## API: Shopify

| Variable | Default | Purpose |
|---|---|---|
| `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET` | — | Your Shopify app's credentials. The secret also verifies Shopify webhooks. |
| `SHOPIFY_API_VERSION` | `2025-07` | Shopify Admin API version. |
| `SHOPIFY_SCOPES` | `read_orders, read_fulfillments, read_checkouts, read_customers, write_orders, read_merchant_managed_fulfillment_orders, read_third_party_fulfillment_orders` | Comma-separated access scopes. |
| `SHOPIFY_REDIRECT_URI` | `{APP_URL}/api/v1/connectors/shopify/callback` | OAuth redirect URI. |
| `SHOPIFY_WEBHOOK_URL` | `{APP_URL}/api/v1/connectors/shopify/webhook` | Address registered for Shopify webhooks. |
| `SHOPIFY_APP_STORE_URL` | — | Optional Shopify App Store listing; when set, **Connect** without a shop domain sends the user there. |
| `SHOPIFY_DEFAULT_COUNTRY` | `IN` | Country used to read Shopify phone numbers without a country code. |

See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify).

## API: messaging defaults and limits

| Variable | Default | Purpose |
|---|---|---|
| `DEFAULT_PHONE_REGION_CODE` | `91` | Calling code added to phone numbers entered without one. |
| `CONNECTOR_API_DEFAULT_COUNTRY_CODE` | `91` | The same for numbers received through the public connector API. |
| `CAMPAIGN_CHUNK_SIZE` | `70` | Recipients per queued sending job for campaigns. |
| `CUSTOMER_UNRESPONSIVE_DELAY_SECONDS` | `600` | Wait before a "customer is unresponsive" automation rule runs after an agent's message. |

## API: sign-in with Apple and Facebook

| Variable | Default | Purpose |
|---|---|---|
| `APPLE_CLIENT_ID` | — | Apple Services ID (comma-separate several) that the API accepts for Sign in with Apple. |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | `META_APP_ID` / `META_APP_SECRET` | App the API uses to check Facebook Login tokens. |

Google sign-in uses `GOOGLE_CLIENT_ID` from the Google section. The API checks each provider token at `/api/v1/auth/google`, `/auth/facebook` and `/auth/apple`. The sign-in buttons on the Customer Platform appear only when the matching `NEXT_PUBLIC_*` client ID is set as well; see the platform table below.

## API: push notifications

| Variable | Default | Purpose |
|---|---|---|
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | — | Web Push keys (base64url P-256). Without them, browser push is skipped. The public key also goes into the platform as `NEXT_PUBLIC_VAPID_PUBLIC_KEY`. |
| `VAPID_SUBJECT` | `mailto:support@omniconnect.app` | Contact for push services; use your own `mailto:` address. |
| `PUSH_ACTION_SECRET` | `APP_KEY` | Signs the "mark as read" action links inside push notifications. |
| `LANDING_PUSH_ADMIN_SECRET` | — | Secret for sending push messages to Marketing Website visitors (header `x-landing-push-secret`). Empty switches the send endpoint off. |
| `FCM_CREDENTIALS` | — | Android push (FCM HTTP v1): a service-account JSON file path or the raw JSON. |
| `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY` | — | The same three fields individually; they override `FCM_CREDENTIALS`. |
| `APNS_KEY_ID`, `APNS_TEAM_ID` | — | iOS push (APNs token auth): key ID and Apple team ID. |
| `APNS_PRIVATE_KEY` | — | The `.p8` key as PEM text (with `\n` escapes) or a file path. |
| `APNS_BUNDLE_ID` | — | Bundle ID of your iOS app. |
| `APNS_PRODUCTION` | `false` | `true` for TestFlight and App Store builds; `false` for debug builds (sandbox). |

FCM and APNs are for a mobile app you build yourself; the package has no mobile app. Each transport is skipped while its values are empty. See [Push Notifications (Web, FCM, APNs)](doc:providers/push).

## API: company and GST details (invoices)

Subscription invoices show these as the issuing company.

| Variable | Default | Purpose |
|---|---|---|
| `COMPANY_LEGAL_NAME` | — | Legal name on invoices. |
| `COMPANY_ADDRESS_LINE1`, `COMPANY_ADDRESS_LINE2`, `COMPANY_CITY`, `COMPANY_STATE`, `COMPANY_ZIP` | — | Address. |
| `COMPANY_COUNTRY` | `India` | Country. |
| `COMPANY_GSTIN` | — | GST number (India). |
| `COMPANY_EMAIL`, `COMPANY_PHONE`, `COMPANY_WEBSITE` | — | Contact details. |
| `GST_RATE` | `18` | GST percentage. |
| `GST_SAC_CODE` | `9973` | SAC code printed on invoices. |
| `GST_INCLUSIVE` | `true` | Whether plan prices already include GST. |

## API: support

| Variable | Default | Purpose |
|---|---|---|
| `SUPPORT_EMAIL`, `SUPPORT_URL`, `SUPPORT_WHATSAPP` | — | Your support contact details, kept in the API configuration (`services.support`). The platform's **Help** page shows `NEXT_PUBLIC_SUPPORT_EMAIL` from its own environment. |

## Customer Platform (omniconnect-front)

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api/v1` | API base URL **including** `/api/v1`, for example `https://api.yourdomain.com/api/v1`. |
| `NEXT_PUBLIC_REVERB_APP_KEY` | — | Same as `REVERB_APP_KEY`. Empty switches realtime off. |
| `NEXT_PUBLIC_REVERB_HOST` | `localhost` | Websocket host, for example `api.yourdomain.com`. |
| `NEXT_PUBLIC_REVERB_PORT` | `8080` | `443` in production. |
| `NEXT_PUBLIC_REVERB_SCHEME` | `http` | `https` in production (the browser then uses `wss://`). |
| `NEXT_PUBLIC_WEBSITE_URL` | `http://localhost:3000` | Marketing Website address, for links to pricing, terms and privacy. |
| `NEXT_PUBLIC_META_APP_ID` | — | Meta app ID for Embedded Signup under **Settings → WhatsApp channel**. |
| `NEXT_PUBLIC_META_CONFIG_ID` | — | Embedded Signup configuration ID. |
| `NEXT_PUBLIC_META_GRAPH_VERSION` | `v21.0` | Graph version for the Facebook JavaScript SDK used by Embedded Signup. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | — | Optional. Google OAuth **Web** client ID; shows the Google button on `/signin` and `/signup`. Use the same client as the API's `GOOGLE_CLIENT_ID` and add the platform address to its **Authorised JavaScript origins**. |
| `NEXT_PUBLIC_FACEBOOK_APP_ID` | — | Optional. Facebook app ID; shows the Facebook button. Add `https://app.yourdomain.com/signin` to the app's **Valid OAuth Redirect URIs**. The API needs the matching `FACEBOOK_APP_ID`/`FACEBOOK_APP_SECRET` (or `META_APP_ID`/`META_APP_SECRET`). |
| `NEXT_PUBLIC_APPLE_CLIENT_ID` | — | Optional. Apple Services ID; shows the Apple button. The API needs the same value in `APPLE_CLIENT_ID`. |
| `NEXT_PUBLIC_APPLE_REDIRECT_URI` | `{NEXT_PUBLIC_API_URL}/auth/apple/callback` | Return URL registered for the Services ID. Set it only if you registered a different one. |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | — | Same as the API's `VAPID_PUBLIC_KEY`, for browser notifications. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | `support@omniconnect.app` (template) | Support address shown on the **Help** page. Use your own. |
| `NEXT_PUBLIC_TURN_URL`, `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_PASSWORD` | — | Optional TURN relay for browser WhatsApp calls. All three must be set; otherwise calls use STUN only, which often fails behind strict networks. |
| `NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD` | — | Optional demo login shown as a click-to-fill card on the sign-in page. Leave empty on a real installation. See [Demo Account](doc:installation/demo-account). |

:::danger Public values only
Every `NEXT_PUBLIC_*` value ends up in the browser. Never put a secret (API secret, Reverb secret, VAPID private key) in the platform or website environment.
:::

## Marketing Website (omniconnect-website)

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Public address of the website, used for canonical URLs, the sitemap and social preview tags. |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3001` | Customer Platform address; **Log in** goes to `/signin` and **Start free trial** to `/signup`. |
| `LEADS_WEBHOOK_URL` | — | Server-only. When set, **Book a demo** and **Contact sales** leads are POSTed here as JSON (4-second timeout, one retry). When empty, leads are only written to the server log. |
| `LEADS_WEBHOOK_SECRET` | — | Server-only. When set, each lead request carries `X-OmniConnect-Signature: sha256=<HMAC-SHA256 of the body>`. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | — | Cloudflare Turnstile on the lead forms. Set **both** or neither. The honeypot, 3-second fill-time check and 5-per-minute per-IP limit always apply. |
| `NEXT_PUBLIC_GA_ID` | — | Google Analytics 4 measurement ID, loaded only after the visitor accepts analytics cookies. |
| `NEXT_PUBLIC_CLARITY_ID` | — | Microsoft Clarity project ID, same consent rule. |

See [Lead Forms & Spam Protection](doc:web/lead-forms) and [Branding, SEO, Consent & Analytics](doc:web/branding-seo).

## A production example

```ini title="omniconnect-api/.env (production, excerpt)"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.yourdomain.com
LOG_LEVEL=warning

DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=omniconnect
DB_USERNAME=omniconnect
DB_PASSWORD="your-database-password"

SESSION_SECURE_COOKIE=true
QUEUE_CONNECTION=database
BROADCAST_CONNECTION=reverb

REVERB_HOST=api.yourdomain.com
REVERB_PORT=443
REVERB_SCHEME=https
REVERB_SERVER_HOST=127.0.0.1
REVERB_SERVER_PORT=8090

FRONTEND_URL=https://app.yourdomain.com
WEBSITE_URL=https://www.yourdomain.com
SANCTUM_STATEFUL_DOMAINS=app.yourdomain.com

MAIL_MAILER=smtp
MAIL_HOST=smtp.your-provider.com
MAIL_PORT=587
MAIL_FROM_ADDRESS="no-reply@yourdomain.com"
```

```ini title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
NEXT_PUBLIC_REVERB_APP_KEY=your-reverb-app-key
NEXT_PUBLIC_REVERB_HOST=api.yourdomain.com
NEXT_PUBLIC_REVERB_PORT=443
NEXT_PUBLIC_REVERB_SCHEME=https
NEXT_PUBLIC_WEBSITE_URL=https://www.yourdomain.com
```

```ini title="omniconnect-website/.env.production.local"
NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com
NEXT_PUBLIC_APP_URL=https://app.yourdomain.com
```

:::tip Firebase Hosting builds
When you deploy the Next.js apps to Firebase Hosting, put production values in `.env.production.local`: it outranks `.env.local` during the build. See [Deploy the Platform & Website](doc:installation/frontend-hosting).
:::

## Related

:::cards
- [Localhost Setup](doc:installation/localhost-setup) The minimum values to run locally.
- [Database, Migrations & Seeders](doc:installation/database) Create the database the `DB_*` values point at.
- [Providers Overview](doc:providers/overview) Where to get each provider key.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) Reverb behind Nginx in production.
:::
