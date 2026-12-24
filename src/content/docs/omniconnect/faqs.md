---
title: FAQs
description: Answers to common OmniConnect questions about installation, sample data, channels, the WhatsApp Cloud API, templates, Meta costs, AI, payments, billing, deployment and customisation.
---

## General

### What exactly do I get?
Three apps that work together, plus server templates and an offline guide: the **API** (`api/`, Laravel 12 with MySQL, a queue worker, the scheduler and Reverb websockets), the **Customer Platform** (`platform/`, Next.js 16) where businesses run their inbox, calls, campaigns, automations, CRM and commerce, the **Marketing Website** (`website/`, Next.js 16) that sells the service, `deployment/` (Nginx, systemd, cron and PM2 templates) and `documentation/`. No keys, `.env` files or database are included. See [Introduction](doc:intro) and [Platform Overview](doc:admin/overview).

### Is OmniConnect for one business or many?
Many. Every sign-up creates its own **workspace** with its own WhatsApp number and other channels, contacts, team, chatbots, catalog and subscription. You can run it for your own company or sell it as a SaaS to other businesses, who pay you through the built-in billing ([Billing, Plans & Limits](doc:admin/billing)).

### Is there a live demo?
Yes. Website: [omniconnect-infidec.web.app](https://omniconnect-infidec.web.app). Platform: [omniconnect-infidec-platform.web.app](https://omniconnect-infidec-platform.web.app), sign in with `demo@omniconnect.test` / `Demo@12345` (or click the demo card on the sign-in page). The demo workspace **Lumen Living** is filled with fictitious sample data and reset every night. No channel is connected, so sending is disabled, but every screen can be explored ([Demo Instructions](doc:admin/demo-instructions)).

### Is there a mobile app?
No, the package contains no mobile app. The API is ready for one: the same REST API the platform uses, plus mobile push through **FCM HTTP v1** (Android) and **APNs** (iOS). Your team can reply from any phone browser using the Customer Platform, which is responsive and supports browser push ([Push Notifications (Web, FCM, APNs)](doc:providers/push)).

## Installation

### What server do I need?
An Ubuntu server with Nginx, PHP 8.2 or newer (8.3 recommended) with PHP-FPM, MySQL 8 and Composer, where you can run two background services (the queue worker and Reverb) and a cron line for the scheduler. Node.js 22 LTS is needed to build and run the two Next.js apps ([Requirements](doc:installation/requirements)).

### Can I use shared hosting?
Only if it gives you SSH, Composer and long-running processes. The queue worker and the Reverb websocket server must run all the time, and the scheduler needs a cron entry every minute. Most shared hosting plans do not allow that, so use a VPS ([Ubuntu Server Deployment (API)](doc:installation/ubuntu-server)).

### Can I try it on my own computer first?
Yes. Run the API with `php artisan serve`, `php artisan queue:work`, `php artisan schedule:work` and `php artisan reverb:start`, and the two apps with `npm run dev` (platform on port 3001, website on port 3000) ([Localhost Setup](doc:installation/localhost-setup)).

### How do I create the demo workspace on my installation?
Run `php artisan omniconnect:demo-account` (options `--email`, `--password`, `--business`) to create or reset the demo login with a long trial, then `php artisan omniconnect:demo-data` to fill it with fictitious sample data. `--reset` refreshes the sample data, and `DEMO_RESET_EMAIL` in the API `.env` resets it every night at 04:00. To show the click-to-fill card on the sign-in page, set `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` in the platform and rebuild ([Sample Data & Demo Reset](doc:installation/sample-data), [Demo Account](doc:installation/demo-account)).

### Can I explore every screen without any third-party account?
Yes. Install locally, load the sample data and sign in. Channels, payments and AI simply show that they are not connected until you add keys ([Localhost Setup](doc:installation/localhost-setup)).

### How do I update to a new version?
Back up the database and `.env`, copy the new files while keeping `.env` and `storage/`, run `composer install --no-dev --optimize-autoloader`, `php artisan migrate --force`, `php artisan db:seed --force` and `php artisan optimize`, restart the queue worker and Reverb, and rebuild both Next.js apps ([Updating to a New Version](doc:installation/updating)).

### The inbox does not update live
Realtime needs Reverb. Check that the Reverb service is running, that Nginx proxies `/app` and `/apps` to it, and that the platform has `NEXT_PUBLIC_REVERB_APP_KEY`, `NEXT_PUBLIC_REVERB_HOST`, `NEXT_PUBLIC_REVERB_PORT` and `NEXT_PUBLIC_REVERB_SCHEME` set. An empty `NEXT_PUBLIC_REVERB_APP_KEY` turns realtime off ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

### Campaigns stay queued and reports never arrive
The queue worker or the scheduler is not running. Check `systemctl status` of the queue service and the cron line for `php artisan schedule:run`, and run `php artisan queue:failed` to see failed jobs ([Troubleshooting](doc:installation/troubleshooting)).

## WhatsApp Cloud API & templates

### What do I need from Meta?
A Meta Business account, a Meta developer app with the WhatsApp product, and its App ID, App Secret and Embedded Signup configuration ID (`META_APP_ID`, `META_APP_SECRET`, `META_CONFIG_ID`), plus a webhook verify token (`WHATSAPP_WEBHOOK_VERIFY_TOKEN`). Each workspace then connects its own number through Embedded Signup ([Meta App & WhatsApp Cloud API](doc:providers/meta-app), [Embedded Signup & Phone Numbers](doc:providers/embedded-signup)).

### Messages are sent but nothing comes in
The WhatsApp webhook is missing or wrong. In the Meta app set the callback URL to `https://api.yourdomain.com/api/v1/webhooks/whatsapp`, use the same verify token as `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, and subscribe to the `messages` field ([WhatsApp Webhook](doc:providers/whatsapp-webhook)).

### Why can I not send a normal message to some contacts?
WhatsApp's **24-hour customer service window**: you can send free-form messages only within 24 hours of the customer's last message. Outside the window you must send an approved **template**; the inbox composer switches to the template picker for you ([Team Inbox](doc:admin/team-inbox)).

### How long does template approval take and why was mine rejected?
Templates are reviewed by Meta, usually within minutes to a few hours. Rejections come from Meta's rules: a wrong category, missing sample values for variables, or content that breaks WhatsApp's commerce or business policy. The reason is shown on the template; edit and resubmit ([Message Templates](doc:admin/message-templates)).

### Which other channels are supported?
Instagram and Messenger (through your Meta app), Telegram (a bot token from @BotFather), SMS (Twilio or Exotel), e-mail (any IMAP and SMTP mailbox) and website chat (a snippet the business adds to its site). Each workspace connects them under **Settings → Channels** with its own accounts; you need nothing extra in your `.env` except the Meta app for Messenger and Instagram ([Channels](doc:admin/channels)).

### Can businesses make phone calls?
Yes, with their own Twilio or Exotel number under **Calls → Phone numbers**. Twilio numbers are answered by voice bots and voice flows, and voice campaigns call lists of contacts; Exotel rings the teammate's own phone first. Voice bots and voice campaigns need a Twilio number ([Phone Calls](doc:admin/phone-calls), [Twilio & Exotel](doc:providers/twilio-exotel)).

### Does WhatsApp calling work in every country?
Calling uses the WhatsApp Business Calling API, which Meta enables per number and market. In the browser, calls use WebRTC audio; behind strict firewalls add a TURN server (`NEXT_PUBLIC_TURN_URL`, `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_PASSWORD`) ([WhatsApp Business Calling](doc:providers/calling)).

## Pricing & Meta costs

### Who pays Meta for WhatsApp messages?
The owner of each WhatsApp Business Account pays Meta directly, with the payment method added in Meta Business Manager. OmniConnect does not resell or mark up Meta charges. Meta charges per delivered template message by category (marketing, utility, authentication) and country; replies inside the 24-hour window are free ([Third-Party Service Costs](doc:admin/third-party-costs)).

### What other services cost money?
Your server and domain, an AI provider if you enable AI, SMTP for e-mail and the payment gateways' fees. Each business also pays its own Meta ad spend, Twilio or Exotel numbers, SMS and call minutes. All are outside the purchase price ([Third-Party Service Costs](doc:admin/third-party-costs)).

## AI

### Which AI providers are supported?
Set `AI_PROVIDER` to `anthropic` (with `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`) or `openai` (with `OPENAI_API_KEY`, `OPENAI_MODEL` and optional `OPENAI_BASE_URL`). The `openai` option works with any OpenAI-compatible endpoint, for example Google Gemini at `https://generativelanguage.googleapis.com/v1beta/openai`, Groq, OpenRouter or a local Ollama. Each workspace can also add its own keys under **Settings → AI providers** ([AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai)).

### Do I need an AI key?
No. Without a key the AI features (AI agents, reply suggestions, summaries, copilot, copywriter, compliance check, flow generation) are hidden in the Customer Platform, and everything else works. Add a key later and they appear, with no rebuild needed: the platform asks the API which features are configured (`GET /ai/status`, `features.ai_enabled`). Image generation has its own key (`NVIDIA_API_KEY`) ([AI Assistant & Copywriter](doc:admin/ai-assistant)).

## Payments

### How do businesses collect payments from their customers?
Each workspace connects **its own** Razorpay or Creem account in **Commerce → Payments**. Shopify and WooCommerce stores can be connected too. The keys are tested and stored encrypted, and money goes straight to that business. Payment links, QR codes, the storefront checkout and chatbot payment steps then use that account ([Payment Links, QR & Transactions](doc:admin/payments), [Payments (Razorpay & Creem)](doc:providers/payments)).

### Can I add Stripe or PayPal?
Not out of the box. Razorpay and Creem are built in. Another gateway is a custom development.

## Billing & plans

### How does the trial and subscription work?
Every new workspace gets a **14-day trial** of the Pro plan with full access. After that it needs an active subscription; until then the API answers `402 SUBSCRIPTION_REQUIRED` and the owner subscribes under **Billing**. Feature and usage limits answer `403 PLAN_UPGRADE_REQUIRED` or `403 PLAN_LIMIT_REACHED` ([Billing, Plans & Limits](doc:admin/billing), [Security, Tenancy, Roles & Plan Limits](doc:api/security)).

### Which plans and prices are included?
Three tiers are defined in `api/config/plans.php`: **Starter**, **Pro** and **Enterprise**, each monthly or yearly, with limits enforced by the server. You set the prices in the API `.env` (`PLAN_<TIER>_<CYCLE>_<INR|USD|EUR>`, before tax) and the gateway IDs (`RAZORPAY_PLAN_<TIER>_<CYCLE>` for INR through Razorpay, `CREEM_PRODUCT_<TIER>_<CYCLE>_<USD|EUR>` through Creem). A tier is sold only when both its price and its gateway ID are set; otherwise it shows **Contact us**. Out of the box only Pro has prices: ₹1,000 / ₹10,000, US$10.99 / US$109 or €9.99 / €99. Run the plan seeder after a change ([Billing, Plans & Limits](doc:admin/billing)).

### What happens when a customer switches between monthly and yearly?
With Razorpay, every switch takes effect at the **end of the current period**, with no proration. With Creem, an upgrade to a higher tier applies at once and Creem charges the prorated difference; other switches wait for the period end. Switching from yearly to monthly is not offered: cancel (the plan stays active until the year ends), then choose Monthly. **Billing › Switch plan** shows the plans, prices, cycles and currencies and says when a switch takes effect before they confirm ([Billing, Plans & Limits](doc:admin/billing)).

### Does the website's pricing match billing?
The website shows the Pro plan, monthly or yearly, in USD, INR and EUR, and its sign-up button carries the choice (`?plan=pro&cycle=yearly`) through sign-up and onboarding to **Billing**. The website does not read the prices from the API, so if you change the prices in the API `.env` or sell more tiers, change `website/content/plans.ts` too ([Editing Content](doc:web/content#pricing-contentplansts)).

## Accounts & security

### A member forgot their password. What do they do?
They click **Forgot password?** on the sign-in page, enter their e-mail, then enter the 6-digit code from the e-mail and a new password, and they are signed in. The code is sent by e-mail, so the API needs a working mailer ([E-mail (SMTP)](doc:providers/email-smtp)).

### Can people sign in with Google, Facebook or Apple?
Yes, once you configure them. Each button appears on the sign-in and sign-up pages when its keys are set: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_FACEBOOK_APP_ID`, or `NEXT_PUBLIC_APPLE_CLIENT_ID` (and `NEXT_PUBLIC_APPLE_REDIRECT_URI` if you registered a different redirect) in the platform, plus the matching server credentials in the API ([Environment Configuration](doc:installation/environment-configuration)).

### We lost access to the authenticator app. How do we sign in?
Use a **recovery code**. When two-step verification is turned on, the platform shows 10 single-use recovery codes once, to copy or download. At sign-in choose **Use a recovery code**. Two-step verification belongs to the workspace, not to each member, so keep the codes with the owner; an administrator can generate a new set under **Settings › Security** ([Profile & Security (2FA)](doc:admin/security)).

### Is there an e-mail check at sign-up?
When the API has a real mailer configured, new sign-ups confirm their e-mail with a 6-digit code before the workspace is created. `SIGNUP_EMAIL_OTP=true` or `false` in the API `.env` turns the step on or off whatever the mailer.

## Deployment

### Can the API run on Firebase?
No. The API is a PHP app with a queue worker and websockets, so it runs on your Ubuntu server. The two Next.js apps can run on the same server with PM2 (templates in `deployment/`) or on another Node.js host such as Firebase Hosting ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

### The Firebase deploy times out or fails on the first try
Deploy with `FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting` and enable the web frameworks support once with `firebase experiments:enable webframeworks`. In a brand-new Google Cloud project the first deploy enables Cloud Functions, Cloud Build, Artifact Registry and Cloud Run; if it fails right after, wait a minute and run it again ([Build & Deploy](doc:web/deployment#firebase-hosting)).

### I changed an environment value but the live site still uses the old one
`NEXT_PUBLIC_*` values are compiled into the build. Put production values in `.env.production.local` (it outranks `.env.local`), delete the `.next` folder, build and deploy again ([Environment Configuration](doc:installation/environment-configuration)).

### Why does the platform use a cookie called `__session`?
Firebase Hosting forwards only the cookie named `__session` to server functions and drops every other cookie. The platform stores its session marker in `__session` so pages rendered on the server know you are signed in. If you add your own server-side cookies on Firebase, keep them inside that cookie ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

## Customisation

### Can I change the name, logo and colours?
Yes. In the platform: the logo in `platform/src/components/layout/brand.tsx`, the favicon `platform/src/app/icon.svg`, colours in `platform/src/app/globals.css` and the name in `src/app/layout.tsx`. On the website: name and company details in `website/lib/site.ts`, colours in `website/app/globals.css`, logo in `website/public/logo.svg`. E-mails and invoices use `APP_NAME` and the `COMPANY_*` keys of the API. Rebuild both apps afterwards ([Rebranding the Platform & Website](doc:web/rebranding)).

### Which languages does the platform support?
English, Spanish and Hindi. Each user picks a language from the top bar. Translations are in `platform/src/locales/es.json` and `hi.json`; add a file for another language ([Languages](doc:admin/languages)).

### Where do I edit the website text, pricing and blog?
In the typed files in `website/content/`: features, solutions, plans, integrations, blog, use cases, legal pages, menus and footer ([Editing Content](doc:web/content)). The product copy already matches what the platform does; the download ships placeholder company details (`Your Company Name`, `hello@example.com`, an empty phone); replace them, and have the legal text reviewed for your country.

### Where do the website's contact-sales and demo requests go?
To the server log, or, when you set `LEADS_WEBHOOK_URL`, to that URL as a JSON `POST` (signed with `LEADS_WEBHOOK_SECRET` if you set it). If the webhook fails, the lead is still kept in the server log ([Lead Forms & Spam Protection](doc:web/lead-forms)).

## Related

:::cards
- [Support](doc:support) How to contact us and what to include.
- [Troubleshooting](doc:installation/troubleshooting) Fixes for common installation problems.
- [Installation Overview](doc:installation/overview) The full set-up path.
:::
