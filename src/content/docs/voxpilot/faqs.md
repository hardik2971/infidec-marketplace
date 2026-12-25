---
title: FAQs
description: Answers to the most common VoxPilot questions about installation, telephony, AI providers, billing and credits, compliance, the mobile app and customisation.
---

## General & installation

### What exactly do I get?
A monorepo with five parts: the **API and job worker** (`apps/api`, Node.js, Express 5, PostgreSQL with pgvector), the **web app** (`apps/web`, React) that contains the marketing website, the workspace platform at `/app` and the Super Admin console at `/admin`, shared code (`packages/shared`), the **Flutter mobile app** (`apps/mobile`) and the deployment kit (`infrastructure/`). See [Introduction](doc:intro).

### Do I need PostgreSQL or API keys to try it?
No. When `DATABASE_URL` is empty, VoxPilot uses an embedded PostgreSQL (PGlite with pgvector) stored in `./data`. Run `npm install`, `npm run setup`, `npm run db:migrate`, `npm run db:seed` and `npm run dev`, then sign in as `demo@voxpilot.test` / `Demo@1234` ([Localhost Setup](doc:installation/localhost-setup)).

### What do I need for production?
Node.js 22 LTS or newer, PostgreSQL 14+ with the `vector` extension, Nginx and PM2 on a Linux server (the included script targets Ubuntu), a domain with SSL and a public HTTPS address for provider webhooks ([Requirements](doc:installation/requirements)).

### Can I keep using the embedded database in production?
No. PGlite allows only one process to open the database, so the worker has to run inside the API. Use PostgreSQL and run the API and worker as separate PM2 processes, `voxpilot-api` and `voxpilot-worker` ([Database & Migrations](doc:installation/database)).

### The API refuses to start in production with "weak/missing secrets"
In production the API checks that `SESSION_SECRET`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are strong (at least 32 characters, not the development default) and that `ENCRYPTION_KEY` is set. Run `npm run setup` to generate strong values ([Environment Configuration](doc:installation/environment-configuration)).

### npm scripts or Flutter fail on Windows because of the folder name
A path containing `&` breaks the `.cmd` shims on Windows. The npm scripts already avoid this through `scripts/bin.mjs`. For Flutter and Gradle, map a drive letter first, for example `subst V: "<project folder>"`, and work from `V:\apps\mobile` ([Run the App](doc:app/run-the-app)).

### How do I show or hide the demo login buttons?
With the `DEMO_MODE` setting in `.env`. It is on by default for local installs and off when `NODE_ENV=production`. Set `DEMO_MODE=true` only on a public demo server (and run `npm run db:seed -- --workspace-only` there once); leave it empty or `false` on a real platform. Restart the API after changing it. The Super Admin login is never shown in production ([Demo Mode & Demo Logins](doc:installation/demo-mode)).

### The site shows "VoxPilot web app is not built on this server"
The server has no readable `apps/web/dist/index.html`. As the same user that runs PM2 (not `root`), run `source ~/.voxpilot/env`, `npm run build` and `pm2 restart all` in the project folder. If the files belong to `root`, run `sudo chown -R "$USER":"$USER" ~/voxpilot` first ([Troubleshooting](doc:installation/troubleshooting#web-app-is-not-built-503)).

### I pulled new code but nothing changed, or features fail
Rebuild **both** the web app and the API with the root `npm run build`, run `npm run db:migrate`, then `pm2 restart all`. Or simply run `bash infrastructure/deployment/update-ubuntu.sh`, which does all of this and backs up the database first ([Troubleshooting](doc:installation/troubleshooting#changes-not-visible-after-an-update)).

### Do I need Firebase Hosting?
No. The Ubuntu install script sets `SERVE_WEB=true`, so the API serves the web app itself behind Nginx. Firebase Hosting is an optional layout that serves the static files from Firebase and forwards everything else to your server through the `voxpilotProxy` function ([Firebase Hosting (Optional)](doc:installation/firebase-hosting)).

## Telephony

### Can I test calls without Twilio?
Yes. Without telephony credentials the **call simulator** (`CALL_SIMULATOR=true`) runs the full call lifecycle, including transcripts, AI insights, credits and webhooks, without placing real calls ([Call Simulator & Offline Mode](doc:providers/call-simulator)).

### Which carriers are supported?
Twilio, Plivo (when the platform administrator enables it), your own SIP trunk (custom SIP gateway or Twilio BYOC) and OpenAI Realtime SIP ([Providers Overview](doc:providers/overview)).

### Real calls connect but nothing happens afterwards
Twilio and Plivo must be able to reach your server. Set `PUBLIC_WEBHOOK_BASE_URL` to your public HTTPS origin and restart. Numbers bought in VoxPilot get their webhook URLs set automatically; numbers you configured by hand need them added ([Provider Webhooks](doc:installation/provider-webhooks)).

### Realtime voice agents fall back to the standard pipeline
Realtime engines need the OpenAI or ElevenLabs key and WebSocket upgrades on `/media/` through your reverse proxy. The included `infrastructure/nginx/voxpilot.conf` already allows them with long timeouts ([Voice Engines Compared](doc:providers/voice-engines)).

### Why can I not buy a number in the UK or India?
Those countries require an approved business verification. Complete [Business Verification (KYC)](doc:admin/verification-kyc) first. United States and Canada numbers do not need it.

### My campaign will not start or keeps pausing
Check three things: the compliance setup in **Settings → Compliance** is complete ([Compliance & Do-Not-Call](doc:admin/compliance)), the workspace has enough credits (campaigns pause when credits run out) and the current time is inside both the campaign window and the contacts' local calling hours ([Campaigns](doc:admin/campaigns)).

## AI providers

### Do I need an OpenAI API key?
Not to start. Without OpenAI an offline reasoning engine answers from your knowledge base and local embeddings power retrieval. For natural conversations, better call analysis and the realtime engine, add an OpenAI key in **Super Admin → Providers & Keys** ([OpenAI](doc:providers/openai)).

### Do I need ElevenLabs?
No. Without ElevenLabs a demo voice catalogue is used and previews play through the browser's speech engine. ElevenLabs adds natural voices, Conversational AI and voice cloning ([ElevenLabs](doc:providers/elevenlabs)).

### Which languages can agents speak?
Agents can be set to 37 languages and locales, with automatic language detection ([AI Agents](doc:admin/ai-agents)).

### Where are provider keys stored?
In **Super Admin → Providers & Keys**, encrypted at rest with `ENCRYPTION_KEY`, or in `.env`. Keys are never sent to the browser. Keep `ENCRYPTION_KEY` safe: without it the stored credentials cannot be decrypted ([Providers & API Keys](doc:superadmin/providers)).

## Billing & credits

### What is a credit?
**1 credit ≈ 1 call minute.** By default a call costs 1 credit per started billable minute, a phone number costs 50 credits a month and at least 2 minutes are reserved before each call. The Super Admin can change these values ([Billing, Plans & Credits](doc:admin/billing-credits)).

### Do credits include Twilio, OpenAI and ElevenLabs charges?
No. Providers bill their own accounts directly. Credits are what your platform charges its workspaces; the provider cost shown in Billing and Analytics is an estimate for reconciliation ([Third-Party Service Costs](doc:admin/third-party-costs)).

### Which payment gateways are supported?
Stripe, PayPal, Razorpay and a built-in sandbox. All of them sell plans and credit packs: Stripe and the sandbox renew plans automatically, PayPal and Razorpay sell them prepaid (one payment per month or year, renewed by paying again). PayPal charges USD, EUR, GBP, CAD, AUD, MXN, BRL or JPY, and Razorpay INR or USD ([Payment Gateways](doc:superadmin/payment-gateways)).

### A payment succeeded but the plan or credits did not update
Changes apply only after the gateway's verified webhook. Point the gateway's webhook to `https://your-domain.com/api/v1/webhooks/payments/<provider>` (`stripe`, `paypal` or `razorpay`) and set the webhook secret or ID in the provider settings.

### How do I switch off the sandbox gateway?
Set `SANDBOX_PAYMENTS=false` in `.env` and restart. It is on by default outside production and must never be offered to real customers.

## Compliance

### Does VoxPilot make my calls legally compliant?
It gives you technical gates: permitted countries, local calling hours, consent, AI and recording disclosures, a do-not-call list and retention rules. They are not legal advice. Review TCPA/FCC, TRAI/DLT, GDPR/PECR and local rules for every market before real outbound calling ([Compliance & Do-Not-Call](doc:admin/compliance)).

### What happens when someone asks not to be called again?
The agent apologises, ends the call politely and the number is added to the workspace's do-not-call list with the reason *Requested during call*. No campaign will dial it again.

### How long are recordings and transcripts kept?
By default 90 days for recordings and 365 days for transcripts. Each workspace can change this in **Settings → Recording & retention**, within the bounds set by the Super Admin ([Workspace Settings & Storage](doc:admin/settings)).

## Mobile app

### Who can use the mobile app?
Workspace users (owners and team members). It shows only the actions the user's role allows. Super Admins manage the platform in the web console at `/admin` ([App Features Tour](doc:app/features-tour)).

### How do I point the app at my own server?
Build it with `--dart-define=API_BASE_URL=https://your-domain.com`, or long-press the logo on the sign-in screen to change the server on the device ([Connect to Your Server](doc:app/server-address)).

### Do I have to change the package name before publishing?
Yes. `com.infidec.voxpilot` is the package name in the source. Set your own before the first store upload, and sign Android release builds with your own upload key ([Change Package Name](doc:app/change-package-name), [Release Build & Keystore](doc:app/deployment)).

### How does the app keep users signed in?
It uses a 15-minute access token and keeps the refresh token in the device's secure storage, refreshing automatically when the access token expires ([Sign-in & Sessions](doc:app/authentication)).

## Customisation & licence

### Can I rebrand VoxPilot?
Yes. **Super Admin → Platform Settings → Branding** sets the app name, tagline, colours, logo, favicon and support e-mail for the platform. SEO is in the **SEO** tab next to it, and the interface text can be translated in **Super Admin → Languages** ([Branding, SEO & Languages](doc:superadmin/branding-translations)). Re-brand the mobile app separately ([Change App Name](doc:app/change-app-name)).

### Can I switch features off?
Yes. **Super Admin → Plugins** turns features such as the Flow Builder, website widget, forms, Google Workspace, WhatsApp, KYC, the REST API, PDF reports and voice cloning off for the whole platform ([Plugins](doc:superadmin/plugins)).

### What does my licence allow?
The licence terms are on the product page where you bought VoxPilot. If you are unsure whether your use is covered, ask us before you launch ([Support](doc:support)).
