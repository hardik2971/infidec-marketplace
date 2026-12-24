---
title: Third-Party Service Costs
description: OmniConnect is a one-time purchase. The server, domain, Meta WhatsApp charges and ad spend, Twilio and Exotel, AI providers, payment gateways, e-mail and optional services are billed by their own providers.
---

OmniConnect is a one-time purchase. The **external services it connects to are not included**: each provider bills its account holder directly. Nothing on this page is charged by the author of OmniConnect. Some costs are yours as the platform owner; others are paid by **each business** that uses your platform, because they connect their own accounts.

:::warning Not included in the purchase price
These services involve **additional costs that are not covered by the purchase price**. Every one of them is optional except a server and a domain. Providers change prices often and by country, so the figures here are **rough indications**. **Always check each provider's own pricing page** before you set your plan prices.
:::

## Who pays for what

| Service | Needed for | Billed to | Can you launch without it? |
|---|---|---|---|
| **Server** (VPS or cloud VM) | The API, MySQL, the queue worker, Reverb, the scheduler and (optionally) the two Next.js apps | You | **No** |
| **Domain name** and SSL | HTTPS addresses and webhook URLs | You (Let's Encrypt certificates are free) | **No**, providers only call public HTTPS webhooks |
| **Meta app** (Meta for Developers) | Embedded Signup, the WhatsApp, Messenger and Instagram webhooks | Free | Yes, but no WhatsApp without it |
| **WhatsApp messages and calls** (Meta) | Sending templates, business-initiated calls | **Each business**, on its own WhatsApp Business Account | Yes, but no business can message customers without it |
| **Meta ad spend** | Click-to-WhatsApp ads and Instant Form leads | **Each business**, on its own Meta ad account | Yes, ads are optional |
| **Messenger, Instagram, Telegram** | Those inbox channels, comment-to-DM, social posts | Free | Yes |
| **Twilio / Exotel** | SMS, phone numbers, call minutes, voice bots and voice campaigns | **Each business**, on its own account | Yes, SMS and phone calls are optional |
| **E-mail mailbox** (IMAP and SMTP) | The e-mail channel of a workspace | **Each business**, its own mailbox | Yes |
| **AI provider** (OpenAI, Anthropic, Google Gemini or another OpenAI-compatible API) | AI agents, reply suggestions, summaries, copilot, copywriter, flow generation, comment checks | You for the platform key; **each business** if it adds its own key | Yes, AI features are then hidden |
| **OpenAI transcription** | Written-out WhatsApp calls | You (`OPENAI_TRANSCRIPTION_KEY` or `OPENAI_API_KEY`) | Yes, calls are then not transcribed |
| **NVIDIA** image generation | AI images | You (`NVIDIA_API_KEY`) | Yes |
| **Razorpay / Creem** (your own account) | Selling OmniConnect subscriptions to businesses | You (fees per payment received) | Yes, if you bill businesses yourself |
| **Razorpay / Creem** (merchant accounts) | Payment links, QR codes and checkout inside each business's chats | **Each business** (fees per payment) | Yes, commerce payments are optional |
| **Platform e-mail** (SMTP) | Sign-up and sign-in codes, password resets, invitations, scheduled reports, support ticket notices | You | Technically yes (e-mails are only written to the log), but not for real users |
| **Google Cloud OAuth client** | Google Sheets, Google Calendar and the Google sign-in button | Free to create | Yes |
| **HubSpot, Shopify Partner, Salesforce, Zoho** apps | CRM and store integrations | Free to create; each business pays its own plan | Yes |
| **WooCommerce** | Store integration | Each business's own store | Yes |
| **Facebook / Apple sign-in** | The sign-in buttons | Facebook is free; Apple needs an Apple Developer account | Yes, the buttons only appear when configured |
| **TURN relay** | Browser WhatsApp calls behind strict networks | You | Yes, calls then use STUN only |
| **Push** (Web Push, FCM, APNs) | Browser and mobile push notifications | Web Push and FCM are free; APNs needs an Apple Developer account | Yes |
| **Hosting for the Next.js apps** elsewhere (optional) | If you do not run them on your own server | You | Yes |

## Server

The API is a standard Laravel stack (Nginx, PHP-FPM, MySQL 8) plus two long-running services (queue worker and Reverb) and a cron line. The two Next.js apps can run on the same server with PM2.

| Size | Indicative range |
|---|---|
| Small VPS for a pilot (2 vCPU, 4 GB RAM, 40+ GB SSD) | Around US$10–25 per month |
| Larger VM or a separate managed MySQL server for many workspaces | US$40–200+ per month |

See [Requirements](doc:installation/requirements).

## Domain and SSL

A `.com` domain typically costs around **US$10–20 per year**. SSL certificates are **free** from Let's Encrypt. See [Domains, Nginx & SSL](doc:installation/domains-ssl).

## Meta: WhatsApp, Messenger, Instagram and ads

Each business connects **its own** WhatsApp Business Account through Embedded Signup, and Meta bills that account, using the payment method the business adds in Meta Business Manager. OmniConnect adds no fee on top of Meta's charges.

- **Template messages** (marketing, utility, authentication) are charged by Meta per message, with prices that depend on the **category** and the **recipient's country**. Marketing is the most expensive category.
- **Replies inside the 24-hour customer service window** are free under Meta's current rules.
- **WhatsApp Business Calling**: calls the customer starts are free; calls the business starts are charged per minute by Meta, by country.
- **Messenger and Instagram** messages and **comment-to-DM** have no per-message charge from Meta.
- **Meta ads** (click-to-WhatsApp ads created from **Campaigns → Meta ads**) spend the budget the business sets, billed by Meta to the business's own ad account. Instant Form leads have no extra fee.

Check Meta's current rate card on the WhatsApp Business Platform pricing page. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app) and [Meta Ads](doc:admin/meta-ads).

:::tip Free to start building
Creating a Meta app, using the test number Meta provides and receiving messages cost nothing. Costs start when a business sends templates to real customers or runs ads.
:::

## Telegram

**Free.** A business creates a bot with @BotFather and enters its token. Telegram charges nothing for bot messages. See [Telegram & SMS](doc:providers/telegram-sms).

## Twilio and Exotel: SMS and phone calls

Each business connects **its own** Twilio or Exotel account, and the provider bills that account.

| Item | How it is billed |
|---|---|
| **Phone numbers** | A monthly rental per number, by country and number type |
| **SMS** | Per message (per segment), by destination country |
| **Call minutes** | Per minute, inbound and outbound, by country |
| **Voice bots and voice campaigns** | Twilio call minutes, plus the AI provider's tokens for AI answers. Voice bots and voice campaigns work only with **Twilio** numbers; the bots speak with Twilio's built-in voices. |
| **Exotel calls** | Exotel rings the teammate's own phone first and then connects the customer; billed at Exotel's call rates |

:::note SMS to Indian numbers
SMS to numbers in India must follow the **DLT** rules: the business registers with a DLT operator and enters its **DLT entity ID** and approved **template IDs** with its Exotel connection. Registration fees are charged by the DLT operator.
:::

Inside OmniConnect, each plan also limits phone lines and voice minutes per month (`phone_lines_max`, `voice_minutes_per_month` in `api/config/plans.php`). See [Twilio & Exotel](doc:providers/twilio-exotel), [Phone Calls](doc:admin/phone-calls) and [Voice Bots](doc:admin/voice-bots).

## AI providers

OmniConnect calls one AI provider for the AI features. You set the platform key with `AI_PROVIDER` and the matching key in `api/.env`; each workspace can also add **its own** key under **Settings → AI providers**, which is then billed to that business.

| Provider | Typical cost |
|---|---|
| **OpenAI** (`OPENAI_API_KEY`) | Per million input and output tokens, by model; small models cost a fraction of a cent per reply |
| **Anthropic** (`ANTHROPIC_API_KEY`) | Per million tokens, by model |
| **Google Gemini** through its OpenAI-compatible endpoint | Per million tokens; Google offers a free tier with rate limits |
| **Other OpenAI-compatible APIs** (for example Groq, OpenRouter, or Ollama running locally) | Depends on the service; a local model has no per-token cost |
| **OpenAI transcription** (`whisper-1`) for written-out calls | Per minute of audio |
| **NVIDIA** image generation (`NVIDIA_API_KEY`, optional) | Per NVIDIA's API terms |

Each plan caps the **AI replies per month** per workspace (`ai_replies_per_month`: 200 on Starter, 1,000 on Pro, 5,000 on Enterprise). These count AI agent replies in chats and phone calls and comment-to-DM AI checks, which limits your exposure. Set a **monthly spending limit** in your AI provider's console as well. See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

## Payment gateways

There are two separate uses, with separate accounts:

| Use | Account | Who pays the fees |
|---|---|---|
| **Your SaaS subscriptions**: businesses paying you for OmniConnect | Your own Razorpay (INR) and/or Creem (USD, EUR) account, set in the API `.env` | You, per successful payment |
| **Commerce**: a business collecting money from its customers with payment links, QR codes and checkout | Each business connects its **own** Razorpay or Creem account in the platform | That business, per successful payment |

- **Razorpay** charges a percentage per successful transaction in India, with higher rates for international cards and some methods.
- **Creem** is a merchant of record for international card payments and charges a percentage plus a small fixed fee per transaction.

OmniConnect adds no fee to either. See [Payments (Razorpay & Creem)](doc:providers/payments).

## E-mail

| Use | Cost |
|---|---|
| **Platform e-mail** (your SMTP in `MAIL_*`) | A Google Workspace or Microsoft 365 mailbox (per user per month), or a transactional e-mail service, which often has a free tier and then charges per thousand e-mails |
| **E-mail channel** of a workspace | The business's own mailbox and hosting plan |

See [E-mail (SMTP)](doc:providers/email-smtp) and [E-mail Inbox](doc:admin/email-inbox).

## Integrations

| Service | Cost to you |
|---|---|
| **HubSpot** developer account and app | Free to create. Each business uses its own HubSpot account and plan. |
| **Shopify** Partner account and app | Free to create. Each store pays its own Shopify plan. The optional Shopify automations add-on (US$4.99 per 30 days per store) is billed through the store's Shopify bill. |
| **WooCommerce** | Free. Each business uses its own store. |
| **Salesforce** and **Zoho CRM** | Free to register the apps. Each business needs its own CRM plan with API access. |
| **Google Sheets and Google Calendar** | Free. Each business connects its own Google account. |

See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify), [Google Sign-In & Sheets](doc:providers/google) and [Integrations](doc:admin/integrations).

## Push notifications and calling relay

| Service | Cost |
|---|---|
| **Web Push** (VAPID keys) | Free |
| **Firebase Cloud Messaging** (Android, for your own mobile app) | Free |
| **Apple Push Notification service** (iOS, for your own mobile app) | Free to send, but needs the **Apple Developer Program** (US$99 per year) |
| **TURN relay** for browser calls | Free if you run your own (for example coturn on a small VPS); hosted TURN services charge per GB relayed |

See [Push Notifications (Web, FCM, APNs)](doc:providers/push) and [WhatsApp Business Calling](doc:providers/calling).

## Hosting the Next.js apps elsewhere

Running the Customer Platform and the Marketing Website on your own server with PM2 costs nothing extra. If you host them on a platform such as Vercel or Firebase Hosting instead, that platform bills you; Firebase Hosting with server-side rendering needs the **Blaze (pay-as-you-go)** plan. See [Deploy the Platform & Website](doc:installation/frontend-hosting).

## Optional website services

The Marketing Website can use **Cloudflare Turnstile** (free) for spam protection, and **Google Analytics 4** and **Microsoft Clarity** (both free) after the visitor accepts analytics cookies. See [Lead Forms & Spam Protection](doc:web/lead-forms).

:::tip Set spending limits everywhere
AI providers, Twilio, Exotel, Meta ads and most hosting providers support budget alerts or hard limits. Turn them on before you open sign-ups.
:::

## Related

:::cards
- [Requirements](doc:installation/requirements) Versions, server size and the accounts you need.
- [Providers Overview](doc:providers/overview) Connect Meta, AI, payments and connectors.
- [Billing, Plans & Limits](doc:admin/billing) What your customers pay you.
- [Installation Overview](doc:installation/overview) The full install, step by step.
:::
