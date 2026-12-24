---
title: Sample Data & Demo Reset
description: Fill a demo workspace with fictitious contacts, chats, campaigns, chatbots, deals, orders and bookings with one Artisan command, refresh it with --reset, and reset a public demo every night.
---

A new workspace is empty, so most screens show nothing at first. OmniConnect includes a command that fills **one demo workspace** with fictitious sample data. Use it to explore the platform, take screenshots or run a public demo.

Two commands work together:

| Command | What it does |
|---|---|
| `php artisan omniconnect:demo-account` | Creates (or resets) the demo login and its workspace. See [Demo Account](doc:installation/demo-account). |
| `php artisan omniconnect:demo-data` | Fills that workspace with sample data. `--reset` refreshes it. |

![Dashboard of the sample workspace](/docs/omniconnect/images/platform-dashboard-sample.webp "The dashboard of the sample workspace Lumen Living")

:::danger Never on a customer workspace
The sample data is fictitious. Run these commands only on a demo workspace, never on a workspace that real customers use. The command protects you (see below), but use a separate demo login all the same.
:::

## Quick start

Run these in the `api/` folder (on a server, inside `/var/www/omniconnect-api/current` as `www-data`):

```bash title="api/"
php artisan omniconnect:demo-account   # demo@omniconnect.test / Demo@12345, workspace "Lumen Living"
php artisan omniconnect:demo-data      # fill that workspace with sample data
```

The second command prints, for example: *Sample data added to "Lumen Living": 24 contacts, chats, campaigns, chatbots, deals, orders and bookings.*

Then sign in with the demo login. The first sign-in as Owner opens the onboarding wizard once; skip its steps to reach the dashboard.

## What the sample data contains

The sample workspace is a fictitious home-decor shop. The command also sets the workspace time zone to `Asia/Kolkata` (if none is set), the CRM currency to INR and the industry to Retail (if none is set).

| Area | Sample records |
|---|---|
| **Team** | 2 teammates (Arjun Mehta and Sara Khan, both Operators, with no password they could sign in with) and 2 teams (**Sales** and **Support**) |
| **Tags** | 5 tags: VIP, Hot lead, Repeat buyer, Wholesale, Needs follow-up |
| **Contacts** | 24 contacts with companies, stages, sources and tags |
| **Conversations** | 14 chats across WhatsApp (5), Instagram (3), website chat (2), Messenger, Telegram, SMS and e-mail (1 each), with messages, assignments and unread counts |
| **Campaigns** | 5 campaigns: 3 sent (WhatsApp, e-mail, SMS) with delivered, read and failed results, 1 scheduled WhatsApp campaign (3 days ahead) and 1 e-mail draft |
| **Chatbots** | 4 chatbots built from the bundled starter templates: Welcome and menu, Wholesale enquiry, Shipping and returns FAQ (active) and Order feedback (inactive) |
| **Sales pipeline** | 9 deals in the default pipeline, with values, owners, priorities and close dates |
| **Commerce** | 6 products (INR, with stock and sale prices) and 8 orders in different payment and order states |
| **Bookings** | 2 staff members with working hours (Monday to Saturday, 10:00–18:00) and 6 appointments (upcoming, completed and a no-show) |

All dates are relative to the moment you run the command, so the dashboard's "last 7 days" has data.

### Fictitious by design

- Every e-mail address uses `example.com`, for example `arjun.demo@example.com`.
- Phone numbers use the `555-01xx` range, which is reserved for fiction.
- **Nothing is sent.** No channel is connected, and the command sends no message, e-mail or call.

## Safety rules built into the command

| Situation | Result |
|---|---|
| No workspace is owned by the given e-mail | Stops with *No workspace found for that e-mail. Create it first: php artisan omniconnect:demo-account* |
| The workspace already has contacts (and no `--reset`) | Stops without changing anything: *Sample data is only added to an empty workspace (use --reset to refresh a sample workspace).* |
| `--reset` on a workspace this command did not fill | Stops without changing anything: *… was not filled by this command, so --reset leaves it untouched.* |

The command recognises a workspace it filled by its two sample teammates.

## Options

| Option | Default | Meaning |
|---|---|---|
| `--email=` | `demo@omniconnect.test` | The **owner** e-mail of the workspace to fill. Create that login first with `omniconnect:demo-account --email=…`. |
| `--reset` | off | Delete the sample data of a workspace this command filled, then add it again with fresh dates |

```bash title="api/"
php artisan omniconnect:demo-account --email=demo@example.com --password='Choose-A-Demo-Pass1' --business="Acme Demo"
php artisan omniconnect:demo-data --email=demo@example.com
```

## Refresh the sample data (`--reset`)

Over time the demo ages: the dashboard's recent figures empty out, and the scheduled sample campaign becomes due and fails, because no channel is connected. Visitors of a public demo also add and change records.

```bash title="api/"
php artisan omniconnect:demo-data --reset
```

`--reset` deletes these records of the workspace, then adds the sample data again with fresh dates:

`campaigns`, `conversations`, `orders`, `appointments`, `staff_members`, `deals`, `products`, `bot_flows` (chatbots), `contacts` and `tags`. Their messages, campaign recipients, order items and chatbot steps go with them.

Anything visitors added in those areas is removed too. Other data (members, settings, templates, rules and so on) stays as it is. The password is not changed; use `omniconnect:demo-account` for that.

## Reset a public demo every night

Set the demo owner's e-mail in the API `.env`:

```ini title="api/.env"
DEMO_RESET_EMAIL=demo@omniconnect.test
```

Then run `php artisan optimize`. The scheduler now runs `omniconnect:demo-data --reset --email=<that address>` **every day at 04:00 server time**. It needs the scheduler cron line ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

Leave `DEMO_RESET_EMAIL` empty on a normal installation: the nightly reset is then not scheduled at all.

:::tip Restore the password too
Visitors of a public demo can change the password. Add your own daily cron line for `php artisan omniconnect:demo-account` (it resets the password and keeps the trial open), for example at 04:05: `5 4 * * * www-data cd /var/www/omniconnect-api/current && /usr/bin/php8.3 artisan omniconnect:demo-account >> /dev/null 2>&1`
:::

## Show the demo login on the sign-in page

Set `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` in the platform's environment and rebuild. Both are empty by default, so the card is hidden. See [Demo Account](doc:installation/demo-account#the-demo-card-on-the-sign-in-page).

## Related

:::cards
- [Demo Account](doc:installation/demo-account) Create the demo login and show the demo card.
- [Demo Instructions](doc:admin/demo-instructions) What visitors can explore in the demo.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) The scheduler that runs the nightly reset.
:::
