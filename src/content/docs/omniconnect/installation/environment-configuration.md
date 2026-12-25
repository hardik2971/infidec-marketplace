---
title: Environment Configuration
description: Every OmniConnect environment variable explained group by group, with defaults: the API .env, the Customer Platform .env.local and the Marketing Website .env.local.
---

OmniConnect has three environment files, one per app. Each app ships a `.env.example` template that you copy and fill in:

| App | Template | Your file | Read by |
|---|---|---|---|
| **API** | `api/.env.example` | `api/.env` | The API, the queue worker, the scheduler, Reverb and every `php artisan` command |
| **Customer Platform** | `platform/.env.example` | `.env.local` locally, `.env.production.local` for a production build | `npm run dev` / `npm run build` |
| **Marketing Website** | `website/.env.example` | `.env.local` locally, `.env.production.local` for a production build | `npm run dev` / `npm run build` |

The download contains no `.env` files and no keys: every secret in the templates is empty. The meaning and default of each API variable come from the files in `api/config/`, mostly `config/services.php` and `config/plans.php`.

:::danger Keep every .env file private
Never commit `.env`, `.env.local` or `.env.production.local`, and never paste them into a ticket. Keep a copy of the API `APP_KEY` in a password manager: it encrypts stored secrets (connected channel, payment, Google, CRM and webhook credentials), and a new key makes them unreadable.
:::

:::warning Apply changes
- **API**: `.env` is read when each process starts. After a change, run `php artisan optimize` (production), then restart the queue worker and Reverb and reload PHP-FPM.
- **Next.js apps**: every `NEXT_PUBLIC_*` value is **built into** the JavaScript. Change it, then rebuild (`npm run build`) and restart the app, or restart `npm run dev`. When a changed value does not show up, delete the `.next` folder and build again.
:::

## How to read the tables

- **Default** is the value used when the line is missing or empty. "—" means there is no default and the feature stays off until you set it.
- Write every line as `KEY=value` with no spaces around `=`. Quote values that contain spaces or `#`.
- Empty optional values switch the matching feature off; OmniConnect keeps working without it.

:::note Empty values and defaults
In Laravel, a key written as `KEY=` (empty) is not the same as a missing key: an empty value can replace a built-in default. OmniConnect's configuration treats empty values as "use the default" for every key that is empty in `api/.env.example`, and an automated test checks this. If you blank out a key that has a value in the template (for example `DEFAULT_PHONE_REGION_CODE=91` or `OPENAI_MODEL=gpt-4o-mini`), delete the whole line instead, so the default applies.
:::

## API: application

| Variable | Default | Purpose |
|---|---|---|
| `APP_NAME` | `OmniConnect` (template) | Product name used by Laravel, for example as the e-mail sender name via `MAIL_FROM_NAME="${APP_NAME}"`. |
| `APP_ENV` | `local` (template) | Use `production` on a server. |
| `APP_KEY` | — | Encryption key. Create it with `php artisan key:generate`. **Required.** |
| `APP_DEBUG` | `true` (template) | Shows detailed errors. **Must be `false` in production**; then API errors return *Something went wrong. Please try again.* |
| `APP_URL` | `http://localhost:8000` | Public address of the API, without `/api/v1`, for example `https://api.your-domain.com`. Used for public file URLs (`/storage/…`), tracked links and the default callback URLs of Google, HubSpot and Shopify. |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE`, `APP_FAKER_LOCALE` | `en`, `en`, `en_US` | Laravel locale settings. Leave as they are. |
| `APP_MAINTENANCE_DRIVER` | `file` | Where `php artisan down` stores maintenance mode. `APP_MAINTENANCE_STORE` (commented) is only for the `cache` driver. |
| `PHP_CLI_SERVER_WORKERS` | (commented) | Optional number of workers for `php artisan serve` locally. |
| `BCRYPT_ROUNDS` | `12` | Password hashing cost. |
| `LOG_CHANNEL`, `LOG_STACK` | `stack`, `single` | Logs go to `storage/logs/laravel.log`. Use `LOG_CHANNEL=daily` in production for one file per day. |
| `LOG_LEVEL` | `debug` (template) | Use `warning` or `error` in production. |
| `LOG_DEPRECATIONS_CHANNEL` | `null` | Leave as it is. |

## API: database

| Variable | Default | Purpose |
|---|---|---|
| `DB_CONNECTION` | `mysql` | Keep `mysql`. OmniConnect targets **MySQL 8**. |
| `DB_HOST` | `127.0.0.1` | MySQL host. On a server with local MySQL keep `127.0.0.1`. |
| `DB_PORT` | `3306` | MySQL port. |
| `DB_DATABASE` | `omniConnect` (template) | Database name. Use the name of the database you created, for example `omniconnect`. |
| `DB_USERNAME` | `root` (template) | Use a dedicated user, not `root`. |
| `DB_PASSWORD` | — | That user's password. Quote it if it contains `#` or spaces. |

Charset and collation are `utf8mb4` / `utf8mb4_unicode_ci` by default (`DB_CHARSET`, `DB_COLLATION`). See [Database, Migrations & Seeders](doc:installation/database).

## API: sessions, cache, queue and storage

| Variable | Default | Purpose |
|---|---|---|
| `SESSION_DRIVER` | `database` | Sessions table. The platform itself authenticates with bearer tokens. |
| `SESSION_LIFETIME` | `120` | Minutes. |
| `SESSION_ENCRYPT`, `SESSION_PATH`, `SESSION_DOMAIN` | `false`, `/`, `null` | Leave as they are. |
| `SESSION_SECURE_COOKIE` | (not in template) | Add `SESSION_SECURE_COOKIE=true` in production over HTTPS. |
| `BROADCAST_CONNECTION` | `reverb` | Realtime events go to Reverb. Set `null` to switch realtime off. |
| `QUEUE_CONNECTION` | `database` | Jobs are stored in the `jobs` table and run by `php artisan queue:work`. Keep `database`. |
| `CACHE_STORE` | `database` | Cache in the `cache` table. `CACHE_PREFIX` (commented) is optional. |
| `FILESYSTEM_DISK` | `local` | Default disk. Uploaded media are stored on the `public` disk in `storage/app/public`, served at `{APP_URL}/storage` after `php artisan storage:link`. |
| `MEMCACHED_HOST`, `REDIS_CLIENT`, `REDIS_HOST`, `REDIS_PASSWORD`, `REDIS_PORT` | — | Not used by the default setup. |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_BUCKET`, `AWS_USE_PATH_STYLE_ENDPOINT` | — | Only needed if you switch a disk or the mailer to Amazon S3 / SES yourself. |
| `VITE_APP_NAME`, `VITE_REVERB_*` | — | Laravel template leftovers; the API has no front end of its own. Ignore. |

## API: e-mail

| Variable | Default | Purpose |
|---|---|---|
| `MAIL_MAILER` | `log` | `log` writes e-mails to `storage/logs/laravel.log` instead of sending them. Use `smtp` in production. |
| `MAIL_SCHEME` | `null` | `smtps` for implicit TLS (port 465); leave empty for STARTTLS (port 587). |
| `MAIL_HOST`, `MAIL_PORT` | `127.0.0.1`, `2525` | Your SMTP server, for example port `587`. |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | — | SMTP login. |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | `hello@example.com`, `${APP_NAME}` | Sender of every e-mail. Use an address on a domain your SMTP provider is allowed to send for. |
| `SIGNUP_EMAIL_OTP` | — | `true` makes sign-up confirm the e-mail address with a 6-digit code before the account is created; `false` skips that step. Empty means: on when `MAIL_MAILER` is a real mailer, off when it is `log` or `array`, so a server without mail still lets people sign up. |

This mailer sends the platform's own e-mails: sign-in and sign-up codes, two-step verification codes, password reset codes, team invitations, scheduled reports, support ticket notices and some connector notices. Each workspace's **e-mail channel** uses that workspace's own mailbox instead ([E-mail Inbox](doc:admin/email-inbox)). See [E-mail (SMTP)](doc:providers/email-smtp).

## API: Reverb (websockets)

| Variable | Default | Purpose |
|---|---|---|
| `REVERB_APP_ID`, `REVERB_APP_KEY`, `REVERB_APP_SECRET` | — | Credentials of your Reverb app. Any random strings. **The key is public** (the platform needs it as `NEXT_PUBLIC_REVERB_APP_KEY`); the secret is not. |
| `REVERB_HOST` | `localhost` | Host the API uses to publish events to Reverb. In production, the API's public host, for example `api.your-domain.com`. |
| `REVERB_PORT` | `8080` (template) | Port for that host. `443` in production behind Nginx. |
| `REVERB_SCHEME` | `http` (template) | `https` in production. |
| `REVERB_SERVER_HOST` | `0.0.0.0` | Address `reverb:start` listens on. Not in the template; add `127.0.0.1` in production so it is reachable only through Nginx. |
| `REVERB_SERVER_PORT` | `8080` | Port `reverb:start` listens on. Not in the template; the included service file starts Reverb on `8090`. |

In production Nginx forwards the websocket paths `/app` and `/apps` on the API domain to `127.0.0.1:8090`. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## API: URLs and CORS

| Variable | Default | Purpose |
|---|---|---|
| `FRONTEND_URL` | `http://localhost:3001` | Address of the **Customer Platform**, for example `https://app.your-domain.com`. Used in e-mail links, redirects back from Meta, Google, Salesforce and Zoho (`{FRONTEND_URL}/connect/<name>`), and as an allowed CORS origin. |
| `WEBSITE_URL` | `http://localhost:3000` | Address of the **Marketing Website**, for example `https://your-domain.com`. The second allowed CORS origin, and used in some e-mail links. |
| `SANCTUM_STATEFUL_DOMAINS` | `localhost:3001` (template) | Host (and port) of the platform, without scheme, for example `app.your-domain.com`. |

:::warning CORS must match exactly
The API accepts browser requests from `FRONTEND_URL` and `WEBSITE_URL`. Scheme, host and port must match the address in the browser exactly, with no trailing slash. A mismatch shows up as a CORS error in the browser console. (The website chat widget endpoints are the exception: they accept any site and check each widget's own list of allowed domains.)
:::

## API: Meta (WhatsApp, Messenger, Instagram, ads)

| Variable | Default | Purpose |
|---|---|---|
| `META_GRAPH_VERSION` | `v23.0` | Graph API version for WhatsApp Cloud API, Messenger and Instagram calls. |
| `META_ADS_VERSION` | `v27.0` | Graph API version for the Marketing API (Meta ads and Instant Form leads). Meta retires ads versions sooner than the others, so it has its own setting. |
| `META_APP_ID` | — | Your Meta app ID. Needed for Embedded Signup and for the **Connect with Facebook** flow (Pages, Instagram, ads). |
| `META_APP_SECRET` | — | Your Meta app secret. Also verifies the `X-Hub-Signature-256` header on every webhook call from Meta. **Required** in production. |
| `META_CONFIG_ID` | — | Embedded Signup configuration ID. The platform uses it as `NEXT_PUBLIC_META_CONFIG_ID`; keep both the same. |
| `META_FLOW_JSON_VERSION` | `7.3` | Flow JSON version stamped on WhatsApp Flows built in the platform. |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | — | A long random string you also enter in the Meta app's webhook settings. Meta's verification call must present it. Used by both webhooks below. Do not reuse a guessable value such as your database name. |

Webhooks to register in your Meta app:

| Product | Callback URL |
|---|---|
| WhatsApp | `https://api.your-domain.com/api/v1/webhooks/whatsapp` |
| Page (Messenger, comments, leads) and Instagram | `https://api.your-domain.com/api/v1/webhooks/meta` |

The **Connect with Facebook** flow returns to `{FRONTEND_URL}/connect/meta`; add it to the app's valid OAuth redirect URIs. The comment block at the end of `api/.env.example` lists the permissions that need Meta app review (`pages_show_list`, `pages_messaging`, `pages_manage_metadata`, `pages_read_engagement`, `pages_manage_posts`, `business_management`, `instagram_basic`, `instagram_manage_messages`, `instagram_content_publish`, `ads_read`, `ads_management`). See [Meta App & WhatsApp Cloud API](doc:providers/meta-app), [WhatsApp Webhook](doc:providers/whatsapp-webhook) and [Channels](doc:admin/channels).

## API: AI

| Variable | Default | Purpose |
|---|---|---|
| `AI_PROVIDER` | — | `anthropic` or `openai`. Empty means: Anthropic if `ANTHROPIC_API_KEY` is set, otherwise OpenAI-compatible. |
| `OPENAI_API_KEY` | — | Key for OpenAI or any OpenAI-compatible provider. |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model name at that provider. With `OPENAI_BASE_URL` set, use that provider's model name, for example `gemini-2.5-flash` for Gemini. |
| `OPENAI_BASE_URL` | — (OpenAI) | Base URL of an OpenAI-compatible API, for example Google Gemini `https://generativelanguage.googleapis.com/v1beta/openai`, Groq `https://api.groq.com/openai/v1`, OpenRouter `https://openrouter.ai/api/v1` or a local Ollama `http://localhost:11434/v1`. |
| `ANTHROPIC_API_KEY` | — | Anthropic API key. |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | Anthropic model name. |
| `OPENAI_TRANSCRIPTION_KEY` | `OPENAI_API_KEY` | Key for writing out WhatsApp calls (call transcripts). Transcription always calls OpenAI; when `OPENAI_BASE_URL` points to another provider, set an OpenAI key here. |
| `OPENAI_TRANSCRIPTION_MODEL` | `whisper-1` | Transcription model. |
| `NVIDIA_API_KEY` | — | Optional AI **image** generation. Without it, image generation answers *AI image generation is not configured on the server.* |
| `NVIDIA_IMAGE_API_BASE` | `https://ai.api.nvidia.com/v1/genai` | NVIDIA image API base. |
| `NVIDIA_IMAGE_MODEL` | `black-forest-labs/flux.1-schnell` | Image model. |

These are the **platform** keys. Each workspace can also add its own AI keys under **Settings → AI providers**; those are used for that workspace first. With no key at all, the platform hides its AI features and everything else works. See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

## API: plans and your subscriptions

These keys belong to **your own** Razorpay and Creem accounts, used to sell OmniConnect subscriptions to businesses. Each business connects its **own** gateway account for commerce inside the platform; those keys are stored per workspace, not here.

### Gateway accounts

| Variable | Default | Purpose |
|---|---|---|
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | — | Your Razorpay API keys, for INR subscriptions. |
| `RAZORPAY_WEBHOOK_SECRET` | — | Secret of the Razorpay webhook pointing at `https://api.your-domain.com/api/v1/subscriptions/webhook`. |
| `CREEM_API_KEY` | — | Your Creem API key, for USD and EUR subscriptions. |
| `CREEM_WEBHOOK_SECRET` | — | Secret of the Creem webhook pointing at `https://api.your-domain.com/api/v1/subscriptions/creem-webhook`. |

### Plan prices and gateway IDs

There are three tiers, **Starter**, **Pro** and **Enterprise**, defined in `api/config/plans.php`. `<TIER>` below is `STARTER`, `PRO` or `ENTERPRISE`, and `<CYCLE>` is `MONTHLY` or `ANNUAL`.

| Variable | Default | Purpose |
|---|---|---|
| `PLAN_CONTACT_URL` | — | `mailto:` address or page shown under **Contact us** for a tier without a price. Empty shows text only. |
| `PLAN_<TIER>_<CYCLE>_INR`, `…_USD`, `…_EUR` (18 keys) | — (Pro: see below) | Price in the main currency unit, before tax, for example `PLAN_PRO_MONTHLY_INR=1499` or `PLAN_PRO_ANNUAL_USD=190`. Empty means *not on sale*: the plans page shows **Contact us** and checkout refuses it. |
| `RAZORPAY_PLAN_<TIER>_<CYCLE>` (6 keys) | — | Razorpay plan ID of that tier and cycle (INR). |
| `CREEM_PRODUCT_<TIER>_<CYCLE>_USD`, `…_EUR` (12 keys) | — | Creem product ID of that tier, cycle and currency. |
| `RAZORPAY_PLAN_MONTHLY`, `RAZORPAY_PLAN_ANNUAL`, `CREEM_PRODUCT_MONTHLY_USD`, `CREEM_PRODUCT_ANNUAL_USD`, `CREEM_PRODUCT_MONTHLY_EUR`, `CREEM_PRODUCT_ANNUAL_EUR` | — | Used for the **Pro** tier when its own `…_PRO_…` IDs are empty. |

A tier is sold through a gateway only when **both** its price and the gateway's plan or product ID are set. Create the plan or product in the gateway first, with the same price, then copy its ID here. When the Pro prices are empty, Pro uses its built-in prices: ₹1,000 / ₹10,000, US$10.99 / US$109 and €9.99 / €99 (monthly / yearly). Starter and Enterprise have no built-in price.

After changing a price, an ID or `config/plans.php`, refresh the cache and load the plans into the database:

```bash title="api/"
php artisan config:cache
php artisan db:seed --class="Database\Seeders\Growth\SubscriptionPlanSeeder" --force
```

See [Billing, Plans & Limits](doc:admin/billing) and [Payments (Razorpay & Creem)](doc:providers/payments).

## API: Google

| Variable | Default | Purpose |
|---|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | — | Google Cloud OAuth client for **Google Sheets**, **Google Calendar** (staff calendars for bookings) and the Google sign-in button (the API checks sign-in tokens against this client ID). |
| `GOOGLE_SHEETS_REDIRECT_URI` | `{APP_URL}/api/v1/connectors/google/callback` | Sheets OAuth redirect URI; add the same value to the OAuth client. Google Calendar returns to `{FRONTEND_URL}/connect/google-calendar` (add it too, and switch on the Google Calendar API). |

See [Google Sign-In & Sheets](doc:providers/google).

## API: HubSpot, Salesforce and Zoho CRM

| Variable | Default | Purpose |
|---|---|---|
| `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET` | — | Your HubSpot app's credentials. |
| `HUBSPOT_REDIRECT_URI` | `{APP_URL}/api/v1/connectors/hubspot/callback` | OAuth redirect URI of the app. |
| `HUBSPOT_WEBHOOK_URL` | Request URL | Exact public URL of the HubSpot webhook (`…/api/v1/connectors/hubspot/webhook`), used to check HubSpot's signature behind a proxy. |
| `HUBSPOT_WORKFLOW_ACTION_URL` | Request URL | Exact public URL of the workflow action (`…/api/v1/connectors/hubspot/workflow-action`), same purpose. |
| `HUBSPOT_TIMELINE_EVENT_TYPE` | — | Optional timeline event type ID; when set, WhatsApp activity is written to the HubSpot contact timeline. |
| `SALESFORCE_CLIENT_ID`, `SALESFORCE_CLIENT_SECRET` | — | Salesforce connected app. Callback `{FRONTEND_URL}/connect/salesforce`, scopes `api` and `refresh_token`. |
| `SALESFORCE_LOGIN_URL` | `https://login.salesforce.com` | Use `https://test.salesforce.com` for a sandbox. |
| `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET` | — | Zoho CRM server-based client. Redirect `{FRONTEND_URL}/connect/zoho`. |
| `ZOHO_ACCOUNTS_URL` | `https://accounts.zoho.com` | The Zoho data centre where the client was registered, for example `https://accounts.zoho.in`. |

See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) and [Integrations](doc:admin/integrations).

## API: Shopify

| Variable | Default | Purpose |
|---|---|---|
| `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET` | — | Your Shopify app's credentials. The secret also verifies Shopify webhooks. |
| `SHOPIFY_API_VERSION` | `2025-07` | Shopify Admin API version. |
| `SHOPIFY_SCOPES` | Built-in list (`read_orders`, `read_fulfillments`, `read_checkouts`, …) | Comma-separated access scopes. Leave empty to use the built-in list. |
| `SHOPIFY_REDIRECT_URI` | `{APP_URL}/api/v1/connectors/shopify/callback` | OAuth redirect URI. |
| `SHOPIFY_WEBHOOK_URL` | `{APP_URL}/api/v1/connectors/shopify/webhook` | Address registered for Shopify webhooks. |
| `SHOPIFY_APP_STORE_URL` | — | Optional Shopify App Store listing; when set, **Connect** without a shop domain sends the user there. |
| `SHOPIFY_DEFAULT_COUNTRY` | `IN` | Country used to read Shopify phone numbers without a country code. |

WooCommerce needs no keys here: each workspace enters its store URL and REST keys in the platform.

## API: channels and messaging

| Variable | Default | Purpose |
|---|---|---|
| `DEFAULT_PHONE_REGION_CODE` | `91` | Calling code added to phone numbers entered without one. |
| `CONNECTOR_API_DEFAULT_COUNTRY_CODE` | `91` | The same for numbers received through the public connector API. |
| `CAMPAIGN_CHUNK_SIZE` | `70` | Recipients per queued sending job for campaigns. |
| `CUSTOMER_UNRESPONSIVE_DELAY_SECONDS` | `600` | Wait before a "customer is unresponsive" automation rule runs after an agent's message. |
| `EMAIL_CHANNEL_ALLOW_PRIVATE_HOSTS` | `false` | The e-mail channel refuses mail servers on private or local addresses. Set `true` only for local testing. |

Telegram, SMS (Twilio or Exotel), phone numbers (Twilio or Exotel), e-mail mailboxes and website chat need nothing here: each workspace enters its own tokens in the platform. See [Telegram & SMS](doc:providers/telegram-sms) and [Twilio & Exotel](doc:providers/twilio-exotel).

## API: sign-in with Apple and Facebook

| Variable | Default | Purpose |
|---|---|---|
| `APPLE_CLIENT_ID` | — | Apple Services ID (comma-separate several) that the API accepts for Sign in with Apple. |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | `META_APP_ID` / `META_APP_SECRET` | App the API uses to check Facebook Login tokens. |

Google sign-in uses `GOOGLE_CLIENT_ID`. The API checks each provider token at `/api/v1/auth/google`, `/auth/facebook` and `/auth/apple`. The buttons on the Customer Platform appear only when the matching `NEXT_PUBLIC_*` client ID is set as well; see the platform table below.

## API: push notifications

| Variable | Default | Purpose |
|---|---|---|
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | — | Web Push keys (base64url P-256). Without them, browser push is skipped. The public key also goes into the platform as `NEXT_PUBLIC_VAPID_PUBLIC_KEY`. |
| `VAPID_SUBJECT` | `mailto:support@example.com` | Contact for push services; use your own `mailto:` address. |
| `PUSH_ACTION_SECRET` | `APP_KEY` | Signs the action links inside push notifications. |
| `LANDING_PUSH_ADMIN_SECRET` | — | Secret for sending push messages to Marketing Website visitors (header `x-landing-push-secret`). Empty switches the send endpoint off. |
| `FCM_CREDENTIALS` | — | Android push (FCM HTTP v1): a service-account JSON file path or the raw JSON. |
| `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY` | — | The same three fields individually; they override `FCM_CREDENTIALS`. |
| `APNS_KEY_ID`, `APNS_TEAM_ID` | — | iOS push (APNs token auth): key ID and Apple team ID. |
| `APNS_PRIVATE_KEY` | — | The `.p8` key as PEM text (with `\n` escapes) or a file path. |
| `APNS_BUNDLE_ID` | — | Bundle ID of your iOS app. |
| `APNS_PRODUCTION` | `false` | `true` for TestFlight and App Store builds; `false` for debug builds (sandbox). |

FCM and APNs are for a mobile app you build yourself; the package has no mobile app. Each transport is skipped while its values are empty. See [Push Notifications (Web, FCM, APNs)](doc:providers/push).

## API: company and GST details (invoices)

Subscription invoices (PDF, under **Billing → Charges**) show these as the issuing company.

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

## API: support desk

| Variable | Default | Purpose |
|---|---|---|
| `SUPPORT_EMAIL` | — | New support tickets from workspaces are e-mailed here. When empty, they go to every `SUPPORT_AGENTS` address. |
| `SUPPORT_AGENTS` | — | Sign-in e-mails of your own team, separated by commas. They get a **Support desk** page with the tickets of **every** workspace, so add someone only after they have their own account with a verified e-mail. |
| `SUPPORT_DESK_SECRET` | — | Optional, for another help desk: it posts answers to `/api/v1/support-desk/tickets/{id}/reply` with this secret in the `x-support-desk-secret` header. |
| `SUPPORT_URL`, `SUPPORT_WHATSAPP` | — | Your help page and WhatsApp number, shown in the footer of scheduled report e-mails. |

The platform's **Help** page shows `NEXT_PUBLIC_SUPPORT_EMAIL` from its own environment. See [Support Desk](doc:admin/support-desk).

## API: public demo

| Variable | Default | Purpose |
|---|---|---|
| `DEMO_RESET_EMAIL` | — | Owner e-mail of a workspace filled by `omniconnect:demo-data`. When set, the scheduler resets its sample data every night at 04:00. Leave empty on a normal installation. See [Sample Data & Demo Reset](doc:installation/sample-data). |

## Customer Platform (platform/)

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api/v1` | API base URL **including** `/api/v1`, for example `https://api.your-domain.com/api/v1`. |
| `NEXT_PUBLIC_REVERB_APP_KEY` | — | Same as `REVERB_APP_KEY`. Empty switches realtime off. |
| `NEXT_PUBLIC_REVERB_HOST` | `localhost` | Websocket host, for example `api.your-domain.com`. |
| `NEXT_PUBLIC_REVERB_PORT` | `8080` | `443` in production. |
| `NEXT_PUBLIC_REVERB_SCHEME` | `http` | `https` in production (the browser then uses `wss://`). |
| `NEXT_PUBLIC_WEBSITE_URL` | `http://localhost:3000` | Marketing Website address, for links to pricing, terms and privacy. |
| `NEXT_PUBLIC_META_APP_ID` | — | Meta app ID for Embedded Signup (connecting a WhatsApp number). Same app as `META_APP_ID`. |
| `NEXT_PUBLIC_META_CONFIG_ID` | — | Embedded Signup configuration ID. |
| `NEXT_PUBLIC_META_GRAPH_VERSION` | `v23.0` | Graph version for the Facebook JavaScript SDK used by Embedded Signup and Facebook sign-in. Keep it the same as `META_GRAPH_VERSION`. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | — | Optional. Google OAuth **Web** client ID; shows the Google button on `/signin` and `/signup`. Use the same client as the API's `GOOGLE_CLIENT_ID` and add the platform address to its **Authorised JavaScript origins**. |
| `NEXT_PUBLIC_FACEBOOK_APP_ID` | — | Optional. Facebook app ID; shows the Facebook button. Add `https://app.your-domain.com/signin` to the app's **Valid OAuth Redirect URIs**. The API needs the matching `FACEBOOK_APP_ID`/`FACEBOOK_APP_SECRET` (or `META_APP_ID`/`META_APP_SECRET`). |
| `NEXT_PUBLIC_APPLE_CLIENT_ID` | — | Optional. Apple Services ID; shows the Apple button. The API needs the same value in `APPLE_CLIENT_ID`. |
| `NEXT_PUBLIC_APPLE_REDIRECT_URI` | `{NEXT_PUBLIC_API_URL}/auth/apple/callback` | Return URL registered for the Services ID. Set it only if you registered a different one. |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | — | Same as the API's `VAPID_PUBLIC_KEY`, for browser notifications. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | `support@example.com` (template) | Support address shown on the **Help** page. Use your own. |
| `NEXT_PUBLIC_TURN_URL`, `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_PASSWORD` | — | Optional TURN relay for browser WhatsApp calls. All three must be set; otherwise calls use STUN only, which often fails behind strict networks. |
| `NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD` | — | Optional demo login shown as a click-to-fill card on the sign-in page. Leave empty on a real installation. See [Demo Account](doc:installation/demo-account). |

:::danger Public values only
Every `NEXT_PUBLIC_*` value ends up in the browser. Never put a secret (API secret, Reverb secret, VAPID private key) in the platform or website environment.
:::

## Marketing Website (website/)

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Public address of the website, used for canonical URLs, the sitemap and social preview tags. |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3001` | Customer Platform address; **Log in** goes to `/signin` and **Start free trial** to `/signup`. |
| `LEADS_WEBHOOK_URL` | — | Server-only. When set, **Book a demo** and **Contact sales** leads are POSTed here as JSON (4-second timeout, one retry). When empty, leads are only written to the server log. |
| `LEADS_WEBHOOK_SECRET` | — | Server-only. When set, each lead request carries `X-OmniConnect-Signature: sha256=<HMAC-SHA256 of the body>`. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | — | Cloudflare Turnstile on the lead forms. Set **both** or neither. The honeypot, 3-second fill-time check and 5-per-minute per-IP limit always apply. |
| `NEXT_PUBLIC_GA_ID` | — | Google Analytics 4 measurement ID, loaded only after the visitor accepts analytics cookies. |
| `NEXT_PUBLIC_CLARITY_ID` | — | Microsoft Clarity project ID, same consent rule. |

The website's company name, e-mail, phone and address are not environment values: they are in `website/lib/site.ts`. See [Lead Forms & Spam Protection](doc:web/lead-forms), [Branding, SEO, Consent & Analytics](doc:web/branding-seo) and [Rebranding the Platform & Website](doc:web/rebranding).

## A production example

```ini title="api/.env (production, excerpt)"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.your-domain.com
LOG_CHANNEL=daily
LOG_LEVEL=warning

DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=omniconnect
DB_USERNAME=omniconnect
DB_PASSWORD="your-database-password"

SESSION_SECURE_COOKIE=true
QUEUE_CONNECTION=database
BROADCAST_CONNECTION=reverb

REVERB_APP_ID=your-reverb-app-id
REVERB_APP_KEY=your-reverb-app-key
REVERB_APP_SECRET=your-reverb-app-secret
REVERB_HOST=api.your-domain.com
REVERB_PORT=443
REVERB_SCHEME=https
REVERB_SERVER_HOST=127.0.0.1
REVERB_SERVER_PORT=8090

FRONTEND_URL=https://app.your-domain.com
WEBSITE_URL=https://your-domain.com
SANCTUM_STATEFUL_DOMAINS=app.your-domain.com

MAIL_MAILER=smtp
MAIL_HOST=smtp.your-provider.com
MAIL_PORT=587
MAIL_FROM_ADDRESS="no-reply@example.com"
```

```ini title="platform/.env.production.local"
NEXT_PUBLIC_API_URL=https://api.your-domain.com/api/v1
NEXT_PUBLIC_REVERB_APP_KEY=your-reverb-app-key
NEXT_PUBLIC_REVERB_HOST=api.your-domain.com
NEXT_PUBLIC_REVERB_PORT=443
NEXT_PUBLIC_REVERB_SCHEME=https
NEXT_PUBLIC_WEBSITE_URL=https://your-domain.com
```

```ini title="website/.env.production.local"
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_APP_URL=https://app.your-domain.com
```

:::tip Production builds
Put production values in `.env.production.local`: it outranks `.env.local` when you run `npm run build`. See [Deploy the Platform & Website](doc:installation/frontend-hosting).
:::

## Related

:::cards
- [Localhost Setup](doc:installation/localhost-setup) The minimum values to run locally.
- [Database, Migrations & Seeders](doc:installation/database) Create the database the `DB_*` values point at.
- [Providers Overview](doc:providers/overview) Where to get each provider key.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) Reverb behind Nginx in production.
:::
