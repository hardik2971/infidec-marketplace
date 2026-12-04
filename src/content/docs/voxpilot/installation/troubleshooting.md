---
title: Troubleshooting
description: Fixes for the most common VoxPilot install and update problems: the "web app is not built" 503, 502 Bad Gateway, building as root, stale API builds after git pull, missing migrations, PM2 that shows no processes, demo logins, Firebase proxy errors and webhook signatures.
---

Most problems after an install or an update have one of a few causes. Find your symptom below, run the commands exactly as shown, and check the result.

:::note Two rules that prevent most problems
1. Run every command on the server as the **same normal user** that installed VoxPilot (for example `ubuntu`), **never as `root`** and never with `sudo npm ...`.
2. Before you run `npm`, `node` or `pm2` by hand, load VoxPilot's own Node.js and PM2 first: `source ~/.voxpilot/env`. The install script keeps them in `~/.voxpilot`, separate from anything else on the server.
:::

## Quick table

| Symptom | Most likely cause | Go to |
|---|---|---|
| Page shows *VoxPilot web app is not built on this server* (HTTP 503) | `apps/web/dist/index.html` is missing or cannot be read | [Web app is not built](#web-app-is-not-built-503) |
| `502 Bad Gateway` from Nginx | The API is not running, or runs on another port | [502 Bad Gateway](#502-bad-gateway) |
| `EACCES: permission denied` during `npm` or at start-up | Files were created by `root` | [Built as root](#built-as-root-permission-denied) |
| New code pulled, but nothing changed or the API crashes | Old build in `apps/api/dist` or `apps/web/dist` | [Changes not visible after an update](#changes-not-visible-after-an-update) |
| Errors like *relation ... does not exist* or *column ... does not exist* | Migrations were not run | [Database errors after an update](#database-errors-after-an-update) |
| `pm2: command not found`, or `pm2 status` shows no VoxPilot processes | VoxPilot's PM2 is not loaded in this shell | [PM2 shows nothing](#pm2-shows-nothing) |
| A change in `.env` has no effect | The processes were not restarted | [.env changes ignored](#env-changes-ignored) |
| Demo login buttons appear (or are missing) | `DEMO_MODE` and `NODE_ENV` | [Demo buttons](#demo-buttons) |
| No Super Admin can sign in on a new server | Demo or empty Super Admin password in production | [No Super Admin](#no-super-admin) |
| `proxy_not_configured` or `upstream_unreachable` | Firebase proxy settings | [Firebase Hosting errors](#firebase-hosting-errors) |
| `403 Invalid signature` on Twilio or Plivo webhooks | `PUBLIC_WEBHOOK_BASE_URL` does not match the public URL | [Webhook signatures](#webhook-signatures) |

## The standard rebuild

Many fixes below end with the same five commands. Run them from the project folder as your normal user:

```bash title="Server"
cd ~/voxpilot
source ~/.voxpilot/env
npm ci
npm run build
npm run db:migrate
pm2 restart all
```

What you should see:

- `npm ci` ends with `added ... packages`;
- `npm run build` builds the web app (`vite build`, ending with `✓ built in ...`) and then the API (`tsup`, ending with `Build success`);
- `npm run db:migrate` prints `✔ Migrations applied (PostgreSQL)`;
- `pm2 restart all` lists `voxpilot-api` and `voxpilot-worker` as `online`.

Then check the API:

```bash title="Server"
curl -s http://127.0.0.1:4000/health/ready
```

You should see `{"status":"ready","database":"ok",...}`. If the script chose another port, use the `API_PORT` value from `.env` instead of `4000`.

`bash infrastructure/deployment/update-ubuntu.sh` does the same and also backs up the database first. See [Updates, Backups & Monitoring](doc:installation/backups).

## Web app is not built (503)

**Symptom:** the browser shows the plain text *VoxPilot web app is not built on this server (apps/web/dist/index.html missing).* with HTTP status `503`. Earlier versions showed a generic `500` error for the same problem.

**Cause:** the API serves the website, the workspace app and the Super Admin console from `apps/web/dist`. That folder, or its `index.html`, is missing or cannot be read by the user that runs PM2. This happens when the build was never run, failed half-way, or was run as `root`.

**Fix:**

:::steps
### Check who owns the files
```bash title="Server"
cd ~/voxpilot
ls -l apps/web/dist/index.html
```
If the file is missing, or the owner shown is `root`, continue.

### Give the files back to your user (only if `root` owns them)
```bash title="Server"
sudo chown -R "$USER":"$USER" ~/voxpilot
```

### Build as your normal user
```bash title="Server"
source ~/.voxpilot/env
npm run build
```
Check that `apps/web/dist/index.html` now exists: `ls apps/web/dist`.

### Restart
```bash title="Server"
pm2 restart all
```
The API only mounts the website when `apps/web/dist` exists **at start-up**, so a restart is required after the first build.
:::

The API log shows the matching line: *SPA index.html is missing or unreadable — run `npm run build` on the server* (`pm2 logs voxpilot-api`).

:::note Using Firebase Hosting?
Firebase Hosting does not serve `index.html` itself; every page request is forwarded to your server, which returns the page. So the server **also** needs a fresh `npm run build`, even though the assets are on Firebase. See [Firebase Hosting (Optional)](doc:installation/firebase-hosting).
:::

## 502 Bad Gateway

Nginx is running, but the API behind it is not answering.

```bash title="Server"
source ~/.voxpilot/env
pm2 status
pm2 logs voxpilot-api --lines 50
```

- If `voxpilot-api` is `errored` or keeps restarting, read the last log lines. Common messages: *Refusing to start in production with weak/missing secrets* (run `npm run setup` on a fresh install, or fix the secret in `.env`), *Invalid environment configuration* (a value in `.env` has the wrong format), or a database connection error (check `DATABASE_URL`).
- If PM2 shows no processes, start them: `pm2 start ecosystem.config.cjs`, then `pm2 save`.
- If the API runs on another port, compare `API_PORT` in `.env` with the `proxy_pass http://127.0.0.1:<port>` lines in `/etc/nginx/sites-available/voxpilot`.

## Built as root (permission denied)

**Symptom:** `EACCES: permission denied` when you run `npm ci` or `npm run build`, PM2 cannot read files, or the website shows the 503 above.

**Cause:** someone ran `sudo npm ...`, `sudo git pull` or worked as `root`. The files now belong to `root`, but PM2 runs as your normal user. The install script refuses to run as `root` for this reason.

**Fix:**

```bash title="Server"
sudo chown -R "$USER":"$USER" ~/voxpilot
cd ~/voxpilot
source ~/.voxpilot/env
npm ci
npm run build
pm2 restart all
```

Do not start a second copy of VoxPilot with `sudo pm2`. That creates a separate PM2 under `root` that fights for the same port.

## Changes not visible after an update

**Symptom:** after `git pull` (or unpacking a new release) the site looks the same, a new feature is missing, or the API crashes with an error about a missing export or file.

**Cause:** the running code is the **build** in `apps/api/dist` and `apps/web/dist`, not the source files. If only the web app was rebuilt (or nothing was), the API keeps running the old `apps/api/dist`, which may not match the new web app or the new database.

**Fix:** always rebuild **both** with the root `npm run build` (it builds the web app and then the API), migrate and restart. Use [the standard rebuild](#the-standard-rebuild) or simply:

```bash title="Server"
cd ~/voxpilot
bash infrastructure/deployment/update-ubuntu.sh
```

Then reload the page in the browser with <kbd>Ctrl</kbd> + <kbd>F5</kbd>.

## Database errors after an update

**Symptom:** the API log shows *relation "..." does not exist*, *column "..." does not exist*, or a feature fails with a `500` right after an update.

**Cause:** the new release added migrations that were not applied. With PostgreSQL, migrations do **not** run automatically when the API starts (only the embedded PGlite database does that).

**Fix:**

```bash title="Server"
cd ~/voxpilot
source ~/.voxpilot/env
npm run db:migrate
pm2 restart all
```

You should see `✔ Migrations applied (PostgreSQL)`. Running it again is safe. Back up the database first; `update-ubuntu.sh` does both for you. See [Database & Migrations](doc:installation/database#run-migrations).

## PM2 shows nothing

**Symptom:** `pm2: command not found`, or `pm2 status` shows an empty list or other apps, but VoxPilot is running.

**Cause:** the install script uses its own Node.js and PM2 in `~/.voxpilot`, with its own PM2 home `~/.pm2-voxpilot`. A plain `pm2` command uses the system PM2 (or none).

**Fix:** use one of these:

```bash title="Server"
vpm2 status            # the alias the script adds to ~/.bashrc (open a new shell first)
```

```bash title="Server"
source ~/.voxpilot/env # loads VoxPilot's Node.js and PM2 into this shell
pm2 status
```

Both show `voxpilot-api` and `voxpilot-worker`. If `vpm2` is not found, run `source ~/.bashrc` or log in again.

## `.env` changes ignored

The API and worker read `.env` only when they start. After any change:

```bash title="Server"
source ~/.voxpilot/env
pm2 restart all
```

If a value still seems ignored, check the line format: `KEY=value`, no spaces around `=`. The `TWILIO_*` lines in `.env.example` have spaces; remove them. See [Environment Configuration](doc:installation/environment-configuration).

## Demo buttons

- **Buttons are visible on a real platform:** `.env` contains `DEMO_MODE=true`, or `NODE_ENV` is not `production`. Set `NODE_ENV=production` and remove `DEMO_MODE` (or set `DEMO_MODE=false`), then `pm2 restart all`.
- **Buttons are missing on a demo site:** set `DEMO_MODE=true`, run `npm run db:seed -- --workspace-only` once and restart.
- **Button fills in the login, but sign-in fails:** the demo workspace was never seeded on this server, or `SEED_DEMO_PASSWORD` was changed after seeding.
- **The mobile app shows no demo button:** it reads the setting from the server it is connected to. Check that it points at the right server. See [Connect to Your Server](doc:app/server-address).

See [Demo Mode & Demo Logins](doc:installation/demo-mode).

## No Super Admin

In production the API does not create a Super Admin while `SEED_SUPERADMIN_PASSWORD` is empty or still `SuperAdmin@123`. The API log says *No Super Admin exists. Set SEED_SUPERADMIN_EMAIL and a strong SEED_SUPERADMIN_PASSWORD in .env*.

```bash title="Server"
cd ~/voxpilot
nano .env        # set SEED_SUPERADMIN_EMAIL and a strong SEED_SUPERADMIN_PASSWORD
source ~/.voxpilot/env
pm2 restart all
```

Sign in, change the password, then delete the `SEED_SUPERADMIN_PASSWORD` line. See [Super Admin & First Workspace](doc:installation/first-workspace).

## Firebase Hosting errors

| Error | Meaning | Fix |
|---|---|---|
| `proxy_not_configured` (HTTP 500) | `infrastructure/firebase/functions/.env` is missing, or the secret is shorter than 32 characters | Create the file with `VOXPILOT_API_ORIGIN` and `VOXPILOT_PROXY_SECRET`, then `npx firebase-tools deploy --only functions` |
| `upstream_unreachable` (HTTP 502) | The function cannot reach `VOXPILOT_API_ORIGIN` | Check that `https://<your server>/health/ready` works from your own computer |
| *VoxPilot web app is not built on this server* (503) | The server has no `apps/web/dist` | [Build on the server](#web-app-is-not-built-503) as well |
| Sign-in works, then you are signed out at once | `FIREBASE_PROXY_SECRET` is missing on the server, so cookies do not use the `__session` name | Add it to the server's `.env` and restart |

See [Firebase Hosting (Optional)](doc:installation/firebase-hosting).

## Webhook signatures

`403 Invalid signature` from Twilio or Plivo webhooks means the URL the provider called is not exactly `PUBLIC_WEBHOOK_BASE_URL` + the path. Check `https` versus `http`, `www.` and the domain, then restart. See [Provider Webhooks](doc:installation/provider-webhooks).

## Still stuck?

Collect the output of `pm2 status`, the last 100 lines of `pm2 logs voxpilot-api --lines 100`, your Node.js version (`node -v`) and the exact error text, with secrets removed, and contact [Support](doc:support).
