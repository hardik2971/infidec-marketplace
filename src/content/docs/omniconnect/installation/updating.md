---
title: Updating to a New Version
description: Install a new OmniConnect version safely: back up, replace the files while keeping your .env and storage, run composer install, migrations and optimize, restart the services and rebuild both Next.js apps.
---

This page is for the person who runs the OmniConnect server. An update replaces the code of the three apps and keeps your settings, uploads and data. Plan about 15–30 minutes and do it at a quiet time of day.

:::warning What you must keep
Never overwrite these with files from the download:

- `api/.env` (on the server `/var/www/omniconnect-api/shared/.env`), including `APP_KEY`
- The API `storage/` folder (uploads, logs, cache)
- `platform/.env.production.local` and `website/.env.production.local`
- Your own changes to the code, the website content and the branding. Keep them in your own version control so you can apply them again.
:::

## Before you start

:::steps
### Read the release notes
Check the [Changelog](doc:changelog) for new environment variables, new scheduled commands, new providers or manual steps. New `.env` keys are always listed in `api/.env.example`; compare it with your `.env` (for example with `diff`).

### Back up the database
```bash title="Server"
sudo mysqldump --defaults-extra-file=/root/.omniconnect-backup.cnf \
  --single-transaction --routines --triggers omniconnect \
  | gzip > /var/backups/omniconnect/before-update-$(date +%F).sql.gz
```
Migrations change the schema; this dump is your way back. See [Updates, Backups & Monitoring](doc:installation/backups#database-backups) for the credentials file.

### Back up the settings and uploads
```bash title="Server"
sudo tar -czf /var/backups/omniconnect/storage-before-update-$(date +%F).tgz \
  -C /var/www/omniconnect-api/shared .env storage/app
```
:::

## Update the API

These steps follow the release-folder layout from [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server#server-layout): each version gets its own folder in `releases/`, and `current` points at the live one.

:::steps
### Upload the new code into a new release folder
Upload the new download to the server, for example to `~/OmniConnect-new/`, then:
```bash title="Server"
REL=/var/www/omniconnect-api/releases/$(date +%Y%m%d%H%M%S)
sudo mkdir -p $REL
sudo rsync -a --exclude storage --exclude .env ~/OmniConnect-new/api/ $REL/
sudo ln -sfn /var/www/omniconnect-api/shared/storage $REL/storage
sudo ln -sfn /var/www/omniconnect-api/shared/.env $REL/.env
sudo mkdir -p $REL/bootstrap/cache
```

### Install the PHP dependencies
```bash title="Server"
cd $REL
sudo COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction
sudo chown -R www-data:www-data $REL
```

### Add new .env keys
If the new `api/.env.example` has keys your `.env` does not have yet, add the ones you need to `/var/www/omniconnect-api/shared/.env`. A missing optional key simply keeps its feature off. See [Environment Configuration](doc:installation/environment-configuration).

### Migrate, refresh reference data and cache
```bash title="Server"
cd $REL
sudo -u www-data -H php8.3 artisan migrate --force
sudo -u www-data -H php8.3 artisan db:seed --force      # reference data only, safe to repeat
sudo ln -sfn ../storage/app/public $REL/public/storage
sudo -u www-data -H php8.3 artisan optimize
```
`db:seed` refreshes the template library, plans, feature flags, chatbot templates and built-in rules. It creates no users and does not touch workspace data.

### Switch the release live and restart the services
```bash title="Server"
sudo ln -sfn $REL /var/www/omniconnect-api/current
sudo systemctl reload php8.3-fpm
sudo systemctl restart omniconnect-queue omniconnect-reverb
cd /var/www/omniconnect-api/current && sudo -u www-data php8.3 artisan queue:restart
```
The scheduler needs no restart: cron starts a fresh PHP process every minute.

### Update the server templates if they changed
Compare the new `deployment/` files with the ones on your server (`/etc/systemd/system/omniconnect-*.service`, `/etc/cron.d/omniconnect`, your Nginx sites). If they changed, copy them again, then run `sudo systemctl daemon-reload` and `sudo nginx -t && sudo systemctl reload nginx`.
:::

:::tip Simple layout without releases
If you installed the API straight into `/var/www/omniconnect-api/current`, copy the new `api/` files over it (without `.env` and `storage/`), then run the same commands: `composer install --no-dev --optimize-autoloader`, `php artisan migrate --force`, `php artisan db:seed --force`, `php artisan optimize`, and restart the queue worker and Reverb.
:::

## Update the Customer Platform and the Marketing Website

Copy the new `platform/` and `website/` folders over the old ones, keeping your `.env.production.local` files and your own content changes. Then rebuild both apps:

```bash title="Server"
cd /var/www/omniconnect/platform && rm -rf .next && npm ci && npm run build
cd /var/www/omniconnect/website  && rm -rf .next && npm ci && npm run build
pm2 restart omniconnect-platform omniconnect-website
```

If you host the apps elsewhere, rebuild and redeploy them there. See [Deploy the Platform & Website](doc:installation/frontend-hosting).

## Check the update

- [ ] `https://api.your-domain.com/api/v1/health` answers `200` with `{"status":"ok"}`
- [ ] `systemctl is-active omniconnect-queue omniconnect-reverb php8.3-fpm nginx` shows `active` four times
- [ ] `sudo -u www-data php8.3 artisan migrate:status` (in `current`) shows no pending migration
- [ ] You can sign in to the platform, and a new message or notification appears without a reload
- [ ] `sudo -u www-data php8.3 artisan schedule:list` lists the scheduled commands

## Rolling back the API

The previous release is still on disk. Point `current` back at it and restart:

```bash title="Server"
ls -1dt /var/www/omniconnect-api/releases/*
sudo ln -sfn /var/www/omniconnect-api/releases/<previous> /var/www/omniconnect-api/current
sudo systemctl reload php8.3-fpm
sudo systemctl restart omniconnect-queue omniconnect-reverb
```

:::warning Rollback and migrations
Switching the code back does not undo database migrations. If the new version added columns or tables the old code does not expect, restore the database dump you made before updating.
:::

Delete old release folders now and then, keeping the last two or three: `sudo rm -rf /var/www/omniconnect-api/releases/<old>`.

## Related

:::cards
- [Updates, Backups & Monitoring](doc:installation/backups) Database and storage backups, monitoring.
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) The release-folder layout.
- [Deploy the Platform & Website](doc:installation/frontend-hosting) Rebuild and restart the two web apps.
- [Troubleshooting](doc:installation/troubleshooting) If something does not work after an update.
:::
