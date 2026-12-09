---
title: FAQs
description: Answers to common OmniConnect questions about installation, the WhatsApp Cloud API, templates, Meta costs, AI, payments, billing, Firebase deployment and customisation.
---

## General

### What exactly do I get?
Three apps that work together: the **API** (`omniconnect-api`, Laravel 12 with MySQL, a queue worker, the scheduler and Reverb websockets), the **Customer Platform** (`omniconnect-front`, Next.js 16) where businesses run their WhatsApp, and the **Marketing Website** (`omniconnect-website`, Next.js 16) that sells the service. See [Introduction](doc:intro) and [Platform Overview](doc:admin/overview).

### Is OmniConnect for one business or many?
Many. Every sign-up creates its own **workspace** with its own WhatsApp number, contacts, team, chatbots, catalog and subscription. You can run it for your own company or sell it as a SaaS to other businesses, who pay you through the built-in billing ([Billing, Plans & Limits](doc:admin/billing)).

### Is there a live demo?
Yes. Website: [omniconnect-infidec.web.app](https://omniconnect-infidec.web.app). Platform: [omniconnect-infidec-platform.web.app](https://omniconnect-infidec-platform.web.app), sign in with `demo@omniconnect.app` / `Demo@12345` (or click the demo card on the sign-in page). The demo workspace has no WhatsApp number connected, so sending is disabled, but every screen can be explored ([Demo Instructions](doc:admin/demo-instructions)).

### Is there a mobile app?
No, the package contains no mobile app. The API is ready for one: the same REST API the platform uses, plus mobile push through **FCM HTTP v1** (Android) and **APNs** (iOS). Your team can reply from any phone browser using the Customer Platform, which is responsive and supports browser push ([Push Notifications (Web, FCM, APNs)](doc:providers/push)).

## Installation

### What server do I need?
An Ubuntu server with Nginx, PHP 8.2 or newer (8.3 recommended) with PHP-FPM, MySQL 8 and Composer, where you can run two background services (the queue worker and Reverb) and a cron line for the scheduler. Node.js 20.9+ is needed to build the two Next.js apps ([Requirements](doc:installation/requirements)).

### Can I use shared hosting?
Only if it gives you SSH, Composer and long-running processes. The queue worker and the Reverb websocket server must run all the time, and the scheduler needs a cron entry every minute. Most shared hosting plans do not allow that, so use a VPS ([Ubuntu Server Deployment (API)](doc:installation/ubuntu-server)).

### Can I try it on my own computer first?
Yes. Run the API with `php artisan serve`, `php artisan queue:work`, `php artisan schedule:work` and `php artisan reverb:start`, and the two apps with `npm run dev` (platform on port 3001, website on port 3000) ([Localhost Setup](doc:installation/localhost-setup)).

### How do I create the demo workspace on my installation?
Run `php artisan omniconnect:demo-account` (options `--email`, `--password`, `--business`). It creates or resets a demo workspace with a long trial. To show the click-to-fill card on the sign-in page, set `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` in the platform and rebuild ([Demo Account](doc:installation/demo-account)).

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

### Does WhatsApp calling work in every country?
Calling uses the WhatsApp Business Calling API, which Meta enables per number and market. In the browser, calls use WebRTC audio; behind strict firewalls add a TURN server (`NEXT_PUBLIC_TURN_URL`, `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_PASSWORD`) ([WhatsApp Business Calling](doc:providers/calling)).

## Pricing & Meta costs

### Who pays Meta for WhatsApp messages?
The owner of each WhatsApp Business Account pays Meta directly, with the payment method added in Meta Business Manager. OmniConnect does not resell or mark up Meta charges. Meta charges per delivered template message by category (marketing, utility, authentication) and country; replies inside the 24-hour window are free ([Third-Party Service Costs](doc:admin/third-party-costs)).

### What other services cost money?
Your server and domain, Firebase Hosting (Blaze plan) if you use it, an AI provider if you enable AI, SMTP for e-mail, and the payment gateways' fees. All are outside the purchase price ([Third-Party Service Costs](doc:admin/third-party-costs)).

## AI

### Which AI providers are supported?
Set `AI_PROVIDER` to `anthropic` (with `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`) or `openai` (with `OPENAI_API_KEY`, `OPENAI_MODEL` and optional `OPENAI_BASE_URL`). The `openai` option works with any OpenAI-compatible endpoint, for example Google Gemini at `https://generativelanguage.googleapis.com/v1beta/openai/` ([AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai)).

### Do I need an AI key?
No. Without a key the AI features (AI agent, reply suggestions, summaries, copywriter, compliance check, flow generation) are hidden in the Customer Platform, and everything else works. Add a key later and they appear, with no rebuild needed: the platform asks the API which features are configured (`GET /ai/status`, `features.ai_enabled`). Image generation has its own key (`NVIDIA_API_KEY`) ([AI Assistant & Copywriter](doc:admin/ai-assistant)).

## Payments

### How do businesses collect payments from their customers?
Each workspace connects **its own** Razorpay or Creem account in **Commerce → Payments**. The keys are tested and stored encrypted, and money goes straight to that business. Payment links, QR codes, the storefront checkout and chatbot payment steps then use that account ([Payment Links, QR & Transactions](doc:admin/payments), [Payments (Razorpay & Creem)](doc:providers/payments)).

### Can I add Stripe or PayPal?
Not out of the box. Razorpay and Creem are built in. Another gateway is a custom development.

## Billing & plans

### How does the trial and subscription work?
Every new workspace gets a **14-day trial** with full access. After that it needs an active subscription; until then the API answers `402 SUBSCRIPTION_REQUIRED` and the owner subscribes under **Billing**. Feature and usage limits answer `403 PLAN_UPGRADE_REQUIRED` or `403 PLAN_LIMIT_REACHED` ([Billing, Plans & Limits](doc:admin/billing), [Security, Tenancy, Roles & Plan Limits](doc:api/security)).

### Which plans and prices are included?
The package ships with one plan, **Pro**, billed monthly or yearly: ₹1,000 / ₹10,000, US$10.99 / US$109 or €9.99 / €99, before tax. Indian workspaces pay in INR through Razorpay, others in USD or EUR through Creem (when Creem is not configured, everyone pays through Razorpay). You set the amounts in `app/Services/Subscriptions/PlanCatalog.php` and the gateway plan / product IDs in the API `.env` (`RAZORPAY_PLAN_MONTHLY`, `RAZORPAY_PLAN_ANNUAL`, `CREEM_PRODUCT_*`), then run the plan seeder ([Billing, Plans & Limits](doc:admin/billing)).

### What happens when a customer switches between monthly and yearly?
The switch takes effect at the **end of the current period**, with no proration: the customer keeps the current cycle until it ends, then the new one starts. **Billing › Switch plan** shows the real plans, prices, cycles and currencies and says this before they confirm ([Billing, Plans & Limits](doc:admin/billing)).

### Does the website's pricing match billing?
Yes. The website shows the same single Pro plan, monthly or yearly, in USD, INR and EUR, and its sign-up button carries the choice (`?plan=pro&cycle=yearly`) through sign-up and onboarding to **Billing**. The website does not read the prices from the API, so if you change them in `PlanCatalog.php`, change `content/plans.ts` on the website too ([Editing Content](doc:web/content#pricing-contentplansts)).

## Accounts & security

### A member forgot their password. What do they do?
They click **Forgot password?** on the sign-in page, enter their e-mail, then enter the 6-digit code from the e-mail and a new password, and they are signed in. The code is sent by e-mail, so the API needs a working mailer ([E-mail (SMTP)](doc:providers/email-smtp)).

### Can people sign in with Google, Facebook or Apple?
Yes, once you configure them. Each button appears on the sign-in and sign-up pages when its keys are set: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_FACEBOOK_APP_ID`, or `NEXT_PUBLIC_APPLE_CLIENT_ID` (and `NEXT_PUBLIC_APPLE_REDIRECT_URI` if you registered a different redirect) in the platform, plus the matching server credentials in the API ([Environment Configuration](doc:installation/environment-configuration)).

### We lost access to the authenticator app. How do we sign in?
Use a **recovery code**. When two-step verification is turned on, the platform shows 10 single-use recovery codes once, to copy or download. At sign-in choose **Use a recovery code**. Two-step verification belongs to the workspace, not to each member, so keep the codes with the owner; an administrator can generate a new set under **Settings › Security** ([Profile & Security (2FA)](doc:admin/security)).

### Is there an e-mail check at sign-up?
When the API has a real mailer configured, new sign-ups confirm their e-mail with a 6-digit code before the workspace is created. `SIGNUP_EMAIL_OTP=true` or `false` in the API `.env` turns the step on or off whatever the mailer.

## Deployment & Firebase

### Can the API run on Firebase?
No. The API is a PHP app with a queue worker and websockets, so it runs on your Ubuntu server. Only the two Next.js apps can be hosted on Firebase Hosting ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

### The Firebase deploy times out or fails on the first try
Deploy with `FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting` and enable the web frameworks support once with `firebase experiments:enable webframeworks`. In a brand-new Google Cloud project the first deploy enables Cloud Functions, Cloud Build, Artifact Registry and Cloud Run; if it fails right after, wait a minute and run it again ([Build & Deploy](doc:web/deployment#firebase-notes)).

### I changed an environment value but the live site still uses the old one
`NEXT_PUBLIC_*` values are compiled into the build. Put production values in `.env.production.local` (it outranks `.env.local`), delete the `.next` folder, build and deploy again ([Environment Configuration](doc:installation/environment-configuration)).

### Why does the platform use a cookie called `__session`?
Firebase Hosting forwards only the cookie named `__session` to server functions and drops every other cookie. The platform stores its session marker in `__session` so pages rendered on the server know you are signed in. If you add your own server-side cookies on Firebase, keep them inside that cookie ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

## Customisation

### Can I change the name, logo and colours?
Yes. The Marketing Website reads its name and contact details from `lib/site.ts` and its colours from `app/globals.css` ([Branding, SEO, Consent & Analytics](doc:web/branding-seo)). The Customer Platform has its own theme in `omniconnect-front/src/app/globals.css`. Search both apps for "OmniConnect" to replace the product name in copy.

### Where do I edit the website text, pricing and blog?
In the typed files in `omniconnect-website/content/`: features, solutions, plans, integrations, blog, use cases, legal pages, menus and footer ([Editing Content](doc:web/content)). The product copy already matches what the platform does; replace the sample company details, contact information and legal text with your own.

### Where do the website's contact-sales and demo requests go?
To the server log, or, when you set `LEADS_WEBHOOK_URL`, to that URL as a JSON `POST` (signed with `LEADS_WEBHOOK_SECRET` if you set it). If the webhook fails, the lead is still kept in the server log ([Lead Forms & Spam Protection](doc:web/lead-forms)).

## Related

:::cards
- [Support](doc:support) How to contact us and what to include.
- [Troubleshooting](doc:installation/troubleshooting) Fixes for common installation problems.
- [Installation Overview](doc:installation/overview) The full set-up path.
:::
