---
title: Demo Account
description: Create or reset an OmniConnect demo login and workspace with one Artisan command, fill it with sample data, show the click-to-fill demo card on the sign-in page, or hide it for production.
---

A demo account lets you, or prospects, explore the Customer Platform without signing up. OmniConnect ships with an Artisan command that creates (or resets) a demo login and its workspace, a second command that fills it with sample data, and an optional **Demo access** card on the sign-in page that fills in the demo login with one click.

This page is for the person who runs the installation. For what visitors can do in the demo, see [Demo Instructions](doc:admin/demo-instructions). For the sample data, see [Sample Data & Demo Reset](doc:installation/sample-data).

## The `omniconnect:demo-account` command

```bash title="Server"
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan omniconnect:demo-account
# Created demo account demo@omniconnect.test
```

Locally, run `php artisan omniconnect:demo-account` in the `api/` folder.

| Option | Default | Meaning |
|---|---|---|
| `--email` | `demo@omniconnect.test` | Demo login e-mail (stored in lower case) |
| `--password` | `Demo@12345` | Demo login password |
| `--business` | `Lumen Living` | Name of the demo workspace (used only when the account is created) |

Example with your own values:

```bash title="Server"
sudo -u www-data php8.3 artisan omniconnect:demo-account \
  --email=demo@example.com --password='Choose-A-Demo-Pass1' --business="Acme Demo"
```

### What it does

| Situation | Result |
|---|---|
| The e-mail does not exist | Registers a user **Demo User** with a new workspace (the same way as a normal sign-up), with the e-mail already marked as verified. Prints *Created demo account …*. |
| The e-mail already exists | Resets the password to the given value and marks the e-mail as verified. Prints *Reset demo account …*. |
| Both cases | Extends the trial of every workspace owned by that user to **5 years**, so the demo never runs into `SUBSCRIPTION_REQUIRED`. |

The command is safe to run again at any time, for example to restore the password if a visitor changed it.

:::warning Change the default password
`Demo@12345` is printed in this documentation. Before you put a demo online, run the command with your own `--password`.
:::

:::note Finish onboarding once
A demo workspace created by the command starts like any new workspace, so the first sign-in as its Owner opens the onboarding wizard. Sign in once yourself and skip the steps (**I'll connect later**, **Skip for now**, then **Go to the dashboard**). Finishing is saved on the workspace, so visitors land on the dashboard from then on.
:::

## Fill it with sample data

A new demo workspace is empty. Fill it with fictitious contacts, chats on every channel, campaigns, chatbots, deals, orders and bookings:

```bash title="api/"
php artisan omniconnect:demo-data
```

Refresh it later with `php artisan omniconnect:demo-data --reset`, or let the scheduler reset it every night by setting `DEMO_RESET_EMAIL`. Everything about the sample data is on [Sample Data & Demo Reset](doc:installation/sample-data).

## The demo card on the sign-in page

The **Demo access** card appears under the sign-in form only when **both** variables are set in the Customer Platform's build environment:

```ini title="platform/.env.production.local"
NEXT_PUBLIC_DEMO_EMAIL=demo@example.com
NEXT_PUBLIC_DEMO_PASSWORD=Choose-A-Demo-Pass1
```

![Sign-in page with the demo access card](/docs/omniconnect/images/platform-signin.webp "The Demo access card fills the sign-in form with one click")

Clicking **Click to fill** switches to password sign-in, fills both fields and shows *Demo credentials filled. Press Sign in.* The visitor then presses **Sign in**.

The values must match what you passed to `omniconnect:demo-account`. Both are empty in `platform/.env.example`, so the card is hidden by default.

## Hide the demo card

For a real production platform, leave both variables empty (or remove them):

```ini title="platform/.env.production.local"
NEXT_PUBLIC_DEMO_EMAIL=
NEXT_PUBLIC_DEMO_PASSWORD=
```

Then delete `platform/.next`, build again (`npm run build`) and restart the app. Because `NEXT_PUBLIC_*` values are baked into the build, the card stays visible until you rebuild.

Hiding the card does **not** remove the account. To disable the demo completely, also change its password to a long random value (`php8.3 artisan omniconnect:demo-account --password='<random>'`) or remove the user from the database.

## Security notes for a public demo

:::warning A public demo is a real workspace on your server
Anyone with the demo login can do everything an Owner can do in that workspace. Plan for that before you publish the credentials.
:::

- **Do not connect a real WhatsApp number or any other channel** to the demo workspace. Without a number, sending is refused (*Your WhatsApp number is not connected. Connect it from Settings → Channel first.*), so visitors cannot message real people or spend your Meta credit.
- **Use a separate installation** for a public demo if you can, so demo visitors never share a database with paying customers.
- **Do not add payment, CRM, store, Google or phone-provider keys** to the demo workspace. Visitors could see or use connected accounts.
- **AI features use your AI key.** Each AI action in the demo costs you tokens. Leave the AI keys empty on a demo server, or watch usage with your provider.
- **Visitors can invite members.** Invitations send real e-mails through your SMTP account. Consider an SMTP account with a sending limit.
- **Visitors can change the password** and turn on two-step verification, which would lock others out. `omniconnect:demo-account` restores the password but does **not** turn two-step verification off; if a visitor turns it on, create a fresh demo account with a new `--email` and update `NEXT_PUBLIC_DEMO_EMAIL`.
- **Keep the data fresh** with `DEMO_RESET_EMAIL` (nightly `omniconnect:demo-data --reset`), see [Sample Data & Demo Reset](doc:installation/sample-data#reset-a-public-demo-every-night).

## Related

:::cards
- [Sample Data & Demo Reset](doc:installation/sample-data) Fill and refresh the demo workspace.
- [Demo Instructions](doc:admin/demo-instructions) What visitors can explore in the demo workspace.
- [Deploy the Platform & Website](doc:installation/frontend-hosting) Set the `NEXT_PUBLIC_*` values and rebuild.
- [Create Your First Workspace](doc:installation/first-workspace) Sign up a real workspace.
:::
