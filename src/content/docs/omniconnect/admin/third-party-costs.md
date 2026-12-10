---
title: Third-Party Service Costs
description: OmniConnect is a one-time purchase. The server, domain, Meta WhatsApp charges, AI, payment gateways, e-mail and optional services are billed by their own providers.
---

OmniConnect is a one-time purchase. The **external services it connects to are not included**: each provider bills its account holder directly. Nothing on this page is charged by Infidec. Some costs are yours as the platform owner; others are paid by **each business** that uses your platform, because they connect their own accounts.

:::warning Not included in the purchase price
Every service below has its own price list, and providers change prices often and by country. The figures here are **rough indications at the time of writing**, in US dollars. **Always check each provider's own pricing page** before you set your plan prices.
:::

## Who pays for what

| Service | Needed for | Billed to | Can you launch without it? |
|---|---|---|---|
| **Server** (VPS or cloud VM) | The API, MySQL, the queue worker, Reverb and the scheduler | You | **No** |
| **Domain name** | HTTPS addresses for the API, platform and website, and webhook URLs for Meta and the gateways | You | **No**, Meta's webhook needs a public HTTPS address |
| **Meta app** (Meta for Developers) | Embedded Signup and the WhatsApp webhook | Free | **No** |
| **WhatsApp messages and calls** (Meta) | Sending templates, business-initiated calls | **Each business**, on its own WhatsApp Business Account | Yes, but no business can message customers without it |
| **AI provider** (Anthropic, OpenAI, Google Gemini or another OpenAI-compatible API) | Reply suggestions, summaries, copywriter, compliance check, flow generation, AI agent | You | Yes, AI features are then hidden |
| **Razorpay / Creem** (your own account) | Selling OmniConnect subscriptions to businesses | You (fees per payment received) | Yes, if you bill businesses yourself |
| **Razorpay / Creem** (merchant accounts) | Payment links, QR codes and checkout inside each business's chats | **Each business** (fees per payment) | Yes, commerce payments are optional |
| **SMTP e-mail** | Sign-up e-mail codes, password-reset codes, invitations, scheduled reports and chat exports | You | Technically yes (e-mails are only written to the log and the sign-up code step is skipped unless `SIGNUP_EMAIL_OTP` is on), but not for real users |
| **Firebase Hosting** (Blaze plan) | Hosting the two Next.js apps with server rendering | You | Yes, you can run them with Node.js on your own server instead |
| **Google Cloud OAuth client** | Google Sheets integration and the Google sign-in button | Free to create | Yes, optional |
| **Facebook / Apple sign-in** | The Facebook and Apple sign-in buttons | Facebook is free (it can reuse your Meta app); Apple needs an Apple Developer account | Yes, the buttons only appear when configured |
| **HubSpot developer account** | HubSpot integration app | Free to create | Yes, optional integration |
| **Shopify Partner account** | Shopify app for orders and abandoned carts | Free to create | Yes, optional integration |
| **TURN relay** | Browser WhatsApp calls behind strict networks | You | Yes, calls then use STUN only |
| **Push** (Web Push, FCM, APNs) | Browser and mobile push notifications | Web Push and FCM are free; APNs needs an Apple Developer account | Yes, push is optional |

## Server

The API is a standard Laravel stack (Nginx, PHP-FPM, MySQL 8) plus two long-running services (queue worker and Reverb) and a cron line.

| Size | Indicative range |
|---|---|
| Small VPS for a pilot (2 vCPU, 4 GB RAM, 40+ GB SSD) | Around US$10–25 per month |
| Larger VM or a separate managed MySQL server for many workspaces | US$40–200+ per month |

If you serve the two Next.js apps from the same server with Node.js instead of Firebase Hosting, size it for that too. See [Requirements](doc:installation/requirements).

## Domain and SSL

A `.com` domain typically costs around **US$10–20 per year**. SSL certificates are **free** from Let's Encrypt. You need HTTPS addresses for the API (for example `https://api.yourdomain.com`) and the platform; the website can use your main domain. See [Domains, Nginx & SSL](doc:installation/domains-ssl).

## Meta: WhatsApp messages and calls

Each business connects **its own** WhatsApp Business Account through Embedded Signup, and Meta bills that account, using the payment method the business adds in Meta Business Manager. OmniConnect adds no fee on top of Meta's charges.

- **Template messages** (marketing, utility, authentication) are charged by Meta per message, with prices that depend on the **category** and the **recipient's country**. Marketing is the most expensive category.
- **Replies inside the 24-hour customer service window** (free-form service messages) are free, and utility templates sent inside an open window are free under Meta's current rules.
- **WhatsApp Business Calling**: calls the customer starts are free; calls the business starts are charged per minute by Meta, by country.

Check Meta's current rate card on the WhatsApp Business Platform pricing page. In the platform, the campaign wizard reminds users that Meta charges for delivered marketing messages. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app).

:::tip Free to start building
Creating a Meta app, using the test number Meta provides and receiving messages cost nothing. Costs start when a business sends templates to real customers.
:::

## AI provider

OmniConnect calls one AI provider for every AI feature. You choose it with `AI_PROVIDER` and pay that provider per token used.

| Provider | Typical cost |
|---|---|
| **Anthropic** (`ANTHROPIC_API_KEY`) | Per million input and output tokens, by model |
| **OpenAI** (`OPENAI_API_KEY`) | Per million tokens, by model; small models cost a fraction of a cent per reply |
| **Google Gemini** through its OpenAI-compatible endpoint | Per million tokens; Google offers a free tier with rate limits |
| **Other OpenAI-compatible APIs** (for example Groq, OpenRouter, or Ollama running locally) | Depends on the service; a local model has no per-token cost |
| **NVIDIA** image generation (`NVIDIA_API_KEY`, optional) | Per NVIDIA's API terms |

The seeded plan includes **1,000 AI replies per month** per workspace. The AI agent stops at that number, which limits your exposure; reply suggestions, summaries, the copywriter and **Try it** are not counted. Set a **monthly spending limit** in your AI provider's console as well. See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

## Payment gateways

There are two separate uses, with separate accounts:

| Use | Account | Who pays the fees |
|---|---|---|
| **Your SaaS subscriptions**: businesses paying you for OmniConnect | Your own Razorpay and/or Creem account, set in the API `.env` | You, per successful payment |
| **Commerce**: a business collecting money from its customers with payment links, QR codes and checkout | Each business connects its **own** Razorpay or Creem account in the platform | That business, per successful payment |

- **Razorpay** charges a percentage per successful transaction in India, with higher rates for international cards and some methods. There is no monthly fee on the standard plan.
- **Creem** is a merchant of record for international card payments and charges a percentage plus a small fixed fee per transaction.

OmniConnect adds no fee to either. See [Payments (Razorpay & Creem)](doc:providers/payments).

## E-mail (SMTP)

Any SMTP server works. A Google Workspace or Microsoft 365 mailbox is fine to start (billed per user per month). Transactional e-mail services with SMTP often have a free tier and then charge per thousand e-mails. See [E-mail (SMTP)](doc:providers/email-smtp).

## Firebase Hosting and Google Cloud

If you publish the Customer Platform and the Marketing Website on **Firebase Hosting**, the server-rendered pages run in Cloud Functions, which requires the **Blaze (pay-as-you-go)** plan. There is a generous free quota; above it you pay per invocation, compute time and GB transferred. Cloud Build and Artifact Registry, used during deployment, may add small charges. Set a **budget alert** in Google Cloud. See [Deploy the Platform & Website](doc:installation/frontend-hosting).

A Google Cloud OAuth client for the Google Sheets integration and Google sign-in is free.

## Integrations

| Service | Cost to you |
|---|---|
| **HubSpot** developer account and app | Free to create. Each business uses its own HubSpot account and plan. |
| **Shopify** Partner account and app | Free to create. Each store pays its own Shopify plan. The optional Shopify automations add-on (US$4.99 a month per store) is billed through Shopify. |
| **Google Sheets** | Free. Each business connects its own Google account. |

See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) and [Google Sign-In & Sheets](doc:providers/google).

## Push notifications and calling relay

| Service | Cost |
|---|---|
| **Web Push** (VAPID keys) | Free |
| **Firebase Cloud Messaging** (Android, for your own mobile app) | Free |
| **Apple Push Notification service** (iOS, for your own mobile app) | Free to send, but needs the **Apple Developer Program** (US$99 per year) |
| **TURN relay** for browser calls | Free if you run your own (for example coturn on a small VPS); hosted TURN services charge per GB relayed |

See [Push Notifications (Web, FCM, APNs)](doc:providers/push) and [WhatsApp Business Calling](doc:providers/calling).

## Optional website services

The Marketing Website can use **Cloudflare Turnstile** (free) for spam protection, and **Google Analytics 4** and **Microsoft Clarity** (both free) after the visitor accepts analytics cookies. See [Lead Forms & Spam Protection](doc:web/lead-forms).

:::tip Set spending limits everywhere
AI providers, Google Cloud and most hosting providers support budget alerts or hard limits. Turn them on before you open sign-ups.
:::

## Related

:::cards
- [Requirements](doc:installation/requirements) Versions, server size and the accounts you need.
- [Providers Overview](doc:providers/overview) Connect Meta, AI, payments and connectors.
- [Billing, Plans & Limits](doc:admin/billing) What your customers pay you.
- [Installation Overview](doc:installation/overview) The full install, step by step.
:::
