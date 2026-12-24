---
title: Deploy the Platform & Website
description: Build the OmniConnect Customer Platform and Marketing Website and run them on your own server with PM2 and Nginx (templates included), or on another Node.js host such as Firebase Hosting.
---

OmniConnect has two Next.js 16 front ends. Both need a Node.js runtime for server-side rendering, so they cannot be uploaded as plain static files.

| App | Folder | Port | Production example |
|---|---|---|---|
| **Customer Platform** | `platform/` | `3001` | `https://app.your-domain.com` |
| **Marketing Website** | `website/` | `3000` | `https://your-domain.com` |

You have two options:

- **Option A: your own server (recommended).** Build with `npm run build`, run both apps with **PM2**, and put Nginx in front. The download includes the templates: `deployment/ecosystem.config.cjs` (PM2) and `deployment/nginx/omniconnect-web.conf` (Nginx). This can be the same Ubuntu server as the API.
- **Option B: another Node.js host**, for example Vercel, a container platform or Firebase Hosting. Only the API needs PHP, MySQL, the queue worker, Reverb and cron.

Deploy the [API](doc:installation/ubuntu-server) first: both apps need its public URL at build time.

## Production environment values

Next.js writes every `NEXT_PUBLIC_*` value into the JavaScript bundle **at build time**. Set them before you build, in the file **`.env.production.local`** in each app folder. That file outranks `.env.local`, so your local development values (`http://localhost:8000` …) are never used by a production build.

```ini title="platform/.env.production.local"
NEXT_PUBLIC_API_URL=https://api.your-domain.com/api/v1
NEXT_PUBLIC_REVERB_APP_KEY=your-reverb-app-key        # same as REVERB_APP_KEY in the API .env
NEXT_PUBLIC_REVERB_HOST=api.your-domain.com
NEXT_PUBLIC_REVERB_PORT=443
NEXT_PUBLIC_REVERB_SCHEME=https
NEXT_PUBLIC_WEBSITE_URL=https://your-domain.com

# Optional (see Environment Configuration)
NEXT_PUBLIC_META_APP_ID=
NEXT_PUBLIC_META_CONFIG_ID=
NEXT_PUBLIC_GOOGLE_CLIENT_ID=      # sign-in buttons: each one shows only when its ID is set
NEXT_PUBLIC_FACEBOOK_APP_ID=
NEXT_PUBLIC_APPLE_CLIENT_ID=
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
NEXT_PUBLIC_SUPPORT_EMAIL=support@example.com
NEXT_PUBLIC_TURN_URL=
NEXT_PUBLIC_DEMO_EMAIL=
NEXT_PUBLIC_DEMO_PASSWORD=
```

```ini title="website/.env.production.local"
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_APP_URL=https://app.your-domain.com

# Optional, server-side only
LEADS_WEBHOOK_URL=
LEADS_WEBHOOK_SECRET=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_CLARITY_ID=
```

Start each file from the app's `.env.example`: `cp .env.example .env.production.local`. Every variable is explained in [Environment Configuration](doc:installation/environment-configuration). The website keys are covered in [Lead Forms & Spam Protection](doc:web/lead-forms) and [Branding, SEO, Consent & Analytics](doc:web/branding-seo).

:::warning Delete `.next` after changing a `NEXT_PUBLIC_*` value
Because the values are baked into the build, a cached build can keep the old ones. After you change any `NEXT_PUBLIC_*` value, delete the app's `.next` folder and build again.
:::

## Option A: your own server with PM2

:::steps
### Install Node.js 22 and PM2
```bash title="Server"
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
node -v    # v22.x
```

### Upload both apps
Copy the download's `platform/` and `website/` folders to `/var/www/omniconnect/` (the paths the PM2 file expects):
```bash title="Server"
sudo mkdir -p /var/www/omniconnect
sudo cp -r ~/OmniConnect/platform ~/OmniConnect/website /var/www/omniconnect/
```

### Create the env files and build
```bash title="Server"
cd /var/www/omniconnect/platform
cp .env.example .env.production.local     # then edit: API URL, Reverb, website URL
npm ci && npm run build

cd /var/www/omniconnect/website
cp .env.example .env.production.local     # then edit: NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_APP_URL
npm ci && npm run build
```

### Start them with PM2
`deployment/ecosystem.config.cjs` defines two processes: `omniconnect-platform` (`next start -p 3001` in `/var/www/omniconnect/platform`, restarted above 700 MB) and `omniconnect-website` (`next start -p 3000` in `/var/www/omniconnect/website`, restarted above 500 MB). If you uploaded the apps elsewhere, change the two `cwd` lines first.
```bash title="Server"
pm2 start ~/OmniConnect/deployment/ecosystem.config.cjs
pm2 save
pm2 startup systemd     # run the command it prints, so both apps start on boot
```

### Put Nginx in front
`deployment/nginx/omniconnect-web.conf` proxies the platform host to `127.0.0.1:3001` and the website host to `127.0.0.1:3000`. Replace `__APP_HOST__` and `__SITE_HOST__`, install it, then let Certbot add HTTPS:
```bash title="Server"
sudo sed -e "s/__APP_HOST__/app.your-domain.com/g" -e "s/__SITE_HOST__/your-domain.com/g" \
  ~/OmniConnect/deployment/nginx/omniconnect-web.conf | sudo tee /etc/nginx/sites-available/omniconnect-web
sudo ln -s /etc/nginx/sites-available/omniconnect-web /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d app.your-domain.com -d your-domain.com
```
Install the Certbot Nginx plugin first if needed: `sudo apt install -y python3-certbot-nginx`.

### Check the result
- [ ] `https://app.your-domain.com/signin` shows the sign-in page
- [ ] Signing in reaches the dashboard and **stays** signed in after a page refresh
- [ ] The website's **Log in** and **Start free trial** buttons open your platform
:::

If another app already uses port 3000 or 3001, change the port in `ecosystem.config.cjs` (`args: 'start -p <port>'`) and in the Nginx file.

### Updating on your own server

```bash title="Server"
cd /var/www/omniconnect/platform && rm -rf .next && npm ci && npm run build
cd /var/www/omniconnect/website  && rm -rf .next && npm ci && npm run build
pm2 restart omniconnect-platform omniconnect-website
```

Keep your `.env.production.local` files when you copy in a new version. See [Updating to a New Version](doc:installation/updating).

## Option B: another Node.js host

Any host that runs a Next.js 16 app on Node.js 22 works. Point it at the `platform/` or `website/` folder, set the same `NEXT_PUBLIC_*` values in the host's build settings, and use `npm run build` and `npm run start`.

### Firebase Hosting notes

Firebase Hosting can run Next.js with its web frameworks support (`firebase experiments:enable webframeworks`). The download contains no Firebase configuration, so create your own `firebase.json` with one Hosting entry per app (`"source": "platform"` and `"source": "website"`). Things to know:

| Topic | What to know |
|---|---|
| Plan | Server-side rendering runs in Cloud Functions, which needs the **Blaze (pay as you go)** plan. |
| Deploy timeout | Use `FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting`. Without it, a deploy can fail with *User code failed to load. Cannot determine backend specification*. |
| The `__session` cookie | Firebase Hosting forwards **only** a cookie named `__session` to the server function. The platform already stores its signed-in marker and roles in `__session` (never the token itself). Do not rename that cookie. |
| A brand-new Google project | The first deploy enables Cloud Functions, Cloud Build, Artifact Registry and Cloud Run. If it fails right after, wait a minute and run it again. |

Custom domains on Firebase are set up in [Domains, Nginx & SSL](doc:installation/domains-ssl#firebase-hosting-custom-domains).

## After the first deploy

1. Set `FRONTEND_URL` (platform) and `WEBSITE_URL` (website) in the API `.env` to the final URLs, then run `php8.3 artisan optimize`. These are the origins allowed by CORS.
2. Add the platform domain to your Meta app (App domains and Embedded Signup) and to the Google OAuth client's **Authorised JavaScript origins**. If you show the Facebook sign-in button, also add `https://<platform domain>/signin` to the Meta app's **Valid OAuth Redirect URIs**.
3. Follow the URL checklist in [Domains, Nginx & SSL](doc:installation/domains-ssl#update-the-urls-everywhere).

## Related

:::cards
- [Domains, Nginx & SSL](doc:installation/domains-ssl) Custom domains, certificates and the URL checklist.
- [Build & Deploy](doc:web/deployment) Building and editing the Marketing Website.
- [Environment Configuration](doc:installation/environment-configuration) Every `NEXT_PUBLIC_*` and API variable.
- [Troubleshooting](doc:installation/troubleshooting) Redirect loops, CORS and deploy errors.
:::
