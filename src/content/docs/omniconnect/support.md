---
title: Support
description: How to get help with OmniConnect, where to find the logs that explain most problems, what to include in a request and what support covers.
---

## Before you contact us

1. Search these docs (the filter box above the contents, or <kbd>Ctrl</kbd> + <kbd>F</kbd> in your browser), read the [FAQs](doc:faqs) and the installation [Troubleshooting](doc:installation/troubleshooting) page.
2. Check the API health: open `https://api.your-domain.com/api/v1/health`. It answers `{"status":"ok"}` inside the standard response envelope when Laravel is up.
3. Read the **API log** `api/storage/logs/laravel.log` (on a server installed as in this guide: `/var/www/omniconnect-api/current/storage/logs/laravel.log`). WhatsApp, Meta, Telegram, Twilio, Exotel, payment, AI and e-mail errors are written there with the provider's message.
4. Check the background services on the server: `sudo systemctl status omniconnect-queue omniconnect-reverb`, `sudo journalctl -u omniconnect-queue -n 100`, and `php artisan queue:failed` for jobs (campaigns, webhooks, imports, reports) that failed ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).
5. For channel problems, open **Channels** in the Customer Platform to see each channel's connection and status ([Channels](doc:admin/channels)), and check the webhook set-up in your Meta app ([WhatsApp Webhook](doc:providers/whatsapp-webhook)).
6. Check the **browser console** (Customer Platform, Marketing Website) and the Next.js logs: `pm2 logs omniconnect-platform` or `pm2 logs omniconnect-website` on your own server, or your host's log page (on Firebase: **Functions → Logs**).

## Contact

| Channel | Details |
|---|---|
| E-mail | [contact@infidec.com](mailto:contact@infidec.com) |
| Phone / WhatsApp | [+91 81289 74378](https://wa.me/918128974378) |
| Contact form | [infidec.com contact page](https://infidec.com/contact-us?product=omniconnect) |
| Hours | Monday – Friday, 9:00 AM – 6:00 PM IST |

We reply within **1–2 business days**.

## What to include

- Your **order ID / purchase e-mail**
- The OmniConnect version (`version` in `platform/package.json`), your PHP, MySQL and Node.js versions
- Which part: API (Laravel, queue, scheduler, Reverb), Customer Platform, Marketing Website, or deployment (Ubuntu server, Nginx, PM2, another Node.js host)
- Which providers are involved (WhatsApp Cloud API, Messenger / Instagram, Telegram, Twilio / Exotel, OpenAI / Gemini / Claude, Razorpay, Creem, HubSpot, Salesforce, Zoho, Google Sheets / Calendar, Shopify, WooCommerce, SMTP / IMAP, push)
- What you did, what you expected and what happened
- Screenshots and the exact error text (`laravel.log` lines, browser console, `composer`, `php artisan` or `npm run build` output)

### Issue checklist

- [ ] I am on the latest version of OmniConnect ([Updating to a New Version](doc:installation/updating))
- [ ] I searched the docs and the [FAQs](doc:faqs)
- [ ] `php artisan migrate:status` shows no pending migrations
- [ ] The queue worker, Reverb and the scheduler cron are running (`sudo systemctl status omniconnect-queue omniconnect-reverb`, `/etc/cron.d/omniconnect`)
- [ ] I ran `php artisan optimize:clear` (or `php artisan optimize`) after changing the API `.env`
- [ ] I deleted `.next` and rebuilt the Next.js app after changing a `NEXT_PUBLIC_*` value
- [ ] I can reproduce the problem and have the steps written down
- [ ] I attached screenshots and the exact error text, with secrets removed

:::warning Never send secrets
Do not send passwords, your `.env`, `.env.local` or `.env.production.local` files, `APP_KEY`, Meta app secrets or access tokens, AI API keys, payment, SMTP or push credentials, or database dumps. If we need access, we will ask for a temporary account.
:::

## What support covers

| Included | Not included |
|---|---|
| Help installing and configuring the product as documented | Custom features or design changes |
| Fixing bugs in the original code | Problems caused by modified code |
| Answering questions about how features work | Third-party service issues (Meta / WhatsApp Business accounts, template approvals and number quality, Telegram, Twilio, Exotel and DLT registration, AI providers, payment gateways, CRMs, SMTP providers, hosting) |
| Updates and bug-fix versions ([Updating to a New Version](doc:installation/updating)) | Building a mobile app (not included in the package) |

Meta decides on business verification, display names, template approvals, messaging limits and WhatsApp policy. OmniConnect helps you follow the rules (opt-in, the 24-hour customer service window, template categories), but compliance in your market is your responsibility.

## Installation service

Prefer us to do it for you? Our team can set up the API on your Ubuntu server, publish the Customer Platform and the Marketing Website on your domains, connect your Meta app and WhatsApp number, and re-brand the apps. See [Installation](https://infidec.com/installation).

## Related

:::cards
- [FAQs](doc:faqs) Answers to the most common questions.
- [Troubleshooting](doc:installation/troubleshooting) Fixes for common installation problems.
- [Updating to a New Version](doc:installation/updating) Install a newer version safely.
:::
