---
title: Setup Guide (First 10 Steps)
description: The first ten things to do on a new Evento installation, from your Super Admin and team to cities, legal pages, a test event, a test booking and going live.
---

Your installation is live and you can sign in to the Admin Panel as Super Admin. These ten steps turn the empty platform into one that is ready for real hosts and attendees. Most take a few minutes each.

:::steps
### 1. Check your console settings
Sign in to the Admin Panel and open **Settings**. Set your display name and look at the environment info: the project, the functions region and the console URL should all be yours, not `evento-infidec`. See [Settings](doc:admin/settings).

### 2. Invite your team
**Admin Team & Roles → Invite member.** Add at least one more **Super admin** (you cannot change your own role) and give everyone else the lowest role that does the job: **Support**, **Moderator** or **Admin**. Send new staff the setup link the console shows. See [Admin Team & Roles](doc:admin/team-roles).

### 3. Cities and content
**Content & Config → Cities.** Add the cities you launch in and remove the ones you do not need. The app reads this list (`meta/cities`) live for city pages and search. The **Event categories**, **Interests** and **App settings** tabs (maintenance mode, in-app announcement banner) are saved and audited, but the app still uses its built-in lists for those in this version. See [Content & Config](doc:admin/content).

### 4. Legal pages and contact details
Replace the **draft** text in `evento_app/web/privacy.html` and `evento_app/web/terms.html` with your approved policy, and set `supportEmail` in `evento_app/lib/core/config/app_config.dart`. Redeploy the web app ([Build & Deploy to Hosting](doc:installation/hosting)). The app links to both pages from the sign-in and sign-up screens and the plan pages.

### 5. Your brand
Change the app name, logo and app icon, and adjust the **Dusk** colours and fonts if you want your own look. See [Change App Name](doc:app/change-app-name), [Change Logo & App Icon](doc:app/change-app-logo) and [Theme, Colours & Fonts (Dusk)](doc:app/change-theme).

### 6. Plans, prices and fees
Review the attendee plans (Explorer, Evento Member, Founder Pass), host plans (Community, Growth, Enterprise), credit packs and the platform fee on paid tickets (10 %, 8 % or 6 % + $0.99 by attendee plan). They are defined in `evento_app/lib/core/config/plans.dart` **and** `evento_backend/functions/src/plans.js`; change both together and redeploy. See [Evento Plans & Credits](doc:guide/plans-credits).

### 7. Create a host account and a test event
In the app, sign up with your own e-mail, finish the profile setup, tap **+** and create an event (manually or **Create with AI**). Add a paid ticket tier and a free one, then publish. Open **Events** in the Admin Panel: your event appears there with its host. See [Create an Event](doc:guide/create-event).

### 8. Make a test booking and refund it
With a second account (use a real inbox, not `example.com`, so you receive the emails), book a ticket for your event and pay with **Card** on Stripe's test page using `4242 4242 4242 4242`, any future date and any CVC. You return to **Booking Confirmed!** and get the booking email with the QR code. Check in that ticket from the host's **Manage Event → Check-in**, then buy another ticket, open **Orders & Payments** in the Admin Panel and refund it: the refund appears in your Stripe test dashboard and the refund email arrives. See [Tickets, Checkout & Refunds](doc:guide/tickets-checkout) and [Orders & Payments](doc:admin/orders).

### 9. Try moderation and a broadcast
Report a post from the app and resolve the report in **Reports & Moderation**. Then send a broadcast in **Notifications & Broadcast** to **One person** (yourself) and check the in-app notification. Look at the **Audit Log**: every step you took is there. See [Reports & Moderation](doc:admin/reports) and [Notifications & Broadcast](doc:admin/broadcast).

### 10. Decide on your integrations
Choose what to switch on before launch: live keys for **Stripe**, **PayPal** and/or **Razorpay** ([Payment Gateways](doc:admin/payment-gateways)), a production SMTP account ([Email (SMTP) & Templates](doc:admin/email-smtp)), **Gemini** for AI ([AI Features](doc:app/ai-features)), push notifications ([Push Notifications](doc:app/push-notifications)), Google, Apple and phone sign-in ([Google, Apple & Phone Sign-in](doc:app/social-login)) and an SMS provider for campaigns. Host payouts stay in test mode until you build Stripe Connect.
:::

![Content & Config](/docs/evento/images/admin-content.webp "Content & Config: cities, event categories, interests and app settings")

## Before you announce the platform

- [ ] Every production build made with `--dart-define=DEMO_LOGINS=false`, and no demo accounts with the password `Evento@2026` in the project ([Demo Instructions](doc:admin/demo-instructions))
- [ ] Demo and test data removed (`node tools/seed_demo.js --clean`, `node tools/seed.js --clean`) or loaded only in a separate demo project ([Load the Demo Data](doc:installation/demo-data))
- [ ] Payments: live keys stored, `PAYMENTS_MODE=live`, live webhooks registered and one real low-value purchase refunded ([Payment Gateways](doc:admin/payment-gateways)). With test keys or the **Demo card**, **no money is collected**
- [ ] Email: SMTP account with enough daily volume, `TEST_EMAIL_TO` removed, a test booking email received ([Email (SMTP) & Templates](doc:admin/email-smtp))
- [ ] Privacy policy and terms replaced and linked in your store listings
- [ ] Custom domain connected and `APP_URL` / `AppConfig.webUrl` updated ([Custom Domains & SSL](doc:installation/domains))
- [ ] Two Super Admins, and staff on the lowest role they need
- [ ] Budget alert set and backups planned ([Testing, Backups & Monitoring](doc:installation/backups))

:::tip Run the automated checks
After any change to the backend, `node tools/live_test.js` and `node tools/admin_smoke.js` exercise the main flows and every admin callable against your project. See [Testing, Backups & Monitoring](doc:installation/backups).
:::

**Next:** [Localhost Setup →](doc:installation/localhost-setup)
