---
title: Build & Deploy
description: Configure the Marketing Website environment, build it and publish it on Firebase Hosting next to the Customer Platform or on a Node.js server, with your domain.
---

The Marketing Website is a Next.js 16 app with two server routes (the lead forms), so it needs a place that can run Next.js on the server. You have two options:

| Option | Best for |
|---|---|
| **Firebase Hosting** (web frameworks, SSR in Cloud Functions) | Using the same Firebase project and `firebase.json` as the Customer Platform; CDN, free SSL, no server to maintain |
| **Node.js server** (`npm run start` behind Nginx with PM2) | Running everything on the Ubuntu server that already hosts the API |

Both use the same environment variables and the same build. This page is for the developer who publishes the site.

## Requirements

- **Node.js 20.9 or newer** (22 LTS recommended) and npm.
- For Firebase: the **Firebase CLI** (`npm install -g firebase-tools`), signed in with `firebase login`, and a Firebase project on the **Blaze** plan (server-side rendering runs in Cloud Functions).
- The address of your Customer Platform (for the login and sign-up buttons).

## Run locally

```bash title="Terminal"
cd omniconnect-website
npm install
cp .env.example .env.local
npm run dev
# → http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 with hot reload |
| `npm run build` | Production build into `.next/` |
| `npm run start` | Serves the production build on port 3000 |
| `npm run lint` | ESLint (Next.js core web vitals rules) |
| `npm run typecheck` | `tsc --noEmit` (run `npx next typegen` once on a fresh copy) |

The Customer Platform runs on port 3001 locally, so the default `NEXT_PUBLIC_APP_URL=http://localhost:3001` works out of the box ([Localhost Setup](doc:installation/localhost-setup)).

## Environment variables

All variables are listed with comments in `.env.example`.

| Variable | Read | What it does |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Build time | Public address of the website, for example `https://www.yourdomain.com`. Used for canonical URLs, Open Graph, JSON-LD, `sitemap.xml` and `robots.txt` |
| `NEXT_PUBLIC_APP_URL` | Build time | Customer Platform address, for example `https://app.yourdomain.com`. Login goes to `/signin`, sign-up to `/signup` |
| `LEADS_WEBHOOK_URL` | Server, at runtime | Optional. Every accepted contact-sales and book-a-demo lead is sent here as a JSON `POST` (4-second timeout, one retry). If delivery fails, the lead is kept in the server log and the visitor still sees success. When empty, leads are only written to the server log |
| `LEADS_WEBHOOK_SECRET` | Server, at runtime | Optional. Adds an `X-OmniConnect-Signature: sha256=…` HMAC-SHA256 header to each webhook request |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Build time | Optional. Cloudflare Turnstile widget on the forms |
| `TURNSTILE_SECRET_KEY` | Server, at runtime | Optional. Verifies Turnstile tokens (set both keys or neither) |
| `NEXT_PUBLIC_GA_ID` | Build time | Optional. Google Analytics 4 measurement ID, loaded after consent |
| `NEXT_PUBLIC_CLARITY_ID` | Build time | Optional. Microsoft Clarity project ID, loaded after consent |

Details: [Lead Forms & Spam Protection](doc:web/lead-forms), [Branding, SEO, Consent & Analytics](doc:web/branding-seo).

:::warning NEXT_PUBLIC values are baked into the build
Next.js copies every `NEXT_PUBLIC_*` value into the compiled pages. After you change one, **delete the `.next` folder** and build again, otherwise the old value can survive in the build cache. Server-only values (`LEADS_*`, `TURNSTILE_SECRET_KEY`) are read when a form is sent.
:::

### Which env file to use

| File | When |
|---|---|
| `.env.local` | Local development (`npm run dev`) |
| `.env.production.local` | Production builds. It outranks `.env.local`, so local values never leak into a production deploy |

Both are ignored by Git. Never commit real keys.

```bash title="omniconnect-website/.env.production.local"
NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com
NEXT_PUBLIC_APP_URL=https://app.yourdomain.com
LEADS_WEBHOOK_URL=https://hooks.yourdomain.com/omniconnect-leads
LEADS_WEBHOOK_SECRET=a-long-random-string
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_CLARITY_ID=
```

On the platform side, set `NEXT_PUBLIC_WEBSITE_URL` in `omniconnect-front` and `WEBSITE_URL` in the API `.env` to the same website address (the API allows it in CORS) ([Environment Configuration](doc:installation/environment-configuration)).

## Deploy to Firebase Hosting

The package has **one** `firebase.json` at the root of the OmniConnect folder. It defines two Hosting sites, one per Next.js app, and lets the Firebase CLI build each app and deploy its server part as a Cloud Function:

```json title="firebase.json"
{
  "hosting": [
    {
      "site": "your-website-site",
      "source": "omniconnect-website",
      "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
      "frameworksBackend": { "region": "asia-south1", "memory": "512MiB", "maxInstances": 5 }
    },
    {
      "site": "your-platform-site",
      "source": "omniconnect-front",
      "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
      "frameworksBackend": { "region": "asia-south1", "memory": "512MiB", "maxInstances": 5 }
    }
  ]
}
```

```json title=".firebaserc"
{
  "projects": { "default": "your-firebase-project-id" }
}
```

`region` is where the server function runs (choose one close to your visitors), `memory` its size and `maxInstances` the most copies that run at once.

:::steps
### Enable the web frameworks support
```bash title="Terminal"
firebase experiments:enable webframeworks
```

### Create the Hosting sites
In the Firebase console open **Hosting** and add two sites, or use the CLI. Site IDs are global, so pick your own:
```bash title="Terminal"
firebase hosting:sites:create your-website-site --project your-firebase-project-id
firebase hosting:sites:create your-platform-site --project your-firebase-project-id
```
Put both IDs in `firebase.json` and your project ID in `.firebaserc`.

### Write the production env file
Create `omniconnect-website/.env.production.local` as shown above, with `NEXT_PUBLIC_SITE_URL` set to the website address (`https://your-website-site.web.app` until you add a domain) and `NEXT_PUBLIC_APP_URL` set to the platform address.

### Deploy
From the OmniConnect root folder:
```bash title="Terminal"
# both apps
FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting

# only the website
FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting:your-website-site
```
```powershell title="PowerShell"
$env:FUNCTIONS_DISCOVERY_TIMEOUT = "120"; firebase deploy --only hosting:your-website-site
```
The CLI runs `next build`, uploads the static files to the CDN and deploys the server part as a Cloud Function, then prints the Hosting URL.

### Test
Open the URL, click **Log in** and **Start free trial** (they must open your platform), click the button on the pricing card (the platform's sign-up page should name the plan you picked), and send a test lead from `/contact-sales`.
:::

### Firebase notes

- **First deploy in a new Google Cloud project**: the deploy enables Cloud Functions, Cloud Build, Artifact Registry and Cloud Run. If it fails because an API was just enabled, wait a minute and run the same command again.
- **Discovery timeout**: building and analysing a Next.js app can take longer than the CLI's default, which is why the commands set `FUNCTIONS_DISCOVERY_TIMEOUT=120`.
- **Next.js version warning**: the Firebase CLI may warn that Next.js 16.5 is newer than the range it was tested with. The build and deploy work; the warning can be ignored.
- **Cookies**: Firebase Hosting forwards only the cookie named `__session` to server functions. The website does not need cookies on the server (the consent cookie is read in the browser), and the platform already uses `__session` for its sign-in cookie.
- **Logs**: leads written to the log and webhook errors appear in the Firebase console under **Functions → Logs**.
- **Separate sites**: the website and the platform must use **different** Hosting sites, or one deploy replaces the other ([Deploy the Platform & Website](doc:installation/frontend-hosting)).

## Run it on a Node.js server

If you prefer to host the website on the same Ubuntu server as the API, run it as a Node.js process behind Nginx.

:::steps
### Build on the server
```bash title="Terminal"
cd /var/www/omniconnect-website
npm ci
# create .env.production.local as shown above
npm run build
```

### Keep it running with PM2
```bash title="Terminal"
sudo npm install -g pm2
pm2 start npm --name omniconnect-website -- start
pm2 save
pm2 startup   # follow the printed command so it starts on boot
```
The site now listens on `127.0.0.1:3000` (`npm run start` uses port 3000).

### Proxy it with Nginx
```nginx title="/etc/nginx/sites-available/omniconnect-website.conf"
server {
    listen 80;
    server_name www.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
Enable it, test and reload: `sudo ln -s /etc/nginx/sites-available/omniconnect-website.conf /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx`. The `X-Forwarded-For` header matters: the lead forms' rate limit uses it to tell visitors apart.

### Add SSL
```bash title="Terminal"
sudo certbot --nginx -d www.yourdomain.com
```
See [Domains, Nginx & SSL](doc:installation/domains-ssl).

### Update later
```bash title="Terminal"
cd /var/www/omniconnect-website
git pull            # or upload the new files
npm ci
rm -rf .next && npm run build
pm2 restart omniconnect-website
```
:::

## Custom domain

1. **Firebase**: in the console open **Hosting**, choose the website's site, click **Add custom domain** (for example `www.yourdomain.com`), add the DNS records it shows and wait for the certificate. **Node.js server**: point an `A` record at the server and run Certbot as above.
2. Set `NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com` in `.env.production.local`, delete `.next` and deploy again, so canonical tags, JSON-LD, `sitemap.xml` and `robots.txt` use the domain.
3. Update the links that point at the website: `NEXT_PUBLIC_WEBSITE_URL` in the Customer Platform and `WEBSITE_URL` in the API.
4. If the platform also moves to its own domain (for example `app.yourdomain.com`), update `NEXT_PUBLIC_APP_URL` and rebuild the website.
5. Add the domain to your Turnstile widget's hostnames and your GA4 data stream, if you use them.

## Release checklist

- [ ] `lib/site.ts` has your company name, e-mails, phone, address and social links
- [ ] Sample company details, open roles, ebooks and legal text replaced, and `content/plans.ts` prices match the API's plans ([Editing Content](doc:web/content))
- [ ] `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_APP_URL` set to the live addresses, `.next` deleted before the build
- [ ] **Log in** and **Start free trial** open your Customer Platform
- [ ] `LEADS_WEBHOOK_URL` set and a test lead received; Turnstile keys set
- [ ] Analytics IDs set (optional) and the cookie policy updated
- [ ] `https://www.yourdomain.com/sitemap.xml` submitted in Google Search Console

## Related

:::cards
- [Deploy the Platform & Website](doc:installation/frontend-hosting) Deploy both Next.js apps together.
- [Domains, Nginx & SSL](doc:installation/domains-ssl) Domains for the API, platform and website.
- [Lead Forms & Spam Protection](doc:web/lead-forms) Webhook and Turnstile set-up.
- [Website Overview](doc:web/overview) What the site contains.
:::
