---
title: Build & Deploy
description: Configure the Marketing Website environment, build it and run it on your own server with PM2 and Nginx from the deployment templates, or on another Node.js host, with your domain.
---

The Marketing Website is a Next.js 16 app with two server routes (the lead forms), so it needs a place that can run Next.js on the server. You have two options:

| Option | Best for |
|---|---|
| **Your own server** (`next start` under PM2, behind Nginx) | Running everything on the Ubuntu server that already hosts the API. The `deployment/` folder of the download has the PM2 file and the Nginx site for both Next.js apps |
| **Another Node.js host** (for example Firebase Hosting, Vercel or a container platform) | A CDN and no server to maintain for the website |

Both use the same environment variables and the same build. This page is for the developer who publishes the site. Deploying the Customer Platform works the same way; see [Deploy the Platform & Website](doc:installation/frontend-hosting).

## Requirements

- **Node.js 22 LTS** (`"engines": { "node": "22" }` in `package.json`) with npm.
- For your own server: **PM2** (`sudo npm install -g pm2`) and Nginx.
- The address of your Customer Platform (for the login and sign-up buttons).

## Run locally

```bash title="Terminal"
cd website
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

All variables are listed with comments in `website/.env.example`.

| Variable | Read | What it does |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Build time | Public address of the website, for example `https://www.your-domain.com`. Used for canonical URLs, Open Graph, JSON-LD, `sitemap.xml` and `robots.txt` |
| `NEXT_PUBLIC_APP_URL` | Build time | Customer Platform address, for example `https://app.your-domain.com`. Login goes to `/signin`, sign-up to `/signup` |
| `LEADS_WEBHOOK_URL` | Server, at runtime | Optional. Every accepted contact-sales and book-a-demo lead is sent here as a JSON `POST` (4-second timeout, one retry). If delivery fails, the lead is kept in the server log and the visitor still sees success. When empty, leads are only written to the server log |
| `LEADS_WEBHOOK_SECRET` | Server, at runtime | Optional. Adds an `X-OmniConnect-Signature: sha256=…` HMAC-SHA256 header to each webhook request |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Build time | Optional. Cloudflare Turnstile widget on the forms |
| `TURNSTILE_SECRET_KEY` | Server, at runtime | Optional. Verifies Turnstile tokens (set both keys or neither) |
| `NEXT_PUBLIC_GA_ID` | Build time | Optional. Google Analytics 4 measurement ID, loaded after consent |
| `NEXT_PUBLIC_CLARITY_ID` | Build time | Optional. Microsoft Clarity project ID, loaded after consent |

Details: [Lead Forms & Spam Protection](doc:web/lead-forms), [Branding, SEO, Consent & Analytics](doc:web/branding-seo).

:::warning NEXT_PUBLIC values are baked into the build
Next.js copies every `NEXT_PUBLIC_*` value into the compiled pages. After you change one, **delete the `.next` folder** and build again, otherwise the old value can survive in the build cache. Server-only values (`LEADS_*`, `TURNSTILE_SECRET_KEY`) are read when a form is sent; restart the app after you change them.
:::

### Which env file to use

| File | When |
|---|---|
| `.env.local` | Local development (`npm run dev`) |
| `.env.production.local` | Production builds. It outranks `.env.local`, so local values never leak into a production build |

Never commit or share these files.

```bash title="website/.env.production.local"
NEXT_PUBLIC_SITE_URL=https://www.your-domain.com
NEXT_PUBLIC_APP_URL=https://app.your-domain.com
LEADS_WEBHOOK_URL=https://hooks.your-domain.com/omniconnect-leads
LEADS_WEBHOOK_SECRET=a-long-random-string
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_CLARITY_ID=
```

On the platform side, set `NEXT_PUBLIC_WEBSITE_URL` in `platform/` and `WEBSITE_URL` in the API `.env` to the same website address (the API allows it in CORS) ([Environment Configuration](doc:installation/environment-configuration)).

## Run it on your own server (PM2 and Nginx)

The `deployment/` folder of the download has two templates for the Next.js apps:

| File | What it does |
|---|---|
| `deployment/ecosystem.config.cjs` | PM2 processes `omniconnect-platform` (`next start -p 3001` in `/var/www/omniconnect/platform`, restarted above 700 MB) and `omniconnect-website` (`next start -p 3000` in `/var/www/omniconnect/website`, restarted above 500 MB), both with `NODE_ENV=production` |
| `deployment/nginx/omniconnect-web.conf` | Two Nginx sites on port 80: `__APP_HOST__` proxied to `127.0.0.1:3001` and `__SITE_HOST__` proxied to `127.0.0.1:3000`, with the `Host`, `X-Real-IP`, `X-Forwarded-For` and `X-Forwarded-Proto` headers |

:::steps
### Copy and build
```bash title="Server"
sudo mkdir -p /var/www/omniconnect
sudo cp -r website /var/www/omniconnect/
cd /var/www/omniconnect/website
cp .env.example .env.production.local   # set the values shown above
npm ci
npm run build
```
If you put the app somewhere else, change `cwd` in `ecosystem.config.cjs`.

### Start it with PM2
```bash title="Server"
sudo npm install -g pm2
pm2 start /path/to/deployment/ecosystem.config.cjs
pm2 save
pm2 startup   # run the command it prints, so the apps start on boot
```
The file starts both Next.js apps. To start only the website, add `--only omniconnect-website`. The site now listens on `127.0.0.1:3000`.

### Install the Nginx site
```bash title="Server"
sudo sed -e "s/__APP_HOST__/app.your-domain.com/g" -e "s/__SITE_HOST__/www.your-domain.com/g" \
  deployment/nginx/omniconnect-web.conf | sudo tee /etc/nginx/sites-available/omniconnect-web
sudo ln -s /etc/nginx/sites-available/omniconnect-web /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```
The `X-Forwarded-For` header matters: the lead forms' rate limit uses it to tell visitors apart.

### Add SSL
```bash title="Server"
sudo certbot --nginx -d app.your-domain.com -d www.your-domain.com
```
Certbot adds the `443` blocks to the same file. See [Domains, Nginx & SSL](doc:installation/domains-ssl).

### Update later
```bash title="Server"
cd /var/www/omniconnect/website
# copy the new files over, keeping .env.production.local
npm ci
rm -rf .next && npm run build
pm2 restart omniconnect-website
```
:::

## Another Node.js host

Any host that runs a Next.js 16 server works, because only the two form routes need a server. The download contains no configuration for a specific host, so follow your host's Next.js guide and set the environment variables in its dashboard or in `.env.production.local` before the build.

### Firebase Hosting

Firebase Hosting can run Next.js through its web frameworks support, with server-side rendering in Cloud Functions. You need the Firebase CLI (`npm install -g firebase-tools`, then `firebase login`) and a project on the **Blaze** plan.

:::steps
### Enable the web frameworks support
```bash title="Terminal"
firebase experiments:enable webframeworks
```

### Create a Hosting site
Site IDs are global, so pick your own:
```bash title="Terminal"
firebase hosting:sites:create your-website-site --project your-firebase-project-id
```

### Write firebase.json and .firebaserc
Create both files in the folder that contains `website/` (and `platform/`, if you deploy it too, as a second entry with its own site):
```json title="firebase.json"
{
  "hosting": [
    {
      "site": "your-website-site",
      "source": "website",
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

### Deploy
```bash title="Terminal"
FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting:your-website-site
```
```powershell title="PowerShell"
$env:FUNCTIONS_DISCOVERY_TIMEOUT = "120"; firebase deploy --only hosting:your-website-site
```
The CLI runs `next build`, uploads the static files to the CDN and deploys the server part as a Cloud Function, then prints the Hosting URL.
:::

- **First deploy in a new Google Cloud project**: the deploy enables Cloud Functions, Cloud Build, Artifact Registry and Cloud Run. If it fails because an API was just enabled, wait a minute and run the same command again.
- **Discovery timeout**: building and analysing a Next.js app can take longer than the CLI's default, which is why the commands set `FUNCTIONS_DISCOVERY_TIMEOUT=120`.
- **Cookies**: Firebase Hosting forwards only the cookie named `__session` to server functions. The website does not need cookies on the server (the consent cookie is read in the browser).
- **Logs**: leads written to the log and webhook errors appear in the Firebase console under **Functions → Logs**.
- **Separate sites**: the website and the platform must use **different** Hosting sites, or one deploy replaces the other.

## Test

Open the site, click **Log in** and **Start free trial** (they must open your platform), click the button on the pricing card (the platform's sign-up page should name the plan you picked), and send a test lead from `/contact-sales`.

## Custom domain

1. **Your own server**: point an `A` record at the server and run Certbot as above. **Another host**: add the domain in its dashboard and create the DNS records it shows.
2. Set `NEXT_PUBLIC_SITE_URL=https://www.your-domain.com` in `.env.production.local`, delete `.next` and build again, so canonical tags, JSON-LD, `sitemap.xml` and `robots.txt` use the domain.
3. Update the links that point at the website: `NEXT_PUBLIC_WEBSITE_URL` in the Customer Platform and `WEBSITE_URL` in the API.
4. If the platform also moves to its own domain (for example `app.your-domain.com`), update `NEXT_PUBLIC_APP_URL` and rebuild the website.
5. Add the domain to your Turnstile widget's hostnames and your GA4 data stream, if you use them.

## Release checklist

- [ ] `lib/site.ts` has your company name, e-mails, phone, address and social links instead of the placeholders
- [ ] Legal text, ebooks and other sample content replaced, and `content/plans.ts` prices match the API's plans ([Editing Content](doc:web/content))
- [ ] `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_APP_URL` set to the live addresses, `.next` deleted before the build
- [ ] **Log in** and **Start free trial** open your Customer Platform
- [ ] `LEADS_WEBHOOK_URL` set and a test lead received; Turnstile keys set
- [ ] Analytics IDs set (optional) and the cookie policy updated
- [ ] `https://www.your-domain.com/sitemap.xml` submitted in Google Search Console

## Related

:::cards
- [Deploy the Platform & Website](doc:installation/frontend-hosting) Deploy both Next.js apps together.
- [Domains, Nginx & SSL](doc:installation/domains-ssl) Domains for the API, platform and website.
- [Lead Forms & Spam Protection](doc:web/lead-forms) Webhook and Turnstile set-up.
- [Rebranding the Platform & Website](doc:web/rebranding) Make both apps yours before launch.
:::
