---
title: Easy Setup (Step by Step)
description: The complete VoxPilot setup for non-experts, one numbered step at a time: run it locally with no keys, install it on an Ubuntu server, add your domain and SSL, connect provider keys and create the first workspace.
---

This page takes you from the downloaded package to a live platform. Do the parts **in order**. Every step shows the exact commands to type, what you should see, and what to do if it fails. Type each command on its own line and press <kbd>Enter</kbd>.

| Part | What you get | Time |
|---|---|---|
| [A. Local quick start](#part-a-local-quick-start) | VoxPilot running on your own computer with demo data, no keys needed | 10 minutes |
| [B. Ubuntu server install](#part-b-ubuntu-server-install) | VoxPilot running on your server | 30–60 minutes |
| [C. Domain and SSL check](#part-c-domain-and-ssl-check) | `https://your-domain.com` working with a valid certificate | 5 minutes |
| [D. Provider keys](#part-d-provider-keys) | Real calls, AI and e-mail | 30 minutes plus provider approval |
| [E. First workspace](#part-e-first-workspace) | Your first customer workspace | 10 minutes |

Replace `your-domain.com`, `you@your-domain.com` and `your-server-ip` with your own values everywhere.

## Part A. Local quick start

You need **no** database and **no** API keys. VoxPilot uses an embedded database and a call simulator.

:::steps
### A1. Install Node.js 22
Download the **Node.js 22 LTS** installer from nodejs.org and install it with the default options. Then open a **new** terminal (Windows: *Command Prompt* or *PowerShell*; macOS/Linux: *Terminal*) and check:
```bash title="Terminal"
node -v
npm -v
```
**You should see** `v22.` followed by numbers, and an npm version. **If it fails** (*command not found*), close the terminal, open a new one, and try again. If it still fails, reinstall Node.js.

### A2. Unzip the package and open the folder
Unzip the VoxPilot package. In the terminal, go into the folder that contains `package.json` and `ecosystem.config.cjs`{cc: (the `platform` folder of the download)}. Put the path in quotes{mp:, because the folder name contains spaces and `&`}{cc: if it contains spaces}:
```bash title="Terminal"
cd "C:\path\to\VoxPilot{cc:\platform}"
```
**You should see** `package.json` when you list the folder (`dir` on Windows, `ls` on macOS/Linux).

### A3. Install the dependencies
```bash title="Terminal"
npm install
```
**You should see** `added ... packages` after a few minutes. **If it fails**, check that `node -v` shows version 22 or newer, delete the `node_modules` folder and run `npm install` again.

### A4. Create the settings file
```bash title="Terminal"
npm run setup
```
**You should see** `✔ Created .env with freshly generated secrets.` This creates `.env` with strong random secrets.

### A5. Create the database
```bash title="Terminal"
npm run db:migrate
```
**You should see** `✔ Migrations applied (embedded PGlite at ...)`. The database is stored in `data/pglite` inside the project folder.

### A6. Load the demo data
```bash title="Terminal"
npm run db:seed
```
**You should see** `✔ Demo data ready` followed by a box with the demo logins. **If you see** *Demo data already present*, it was loaded before; that is fine.

### A7. Start VoxPilot
```bash title="Terminal"
npm run dev
```
**You should see** a line `VoxPilot API listening on http://localhost:4000 (db: embedded PGlite, simulator: on)` and a Vite line with `http://localhost:5173/`. Leave this terminal open. **If you see** an error that port 5173 or 4000 is in use, close the other program (or other VoxPilot terminal) and try again.

### A8. Sign in
Open `http://localhost:5173/login` in your browser, type one of these logins and click **Sign in**:
- Workspace owner: `demo@voxpilot.test` / `Demo@1234`
- Super Admin: `superadmin@voxpilot.test` / `SuperAdmin@123`

For one-click **Demo accounts** buttons on the sign-in page, set `DEMO_MODE=true` in `.env` and restart `npm run dev` ([Demo Mode & Demo Logins](doc:installation/demo-mode)).

### A9. Stop it
Go back to the terminal and press <kbd>Ctrl</kbd> + <kbd>C</kbd>. Start it again later with `npm run dev`.
:::

More detail: [Localhost Setup](doc:installation/localhost-setup).

## Part B. Ubuntu server install

:::steps
### B1. Get a server and a domain
- An **Ubuntu 22.04 or 24.04** server with at least **4 GB RAM** and **2 vCPU**. See [Requirements](doc:installation/requirements).
- A domain or sub-domain, for example `app.your-domain.com`.
- Ports **80** and **443** open in your hosting provider's firewall.

### B2. Point the domain at the server
At your DNS provider, add an **A record**: name `app` (or `@` for the bare domain), value `your-server-ip`. Wait a few minutes, then check from your computer:
```bash title="Your computer"
nslookup app.your-domain.com
```
**You should see** your server's IP address. **If not**, wait longer (DNS can take up to an hour) and check the record again. Do not continue until this works, or the SSL certificate will fail.

### B3. Log in to the server
```bash title="Your computer"
ssh ubuntu@your-server-ip
```
Use the user name your hosting provider gave you. **If you can only log in as `root`**, create a normal user with sudo rights and switch to it (VoxPilot must not run as `root`):
```bash title="Server (as root)"
adduser deploy
usermod -aG sudo deploy
su - deploy
```
From now on, always log in as this user (`ssh deploy@your-server-ip`).

### B4. Upload the package
On **your computer**, upload the VoxPilot zip file to the server's home folder:
```bash title="Your computer"
scp voxpilot.zip ubuntu@your-server-ip:~/
```
Upload a **clean** copy of the package: do **not** upload your local `node_modules`, `data` or `.env`.

### B5. Unzip it into `~/voxpilot`
On the **server**:
```bash title="Server"
sudo apt-get update
sudo apt-get install -y unzip
cd ~
unzip voxpilot.zip -d voxpilot-unpacked
ls voxpilot-unpacked
```
If `ls` shows one folder (the package folder), move it to `~/voxpilot`. Keep the quotes:
```bash title="Server"
mv "voxpilot-unpacked/<the folder name you saw>" ~/voxpilot
cd ~/voxpilot
ls
```
**You should see** `package.json`, `ecosystem.config.cjs`, `apps` and `infrastructure`. (If `ls voxpilot-unpacked` already showed `package.json`, run `mv voxpilot-unpacked ~/voxpilot` instead.)

### B6. Run the install script
Still in `~/voxpilot`, as your normal user (**not** with `sudo` in front):
```bash title="Server"
bash infrastructure/deployment/deploy-ubuntu.sh app.your-domain.com you@your-domain.com admin@your-domain.com
```
- 1st value: your domain.
- 2nd value: your e-mail for Let's Encrypt certificate notices.
- 3rd value (optional): the Super Admin login e-mail. If you leave it out, the 2nd value is used.

The script takes 10–20 minutes. It asks for your sudo password once. **You should see** at the end:
```text title="Output"
✔ API is healthy
✔ VoxPilot server is live at https://app.your-domain.com
  Super Admin login: admin@your-domain.com
  Super Admin password: <random password>
```
**Copy the Super Admin password now.** It is shown only once (it is also kept in `.env` as `SEED_SUPERADMIN_PASSWORD`).

**If it fails**, read the last lines:
- *Run as a normal sudo user, not root*: see step B3.
- *Run this from the VoxPilot project root*: run `cd ~/voxpilot` first.
- Certbot error: the domain does not point at this server yet, or port 80 is closed. Fix it and run the same command again. The script is safe to re-run.
- *API health check failed*: see [Troubleshooting](doc:installation/troubleshooting).

### B7. Check the processes
Open a **new** SSH session (or run `source ~/.bashrc`), then:
```bash title="Server"
vpm2 status
```
**You should see** `voxpilot-api` and `voxpilot-worker`, both `online`. `vpm2` is VoxPilot's own PM2 command that the script installed.
:::

More detail: [Ubuntu Server Deployment](doc:installation/ubuntu-server).

## Part C. Domain and SSL check

The install script already created the HTTPS certificate and the Nginx site. Check them:

:::steps
### C1. Open the site
Open `https://app.your-domain.com`. **You should see** the VoxPilot website with a padlock in the address bar. **If you see** *VoxPilot web app is not built on this server*, follow [Web app is not built](doc:installation/troubleshooting#web-app-is-not-built-503). **If you see** `502 Bad Gateway`, follow [502 Bad Gateway](doc:installation/troubleshooting#502-bad-gateway).

### C2. Check the health endpoint
```bash title="Your computer"
curl https://app.your-domain.com/health/ready
```
**You should see** `{"status":"ready","database":"ok",...}`.

### C3. Test certificate renewal
```bash title="Server"
sudo certbot renew --dry-run
```
**You should see** *Congratulations, all simulated renewals succeeded*.
:::

More detail: [Domain, Nginx & SSL](doc:installation/domains-ssl).

## Part D. Provider keys

:::steps
### D1. Sign in as Super Admin
Open `https://app.your-domain.com/login` and sign in with the Super Admin e-mail and the password from step B6. You land in the Super Admin console (`/admin`).

### D2. Change the Super Admin password
Use **Forgot password?** on the sign-in page after SMTP works (step D5), or keep the generated password in a password manager. Then remove it from `.env`:
```bash title="Server"
cd ~/voxpilot
sed -i '/^SEED_SUPERADMIN_PASSWORD=/d' .env
```

### D3. Add your provider keys
Open **Super Admin → Providers & Keys** and add, at least:
- **Twilio** (Account SID and Auth Token) or **Plivo**, for real calls;
- **OpenAI** (API key), for the AI;
- **ElevenLabs** (API key), for natural voices.

Click **Health check** on each one. **You should see** a green status. See [Providers Overview](doc:providers/overview).

### D4. Set the webhook URLs
In the Twilio or Plivo console, set the voice and status URLs for numbers you did not buy inside VoxPilot, and add the payment and WhatsApp webhooks you use. The full list is in [Provider Webhooks](doc:installation/provider-webhooks).

### D5. Set up e-mail (SMTP)
On the server, open `.env`:
```bash title="Server"
cd ~/voxpilot
nano .env
```
Fill in these lines with your mail provider's values (remove any spaces around `=`), then save with <kbd>Ctrl</kbd> + <kbd>O</kbd>, <kbd>Enter</kbd> and exit with <kbd>Ctrl</kbd> + <kbd>X</kbd>:
```bash title=".env"
MAIL_HOST=smtp.your-mail-provider.com
MAIL_PORT=587
MAIL_USERNAME=your-smtp-user
MAIL_PASSWORD=your-smtp-password
MAIL_FROM_ADDRESS=no-reply@your-domain.com
MAIL_FROM_NAME=Your Brand
```
Restart so the change is used:
```bash title="Server"
vpm2 restart all
```
**You should see** both processes `online` again. Check delivery in **Super Admin → Platform Settings → Email outbox**.

### D6. Make sure demo logins are off
Open `https://app.your-domain.com/login`. There must be **no** *Demo accounts* section. If there is, see [Demo Mode & Demo Logins](doc:installation/demo-mode#turn-demo-mode-off-real-production).
:::

More detail: [Environment Configuration](doc:installation/environment-configuration).

## Part E. First workspace

:::steps
### E1. Review the platform settings
In **Super Admin → Platform Settings**, check sign-up, trial credits and branding. In **Plans** and **Credit Packages**, set your prices.

### E2. Register the first workspace
In a private browser window, open `https://app.your-domain.com/register`. Fill in the form with a **different** e-mail from the Super Admin and click **Create my account**.

### E3. Verify the e-mail
Click the link in the verification e-mail. If it does not arrive, check SMTP (step D5) or find the link in the API log: `vpm2 logs voxpilot-api`.

### E4. Follow the checklist
You are now in the workspace app at `/app`. Follow the **Get your AI calling live** checklist on the dashboard, or the [Setup Guide (First 10 Steps)](doc:installation/setup-guide).
:::

More detail: [Super Admin & First Workspace](doc:installation/first-workspace).

## Later: updating to a new version

Upload or `git pull` the new code into `~/voxpilot` (keep `.env` and `data/`), then run as your normal user:

```bash title="Server"
cd ~/voxpilot
bash infrastructure/deployment/update-ubuntu.sh
```

**You should see** `✔ Database backup: ...` and, at the end, `✔ Updated and healthy`. The script backs up the database, installs packages, rebuilds **both** the web app and the API, runs the database migrations and restarts PM2. See [Updates, Backups & Monitoring](doc:installation/backups) and, if anything goes wrong, [Troubleshooting](doc:installation/troubleshooting).
