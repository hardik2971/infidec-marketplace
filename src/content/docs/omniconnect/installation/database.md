---
title: Database, Migrations & Seeders
description: Create the MySQL 8 database and user for OmniConnect, run the migrations, understand what the seeders load, reset a local database and create the demo account.
---

OmniConnect stores everything in one **MySQL 8** database: users, workspaces, contacts, conversations, campaigns, automations, orders, connector settings, subscriptions, queued jobs, cache and sessions. The schema is created by Laravel **migrations**, and fixed reference data (template library, plans, feature flags, chatbot starter templates) by **seeders**.

This page is for whoever installs the API. All commands run in the `omniconnect-api` folder.

## Create the database and user

Use a dedicated database and a dedicated user, never `root`. The character set must be `utf8mb4` with the `utf8mb4_unicode_ci` collation, which is what the API's `config/database.php` uses. It stores emoji and every language correctly.

:::steps
### Open the MySQL shell
On Ubuntu:

```bash title="Terminal"
sudo mysql
```

Locally, use `mysql -u root -p` or your MySQL tool.

### Create the database and user
```sql title="MySQL"
CREATE DATABASE omniconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'omniconnect'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT ALL PRIVILEGES ON omniconnect.* TO 'omniconnect'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

If MySQL runs on another machine, create the user for the API server's address instead of `localhost`, and allow that connection in your firewall.

### Put the values in .env
```ini title="omniconnect-api/.env"
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=omniconnect
DB_USERNAME=omniconnect
DB_PASSWORD=choose-a-strong-password
```

The template already sets `DB_PORT=3306`; change it only if your MySQL listens elsewhere. See [Environment Configuration](doc:installation/environment-configuration#api-database).

### Check the connection
```bash title="omniconnect-api"
php artisan db:show
```

You should see the MySQL version, the database name and the connection details. An `Access denied` or `Connection refused` error means a wrong user, password, host or port.
:::

## Run the migrations

```bash title="omniconnect-api"
php artisan migrate          # locally
php artisan migrate --force  # in production (no confirmation prompt)
```

The migrations live in `database/migrations/` (57 files). Application tables use **UUID** primary keys, and every workspace table has a `business_id` column that ties the row to one workspace.

| Area | Main tables |
|---|---|
| Accounts and workspaces | `users`, `businesses`, `business_user` (membership with `roles`), `personal_access_tokens`, `otps`, `password_reset_tokens`, `sessions` |
| Laravel infrastructure | `jobs`, `job_batches`, `failed_jobs`, `cache`, `cache_locks` |
| Inbox and contacts | `contacts`, `tags`, `teams`, `segments`, `attribute_keys`, `contact_sources`, `conversations`, `messages`, `conversation_notes`, `media_uploads`, `notifications`, `push_subscriptions` |
| Inbox settings and materials | `business_hours`, `inbox_settings`, `team_inbox_settings`, `canned_responses`, `text_materials`, `media_materials`, the assignment materials, `knowledge_bases`, `knowledge_base_entries` |
| WhatsApp | `message_templates`, `template_catalog`, `groups` and group tables, `calls`, `whatsapp_flows` and flow tables, `whatsapp_webhook_events` |
| Campaigns and automation | `campaigns`, `campaign_contacts`, `drips`, `sequences`, `tracked_links`, `bot_flows`, `bot_nodes`, `bot_edges`, `chatbot_settings`, `chatbot_templates`, `rules`, `ai_agent_knowledge` |
| Commerce | `products`, `orders`, `order_items`, catalog checkout and order-automation settings, Razorpay and Creem connections, payment requests and payments, Shopify connections, orders, abandoned checkouts and settings |
| Connectors | `connector_api_tokens`, `connector_api_logs`, `connector_api_usages`, `connector_webhooks`, `connector_webhook_logs`, `google_connections`, `hubspot_connections` |
| Billing and platform | `subscription_plans`, `subscriptions`, `subscription_payments`, `billing_details`, `feature_flags`, `landing_page_notifications`, `account_report_schedules` |

See [Data Model (MySQL)](doc:api/data-model) for the details.

### Updating an existing installation

Version 1.0.2 adds two migrations (the files dated `2026_12_10_…`):

| Migration | Change |
|---|---|
| `add_retry_count_to_campaign_deliveries` | Counts the automatic retries of each campaign and drip message |
| `add_allowed_ips_to_connector_api_tokens_table` | The IP allow-list of each API token |

Version 1.0.1 adds eight migrations (the files dated `2026_12_08_…`). `php artisan migrate --force` applies them and keeps your data:

| Migration | Change |
|---|---|
| `add_name_to_connector_webhooks_table` | A `name` for each outgoing webhook |
| `add_two_factor_recovery_codes_to_businesses_table` | Stores the two-step verification recovery codes |
| `add_send_time_to_report_schedules` | `send_time` and `timezone` on scheduled account reports |
| `add_owner_to_empty_default_teams` | Adds the owner to a default **General** team that has no members |
| `create_inbox_settings_table` | The `inbox_settings` table: auto-assign mode, max open chats per member, auto-solve hours |
| `add_commerce_product_order_and_store_currency_fields` | Product sale price, stock, retailer ID, active flag and catalog sync status; order source and shipping amount; the store currency |
| `add_is_active_to_knowledge_base_entries_table` | An on/off switch per knowledge base entry |
| `add_onboarding_completed_at_to_businesses_table` | Records when the owner finished onboarding |

## Run the seeders

```bash title="omniconnect-api"
php artisan db:seed           # locally
php artisan db:seed --force   # in production
php artisan migrate --seed    # migrations and seeders in one go
```

`DatabaseSeeder` runs two groups. **Every seeder is idempotent**: running it again updates the reference data and never touches workspace data, so it is safe after every release.

| Seeder | What it loads |
|---|---|
| `CoreSeeder` | The **WhatsApp template library** from `database/seeders/data/template_catalog.json`: 76 ready-made templates (utility, marketing and authentication) for e-commerce, healthcare, finance, travel, education, food, real estate, technology and general use. Entries removed from the file are removed from the library. Prints `Template catalog: 76 entries.` |
| `Growth\SubscriptionPlanSeeder` | The plan catalogue: one **Pro** plan as **Monthly** and **Yearly**, with prices in INR, USD and EUR, the plan's limits and feature highlights, and the Razorpay plan IDs and Creem product IDs from `.env`. Retired plans are removed. |
| `Growth\FeatureFlagSeeder` | One enabled flag per module (dashboard, inbox, groups, notifications, contacts, campaigns, templates, automation, commerce, connectors, analytics, billing, settings, user management). Only **missing** flags are added, so a flag an administrator switched off is never switched back on. |
| `Growth\ChatbotTemplateSeeder` | 11 **chatbot starter templates** from `database/seeders/Growth/data/chatbot_templates.json`: Lead Qualification, Appointment Booking, Event Registration, FAQ, Feedback, Upselling, Welcome, Out-of-office, AI Number Collection, Collect Payment on WhatsApp and Creem Payment. |
| `Growth\BuiltInRuleSeeder` | The built-in **Welcome Message** and **Out of Office** automation rules (switched off) for every existing workspace. Rules a workspace already has, and their edited replies, are left alone. |

### Seeded plan values

| Plan | INR | USD | EUR |
|---|---|---|---|
| Pro, Monthly | ₹1,000 | $10.99 | €9.99 |
| Pro, Yearly | ₹10,000 | $109 | €99 |

Prices are pre-tax list prices defined in `app/Services/Subscriptions/PlanCatalog.php`. To change them, edit that file and run the seeder again. After you add or change `RAZORPAY_PLAN_*` or `CREEM_PRODUCT_*` in `.env`, run `php artisan db:seed --force` so the plans pick up the new IDs. See [Billing, Plans & Limits](doc:admin/billing).

:::note The seeders create no users or demo data
There is no seeded administrator and no sample workspace. The first account is created by **signing up** on the Customer Platform, which creates the user, the workspace (with that user as **Owner**) and a 14-day trial. See [Create Your First Workspace](doc:installation/first-workspace).
:::

## The demo account command

To create a ready-to-use demo login, for a sales demo or a public demo site, run:

```bash title="omniconnect-api"
php artisan omniconnect:demo-account
```

| Option | Default | Meaning |
|---|---|---|
| `--email` | `demo@omniconnect.app` | Demo login e-mail |
| `--password` | `Demo@12345` | Demo login password |
| `--business` | `OmniConnect Demo` | Workspace name |

- If the e-mail does not exist, the command registers a new user **Demo User** with a verified e-mail and a new workspace, and prints `Created demo account …`.
- If it exists, it **resets the password**, marks the e-mail verified and prints `Reset demo account …`.
- In both cases it extends the workspace's trial by **five years**, so the demo never hits *Your free trial has ended*.

```bash title="Your own values"
php artisan omniconnect:demo-account --email=demo@yourdomain.com --password="Another#Pass1" --business="Acme Demo"
```

To show the click-to-fill **Demo access** card on the sign-in page, set the same values as `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` in the platform's environment and rebuild it. See [Demo Account](doc:installation/demo-account).

:::danger Not on a real installation
Anyone who knows the demo login can sign in. Only create it on a demo server, or remove the card and change the password before you go live.
:::

## Reset a local database

To start again from an empty schema **on your own computer**:

```bash title="omniconnect-api (local only)"
php artisan migrate:fresh --seed
```

`migrate:fresh` **drops every table** and runs all migrations again; `--seed` reloads the reference data. Afterwards sign up again (or run `php artisan omniconnect:demo-account`). Restart the queue worker and Reverb, and sign out of the platform, because old tokens no longer exist.

:::danger Never run migrate:fresh in production
It deletes every workspace, message, contact, order and subscription with no undo. In production only run `php artisan migrate --force`, which applies new migrations and keeps your data. Back up first: see [Updates, Backups & Monitoring](doc:installation/backups).
:::

## Back up and restore

```bash title="Back up the whole database"
mysqldump --single-transaction --routines --default-character-set=utf8mb4 -u omniconnect -p omniconnect > omniconnect-$(date +%F).sql
```

```bash title="Restore into an empty database"
mysql -u omniconnect -p omniconnect < omniconnect-2026-12-08.sql
```

Keep `APP_KEY` together with every backup: stored credentials in the database can only be decrypted with the same key. Workspace owners can also export their own data under **Settings → Backups** ([Backups & Data Export](doc:admin/data-backups)).

## Related

:::cards
- [Environment Configuration](doc:installation/environment-configuration) The `DB_*` values and every other setting.
- [Localhost Setup](doc:installation/localhost-setup) Migrate, seed and start everything locally.
- [Demo Account](doc:installation/demo-account) The demo login and sign-in card in detail.
- [Data Model (MySQL)](doc:api/data-model) Tables and relations.
:::
