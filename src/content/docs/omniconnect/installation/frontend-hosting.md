---
title: Deploy the Platform & Website
description: Publish the OmniConnect Customer Platform and Marketing Website to Firebase Hosting with server-side rendering, or run both Next.js apps on your own Node.js server.
---

OmniConnect has two Next.js 16 front ends. Both need a Node.js runtime for server-side rendering, so they cannot be uploaded as plain static files.

| App | Folder | Local port | Production example |
|---|---|---|---|
| **Customer Platform** | `omniconnect-front/` | `3001` | `https://app.yourdomain.com` |
| **Marketing Website** | `omniconnect-website/` | `3000` | `https://www.yourdomain.com` |

You have two options:

- **Option A: Firebase Hosting.** The configuration is included (`firebase.json`). Static assets go to the Firebase CDN and the server-side rendering runs in a Cloud Function per site.
- **Option B: your own Node.js server.** `npm run build` and `npm run start` behind Nginx, kept alive by PM2 or systemd. This can be the same Ubuntu server as the API.

Deploy the [API](doc:installation/ubuntu-server) first: both apps need its public URL at build time.

## Production environment values

Next.js writes every `NEXT_PUBLIC_*` value into the JavaScript bundle **at build time**. Set them before you build, in the file **`.env.production.local`** in each app folder. That file outranks `.env.local`, so your local development values (`http://localhost:8000` …) are never used by a production build.

```ini title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
NEXT_PUBLIC_REVERB_APP_KEY=your-reverb-app-key        # same as REVERB_APP_KEY in the API .env
NEXT_PUBLIC_REVERB_HOST=api.yourdomain.com
NEXT_PUBLIC_REVERB_PORT=443
NEXT_PUBLIC_REVERB_SCHEME=https
NEXT_PUBLIC_WEBSITE_URL=https://www.yourdomain.com

# Optional (see Environment Configuration)
NEXT_PUBLIC_META_APP_ID=
NEXT_PUBLIC_META_CONFIG_ID=
NEXT_PUBLIC_GOOGLE_CLIENT_ID=      # sign-in buttons: each one shows only when its ID is set
NEXT_PUBLIC_FACEBOOK_APP_ID=
NEXT_PUBLIC_APPLE_CLIENT_ID=
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
NEXT_PUBLIC_SUPPORT_EMAIL=support@yourdomain.com
NEXT_PUBLIC_TURN_URL=
NEXT_PUBLIC_DEMO_EMAIL=
NEXT_PUBLIC_DEMO_PASSWORD=
```

```ini title="omniconnect-website/.env.production.local"
NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com
NEXT_PUBLIC_APP_URL=https://app.yourdomain.com

# Optional, server-side only
LEADS_WEBHOOK_URL=
LEADS_WEBHOOK_SECRET=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_CLARITY_ID=
```

Every variable is explained in [Environment Configuration](doc:installation/environment-configuration). The website keys are covered in [Lead Forms & Spam Protection](doc:web/lead-forms) and [Branding, SEO, Consent & Analytics](doc:web/branding-seo).

### Generate both files with `make-web-env.mjs`

`deploy/make-web-env.mjs` writes `.env.production.local` for both apps in one go:

```bash title="Your computer (project root)"
OMNI_API_HOST=api.yourdomain.com node deploy/make-web-env.mjs
# ✔ omniconnect-front/.env.production.local (… keys)
# ✔ omniconnect-website/.env.production.local (… keys)
```

| It sets | From |
|---|---|
| Platform: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_REVERB_HOST/PORT/SCHEME` | `OMNI_API_HOST` (`https://<host>/api/v1`, port `443`, `https`) |
| Platform: `NEXT_PUBLIC_REVERB_APP_KEY` | `REVERB_APP_KEY` in `omniconnect-api/.env` |
| Platform: `NEXT_PUBLIC_WEBSITE_URL`; Website: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL` | The `PLATFORM_URL` and `WEBSITE_URL` constants at the top of the script. Edit them to your domains first. |
| Platform: `NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD` | `OMNI_DEMO_EMAIL` / `OMNI_DEMO_PASSWORD`, otherwise the default demo login. For a real platform, empty both lines afterwards (see [Demo Account](doc:installation/demo-account)). |
| Everything else | Copied from the app's own `.env.local`, if present |

:::warning Delete `.next` after changing a `NEXT_PUBLIC_*` value
Because the values are baked into the build, a cached build can keep the old ones. After you change any `NEXT_PUBLIC_*` value, delete the app's `.next` folder (`rm -rf omniconnect-front/.next`) and build again.
:::

## Option A: Firebase Hosting

Firebase Hosting runs both apps with its **web frameworks** support: it runs `next build`, uploads static files to the CDN and deploys one Cloud Function per site for server-side rendering.

### Requirements

- A Firebase project on the **Blaze (pay as you go)** plan. Cloud Functions are not available on the free Spark plan.
- Node.js 20 or newer and the Firebase CLI: `npm install -g firebase-tools`.
- Two Hosting **sites** in the project, one for each app (Firebase console → **Hosting → Add another site**).

### The included `firebase.json`

```json title="firebase.json"
{
  "hosting": [
    {
      "site": "your-website-site-id",
      "source": "omniconnect-website",
      "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
      "frameworksBackend": { "region": "asia-south1", "memory": "512MiB", "maxInstances": 5 }
    },
    {
      "site": "your-platform-site-id",
      "source": "omniconnect-front",
      "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
      "frameworksBackend": { "region": "asia-south1", "memory": "512MiB", "maxInstances": 5 }
    }
  ]
}
```

| Setting | Meaning |
|---|---|
| `site` | The Hosting site ID. Replace both with your own site IDs. |
| `source` | The Next.js app folder that Firebase builds |
| `frameworksBackend.region` | Where the SSR function runs. Choose the region closest to your API server and users, for example `us-central1` or `europe-west1`. |
| `memory` / `maxInstances` | Size and scaling cap of the SSR function |

```json title=".firebaserc"
{
  "projects": { "default": "your-firebase-project-id" }
}
```

:::steps
### Sign in and enable web frameworks
```bash title="Terminal"
firebase login
firebase experiments:enable webframeworks
```
The CLI may warn that Next.js 16.5 is newer than the range it was tested with. The build and deploy work; the warning can be ignored.

### Point the project at your Firebase project
Edit `.firebaserc` and the two `site` values in `firebase.json` as shown above.

### Write the production env files
Create `omniconnect-front/.env.production.local` and `omniconnect-website/.env.production.local` (by hand or with `make-web-env.mjs`). Delete any old `.next` folders.

### Deploy
```bash title="Terminal (project root)"
FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting
```
On Windows PowerShell: `$env:FUNCTIONS_DISCOVERY_TIMEOUT=120; firebase deploy --only hosting`.

To deploy one app only:
```bash title="Terminal"
FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting:your-platform-site-id
```

### Check the result
- [ ] `https://your-platform-site-id.web.app/signin` shows **Welcome back**
- [ ] Signing in reaches the dashboard and **stays** signed in after a page refresh
- [ ] The website's sign-in and sign-up buttons open your platform
:::

### Firebase notes

| Topic | What to know |
|---|---|
| `FUNCTIONS_DISCOVERY_TIMEOUT=120` | The CLI loads the built app to discover the SSR function. A Next.js 16 app can take longer than the default timeout, and the deploy then fails with *User code failed to load. Cannot determine backend specification*. The longer timeout fixes it. |
| The `__session` cookie | Firebase Hosting forwards **only** a cookie named `__session` to the SSR function and strips all others. The platform already stores its signed-in state and roles in `__session` (never the token itself), so its edge guard can redirect correctly. Do not rename that cookie. |
| A brand-new Google project | The first deploy enables Cloud Functions, Cloud Build, Artifact Registry and Cloud Run. If it fails with *API not enabled* or a `409` about a storage bucket, wait a minute and run the same command again. You can also enable the four APIs in the Google Cloud console first. |
| Costs | Static files are served by the CDN. You pay for function invocations, build minutes and Artifact Registry storage above the free tier. Clean up old function images in Artifact Registry now and then. |
| Rollback | Firebase console → **Hosting → your site → Release history → Rollback**. |

Custom domains for both sites are set up in [Domains, Nginx & SSL](doc:installation/domains-ssl#firebase-hosting-custom-domains).

## Option B: your own Node.js server

Use this to keep everything on one server, or to host the apps on any VPS.

:::steps
### Install Node.js 20+ and PM2
```bash title="Server"
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### Upload and build each app
Upload `omniconnect-front/` and `omniconnect-website/` (without `node_modules/` and `.next/`), for example to `/var/www/omniconnect-front` and `/var/www/omniconnect-website`. Put the `.env.production.local` files in place, then:
```bash title="Server"
cd /var/www/omniconnect-front && npm ci && npm run build
cd /var/www/omniconnect-website && npm ci && npm run build
```

### Start them with PM2
The `start` scripts already use the right ports (`next start -p 3001` for the platform, `-p 3000` for the website).
```bash title="Server"
cd /var/www/omniconnect-front   && pm2 start npm --name omniconnect-platform -- run start
cd /var/www/omniconnect-website && pm2 start npm --name omniconnect-website  -- run start
pm2 save
pm2 startup systemd     # run the command it prints, so both apps start on boot
```
If another app already uses port 3000 or 3001, run `npx next start -p <port>` instead and use that port in Nginx.

### Put Nginx in front
```nginx title="/etc/nginx/sites-available/omniconnect-platform"
server {
    listen 443 ssl http2;
    server_name app.yourdomain.com;
    ssl_certificate     /etc/letsencrypt/live/app.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```
Create the same file for the website with `server_name www.yourdomain.com` and port `3000`, add the port-80 redirect and the certificate as in [Domains, Nginx & SSL](doc:installation/domains-ssl), then:
```bash title="Server"
sudo ln -s /etc/nginx/sites-available/omniconnect-platform /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```
:::

### systemd instead of PM2

```ini title="/etc/systemd/system/omniconnect-platform.service"
[Unit]
Description=OmniConnect Customer Platform (Next.js)
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/omniconnect-front
Environment=NODE_ENV=production
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Enable it with `sudo systemctl enable --now omniconnect-platform`; create a second unit for the website. The `www-data` user must be able to read the folder and its `.next` build.

### Updating on your own server

```bash title="Server"
cd /var/www/omniconnect-front && rm -rf .next && npm ci && npm run build && pm2 restart omniconnect-platform
cd /var/www/omniconnect-website && rm -rf .next && npm ci && npm run build && pm2 restart omniconnect-website
```

## After the first deploy

1. Set `FRONTEND_URL` (platform) and `WEBSITE_URL` (website) in the API `.env` to the final URLs, then run `php8.3 artisan optimize`. These are the only origins allowed by CORS.
2. Add the platform domain to your Meta app (App domains and Embedded Signup) and to the Google OAuth client's **Authorised JavaScript origins**. If you show the Facebook sign-in button, also add `https://<platform domain>/signin` to the Meta app's **Valid OAuth Redirect URIs**.
3. Follow the URL checklist in [Domains, Nginx & SSL](doc:installation/domains-ssl#update-the-urls-everywhere).

## Related

:::cards
- [Domains, Nginx & SSL](doc:installation/domains-ssl) custom domains, certificates and the URL checklist.
- [Build & Deploy](doc:web/deployment) building and editing the Marketing Website.
- [Environment Configuration](doc:installation/environment-configuration) every `NEXT_PUBLIC_*` and API variable.
- [Troubleshooting](doc:installation/troubleshooting) redirect loops, CORS and Firebase deploy errors.
:::
