---
title: Build & Deploy
description: Run the VoxPilot website locally with Vite, build apps/web/dist, serve it from the API with SERVE_WEB=true behind Nginx, or put it on Firebase Hosting with the proxy function.
---

The website is deployed together with the rest of the web app. There is nothing separate to host: build once, and either the **API serves the files** (the default) or **Firebase Hosting** serves them with a proxy to your server.

## Develop locally

```bash title="Terminal"
npm run dev          # API on :4000 and Vite on :5173 together
npm run dev:web      # only the web app (the API must already be running)
```

Open `http://localhost:5173`. Vite proxies `/api`, `/widget.js`, `/robots.txt` and `/sitemap.xml` to the API on port 4000 (`apps/web/vite.config.ts`), so the website behaves as in production. Edits to `src/pages/public/*` reload instantly. See [Localhost Setup](doc:installation/localhost-setup) for the first run.

Check types before you build:

```bash title="Terminal"
npm run typecheck
```

## Build

```bash title="Terminal"
npm run build        # builds apps/web, then apps/api
```

The web part runs `vite build` and writes to `apps/web/dist/`:

```text title="apps/web/dist/"
index.html           SPA shell (the API injects SEO tags into it)
assets/              Hashed JS and CSS bundles
favicon.svg, social-card.png, …   Copied from apps/web/public/
```

The build splits large libraries into separate chunks (`react`, `charts`, `query`, `flow`), so visitors of the landing page do not download the chart or flow-builder code. Source maps are off.

To preview the production bundle locally: `npm run preview -w @voxpilot/web` (port 5173, with the same API proxy).

## Option A: served by the API (default)

With `SERVE_WEB=true` in `.env`, the API process serves `apps/web/dist` itself:

| Request | Served by |
|---|---|
| `/assets/*` and other files in `dist` | Static files, cached for a year (`index.html` is never cached) |
| `/api/v1/*` | The REST API |
| `/robots.txt`, `/sitemap.xml`, `/widget.js` | The API |
| Any other path (`/`, `/pricing`, `/app/...`) | `index.html` with your SEO and branding tags injected |

```bash title=".env (production)"
NODE_ENV=production
APP_URL=https://your-domain.com
API_URL=https://your-domain.com
SERVE_WEB=true
```

Nginx terminates HTTPS and forwards everything to `127.0.0.1:4000` (`infrastructure/nginx/voxpilot.conf`). The Ubuntu script sets `SERVE_WEB=true` and runs `npm run build` for you:

- first install: `infrastructure/deployment/deploy-ubuntu.sh` ([Ubuntu Server Deployment](doc:installation/ubuntu-server));
- later releases: `bash infrastructure/deployment/update-ubuntu.sh`, which installs packages, builds, migrates and reloads PM2 ([Updates, Backups & Monitoring](doc:installation/backups)).

After editing website files on the server, rebuild and restart as the user that runs PM2 (never with `sudo`), or simply run the update script:

```bash title="Server"
cd ~/voxpilot
source ~/.voxpilot/env
npm run build
pm2 restart all
```

The API only serves `dist` if the folder exists when it starts, so restart after the first build. If `apps/web/dist/index.html` is missing or unreadable (for example because it was built by `root`), every page answers **503** with *VoxPilot web app is not built on this server*. See [Troubleshooting](doc:installation/troubleshooting#web-app-is-not-built-503).

:::note Content Security Policy
When `SERVE_WEB=true`, the API sends a strict Content Security Policy: scripts, styles, fonts and API calls must come from your own domain. Third-party scripts such as analytics, chat widgets or externally hosted fonts are blocked until you add their domains to the `contentSecurityPolicy` directives in `apps/api/src/app.ts`.
:::

## Option B: Firebase Hosting with a proxy

In this optional layout, Firebase Hosting serves `apps/web/dist` from its CDN, and a Cloud Function, `voxpilotProxy`, forwards everything else (API, pages, `robots.txt`, `sitemap.xml`, `widget.js`) to your Ubuntu server. Visitors see one origin, so sign-in cookies keep working. Your server keeps running the API, worker, database and call engine.

`firebase.json` at the project root sets this up:

- `public` is `apps/web/dist`, with `index.html` **ignored**, so every page request goes through the proxy and gets the server-injected SEO tags;
- all other paths rewrite to `voxpilotProxy`;
- `/assets/**` are cached for a year, with security headers on every response.

Summary of the steps (full guide: [Firebase Hosting (Optional)](doc:installation/firebase-hosting)):

```bash title="server .env"
APP_URL=https://<project>.web.app
API_URL=https://<project>.web.app
PUBLIC_WEBHOOK_BASE_URL=https://<server-domain>
FIREBASE_PROXY_SECRET=<random, 32+ chars>
```

```bash title="infrastructure/firebase/functions/.env (never commit)"
VOXPILOT_API_ORIGIN=https://<server-domain>
VOXPILOT_PROXY_SECRET=<same secret>
```

```bash title="Terminal (your PC)"
npm run build
cd infrastructure/firebase/functions && npm install && cd ../../..
npx firebase-tools login
npx firebase-tools deploy
```

Put your own project ID in `.firebaserc`. The function needs the Firebase **Blaze** plan. Set the same region in `firebase.json` and `infrastructure/firebase/functions/index.js` (default `us-central1`), ideally close to your server.

Redeploy Hosting (`npx firebase-tools deploy --only hosting`) every time you rebuild the web app, because the static files live on Firebase. Build on the **server** as well: `index.html` is ignored by Hosting and always comes from your server through the proxy.

## After deploying

- [x] `/`, `/pricing`, `/contact` and `/terms` load on your domain
- [x] View the page source of `/`: the `<title>` and `og:` tags show your Super Admin SEO values
- [x] `/robots.txt` and `/sitemap.xml` use your domain
- [x] The contact form arrives in the support inbox
- [x] **Start free trial** creates a workspace and opens `/app`
- [x] The hero demo link was removed ([Public Pages & Content](doc:web/public-pages#landing-page))

## Related

:::cards
- [Branding, Images & SEO](doc:web/branding-seo) Super Admin branding, meta tags, robots.txt and sitemap.
- [Domain, Nginx & SSL](doc:installation/domains-ssl) Point your domain at the server and enable HTTPS.
- [Run the App](doc:app/run-the-app) Point the mobile app at the same domain.
:::
