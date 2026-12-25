---
title: Demo Mode & Demo Logins
description: How the DEMO_MODE setting shows one-tap demo logins on the web sign-in page and the mobile app, how to run a public demo site with only the demo workspace, and how to switch it off for a real platform.
---

VoxPilot can show **Demo accounts** buttons on the sign-in page of the website and on the sign-in screen of the mobile app. One tap fills in the e-mail and password of a demo account; the visitor then presses **Sign in**. This is controlled by one setting in `.env`: `DEMO_MODE`.

## When the buttons appear

| `.env` | Web sign-in page (`/login`) | Mobile app sign-in screen |
|---|---|---|
| `DEMO_MODE` empty or `false` (the default, on a local install too) | No demo buttons | No demo buttons |
| `DEMO_MODE=true` and `NODE_ENV=development` (your own computer) | **Workspace owner** and **Super Admin** | Workspace owner |
| `DEMO_MODE=true` and `NODE_ENV=production` (a public demo site) | **Workspace owner** only | Workspace owner |

- The default is **off**, on your own computer too: `npm run setup` copies `.env.example`, which has `DEMO_MODE=false`.
- The **Super Admin** login is never shown when `NODE_ENV=production`, even with `DEMO_MODE=true`.
- The mobile app has no Super Admin area, so it only ever shows the workspace owner.
- The buttons show the accounts from `SEED_DEMO_EMAIL` / `SEED_DEMO_PASSWORD` (default `demo@voxpilot.test` / `Demo@1234`) and, outside production, `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD`.
- The server sends the list in `GET /api/v1/public/config` (`demoMode` and `demoAccounts`). The web app and the mobile app read it from there, so you never rebuild the app to change it. A **restart of the API** is enough.

![Sign-in page with demo accounts](/docs/voxpilot/images/public-login.webp "The sign-in page with the Demo accounts buttons")

## Local install

To show the buttons on your own computer, set `DEMO_MODE=true` in `.env` and restart `npm run dev`. Run `npm run db:seed` once so the demo accounts exist, then open `http://localhost:5173/login`. See [Localhost Setup](doc:installation/localhost-setup).

Without it, type the demo logins by hand; they work the same way.

## Run a public demo site

Use this only on a **separate** server that you use to show VoxPilot to prospects, never on the platform where your customers work.

:::steps
### Install the server as usual
Follow [Ubuntu Server Deployment](doc:installation/ubuntu-server). The server runs with `NODE_ENV=production`.

### Turn demo mode on
On the server, open `.env` in the project folder:
```bash title="Server"
cd ~/voxpilot
nano .env
```
Add this line at the end, then save with <kbd>Ctrl</kbd> + <kbd>O</kbd>, <kbd>Enter</kbd> and exit with <kbd>Ctrl</kbd> + <kbd>X</kbd>:
```bash title=".env"
DEMO_MODE=true
```

### Add the demo workspace
```bash title="Server"
source ~/.voxpilot/env
npm run db:seed -- --workspace-only
```
You should see `✔ Demo workspace ready. Owner login: demo@voxpilot.test / Demo@1234`. If you see *The demo workspace or demo@voxpilot.test already exists. Nothing changed.*, it is already there.

`--workspace-only` adds only the demo workspace (owner login and sample data). It never deletes anything and skips the extra tenants, announcements and sample jobs of a full seed.

### Restart
```bash title="Server"
pm2 restart all
```
(or `vpm2 restart all` in a new shell).

### Check it
Open `https://your-domain.com/login`. You should see **Demo accounts** with the workspace owner. Open the mobile app pointed at this server: the same button appears on its sign-in screen.
:::

:::warning What a public demo means
Everybody who opens the sign-in page can use the demo workspace. If real Twilio, OpenAI or ElevenLabs keys are connected, demo visitors spend **your** provider money. Keep the call simulator on for a demo site (`CALL_SIMULATOR=true`, and no telephony keys), or set strict spending limits at each provider.
:::

## Turn demo mode off (real production)

For a real customer platform, demo logins **must be off**.

:::steps
### Remove or change the line
In `.env`, delete the `DEMO_MODE=true` line, or change it to:
```bash title=".env"
DEMO_MODE=false
```

### Restart both processes
```bash title="Server"
source ~/.voxpilot/env
pm2 restart all
```

### Check it
Reload `https://your-domain.com/login`. The **Demo accounts** section must be gone. You can also open `https://your-domain.com/api/v1/public/config` and check that it says `"demoMode":false` and `"demoAccounts":[]`.
:::

If you seeded the demo workspace on this server, also suspend or delete it in **Super Admin → Tenants**, because its password is public.

:::note Never run a full seed on production
`npm run db:seed` without `--workspace-only` adds five more demo tenants and demo team accounts, all with publicly documented passwords. Use it only on local or test installs. See [Database & Migrations](doc:installation/database#demo-data).
:::

## The website's own demo link

The marketing home page also has a *Try the live demo* link with the demo credentials written into the page, and an **Open live demo** button. They are not controlled by `DEMO_MODE`. Remove or change them before launch. See [Public Pages & Content](doc:web/public-pages#landing-page).

**Next:** [Setup Guide (First 10 Steps) →](doc:installation/setup-guide)
