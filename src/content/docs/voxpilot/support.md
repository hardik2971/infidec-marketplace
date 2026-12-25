---
title: Support
description: How to get help with VoxPilot, where to find the logs that explain most problems, what to include in a request and what support covers.
---

## Before you contact us

1. {mp:Search these docs (<kbd>Ctrl</kbd> + <kbd>K</kbd>)}{cc:Search this guide (<kbd>Ctrl</kbd> + <kbd>F</kbd> in your browser)}, read the [FAQs](doc:faqs) and the installation [Troubleshooting](doc:installation/troubleshooting) page.
2. Check the server health: `GET /health/live` (the process is up) and `GET /health/ready` (the database is reachable; `503` otherwise). As a Super Admin, open **Super Admin → Overview** for provider status, failed jobs and failed webhooks.
3. Read the **API and worker logs**. On a server installed with the script, run `vpm2 logs voxpilot-api` and `vpm2 logs voxpilot-worker` (or `source ~/.voxpilot/env` and then `pm2 logs ...`); with Docker, `docker compose logs -f api worker`; locally, the `npm run dev` terminal. Logs are structured JSON with secrets redacted. Every error carries a request ID (`x-request-id` header) that you can search for.
4. For background work (campaign dialling, webhooks, imports, migrations), open **Super Admin → Calls & Queue** and filter jobs by `failed` to read the last error ([Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit)).
5. Check the **browser console** (workspace platform, Super Admin console, website) or the **`flutter run`** output (mobile app), and the troubleshooting section in [Run the App](doc:app/run-the-app).
6. If you use the Firebase Hosting layout, check the `voxpilotProxy` function logs in the Firebase console ([Firebase Hosting (Optional)](doc:installation/firebase-hosting)).

## Contact

| Channel | Details |
|---|---|
{cc:| CodeCanyon | The **Support** tab or the comments on the VoxPilot item page |}
| E-mail | [contact@infidec.com](mailto:contact@infidec.com) |
{mp:| Phone / WhatsApp | [+91 81289 74378](https://wa.me/918128974378) |}
{mp:| Contact form | [infidec.com contact page](/contact-us?product=voxpilot) |}
| Hours | Monday – Friday, 9:00 AM – 6:00 PM IST |

We reply within **1–2 business days**.

## What to include

- Your {mp:**order ID / purchase e-mail**}{cc:**CodeCanyon purchase code** (or the e-mail of your Envato account)}
- The VoxPilot version (see the [Changelog](doc:changelog)), your Node.js version and the database mode (embedded PGlite or PostgreSQL)
- Which part: API and worker, workspace platform, Super Admin console, website, mobile app or deployment (Ubuntu script, Docker, Nginx, Firebase Hosting)
- Which providers are connected (Twilio, Plivo, SIP, OpenAI, ElevenLabs, payment gateways) or whether you use the call simulator
- What you did, what you expected and what happened
- Screenshots, the request ID and the exact error text (API log lines, browser console, `flutter run` or `npm run build` output)

### Issue checklist

- [ ] I am on the latest release ([Changelog](doc:changelog))
- [ ] I searched the docs and the [FAQs](doc:faqs)
- [ ] `npm run db:migrate` reports no pending migrations
- [ ] `PUBLIC_WEBHOOK_BASE_URL` is my public HTTPS address and provider webhooks point to it ([Provider Webhooks](doc:installation/provider-webhooks))
- [ ] I restarted the API and worker after changing `.env` (`vpm2 restart all`, or `pm2 restart all`)
- [ ] After updating, I ran `npm run build` and `npm run db:migrate` as the PM2 user, not as `root` ([Troubleshooting](doc:installation/troubleshooting))
- [ ] I can reproduce the problem and have the steps written down
- [ ] I attached screenshots and the exact error text, with secrets removed

:::warning Never send secrets
Do not send passwords, your `.env` file, `ENCRYPTION_KEY`, JWT or session secrets, provider API keys, payment or SMTP credentials, database dumps, Android keystores or `key.properties`. If we need access, we will ask for a temporary account.
:::

## What support covers

| Included | Not included |
|---|---|
| Help installing and configuring the product as documented | Custom features or design changes |
| Fixing bugs in the original code | Problems caused by modified code |
| Answering questions about how features work | Third-party service issues (Twilio, Plivo, OpenAI, ElevenLabs, Google, Meta, payment gateways, SMTP providers, hosting) |
| Updates and bug-fix releases | {ios:App Store / }Play Store account issues |

Telephony rules, number registrations and calling compliance in your markets are your responsibility. VoxPilot's compliance features are technical gates, not legal advice ([Compliance & Do-Not-Call](doc:admin/compliance)).

:::mp
## Installation service

Prefer us to do it for you? Our team can set up the Ubuntu server with PostgreSQL, Nginx, SSL and PM2, connect your telephony, AI and payment providers, create the Super Admin and first workspace, and re-brand, build and publish the mobile app. See [Installation](/installation).
:::
