---
title: Domains, Nginx & SSL
description: Choose domains for the OmniConnect API, platform and website, point DNS, issue Let's Encrypt certificates and update every URL setting that depends on them.
---

OmniConnect runs on three host names. Pick them before you deploy, because every app, the Meta webhook and the OAuth redirects refer to them.

| Host (recommended) | Serves | Hosted on |
|---|---|---|
| `api.yourdomain.com` | The **API**, webhooks and Reverb websockets | Your Ubuntu server (Nginx + PHP-FPM) |
| `app.yourdomain.com` | The **Customer Platform** | Nginx + Node.js (PM2) on your server, or another Node.js host |
| `www.yourdomain.com` (and `yourdomain.com`) | The **Marketing Website** | Nginx + Node.js (PM2) on your server, or another Node.js host |

All three must use **HTTPS**. Meta only calls `https://` webhooks, browsers block `ws://` from an `https://` page, and the platform's sign-in cookies are marked `Secure` on HTTPS.

## DNS records

| Type | Name | Value | When |
|---|---|---|---|
| `A` | `api` | Your server's public IPv4 address | Always |
| `AAAA` | `api` | Your server's IPv6 address | Only if the server has one |
| `A` | `app`, `www`, `@` | Your server's IPv4 address | Option A (apps on your own server) |
| As shown by Firebase | `app`, `www`, `@` | The records Firebase gives you | Option B (Firebase Hosting) |

Check that a record has propagated before requesting a certificate:

```bash title="Terminal"
dig +short api.yourdomain.com
```

## Let's Encrypt certificate for the API

The package uses Certbot's **webroot** method: Nginx serves `/.well-known/acme-challenge/` from `/var/www/certbot`, so no service has to stop and other sites on the server are not touched.

:::steps
### Install the HTTP-only site
`deployment/nginx/omniconnect-api.http.conf` answers the challenge and redirects everything else to HTTPS. Replace `__API_HOST__` with your host.
```nginx title="/etc/nginx/sites-available/omniconnect-api"
# OmniConnect API — HTTP only. Installed first so certbot can answer the ACME challenge.
server {
    listen 80;
    listen [::]:80;
    server_name api.yourdomain.com;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 301 https://$host$request_uri; }
}
```
```bash title="Server"
sudo mkdir -p /var/www/certbot
sudo ln -sfn /etc/nginx/sites-available/omniconnect-api /etc/nginx/sites-enabled/omniconnect-api
sudo nginx -t && sudo systemctl reload nginx
```

### Request the certificate
```bash title="Server"
sudo certbot certonly --webroot -w /var/www/certbot -d api.yourdomain.com \
  --non-interactive --agree-tos -m you@example.com --keep-until-expiring
```
The certificate is saved to `/etc/letsencrypt/live/api.yourdomain.com/`.

### Install the full site
Replace the file with `deployment/nginx/omniconnect-api.conf` (host filled in), which adds the `443` server, PHP-FPM and the Reverb `/app` and `/apps` proxies. The full file is on [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server#nginx-server-block).
```bash title="Server"
sudo nginx -t && sudo systemctl reload nginx
curl -I https://api.yourdomain.com/api/v1/health
```

### Reload Nginx after each renewal
Certbot renews automatically through its systemd timer. Add a deploy hook so Nginx picks up the new certificate:
```bash title="Server"
echo -e '#!/bin/sh\nsystemctl reload nginx' | sudo tee /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
sudo chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
sudo certbot renew --dry-run
```
:::

For **Option A** (apps on your own server) the package includes `deployment/nginx/omniconnect-web.conf`, which proxies the platform host to port `3001` and the website host to port `3000`. Install it and run `sudo certbot --nginx -d app.yourdomain.com -d yourdomain.com` (see [Deploy the Platform & Website](doc:installation/frontend-hosting#option-a-your-own-server-with-pm2)).

## Firebase Hosting custom domains

:::steps
### Add the domain
Firebase console → **Hosting** → choose the platform site → **Add custom domain** → enter `app.yourdomain.com`. Repeat for the website site with `www.yourdomain.com` (and optionally redirect `yourdomain.com` to it).

### Add the DNS records Firebase shows
Firebase lists the `A` / `TXT` (or `CNAME`) records to create at your DNS provider. Remove older records for the same name that point elsewhere.

### Wait for the certificate
Firebase verifies the domain and issues an SSL certificate automatically. This usually takes minutes but can take up to 24 hours. The status changes to **Connected**.
:::

## Update the URLs everywhere

After the domains are live, make sure every setting uses the final HTTPS addresses. A leftover `localhost` or old `.web.app` address is the most common cause of CORS errors and failed sign-ins.

### API (`/var/www/omniconnect-api/shared/.env`)

| Key | Value |
|---|---|
| `APP_URL` | `https://api.yourdomain.com` |
| `FRONTEND_URL` | `https://app.yourdomain.com` (CORS origin, links in e-mails, OAuth returns) |
| `WEBSITE_URL` | `https://www.yourdomain.com` (CORS origin for the website) |
| `SANCTUM_STATEFUL_DOMAINS` | `app.yourdomain.com` |
| `REVERB_HOST` | `api.yourdomain.com` (with `REVERB_PORT=443`, `REVERB_SCHEME=https`) |
| `GOOGLE_SHEETS_REDIRECT_URI` | `https://api.yourdomain.com/api/v1/connectors/google/callback` (this is also the default when empty) |
| `HUBSPOT_REDIRECT_URI` | `https://api.yourdomain.com/api/v1/connectors/hubspot/callback` |
| `SHOPIFY_REDIRECT_URI` | `https://api.yourdomain.com/api/v1/connectors/shopify/callback` |
| `HUBSPOT_WEBHOOK_URL`, `SHOPIFY_WEBHOOK_URL` | `https://api.yourdomain.com/api/v1/connectors/hubspot/webhook`, `…/connectors/shopify/webhook` |

Salesforce, Zoho, Google Calendar and the Meta **Connect with Facebook** flow return to the platform at `https://app.yourdomain.com/connect/<name>`, built from `FRONTEND_URL`.

Apply the changes:

```bash title="Server"
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan optimize
sudo systemctl restart omniconnect-queue omniconnect-reverb
```

### Customer Platform (`platform/.env.production.local`)

| Key | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://api.yourdomain.com/api/v1` |
| `NEXT_PUBLIC_REVERB_HOST` / `PORT` / `SCHEME` | `api.yourdomain.com` / `443` / `https` |
| `NEXT_PUBLIC_WEBSITE_URL` | `https://www.yourdomain.com` |
| `NEXT_PUBLIC_APPLE_REDIRECT_URI` | Only if you use Sign in with Apple with a Return URL other than `https://api.yourdomain.com/api/v1/auth/apple/callback` |

### Marketing Website (`website/.env.production.local`)

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://www.yourdomain.com` (canonical URLs, sitemap, Open Graph) |
| `NEXT_PUBLIC_APP_URL` | `https://app.yourdomain.com` (sign-in and sign-up buttons) |

Delete each app's `.next` folder and rebuild and redeploy both apps after changing these values.

### External consoles

| Console | What to update |
|---|---|
| **Meta app → WhatsApp → Configuration** | Callback URL `https://api.yourdomain.com/api/v1/webhooks/whatsapp` with your `WHATSAPP_WEBHOOK_VERIFY_TOKEN`. See [WhatsApp Webhook](doc:providers/whatsapp-webhook). |
| **Meta app → Webhooks (Page, Instagram)** | Callback URL `https://api.yourdomain.com/api/v1/webhooks/meta` with the same verify token; OAuth redirect `https://app.yourdomain.com/connect/meta`. See [Channels](doc:admin/channels). |
| **Meta app → Settings / Facebook Login for Business** | Add `app.yourdomain.com` to the app domains and the allowed domains for Embedded Signup. See [Embedded Signup & Phone Numbers](doc:providers/embedded-signup). |
| **Meta app → Facebook Login → Settings** | Only if you show the Facebook sign-in button: add `https://app.yourdomain.com/signin` to **Valid OAuth Redirect URIs**. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app). |
| **Google Cloud → OAuth client** | Authorised JavaScript origin `https://app.yourdomain.com` (for the Google sign-in button); redirect URI `https://api.yourdomain.com/api/v1/connectors/google/callback` (for Google Sheets). See [Google Sign-In & Sheets](doc:providers/google). |
| **Apple Developer → Services ID** | Only if you show the Apple sign-in button: domain `app.yourdomain.com` and Return URL `https://api.yourdomain.com/api/v1/auth/apple/callback`. |
| **HubSpot and Shopify apps** | Redirect and webhook URLs on the API host. See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify). |
| **Salesforce and Zoho apps** | Redirects `https://app.yourdomain.com/connect/salesforce` and `https://app.yourdomain.com/connect/zoho`. |
| **Google Cloud (Calendar)** | Redirect `https://app.yourdomain.com/connect/google-calendar`. |
| **Razorpay / Creem dashboards** | Subscription webhooks `https://api.yourdomain.com/api/v1/subscriptions/webhook` (Razorpay) and `…/subscriptions/creem-webhook` (Creem). See [Payments (Razorpay & Creem)](doc:providers/payments). |

## Related

:::cards
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) the full Nginx server block and server setup.
- [Deploy the Platform & Website](doc:installation/frontend-hosting) Firebase Hosting or your own Node.js server.
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) create the Meta app that uses these URLs.
- [Troubleshooting](doc:installation/troubleshooting) CORS, certificate and websocket problems.
:::
