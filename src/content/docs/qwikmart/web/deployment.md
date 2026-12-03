---
title: Deployment Guide
description: Deploy the website on Firebase Hosting (recommended, as shipped in the package) or on your own VPS with Node.js 22, PM2 and Nginx.
---

## Option A: Firebase Hosting (recommended)

The package already contains the Hosting configuration (`firebase.json` in the main folder, site placeholder `your-website-site`).

### 1. Fill in `web/.env.local`

Copy `web/.env.example` to `web/.env.local` and fill in your Firebase web config (see [Installation Steps](doc:web/installation-steps#2-environment-variables)). Production values:

```env title="web/.env.local"
NEXT_PUBLIC_USE_MOCK=false
NEXT_PUBLIC_USE_EMULATORS=false
NEXT_PUBLIC_SITE_URL=https://yourstore.com
```

### 2. Set the site name and deploy

Replace `your-website-site` in `firebase.json` with your Hosting site name, then from the main QwikMart folder:

```bash
npx firebase experiments:enable webframeworks     # once per computer
cd web && npm install && cd ..
npx firebase deploy --only hosting:yourstore-1a2b3 --project yourstore-1a2b3
```

Full walkthrough (both sites, addresses, rollback): [Hosting, Domain & SSL](doc:installation/hosting).

### 3. Domain

Hosting → the website site → **Add custom domain** → add `yourstore.com` and `www.yourstore.com`, create the DNS records and wait for the SSL certificate. Add both to **Authentication → Authorized domains**.

## Option B: Your own VPS

Any Linux server with **Node.js 22** (1 vCPU / 1 GB RAM is enough to start).

```bash
# on the server
git clone git@github.com:<your-org>/yourstore.git && cd yourstore/web
cp .env.example .env.local            # fill in the production values
npm ci
npm run build
npm install -g pm2
pm2 start npm --name yourstore-web -- start -- -p 3000
pm2 save && pm2 startup
```

Nginx reverse proxy with HTTPS (Let's Encrypt):

```nginx title="/etc/nginx/sites-available/yourstore"
server {
    server_name yourstore.com www.yourstore.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/yourstore /etc/nginx/sites-enabled/
sudo certbot --nginx -d yourstore.com -d www.yourstore.com
sudo systemctl reload nginx
```

The Admin Panel deploys the same way from `admin/` on port 3001 (`admin.yourstore.com`).

Update: `git pull && npm ci && npm run build && pm2 restart yourstore-web`.

## After deploying

- Home shows your products (no "DEMO DATA" badge).
- Phone OTP works on the real domain.
- Place and cancel a COD order.
- `https://yourstore.com/pages/privacy` and `/pages/delete-account` load — you need them for Google Play.
