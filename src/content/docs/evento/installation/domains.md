---
title: Custom Domains & SSL
description: Put the Evento web app and the Admin Panel on your own domain with free SSL from Firebase Hosting, and update the places in the code that store the address.
---

The free `*.web.app` addresses work, but attendees trust event and ticket links on your own domain more. A common layout is:

| Address | Serves | Hosting target |
|---|---|---|
| `app.yourevents.com` (or the bare `yourevents.com`) | Evento web app, shared event, post, profile and chat-invite links | `app` |
| `admin.yourevents.com` | Admin Panel | `admin` |

Event links have the form `https://<app-domain>/event/<eventId>`, so choose the app domain before you share many links: links already sent keep pointing at the old address (which keeps working as long as you do not delete that site).

## 1. Connect the domain in Firebase

:::steps
### Open the right site
**Build → Hosting**, find the site (your default site for the app, `your-admin-site` for the Admin Panel) and click **Add custom domain**.

### Enter the domain
For example `app.yourevents.com`. Leave *Redirect* off unless this domain should forward to another one.

### Add the DNS records
Firebase shows the records to create at your registrar or DNS host: usually a **TXT** record to verify ownership and **A** records (or a CNAME for subdomains on some setups). Copy them exactly.

### Wait for SSL
Firebase verifies the records and issues a free **SSL certificate** automatically. This can take from a few minutes to 24 hours. The status changes from *Pending* to *Connected*.
:::

Repeat for the Admin Panel's site with `admin.yourevents.com`.

:::tip Remove conflicting records
If your registrar added parking-page A records or an old CNAME, delete them. Two sets of A records for the same name make verification fail or flip between servers.
:::

## 2. Authorise the domains for sign-in

In **Authentication → Settings → Authorized domains**, click **Add domain** and add both `app.yourevents.com` and `admin.yourevents.com`. Firebase Authentication refuses some operations (for example the Google pop-up and phone sign-in on the web) from domains that are not listed.

If you use Google sign-in, also add the new domain under **Authorized domains** on the OAuth consent screen in Google Cloud, and if you build with `APPLE_WEB=true`, add it to the domains of your Apple Services ID. See [Google, Apple & Phone Sign-in](doc:app/social-login).

## 3. Update the address in the backend

Notifications, campaign messages and emails contain links built from `APP_URL`, and payments fall back to it as their return address:

```js title="evento_backend/functions/src/common.js"
const APP_URL = 'https://app.yourevents.com';
```

Also add the new domain to the allowed return origins in `returnOrigin` (`evento_backend/functions/src/payments.js`), change the footer link text in `layout()` in `functions/src/mail.js`, and set `_hostedAppOrigin` in `evento_app/lib/features/payments/payment_flow.dart` if the mobile apps should return to the new domain after paying. Otherwise a customer who pays on the new domain is sent back to the old address.

Redeploy the functions so new notifications use it. Every function imports `common.js`, so redeploy all of them (see [Deploy Functions, Rules & Indexes](doc:installation/backend-deploy#the-deploy-quota) if you hit the deploy quota):

```bash title="Terminal"
cd evento_backend
firebase deploy --only functions --project your-firebase-project-id
```

## 4. Update the address in the app

Set `webUrl` and, if you like, `supportEmail` in `evento_app/lib/core/config/app_config.dart`, and replace the remaining hard-coded `https://evento-infidec.web.app` links listed in [Connect the Code](doc:installation/connect-your-project#4-replace-the-hard-coded-addresses) (event, post, chat-invite, org and profile share links).

```dart title="evento_app/lib/core/config/app_config.dart"
static const webUrl = 'https://app.yourevents.com';
static const supportEmail = 'support@yourevents.com';
```

Then rebuild and redeploy the web app ([Build & Deploy to Hosting](doc:installation/hosting)) and publish new Android and iOS builds, because the mobile app has the address compiled in ([Android Release & Keystore](doc:app/deployment), [iOS Build & App Store](doc:app/ios)).

## 5. Update the Admin Panel

The Admin Panel needs no address change to work. Only the *Console URL* text on its Settings page (`evento_admin/lib/features/settings/settings_page.dart`) shows the old address; update it, rebuild and redeploy the `admin` target.

:::tip Keep the console out of sight
The Admin Panel already sends `X-Robots-Tag: noindex, nofollow` and `X-Frame-Options: DENY`. Do not link to it from your public pages. The real protection is the role check on every callable, but a less obvious address avoids casual sign-in attempts.
:::

## 6. Legal pages

`/privacy.html` and `/terms.html` are served from the app site. After you replace the draft text with your own, check that the links in the app (`AppConfig.privacyUrl` and `termsUrl`, built from `webUrl`) open on your domain, and use the same URLs in your Google Play and App Store listings.

## Checklist

- [ ] Both domains show **Connected** in Hosting
- [ ] `https://app.yourevents.com` and `https://admin.yourevents.com/sign-in` load with a padlock
- [ ] Both domains added to **Authorized domains**
- [ ] `APP_URL`, the `returnOrigin` allowlist and the email footer updated; functions redeployed
- [ ] `AppConfig.webUrl` and the share links updated; web app redeployed
- [ ] New mobile builds published with the new address
- [ ] Privacy and terms URLs updated in the store listings

**Next:** [Setup Guide (First 10 Steps) →](doc:installation/setup-guide)
