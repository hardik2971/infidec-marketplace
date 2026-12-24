---
title: Providers Overview
description: Every external service OmniConnect connects to, what each one powers, which are required, the environment variables involved and where each is configured.
---

OmniConnect does not send WhatsApp messages, take payments or generate AI text by itself. It talks to **providers**: Meta (WhatsApp Cloud API, Messenger, Instagram, ads), Telegram, Twilio and Exotel, an AI model, payment gateways, Google, HubSpot, Salesforce, Zoho, Shopify, WooCommerce, an SMTP server and push services. This page lists all of them. The pages that follow explain each provider's console step by step.

Two people set providers up:

- **You, the platform operator** (whoever runs the API server). You create the Meta app, the Google, HubSpot, Salesforce, Zoho and Shopify apps, and the AI, transcription, SMTP, push and SaaS-billing keys, and put them in the API `.env` (plus a few public values in the Customer Platform env).
- **Each workspace owner or administrator**. Inside the platform they connect *their own* WhatsApp number, Facebook Pages and Instagram accounts, Telegram bot, Twilio or Exotel account, e-mail mailbox, Razorpay or Creem account for payment links and WooCommerce store, can add their own AI key, and authorise HubSpot, Salesforce, Zoho, Google Sheets, Google Calendar and Shopify with one click. They never see your server keys.

## What each provider powers

| Provider | Powers | Required? | Configured |
|---|---|---|---|
| **Meta app (WhatsApp Cloud API)** | Sending and receiving messages, templates, campaigns, chatbots, flows, groups, calling, catalog | **Required** | Server env (`META_*`) + per workspace: the number connected in **Settings → WhatsApp channel** |
| **WhatsApp webhook** | Inbound messages, delivery and read receipts, template approvals, quality and account alerts, calls, groups | **Required** | Meta app dashboard + server env (`WHATSAPP_WEBHOOK_VERIFY_TOKEN`) |
| **Embedded Signup** | The one-click **Connect with Meta** button | Optional (without it, workspaces paste IDs and a token by hand) | Meta app dashboard + platform env (`NEXT_PUBLIC_META_*`) |
| **WhatsApp Business Calling** | WhatsApp voice calls with customers, with the audio in the agent's browser | Optional | Per workspace on the **Calls** page; platform env `NEXT_PUBLIC_TURN_*` for a TURN relay |
| **Messenger and Instagram** | Facebook Page and Instagram messages in the inbox, comment automations, social posts | Optional | Meta app (same app, webhook `/api/v1/webhooks/meta`) + per workspace in **Channels** ([Channels](doc:admin/channels)) |
| **Meta ads and lead forms** | Ad reports, Click-to-WhatsApp ads, lead form sync | Optional | Meta app permissions + server env (`META_ADS_VERSION`, default `v27.0`) + per workspace sign-in with Facebook ([Meta Ads & Lead Forms](doc:admin/meta-ads)) |
| **Telegram** | A Telegram bot as an inbox channel | Optional | Per workspace in **Channels**; no server keys ([Telegram & SMS Providers](doc:providers/telegram-sms)) |
| **Twilio / Exotel (SMS)** | SMS as an inbox channel and campaign fallback | Optional | Per workspace in **Channels**; no server keys ([Telegram & SMS Providers](doc:providers/telegram-sms)) |
| **Twilio / Exotel (phone calls)** | Phone numbers, AI voice bots, voice flows and voice campaigns (Twilio only); Exotel rings the teammate's own phone first | Optional | Per workspace on **Calls**; no server keys ([Twilio & Exotel](doc:providers/twilio-exotel)) |
| **E-mail mailbox (IMAP/SMTP)** | A support mailbox as an inbox channel | Optional | Per workspace in **Channels** ([E-mail Inbox](doc:admin/email-inbox)) |
| **AI model** (Google Gemini, OpenAI or Anthropic Claude) | AI agents, reply suggestions, conversation summaries, copywriter, compliance check, chatbot generation, knowledge base answers | Optional (without a key the platform hides the AI features) | Server env (`AI_PROVIDER`, `OPENAI_*`, `ANTHROPIC_*`); a workspace can also add its own key ([AI Providers](doc:providers/ai)) |
| **OpenAI transcription** | Written-out text of recorded calls | Optional | Server env (`OPENAI_TRANSCRIPTION_KEY`, `OPENAI_TRANSCRIPTION_MODEL`, default `whisper-1`) |
| **NVIDIA image generation** | The `POST /ai/generate-image` endpoint | Optional | Server env (`NVIDIA_*`) |
| **Razorpay** (SaaS billing) | Charging workspaces for their OmniConnect plan in India (INR) | Required if you sell plans in India | Server env (`RAZORPAY_*`) |
| **Creem** (SaaS billing) | Charging workspaces outside India (USD/EUR) | Optional | Server env (`CREEM_*`) |
| **Razorpay / Creem** (merchant payments) | Payment links and QR codes a workspace sends to *its* customers | Optional | Per workspace in **Commerce → Payments** |
| **Google** | Google Sheets connector (rows from rules and chatbots), Google Calendar for bookings, the Google sign-in button | Optional | Server env (`GOOGLE_*`) + platform env (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`) + per workspace in **Connectors → Integrations** |
| **Facebook / Apple sign-in** | The Facebook and Apple buttons on `/signin` and `/signup` | Optional | Server env (`FACEBOOK_*`, `APPLE_CLIENT_ID`) + platform env (`NEXT_PUBLIC_FACEBOOK_APP_ID`, `NEXT_PUBLIC_APPLE_*`) |
| **HubSpot** | Two-way contact sync, workflow action "send WhatsApp template", timeline events | Optional | Server env (`HUBSPOT_*`) + per workspace in **Connectors → Integrations** |
| **Salesforce / Zoho CRM** | Contact and lead sync with field mapping | Optional | Server env (`SALESFORCE_*`, `ZOHO_*`) + per workspace in **Connectors → Integrations** |
| **WooCommerce** | Copies products and orders from a WordPress store, discount codes, WhatsApp order updates | Optional | Per workspace with the store's own REST keys; no server keys |
| **Shopify** | Order updates, abandoned carts, COD confirmation, Shopify billing | Optional | Server env (`SHOPIFY_*`) + per workspace in **Commerce → Shopify store** |
| **SMTP e-mail** | Sign-in, sign-up, password reset and 2FA codes, invitations, invoices, scheduled reports, chat exports | **Required** in production | Server env (`MAIL_*`) |
| **Web Push (VAPID)** | Browser notifications for team members | Optional | Server env (`VAPID_*`) + platform env (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`) |
| **FCM / APNs** | Push to a mobile app you build yourself | Optional | Server env (`FCM_*`, `APNS_*`) |

:::note Workspace keys are stored encrypted
The tokens and keys a workspace connects (WhatsApp, Meta, Telegram, Twilio, Exotel, mailbox, CRM, payment and AI keys) are stored encrypted with `APP_KEY` and are never returned in full by the API. Never change `APP_KEY` on a live server: every stored token would become unreadable and every workspace would have to reconnect.
:::

## Environment variables at a glance

### API (`api/.env`)

| Group | Variables |
|---|---|
| Meta / WhatsApp | `META_APP_ID`, `META_APP_SECRET`, `META_GRAPH_VERSION` (default `v23.0`), `META_ADS_VERSION` (default `v27.0`), `META_CONFIG_ID`, `META_FLOW_JSON_VERSION` (default `7.3`), `WHATSAPP_WEBHOOK_VERIFY_TOKEN` |
| AI | `AI_PROVIDER`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_BASE_URL`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `OPENAI_TRANSCRIPTION_KEY`, `OPENAI_TRANSCRIPTION_MODEL`, `NVIDIA_API_KEY`, `NVIDIA_IMAGE_API_BASE`, `NVIDIA_IMAGE_MODEL` |
| SaaS billing | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, `PLAN_<TIER>_<CYCLE>_<CUR>` prices, `RAZORPAY_PLAN_<TIER>_<CYCLE>`, `CREEM_PRODUCT_<TIER>_<CYCLE>_<CUR>` (tiers `STARTER`, `PRO`, `ENTERPRISE`; the older `RAZORPAY_PLAN_MONTHLY` and `CREEM_PRODUCT_MONTHLY_USD` style keys still work for Pro), `PLAN_CONTACT_URL` |
| Invoices | `COMPANY_LEGAL_NAME`, `COMPANY_ADDRESS_LINE1`, `COMPANY_ADDRESS_LINE2`, `COMPANY_CITY`, `COMPANY_STATE`, `COMPANY_ZIP`, `COMPANY_COUNTRY`, `COMPANY_GSTIN`, `COMPANY_EMAIL`, `COMPANY_PHONE`, `COMPANY_WEBSITE`, `GST_RATE`, `GST_SAC_CODE`, `GST_INCLUSIVE` |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_SHEETS_REDIRECT_URI` |
| HubSpot | `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET`, `HUBSPOT_REDIRECT_URI`, `HUBSPOT_WEBHOOK_URL`, `HUBSPOT_WORKFLOW_ACTION_URL`, `HUBSPOT_TIMELINE_EVENT_TYPE` |
| Salesforce / Zoho | `SALESFORCE_CLIENT_ID`, `SALESFORCE_CLIENT_SECRET`, `SALESFORCE_LOGIN_URL` (default `https://login.salesforce.com`), `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, `ZOHO_ACCOUNTS_URL` (default `https://accounts.zoho.com`) |
| Shopify | `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_API_VERSION` (default `2025-07`), `SHOPIFY_SCOPES`, `SHOPIFY_REDIRECT_URI`, `SHOPIFY_WEBHOOK_URL`, `SHOPIFY_APP_STORE_URL`, `SHOPIFY_DEFAULT_COUNTRY` |
| Social sign-in | `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` (fall back to `META_APP_ID`/`META_APP_SECRET`), `APPLE_CLIENT_ID` |
| E-mail | `EMAIL_CHANNEL_ALLOW_PRIVATE_HOSTS`, `MAIL_MAILER`, `MAIL_SCHEME`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `SIGNUP_EMAIL_OTP` |
| Push | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `PUSH_ACTION_SECRET`, `LANDING_PUSH_ADMIN_SECRET`, `FCM_CREDENTIALS`, `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY`, `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_PRIVATE_KEY`, `APNS_BUNDLE_ID`, `APNS_PRODUCTION` |

### Customer Platform (`platform/`)

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_META_APP_ID`, `NEXT_PUBLIC_META_CONFIG_ID`, `NEXT_PUBLIC_META_GRAPH_VERSION` | Shows the **Connect with Meta** (Embedded Signup) button |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_FACEBOOK_APP_ID`, `NEXT_PUBLIC_APPLE_CLIENT_ID`, `NEXT_PUBLIC_APPLE_REDIRECT_URI` | Show the Google, Facebook and Apple sign-in buttons; each button appears only when its ID is set |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Enables **Turn on for this device** under browser notifications |
| `NEXT_PUBLIC_TURN_URL`, `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_PASSWORD` | TURN relay for WhatsApp calls in the browser |

`NEXT_PUBLIC_*` values are baked into the build. After changing one, delete `.next`, rebuild and restart or redeploy the platform. See [Deploy the Platform & Website](doc:installation/frontend-hosting).

## Applying a change to the API `.env`

On the server, after editing `/var/www/omniconnect-api/shared/.env`:

```bash
cd /var/www/omniconnect-api/current
sudo -u www-data -H php8.3 artisan optimize
sudo systemctl restart omniconnect-queue omniconnect-reverb
```

`artisan optimize` rebuilds the cached config. Without it the API keeps reading the old values. The queue worker must be restarted because it also caches config, and webhooks, campaigns and e-mails all run on the queue.

## The public callback URLs

Every external service calls the API on its public domain. With `APP_URL=https://api.yourdomain.com`:

| URL | Called by |
|---|---|
| `https://api.yourdomain.com/api/v1/webhooks/whatsapp` | Meta, WhatsApp (GET verify + POST events) |
| `https://api.yourdomain.com/api/v1/webhooks/meta` | Meta, Messenger and Instagram (same verify token) |
| `https://api.yourdomain.com/api/v1/webhooks/channels/{id}` | Telegram and Twilio SMS for one workspace channel (set by OmniConnect when the channel is connected) |
| `https://api.yourdomain.com/api/v1/webhooks/channels/{id}/exotel/{token}` | Exotel SMS (incoming SMS and delivery reports) |
| `https://api.yourdomain.com/api/v1/webhooks/phone/{line}/...` | Twilio phone numbers (answer, status, call steps) |
| `https://api.yourdomain.com/api/v1/webhooks/exotel/{line}/{token}/{step}` | Exotel phone numbers (passthru, connect, status) |
| `https://api.yourdomain.com/api/v1/subscriptions/webhook` | Your Razorpay account (SaaS subscriptions) |
| `https://api.yourdomain.com/api/v1/subscriptions/creem-webhook` | Your Creem account (SaaS subscriptions) |
| `https://api.yourdomain.com/api/v1/connectors/razorpay/webhook` | A workspace's own Razorpay account (payment links, QR) |
| `https://api.yourdomain.com/api/v1/connectors/creem/webhook` | A workspace's own Creem account |
| `https://api.yourdomain.com/api/v1/connectors/google/callback` | Google OAuth (Sheets) |
| `https://api.yourdomain.com/api/v1/auth/apple/callback` | Apple (Sign in with Apple Return URL, only if you use the Apple button) |
| `https://api.yourdomain.com/api/v1/connectors/hubspot/callback`, `/webhook`, `/workflow-action` | HubSpot |
| `https://api.yourdomain.com/api/v1/connectors/shopify/install`, `/callback`, `/webhook`, `/compliance/...` | Shopify |
| `https://api.yourdomain.com/api/v1/connectors/woocommerce/webhook/{id}` | A workspace's WooCommerce store |
| `https://app.yourdomain.com/connect/meta`, `/connect/google-calendar`, `/connect/salesforce`, `/connect/zoho` | OAuth redirects back to the platform, built from `FRONTEND_URL` |

The API addresses are built from `APP_URL`. All of them must be reachable over HTTPS with a valid certificate. See [Domains, Nginx & SSL](doc:installation/domains-ssl).

## Suggested order

:::steps
### E-mail first
Configure SMTP so sign-in, sign-up and password reset codes, two-step verification and invitations work. See [E-mail (SMTP)](doc:providers/email-smtp).

### Meta app and webhook
Create the Meta app, set `META_*`, then register the webhook. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app) and [WhatsApp Webhook](doc:providers/whatsapp-webhook).

### Embedded Signup
Add the configuration ID so workspaces can connect a number in one click. See [Embedded Signup & Phone Numbers](doc:providers/embedded-signup).

### Billing
Add Razorpay (and optionally Creem) plans for the Starter, Pro and Enterprise tiers so workspaces can subscribe after the 14-day trial. See [Payments (Razorpay & Creem)](doc:providers/payments).

### Everything else, as needed
AI, transcription, Google, HubSpot, Salesforce, Zoho, Shopify, Messenger and Instagram webhooks, WhatsApp calling and push can be added at any time. Telegram, SMS, Twilio, Exotel, e-mail mailboxes and WooCommerce need nothing on the server: each workspace connects its own account.
:::

For running costs of each service, see [Third-Party Service Costs](doc:admin/third-party-costs).

## Related

:::cards
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) Create the Meta app that powers every WhatsApp feature.
- [Environment Configuration](doc:installation/environment-configuration) Every API and platform variable explained.
- [Third-Party Service Costs](doc:admin/third-party-costs) What Meta, AI and payment providers charge.
- [Troubleshooting](doc:installation/troubleshooting) Fixes for the most common setup problems.
:::
