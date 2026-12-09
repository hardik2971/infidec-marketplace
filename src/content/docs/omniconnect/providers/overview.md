---
title: Providers Overview
description: Every external service OmniConnect connects to, what each one powers, which are required, the environment variables involved and where each is configured.
---

OmniConnect does not send WhatsApp messages, take payments or generate AI text by itself. It talks to **providers**: Meta's WhatsApp Cloud API, an AI model, payment gateways, Google, HubSpot, Shopify, an SMTP server and push services. This page lists all of them. The pages that follow explain each provider's console step by step.

Two people set providers up:

- **You, the platform operator** (whoever runs the API server). You create the Meta app, the Google, HubSpot and Shopify apps, and the AI, SMTP, push and SaaS-billing keys, and put them in the API `.env` (plus a few public values in the Customer Platform env).
- **Each workspace owner or administrator**. Inside the platform they connect *their own* WhatsApp number, *their own* Razorpay or Creem account for payment links, and authorise HubSpot, Google Sheets and Shopify with one click. They never see your server keys.

## What each provider powers

| Provider | Powers | Required? | Configured |
|---|---|---|---|
| **Meta app (WhatsApp Cloud API)** | Sending and receiving messages, templates, campaigns, chatbots, flows, groups, calling, catalog | **Required** | Server env (`META_*`) + per workspace: the number connected in **Settings → WhatsApp channel** |
| **WhatsApp webhook** | Inbound messages, delivery and read receipts, template approvals, quality and account alerts, calls, groups | **Required** | Meta app dashboard + server env (`WHATSAPP_WEBHOOK_VERIFY_TOKEN`) |
| **Embedded Signup** | The one-click **Connect with Meta** button | Optional (without it, workspaces paste IDs and a token by hand) | Meta app dashboard + platform env (`NEXT_PUBLIC_META_*`) |
| **WhatsApp Business Calling** | Browser voice calls with customers | Optional | Per workspace on the **Calls** page; platform env `NEXT_PUBLIC_TURN_*` for a TURN relay |
| **AI model** (Google Gemini, OpenAI or Anthropic Claude) | Reply suggestions, AI agent, conversation summaries, copywriter, compliance check, chatbot generation, knowledge base | Optional (without a key the platform hides the AI features) | Server env (`AI_PROVIDER`, `OPENAI_*`, `ANTHROPIC_*`) |
| **NVIDIA image generation** | The `POST /ai/generate-image` endpoint | Optional | Server env (`NVIDIA_*`) |
| **Razorpay** (SaaS billing) | Charging workspaces for their OmniConnect plan in India (INR) | Required if you sell plans in India | Server env (`RAZORPAY_*`) |
| **Creem** (SaaS billing) | Charging workspaces outside India (USD/EUR) | Optional | Server env (`CREEM_*`) |
| **Razorpay / Creem** (merchant payments) | Payment links and QR codes a workspace sends to *its* customers | Optional | Per workspace in **Commerce → Payments** |
| **Google** | Google Sheets connector (rows from rules and chatbots); the Google sign-in button | Optional | Server env (`GOOGLE_*`) + platform env (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`) + per workspace in **Connectors → Integrations** |
| **Facebook / Apple sign-in** | The Facebook and Apple buttons on `/signin` and `/signup` | Optional | Server env (`FACEBOOK_*`, `APPLE_CLIENT_ID`) + platform env (`NEXT_PUBLIC_FACEBOOK_APP_ID`, `NEXT_PUBLIC_APPLE_*`) |
| **HubSpot** | Two-way contact sync, workflow action "send WhatsApp template", timeline events | Optional | Server env (`HUBSPOT_*`) + per workspace in **Connectors → Integrations** |
| **Shopify** | Order updates, abandoned carts, COD confirmation, Shopify billing | Optional | Server env (`SHOPIFY_*`) + per workspace in **Commerce → Shopify store** |
| **SMTP e-mail** | Sign-in, sign-up, password reset and 2FA codes, invitations, scheduled reports, chat exports | **Required** in production | Server env (`MAIL_*`) |
| **Web Push (VAPID)** | Browser notifications for team members | Optional | Server env (`VAPID_*`) + platform env (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`) |
| **FCM / APNs** | Push to a mobile app you build yourself | Optional | Server env (`FCM_*`, `APNS_*`) |

:::note Workspace keys are stored encrypted
The WhatsApp access token a workspace connects is stored with Laravel's `encrypted` cast (keyed by `APP_KEY`) and is never returned by the API. Never change `APP_KEY` on a live server: every stored token would become unreadable and every workspace would have to reconnect.
:::

## Environment variables at a glance

### API (`omniconnect-api/.env`)

| Group | Variables |
|---|---|
| Meta / WhatsApp | `META_APP_ID`, `META_APP_SECRET`, `META_GRAPH_VERSION` (default `v23.0`), `META_CONFIG_ID`, `META_FLOW_JSON_VERSION` (default `7.3`), `WHATSAPP_WEBHOOK_VERIFY_TOKEN` |
| AI | `AI_PROVIDER`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_BASE_URL`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `NVIDIA_API_KEY`, `NVIDIA_IMAGE_API_BASE`, `NVIDIA_IMAGE_MODEL` |
| SaaS billing | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_PLAN_MONTHLY`, `RAZORPAY_PLAN_ANNUAL`, `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, `CREEM_PRODUCT_MONTHLY_USD`, `CREEM_PRODUCT_ANNUAL_USD`, `CREEM_PRODUCT_MONTHLY_EUR`, `CREEM_PRODUCT_ANNUAL_EUR` |
| Invoices | `COMPANY_LEGAL_NAME`, `COMPANY_ADDRESS_LINE1`, `COMPANY_ADDRESS_LINE2`, `COMPANY_CITY`, `COMPANY_STATE`, `COMPANY_ZIP`, `COMPANY_COUNTRY`, `COMPANY_GSTIN`, `COMPANY_EMAIL`, `COMPANY_PHONE`, `COMPANY_WEBSITE`, `GST_RATE`, `GST_SAC_CODE`, `GST_INCLUSIVE` |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_SHEETS_REDIRECT_URI` |
| HubSpot | `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET`, `HUBSPOT_REDIRECT_URI`, `HUBSPOT_WEBHOOK_URL`, `HUBSPOT_WORKFLOW_ACTION_URL`, `HUBSPOT_TIMELINE_EVENT_TYPE` |
| Shopify | `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_API_VERSION` (default `2025-07`), `SHOPIFY_SCOPES`, `SHOPIFY_REDIRECT_URI`, `SHOPIFY_WEBHOOK_URL`, `SHOPIFY_APP_STORE_URL`, `SHOPIFY_DEFAULT_COUNTRY` |
| Social sign-in | `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` (fall back to `META_APP_ID`/`META_APP_SECRET`), `APPLE_CLIENT_ID` |
| E-mail | `MAIL_MAILER`, `MAIL_SCHEME`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `SIGNUP_EMAIL_OTP` |
| Push | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `PUSH_ACTION_SECRET`, `LANDING_PUSH_ADMIN_SECRET`, `FCM_CREDENTIALS`, `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY`, `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_PRIVATE_KEY`, `APNS_BUNDLE_ID`, `APNS_PRODUCTION` |

### Customer Platform (`omniconnect-front`)

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_META_APP_ID`, `NEXT_PUBLIC_META_CONFIG_ID`, `NEXT_PUBLIC_META_GRAPH_VERSION` | Shows the **Connect with Meta** (Embedded Signup) button |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_FACEBOOK_APP_ID`, `NEXT_PUBLIC_APPLE_CLIENT_ID`, `NEXT_PUBLIC_APPLE_REDIRECT_URI` | Show the Google, Facebook and Apple sign-in buttons; each button appears only when its ID is set |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Enables **Turn on for this device** under browser notifications |
| `NEXT_PUBLIC_TURN_URL`, `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_PASSWORD` | TURN relay for browser calls |

`NEXT_PUBLIC_*` values are baked into the build. After changing one, delete `.next` and rebuild and redeploy the platform. See [Deploy the Platform & Website](doc:installation/frontend-hosting).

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
| `https://api.yourdomain.com/api/v1/webhooks/whatsapp` | Meta (GET verify + POST events) |
| `https://api.yourdomain.com/api/v1/subscriptions/webhook` | Your Razorpay account (SaaS subscriptions) |
| `https://api.yourdomain.com/api/v1/subscriptions/creem-webhook` | Your Creem account (SaaS subscriptions) |
| `https://api.yourdomain.com/api/v1/connectors/razorpay/webhook` | A workspace's own Razorpay account (payment links, QR) |
| `https://api.yourdomain.com/api/v1/connectors/creem/webhook` | A workspace's own Creem account |
| `https://api.yourdomain.com/api/v1/connectors/google/callback` | Google OAuth (Sheets) |
| `https://api.yourdomain.com/api/v1/auth/apple/callback` | Apple (Sign in with Apple Return URL, only if you use the Apple button) |
| `https://api.yourdomain.com/api/v1/connectors/hubspot/callback`, `/webhook`, `/workflow-action` | HubSpot |
| `https://api.yourdomain.com/api/v1/connectors/shopify/install`, `/callback`, `/webhook`, `/compliance/...` | Shopify |

All of them must be reachable over HTTPS with a valid certificate. See [Domains, Nginx & SSL](doc:installation/domains-ssl).

## Suggested order

:::steps
### E-mail first
Configure SMTP so sign-in, sign-up and password reset codes, two-step verification and invitations work. See [E-mail (SMTP)](doc:providers/email-smtp).

### Meta app and webhook
Create the Meta app, set `META_*`, then register the webhook. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app) and [WhatsApp Webhook](doc:providers/whatsapp-webhook).

### Embedded Signup
Add the configuration ID so workspaces can connect a number in one click. See [Embedded Signup & Phone Numbers](doc:providers/embedded-signup).

### Billing
Add Razorpay (and optionally Creem) plans so workspaces can subscribe after the 14-day trial. See [Payments (Razorpay & Creem)](doc:providers/payments).

### Everything else, as needed
AI, Google, HubSpot, Shopify, calling and push can be added at any time.
:::

For running costs of each service, see [Third-Party Service Costs](doc:admin/third-party-costs).

## Related

:::cards
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) Create the Meta app that powers every WhatsApp feature.
- [Environment Configuration](doc:installation/environment-configuration) Every API and platform variable explained.
- [Third-Party Service Costs](doc:admin/third-party-costs) What Meta, AI and payment providers charge.
- [Troubleshooting](doc:installation/troubleshooting) Fixes for the most common setup problems.
:::
