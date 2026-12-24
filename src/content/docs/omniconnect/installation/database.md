---
title: Database, Migrations & Seeders
description: Create the MySQL 8 database and user for OmniConnect, run the migrations, understand what the seeders load, reset a local database and create the demo account and sample data.
---

OmniConnect stores everything in one **MySQL 8** database: users, workspaces, contacts, conversations, campaigns, automations, orders, connector settings, subscriptions, queued jobs, cache and sessions. The schema is created by Laravel **migrations**, and fixed reference data (template library, plans, feature flags, chatbot starter templates) by **seeders**.

This page is for whoever installs the API. All commands run in the `api` folder.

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
```ini title="api/.env"
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=omniconnect
DB_USERNAME=omniconnect
DB_PASSWORD=choose-a-strong-password
```

The template already sets `DB_PORT=3306`; change it only if your MySQL listens elsewhere. See [Environment Configuration](doc:installation/environment-configuration#api-database).

### Check the connection
```bash title="api"
php artisan db:show
```

You should see the MySQL version, the database name and the connection details. An `Access denied` or `Connection refused` error means a wrong user, password, host or port.
:::

## Run the migrations

```bash title="api"
php artisan migrate          # locally
php artisan migrate --force  # in production (no confirmation prompt)
```

The migrations live in `database/migrations/` (102 files, 165 tables). Application tables use **UUID** primary keys, and every workspace table has a `business_id` column that ties the row to one workspace.

| Area | Main tables |
|---|---|
| Accounts and workspaces | `users`, `businesses`, workspace AI provider keys, `business_user` (membership with `roles`), `personal_access_tokens`, `otps`, `password_reset_tokens`, `sessions` |
| Laravel infrastructure | `jobs`, `job_batches`, `failed_jobs`, `cache`, `cache_locks` |
| Inbox and contacts | `contacts`, `tags`, `teams`, `segments`, `attribute_keys`, `contact_sources`, `conversations`, `messages`, `conversation_notes`, `media_uploads`, `notifications`, `push_subscriptions` |
| Inbox settings and materials | `business_hours`, `inbox_settings`, `team_inbox_settings`, `canned_responses`, `text_materials`, `media_materials`, the assignment materials, `knowledge_bases`, `knowledge_base_entries` |
| WhatsApp | `message_templates`, `template_catalog`, `groups` and group tables, `calls`, `whatsapp_flows` and flow tables, `whatsapp_webhook_events` |
| Campaigns and automation | `campaigns`, `campaign_contacts`, `drips`, `sequences`, `tracked_links`, `bot_flows`, `bot_nodes`, `bot_edges`, `chatbot_settings`, `chatbot_templates`, `rules`, `ai_agent_knowledge` |
| Channels and calls | Channel connections (Messenger, Instagram, Telegram, SMS, e-mail), website chat widgets, phone numbers, phone calls, voice bots and voice campaigns |
| CRM and bookings | Pipelines, stages and deals, ad leads, staff members, booking links and appointments |
| Ads and social | Meta ad campaigns, social posts, comment automations and comment events |
| Support | Support tickets and replies |
| Commerce | `products`, `orders`, `order_items`, discount codes, WooCommerce stores, catalog checkout and order-automation settings, Razorpay and Creem connections, payment requests and payments, Shopify connections, orders, abandoned checkouts and settings |
| Connectors | `connector_api_tokens`, `connector_api_logs`, `connector_api_usages`, `connector_webhooks`, `connector_webhook_logs`, `google_connections`, `hubspot_connections`, Salesforce and Zoho connections |
| Billing and platform | `subscription_plans`, `subscriptions`, `subscription_payments`, `billing_details`, `feature_flags`, `landing_page_notifications`, `account_report_schedules` |

See [Data Model (MySQL)](doc:api/data-model) for the details.

### Updating an existing installation

On an update, `php artisan migrate --force` applies only the migrations that have not run yet and keeps your data. Check with `php artisan migrate:status`. See [Updating to a New Version](doc:installation/updating).

## Run the seeders

```bash title="api"
php artisan db:seed           # locally
php artisan db:seed --force   # in production
php artisan migrate --seed    # migrations and seeders in one go
```

`DatabaseSeeder` runs two groups. **Every seeder is idempotent**: running it again updates the reference data and never touches workspace data, so it is safe after every release.

| Seeder | What it loads |
|---|---|
| `CoreSeeder` | The **WhatsApp template library** from `database/seeders/data/template_catalog.json`: 76 ready-made templates (utility, marketing and authentication) for e-commerce, healthcare, finance, travel, education, food, real estate, technology and general use. Entries removed from the file are removed from the library. Prints `Template catalog: 76 entries.` |
| `Growth\SubscriptionPlanSeeder` | The plan catalogue from `config/plans.php`: the **Starter**, **Pro** and **Enterprise** tiers, each as **Monthly** and **Yearly**, with prices in INR, USD and EUR, limits, features and the Razorpay plan IDs and Creem product IDs from `.env`. A price or ID that is not set is stored empty, so that tier cannot be bought that way. Retired plans are removed. |
| `Growth\FeatureFlagSeeder` | One enabled flag per module (dashboard, inbox, groups, notifications, contacts, campaigns, templates, automation, commerce, connectors, analytics, billing, settings, user management). Only **missing** flags are added, so a flag an administrator switched off is never switched back on. |
| `Growth\ChatbotTemplateSeeder` | 11 **chatbot starter templates** from `database/seeders/Growth/data/chatbot_templates.json`: Lead Qualification, Appointment Booking, Event Registration, FAQ, Feedback, Upselling, Welcome, Out-of-office, AI Number Collection, Collect Payment on WhatsApp and Creem Payment. |
| `Growth\BuiltInRuleSeeder` | The built-in **Welcome Message** and **Out of Office** automation rules (switched off) for every existing workspace. Rules a workspace already has, and their edited replies, are left alone. |

### Seeded plan values

Without any `PLAN_*` values in `.env`, only **Pro** has prices: ₹1,000 / ₹10,000, US$10.99 / US$109 and €9.99 / €99 (monthly / yearly, before tax). Starter and Enterprise have no price, so the plans page shows **Contact us** for them. Set prices and gateway IDs in `.env` (see [Environment Configuration](doc:installation/environment-configuration#api-plans-and-your-subscriptions)), then run `php artisan config:cache` and `php artisan db:seed --class="Database\Seeders\Growth\SubscriptionPlanSeeder" --force`. See [Billing, Plans & Limits](doc:admin/billing).

:::note The seeders create no users or demo data
There is no seeded administrator and no sample workspace. The first account is created by **signing up** on the Customer Platform, which creates the user, the workspace (with that user as **Owner**) and a 14-day trial. See [Create Your First Workspace](doc:installation/first-workspace).
:::

## Demo account and sample data

The seeders add no users. For a ready-to-use demo login with fictitious data, run two commands:

```bash title="api/"
php artisan omniconnect:demo-account   # demo@omniconnect.test / Demo@12345, workspace "Lumen Living"
php artisan omniconnect:demo-data      # contacts, chats, campaigns, chatbots, deals, orders, bookings
```

Details, options and the nightly reset are on [Demo Account](doc:installation/demo-account) and [Sample Data & Demo Reset](doc:installation/sample-data).

:::danger Not on a real workspace
Anyone who knows the demo login can sign in, and the sample data is fictitious. Use a separate demo login, change its password, and never run `omniconnect:demo-data` on a workspace customers use.
:::

## Reset a local database

To start again from an empty schema **on your own computer**:

```bash title="api (local only)"
php artisan migrate:fresh --seed
```

`migrate:fresh` **drops every table** and runs all migrations again; `--seed` reloads the reference data. Afterwards sign up again (or run `php artisan omniconnect:demo-account` and `php artisan omniconnect:demo-data`). Restart the queue worker and Reverb, and sign out of the platform, because old tokens no longer exist.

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
- [Sample Data & Demo Reset](doc:installation/sample-data) Fill a demo workspace with sample data.
- [Data Model (MySQL)](doc:api/data-model) Tables and relations.
:::
