---
title: Demo Account
description: Create or reset a public OmniConnect demo workspace with one Artisan command, show the click-to-fill demo card on the sign-in page, or hide it for production.
---

A demo account lets prospects explore the Customer Platform without signing up. OmniConnect ships with an Artisan command that creates (or resets) a demo workspace, and the sign-in page can show a **Demo access** card that fills in the demo login with one click.

This page is for the person who runs the installation. For what visitors can do in the demo, see [Demo Instructions](doc:admin/demo-instructions).

## The `omniconnect:demo-account` command

```bash title="Server"
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan omniconnect:demo-account
# Created demo account demo@omniconnect.app
```

| Option | Default | Meaning |
|---|---|---|
| `--email` | `demo@omniconnect.app` | Demo login e-mail (stored in lower case) |
| `--password` | `Demo@12345` | Demo login password |
| `--business` | `OmniConnect Demo` | Name of the demo workspace |

Example with your own values:

```bash title="Server"
sudo -u www-data php8.3 artisan omniconnect:demo-account \
  --email=demo@yourdomain.com --password='Choose-A-Demo-Pass1' --business="Acme Demo"
```

### What it does

| Situation | Result |
|---|---|
| The e-mail does not exist | Registers a user **Demo User** with a new workspace (the same way as a normal sign-up), with the e-mail already marked as verified. Prints *Created demo account …*. |
| The e-mail already exists | Resets the password to the given value and marks the e-mail as verified. Prints *Reset demo account …*. |
| Both cases | Extends the trial of every workspace owned by that user to **5 years**, so the demo never runs into `SUBSCRIPTION_REQUIRED`. |

The command is idempotent: run it again at any time to restore the password if a visitor changed it.

:::note Finish onboarding once
A demo workspace created by the command starts like any new workspace: onboarding is not finished yet, so the first sign-in as its Owner opens the onboarding wizard. Sign in once yourself, skip the steps (**I'll connect later**, **Skip for now**, then **Go to the dashboard**). Finishing is saved on the workspace, so visitors land on the dashboard from then on.
:::

:::tip Reset the demo on a schedule
Visitors can change the demo password or settings. To restore the password automatically, add a daily cron line, for example `0 4 * * * www-data cd /var/www/omniconnect-api/current && /usr/bin/php8.3 artisan omniconnect:demo-account >> /dev/null 2>&1`. The command only resets the password and trial; it does not delete data visitors created.
:::

## The demo card on the sign-in page

The **Demo access** card appears under the sign-in form only when **both** variables are set in the Customer Platform's build environment:

```ini title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_DEMO_EMAIL=demo@yourdomain.com
NEXT_PUBLIC_DEMO_PASSWORD=Choose-A-Demo-Pass1
```

![Sign-in page with the demo access card](/docs/omniconnect/images/platform-signin.webp "The Demo access card fills the sign-in form with one click")

Clicking **Click to fill** switches to password sign-in, fills both fields and shows *Demo credentials filled. Press Sign in.* The visitor then presses **Sign in**.

The values must match what you passed to `omniconnect:demo-account`. `deploy/make-web-env.mjs` writes both variables, taking them from `OMNI_DEMO_EMAIL` and `OMNI_DEMO_PASSWORD` or falling back to the default demo login.

## Hide the demo card

For a real production platform, leave both variables empty (or remove them):

```ini title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_DEMO_EMAIL=
NEXT_PUBLIC_DEMO_PASSWORD=
```

Then delete `omniconnect-front/.next` and build and deploy the platform again. Because `NEXT_PUBLIC_*` values are baked into the build, the card stays visible until you rebuild.

Hiding the card does **not** remove the account. To disable the demo completely, also change its password to a long random value (`php8.3 artisan omniconnect:demo-account --password='<random>'`) or remove the user from the database.

## Security notes for a public demo

:::warning A public demo is a real workspace on your server
Anyone with the demo login can do everything an Owner can do in that workspace. Plan for that before you publish the credentials.
:::

- **Do not connect a real WhatsApp number** to the demo workspace. Without a number, sending is disabled (the API answers *Your WhatsApp number is not connected. Connect it from Settings → Channel first.*), so visitors cannot message real people or spend your Meta credit.
- **Use a separate installation** for a public demo if you can, so demo visitors never share a database with paying customers.
- **Do not add payment, HubSpot, Shopify or Google keys** to the demo workspace. Visitors could see or use connected accounts.
- **AI features use your AI key.** Each AI action in the demo costs you tokens. Leave `AI_PROVIDER` keys empty on a demo server, or watch usage with your provider.
- **Visitors can invite members.** Invitations send real e-mails through your SMTP account. Consider an SMTP account with a sending limit.
- **Visitors can change the password** and turn on two-step verification, which would lock others out. The command above restores the password but does **not** turn two-step verification off; if a visitor turns it on, create a fresh demo account with a new `--email` and update `NEXT_PUBLIC_DEMO_EMAIL`.
- **Reset the data** now and then by restoring the demo workspace from a clean backup (see [Backups & Data Export](doc:admin/data-backups)) or by creating a fresh demo e-mail.

## Related

:::cards
- [Demo Instructions](doc:admin/demo-instructions) what visitors can explore in the demo workspace.
- [Deploy the Platform & Website](doc:installation/frontend-hosting) set the `NEXT_PUBLIC_*` values and rebuild.
- [Create Your First Workspace](doc:installation/first-workspace) sign up a real workspace.
:::
