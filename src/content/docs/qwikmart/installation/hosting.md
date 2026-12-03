---
title: Hosting, Domain & SSL
description: Put the Admin Panel and the website online with Firebase Hosting, connect your own domain and get free HTTPS.
---

The package deploys both Next.js apps with **Firebase Hosting** (web frameworks support). Static files are served from the Firebase CDN, and the server-rendered part runs as a Cloud Function in `asia-south1`. HTTPS is automatic, and there is no server to patch.

:::note Prefer your own server?
The panel and the website are standard Next.js apps. Any machine with **Node.js 22** can run them with `npm run build && npm run start` behind Nginx. See [Web Portal → Deployment Guide](doc:web/deployment#option-b-your-own-vps). The steps are the same for the panel (`admin/`, port 3001).
:::

## 1. Create two Hosting sites

1. Firebase console → **Build → Hosting → Get started** and click through the wizard. You don't need to run the commands it shows. The first site has the same name as your project, for example `yourstore-1a2b3`. Use it for the **customer website**.
2. On the Hosting page click **Add another site** and enter a name for the **admin panel**, for example `yourstore-admin`. Site names are unique worldwide, so Firebase may ask you to pick another one.

## 2. Put the site names into `firebase.json`

The `firebase.json` file **in the main QwikMart folder** (not `firebase/firebase.json`) contains two placeholders. Replace them with your two site names:

```json title="firebase.json (main folder)"
{
  "hosting": [
    {
      "site": "yourstore-1a2b3",          // was "your-website-site"
      "source": "web",
      "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
      "frameworksBackend": { "region": "asia-south1", "maxInstances": 10, "memory": "512MiB", "cpu": 1, "concurrency": 80 }
    },
    {
      "site": "yourstore-admin",          // was "your-admin-site"
      "source": "admin",
      "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
      "frameworksBackend": { "region": "asia-south1", "maxInstances": 4, "memory": "512MiB", "cpu": 1, "concurrency": 80 }
    }
  ]
}
```

Also set your project ID in the `.firebaserc` in the main folder (placeholder `your-firebase-project-id`). Don't copy the `//` comments into the real file, because JSON does not allow them.

## 3. Deploy

Open a terminal in the main QwikMart folder:

```bash
# once per computer: allow Firebase Hosting to build Next.js apps
npx firebase experiments:enable webframeworks

# install the website and admin panel packages
cd web && npm install && cd ../admin && npm install && cd ..

# build and publish both sites (5–10 minutes)
npx firebase deploy --only hosting --project yourstore-1a2b3
```

To publish only one of them later:

```bash
npx firebase deploy --only hosting:yourstore-1a2b3 --project yourstore-1a2b3
npx firebase deploy --only hosting:yourstore-admin --project yourstore-1a2b3
```

:::warning Fill in `.env.local` before you deploy
The build reads `web/.env.local` and `admin/.env.local`. Copy them from `.env.example` and fill them in ([Environment Configuration](doc:installation/environment-configuration)). Keep `NEXT_PUBLIC_USE_EMULATORS=false`, or the live panel will try to reach the emulators on your own computer.
:::

When the deploy finishes you get free addresses:

| What | Address |
|---|---|
| Customer website | `https://yourstore-1a2b3.web.app` |
| Super Admin login | `https://yourstore-admin.web.app/admin/login` |
| Store owner login | `https://yourstore-admin.web.app/store/login` |
| Delivery partner web panel | `https://yourstore-admin.web.app/delivery/login` |

## 4. Connect your domain

1. Hosting → the site → **Add custom domain** → for example `admin.yourstore.com`.
2. Add the DNS records Firebase shows (usually `A` and `TXT` records) at your domain registrar.
3. Wait for verification (minutes to a few hours). Firebase issues the **SSL certificate automatically**.
4. Repeat for the website (`yourstore.com` and `www.yourstore.com`) on the website site.
5. Update `WEBSITE_URL` in `firebase/functions/.env.<project-id>` and `NEXT_PUBLIC_SITE_URL` in `web/.env.local`, then deploy again.

## 5. Authorize the domains

Firebase Authentication only works on allowed domains (password reset links, phone reCAPTCHA).

**Authentication → Settings → Authorized domains → Add domain** for each of:

- `yourstore-1a2b3.web.app` and `yourstore-admin.web.app`
- `admin.yourstore.com`
- `yourstore.com` and `www.yourstore.com`

## 6. Smoke test

- `https://admin.yourstore.com/admin/login` loads, you can log in and the dashboard shows data.
- The login is **not** pre-filled (Demo Mode is off).
- Change an order status. The change appears instantly.

## Rolling back

Hosting → the site → **Release history** → choose a previous release → **Roll back**.

**Next:** [Setup Guide (First 10 Steps) →](doc:installation/setup-guide)
