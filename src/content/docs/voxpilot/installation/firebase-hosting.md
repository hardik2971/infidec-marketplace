---
title: Firebase Hosting (Optional)
description: Serve the VoxPilot web app from Firebase Hosting's CDN while the API, worker and database stay on your Ubuntu server, using the included voxpilotProxy Cloud Function.
---

This layout is **optional**. By default your Ubuntu server serves everything on one domain, and that is all most installations need. Use Firebase Hosting when you want the web assets on a global CDN, or a `*.web.app` address in front of your own server.

## How it works

| Request | Served by |
|---|---|
| Built web assets (`apps/web/dist`: JavaScript, CSS, images, fonts) | **Firebase Hosting** CDN; `/assets/**` is cached for a year |
| Everything else: `/api/*`, page routes, `robots.txt`, `sitemap.xml`, `widget.js` | The **`voxpilotProxy`** Cloud Function, which forwards it to your Ubuntu server |
| Telephony, payment and WhatsApp webhooks | **Directly** to your Ubuntu server through `PUBLIC_WEBHOOK_BASE_URL` |
| Realtime voice media streams (`wss://…/media/…`) | **Directly** to your Ubuntu server |

The browser talks to a **single origin**, so sign-in cookies keep working. The server keeps running the API, database, worker and call engine.

:::warning The server still needs its own web build
`firebase.json` tells Hosting to **ignore** `index.html`. Every page request (`/`, `/login`, `/app/...`) therefore goes through the proxy to your server, which returns `index.html` with your SEO and branding tags. So `apps/web/dist` must exist **on the server too** (`npm run build` there, as the PM2 user). Otherwise every page shows *VoxPilot web app is not built on this server* (HTTP 503). See [Troubleshooting](doc:installation/troubleshooting#web-app-is-not-built-503).
:::

Two details make this work:

- Firebase Hosting forwards **only one cookie, named `__session`**. When `FIREBASE_PROXY_SECRET` is set, the server names its cookies `__session`.
- Behind Firebase every request comes from Google's network. The proxy sends the visitor's real IP in a header together with the shared secret, and the server trusts that header only when the secret matches. Rate limits and audit logs therefore stay per visitor, and Nginx keys its sign-in rate limit on the same header.

## The files

| File | Purpose |
|---|---|
| `firebase.json` | Hosting from `apps/web/dist`, a `**` rewrite to the function `voxpilotProxy` in `us-central1`, cache and security headers, and the functions codebase `voxpilot-proxy` (Node.js 22) |
| `.firebaserc` | The Firebase project ID. Replace it with **your** project ID. |
| `infrastructure/firebase/functions/index.js` | The proxy function. The `REGION` constant must match `firebase.json`. |
| `infrastructure/firebase/functions/.env` | The proxy's settings. **Not committed**; you create it. |

## Set it up

:::steps
### Install VoxPilot on your server first
Deploy the server with its own domain (for example `api.your-domain.com`) as described in [Ubuntu Server Deployment](doc:installation/ubuntu-server). Webhooks keep using this domain.

### Create a Firebase project
In the Firebase console, create a project and upgrade it to the **Blaze** plan (Cloud Functions need it). Put your project ID in `.firebaserc`:
```json title=".firebaserc"
{ "projects": { "default": "your-firebase-project" } }
```

### Generate a shared secret
Create a random value of at least 32 characters, for example with `openssl rand -hex 32`. The proxy refuses to work with a shorter secret.

### Configure the server
Add these lines to the server's `.env`, then run `vpm2 restart all`:
```bash title=".env (server)"
APP_URL=https://your-firebase-project.web.app
API_URL=https://your-firebase-project.web.app
PUBLIC_WEBHOOK_BASE_URL=https://api.your-domain.com
FIREBASE_PROXY_SECRET=<the shared secret>
```
Use your custom Firebase domain instead of `*.web.app` if you connect one.

### Configure the proxy function
Create `infrastructure/firebase/functions/.env` on your computer:
```bash title="infrastructure/firebase/functions/.env"
VOXPILOT_API_ORIGIN=https://api.your-domain.com
VOXPILOT_PROXY_SECRET=<the same shared secret>
```
`VOXPILOT_API_ORIGIN` is the server address with no trailing slash.

### Choose the region
The default region is `us-central1`. To use a region closer to your server, change it in **both** `firebase.json` (`"region"`) and the `REGION` constant in `infrastructure/firebase/functions/index.js`.

### Build and deploy
From the project root on your computer:
```bash title="Terminal"
npm run build
cd infrastructure/firebase/functions
npm install
cd ../../..
npx firebase-tools login
npx firebase-tools deploy
```
`firebase deploy` uploads `apps/web/dist` to Hosting and deploys the `voxpilotProxy` function (codebase `voxpilot-proxy`, Node.js 22) together with its `.env`. It ends with *Deploy complete!* and the Hosting URL.
:::

Open `https://your-firebase-project.web.app`. The Marketing Website should load, and signing in should work.

| Later change | Command |
|---|---|
| New web build only | `npm run build`, then `npx firebase-tools deploy --only hosting` |
| Proxy settings (`functions/.env`) or `index.js` changed | `npx firebase-tools deploy --only functions` |
| Both | `npx firebase-tools deploy` |

## Gotchas

:::warning Rebuild and redeploy the web app with every update
Firebase Hosting serves the files that were in `apps/web/dist` when you last deployed. After running `update-ubuntu.sh` on the server, also run `npm run build` and `npx firebase-tools deploy` from your computer, or the CDN keeps the old web app.
:::

- **Webhook URLs**: the **Webhook URLs** card in **Super Admin → Providers & Keys** builds its addresses from the browser's address, so behind Firebase it shows the `*.web.app` origin. In provider consoles, use your **server** domain (`PUBLIC_WEBHOOK_BASE_URL`) instead. See [Provider Webhooks](doc:installation/provider-webhooks).
- **Google OAuth**: the default redirect URI is built from `API_URL`, so it becomes the Firebase address. Register that address in Google Cloud, or set `GOOGLE_REDIRECT_URI`.
- **Website widget**: `APP_URL` and `CORS_ORIGINS` must include the origin people actually use.
- **Errors from the proxy**: `proxy_not_configured` (HTTP 500) means the function's `.env` is missing or the secret is shorter than 32 characters; `upstream_unreachable` (HTTP 502) means the function cannot reach `VOXPILOT_API_ORIGIN`. A plain-text *VoxPilot web app is not built on this server* (HTTP 503) comes from your server: build the web app there as well.
- **Server secret too short**: `FIREBASE_PROXY_SECRET` must be at least 32 characters, or the API stops at start-up with *Invalid environment configuration*.
- **Demo logins**: `DEMO_MODE` is read by the server, not by Firebase. See [Demo Mode & Demo Logins](doc:installation/demo-mode).
- **Caching**: API responses are sent with `private, no-store` unless the server sets its own `Cache-Control`, so the CDN never caches personal data.
- **Costs**: Hosting and Cloud Functions have free quotas, then bill per use. See [Third-Party Service Costs](doc:admin/third-party-costs).

**Next:** [Domain, Nginx & SSL →](doc:installation/domains-ssl)
