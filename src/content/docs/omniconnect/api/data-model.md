---
title: Data Model (MySQL)
description: The OmniConnect MySQL schema grouped by domain, with key tables and columns, the business_id tenancy column, encrypted secrets and the migrations that create them.
---

OmniConnect stores everything in one MySQL 8 database. The schema is created by the real migration files in `omniconnect-api/database/migrations` (about 120 tables including Laravel's own cache, jobs and sessions tables). Run them with `php artisan migrate`, and seed the built-in data with `php artisan db:seed` (see [Database, Migrations & Seeders](doc:installation/database)).

This page lists the tables by domain with their most important columns. Read the migration files for the full definitions and indexes.

## Conventions

| Rule | Detail |
|---|---|
| Primary keys | UUID `id` (`char(36)`) on every table |
| Tenancy | Every business table has `business_id` → `businesses.id` with **cascade delete**. Models extend `TenantModel`, whose global scope adds `WHERE business_id = <active business>` and stamps `business_id` on insert |
| Not tenant-scoped | `businesses`, `users`, `otps`, `template_catalog`, `chatbot_templates`, `subscription_plans`, `feature_flags`, `landing_page_notifications` and the webhook inboxes (`whatsapp_webhook_events`, `razorpay_webhook_events`, `creem_webhook_events`, `subscription_webhook_events`, `shopify_webhook_receipts`). Webhook code resolves the business itself before touching tenant data |
| JSON | Flexible structures (`attributes`, `filters`, `components`, `roles`, `entitlements` …) are JSON columns cast to arrays |
| Money | Razorpay amounts in paise (`amount_paise`), Creem in cents (`amount_cents`); catalog prices as decimals with a currency |
| Soft deletes | `businesses`, `campaigns`, `drips`, `sequences`, `subscriptions` and the three report schedule tables |
| Secrets | Stored with Laravel's `encrypted` cast (AES-256 with `APP_KEY`) and hidden from JSON. See [Encrypted columns](#encrypted-columns) |

:::warning Keep APP_KEY safe
Encrypted columns can only be read with the `APP_KEY` that wrote them. Changing or losing `APP_KEY` makes every stored WhatsApp access token, payment key and OAuth token unreadable, and every workspace would have to reconnect.
:::

## Tenancy, users and memberships

| Table | Key columns |
|---|---|
| `businesses` | The workspace (tenant). `business_code` (public 8-character ID), `name`, address, `industry`, `timezone`, `language`, `content_direction`; WhatsApp channel: `phone_number_id`, `waba_id`, `phone_number`, `display_name`, `quality_rating`, `messaging_limit_tier`, `access_token` (encrypted), `channel_status`, `is_coexistence`, `catalog_id`; calling: `calling_enabled`, `calling_language`, `call_auto_assign_user_id`; `owner_user_id`, `trial_ends_at`, `onboarding_completed_at` (null until the owner finishes onboarding; sent as `onboarding_completed`); 2FA: `two_factor_enabled`, `two_factor_method`, `two_factor_secret` (encrypted), `two_factor_recovery_codes` (SHA-256 hashes, hidden); `phone_masking_enabled`, `phone_masking_except_team_inbox`, `tokens_invalidated_at` |
| `users` | `name`, `email`, `password` (bcrypt), `google_id`, `facebook_id`, `apple_id`, `avatar_url`, `language`, `is_active`, `is_email_verified`, `current_business_id`, `last_login_at`, `tokens_invalidated_at` |
| `business_user` | Membership: `business_id`, `user_id`, `roles` (JSON array), `is_active`, `invited_by`, `invitation_token`, `invitation_expires_at`, `accepted_at`. Unique per business and user |
| `personal_access_tokens` | Sanctum tokens, extended with `business_id`, `ip_address`, `user_agent`, `expires_at` |
| `otps` | E-mail codes: `email`, `purpose`, `code_hash`, `attempts`, `expires_at`, `consumed_at` |
| `teams`, `team_user` | Teams (`name`, `color`, `is_default`) and their members. Every workspace gets a default **General** team with the owner as its first member |
| `inbox_settings` | Workspace inbox rules, one row per business: `auto_assign_mode` (`off`, `round_robin`, `least_busy`), `max_open_per_agent` (0 = no cap), `auto_resolve_hours` (0 = off). The welcome message is stored in the built-in Welcome Message rule, not here |
| `team_inbox_settings` | Per-user inbox preferences: `show_agent_name`, `show_typing_indicator`, `enable_whatsapp_call`, `call_request_language`, `auto_assignment_enabled` |
| `business_hours` | `working_hours_config` (JSON), `away_message` |

## Contacts and segments

| Table | Key columns |
|---|---|
| `contacts` | `name`, `country_code`, `phone`, `wa_id` (unique per business), `email`, `source`, `attributes` (JSON), `allow_campaign`, `is_blocked`, `last_message_at`, `created_by` |
| `tags`, `contact_tag` | Tags (`name` unique per business, `color`) and the contact pivot |
| `attribute_keys` | Custom attribute definitions: `name`, `type`, `options` |
| `contact_sources` | Source list (`name`, `normalized_name`, `is_system`) |
| `segments`, `segment_contacts` | `type` (`dynamic` by default), `match` (`all`/`any`), `filters` (JSON), `contacts_count`; static members with an `excluded` flag |
| `segment_feedback` | Feedback sent from the segment builder |

## Conversations and messages

| Table | Key columns |
|---|---|
| `conversations` | One per contact and channel: `contact_id`, `status` (`open` …), `assignee_id`, `team_id`, `is_bot_active`, `ai_agent_active`, `is_favorite`, `unread_count`, `last_message_preview`, `last_message_at`, `last_inbound_at`, `window_expires_at`, `is_expired`, `expired_at`, `first_response_at`, `resolved_at`, `ai_summary`, `ai_summary_generated_at` |
| `messages` | `conversation_id`, `wamid` (WhatsApp message ID), `client_message_id` (unique per business, for idempotent sends), `direction`, `type`, `text`, `media_id`, `template_id`, `payload` (JSON), `reactions`, `reply_to_wamid`, `sender_id`, `sender_type`, `status`, `sent_at`, `delivered_at`, `read_at`, `error_code`, `error_message`, `pinned_at` |
| `media_uploads` | `disk`, `path`, `url`, `original_name`, `mime_type`, `media_type`, `size`, `meta_media_id` |
| `conversation_tag`, `conversation_teams`, `conversation_pins`, `conversation_notes` | Conversation tags, extra teams, per-user pins and internal notes |
| `whatsapp_webhook_events` | Raw Meta webhooks: unique `payload_hash`, `payload`, `status`, `attempts`, `processed_at` |
| `notifications` | In-app notifications: `user_id` (null = everyone), `type`, `event`, `title`, `body`, `link`, `data`, `read_at` |
| `notification_preferences`, `push_subscriptions` | Per member: `in_app_enabled` (the bell), desktop and sound switches per event, `muted_types`, `notification_sound`, `call_sound` and `available_to_take_calls`; Web Push / FCM / APNs device registrations |

### Reply materials

`canned_responses`, `text_materials`, `media_materials`, `contact_attribute_materials`, `user_assignment_materials`, `team_assignment_materials` and `notification_materials` hold the reusable building blocks used by the inbox, chatbots, sequences and rules.

## WhatsApp groups and calling

| Table | Key columns |
|---|---|
| `groups` | `wa_group_id`, `subject`, `description`, `invite_link`, `status`, `participant_count`, `last_message_at` |
| `group_participants`, `group_messages`, `group_message_pins`, `group_join_requests` | Participants (`wa_id`, `is_admin`, `status`), group messages and their status, pins with expiry, join requests and decisions |
| `calls` | `conversation_id`, `contact_id`, `user_id` (agent), `direction`, `status` (`initiated`, `ringing`, `answered`, then a final state), `meta_call_id`, `offer_sdp`, `answer_sdp`, `started_at`, `answered_at`, `ended_at`, `duration_seconds`, `error`. SDPs are cleared when the call ends |

## Templates

| Table | Key columns |
|---|---|
| `message_templates` | `meta_template_id`, `name`, `language`, `category`, `status`, `rejected_reason`, `components` (JSON), `parameter_format`, `click_tracking_enabled`, `synced_at`. Unique per business, name and language |
| `message_template_button_actions` | What happens when a quick-reply button is tapped: `button_index`, `payload`, `action_type`, `action_config` |
| `template_catalog` | Global ready-made templates by `industry` and `category` (seeded) |
| `tracked_links`, `tracked_link_clicks` | Short links (`short_code`, `destination_url`, `click_count`) for URL-button click tracking, served by `/api/v1/r/{code}` |

## Campaigns, drips and sequences

| Table | Key columns |
|---|---|
| `campaigns` | `name`, `campaign_type` (`single_send` or drip), `audience_type`, `segment_id`, `tag_ids`, `message_template_id`, `template_variables`, `schedule_type`, `scheduled_at`, `timezone`, `status` (`draft` …), counters `total_recipients`, `sent_count`, `delivered_count`, `read_count`, `failed_count`, `skipped_count`, `auto_retry_enabled`, `auto_retry_until` |
| `campaign_contacts` | One row per recipient: `status`, `skip_reason`, `meta_message_id`, `error_code`, `retry_count` (automatic retries so far), `sent_at`, `delivered_at`, `read_at`, `failed_at` |
| `drips`, `drip_messages` | Drip definitions and their ordered template steps (`delay_value`, `delay_unit`, `send_between_start/end`, `days_of_week`) |
| `drip_recipients`, `drip_recipient_messages` | Per-contact drip progress (`current_step_order`, `next_send_at`, `stop_reason`) and each step's delivery, with its `retry_count` |
| `sequences`, `sequence_steps` | Sequences with text, template or media steps and delays |
| `sequence_recipients`, `sequence_recipient_steps` | Per-contact sequence progress and step deliveries |

## Automation, chatbots, flows and AI

| Table | Key columns |
|---|---|
| `rules` | Automation rules: `trigger_type`, `filter_conditions`, `action_type`, `action_config`, `is_active`, `built_in`, `execution_count` |
| `automation_trigger_usages` | Monthly trigger counter (`month_key`, `count`) for the plan limit |
| `customer_unresponsive_jobs` | Pending "customer did not reply" follow-ups |
| `bot_flows`, `bot_nodes`, `bot_edges`, `bot_media` | Chatbot graphs: flow trigger keywords and match type; nodes (`node_type`, position and type-specific settings such as buttons, conditions, webhook, Google Sheet, assignment, payment); edges between nodes |
| `conversation_bot_sessions` | Running chatbot per conversation: `current_node_id`, `variables`, `status`, `resume_at`, pending payment, `step_count`, `fallback_count` |
| `chatbot_settings`, `chatbot_templates` | Fallback, timer and exit settings; global chatbot templates (seeded) |
| `whatsapp_flows`, `whatsapp_flow_screens`, `whatsapp_flow_fields` | WhatsApp Flows built in the app: `flow_json`, `meta_flow_id`, `meta_flow_status`, screens and fields |
| `knowledge_bases`, `knowledge_base_categories`, `knowledge_base_entries` | Knowledge base content, including entries created from messages. `knowledge_base_entries.is_active` (default on): only active entries are given to the AI agent |
| `ai_agent_knowledge` | Text knowledge files for the AI assistant |

## Commerce and payments

| Table | Key columns |
|---|---|
| `products` | `name`, `sku`, `retailer_id` (the ID in the WhatsApp catalog), `price`, `sale_price`, `stock`, `currency`, `image_url`, `availability`, `is_active`; catalog sync state `meta_synced_at` (cleared when the product is edited) and `meta_sync_error` |
| `orders`, `order_items` | Orders: `contact_id`, `total_amount`, `shipping_amount`, `status` (`pending`, `processing`, `completed`, `cancelled`), `source` (`whatsapp` or `manual`; null means WhatsApp), `payment_status` (`unpaid`, `paid`, `refunded`), `payment_method`, `shipping_address`, `checkout_state`, `payment_provider`, `payment_link_url`, `paid_at`, `refunded_at`; items by `retailer_id` |
| `catalog_order_settings`, `catalog_order_automation_templates` | Which order events send messages, and the template for each event |
| `catalog_checkout_settings` | `online_enabled`, `cod_enabled`, `collect_address`, `address_capture_method`, `cod_max_amount`, `payment_link_expiry_hours`, `online_payment_provider`, `currency` (the store currency; new products default to it) |
| `razorpay_connections` | The merchant's own Razorpay keys (encrypted), `mode`, `qr_codes_enabled`, webhook health |
| `payment_requests`, `payments`, `razorpay_webhook_events` | Razorpay payment links and QR codes (`kind`, `status`, `amount_paise`, `short_url`, `expires_at`), captured payments and refunds, stored webhooks |
| `creem_connections` | The merchant's own Creem API key and webhook secret (encrypted), currency and tax mode |
| `creem_payment_requests`, `creem_payments`, `creem_webhook_events` | Creem checkouts (`amount_cents`, `checkout_url`), payments and refunds, stored webhooks |

## Shopify

| Table | Key columns |
|---|---|
| `shopify_connections` | `shop_domain`, `shop_name`, `currency`, `access_token_encrypted`, `refresh_token_encrypted`, `scope` |
| `shopify_orders` | Synced orders with customer, totals, statuses, `tracking` and the timestamps of each notification sent |
| `shopify_abandoned_checkouts` | `checkout_token`, `recovery_url`, `status`, `scheduled_for`, marketing consent, `recovery_sent_at` |
| `shopify_settings`, `shopify_automation_templates`, `shopify_storefront_settings` | Which Shopify automations are on, their templates, and the storefront chat widget |
| `shopify_addon_subscriptions`, `shopify_webhook_receipts` | Shopify-billed add-on charges; webhook IDs for replay protection |

## Connectors

| Table | Key columns |
|---|---|
| `connector_api_tokens` | Public API tokens: `name`, `token_prefix`, `token_hash` (SHA-256), `scopes` (JSON), `allowed_ips` (JSON, null = any address), `last_used_at`, `expires_at`, `revoked_at` |
| `connector_api_logs` | Audit log per call: `method`, `endpoint`, `status_code`, `ip_address`, `response_time_ms`, `error_message`, `request_body` (truncated), `response_summary` |
| `connector_api_usages` | Monthly counters per token: `total_calls`, `successful_calls`, `failed_calls`, `rate_limited_calls` |
| `connector_api_business_limits` | Optional per-business override of the monthly quota and per-group rate limits |
| `connector_webhooks`, `connector_webhook_logs` | Outgoing webhooks (`name`, `url`, `status`, `event_types`, `secret` encrypted) and every delivery attempt, including **Send test** deliveries (`event_type` `test`) |
| `google_connections` | Google account e-mail and encrypted OAuth tokens (Sheets) |
| `hubspot_connections`, `hubspot_contact_links` | HubSpot portal and encrypted tokens; contact link with sync hash and direction |

## Subscriptions and billing

| Table | Key columns |
|---|---|
| `subscription_plans` | Global plans: `plan_name`, `billing_cycle`, prices (`amount` in paise, `amount_usd_cents`, `amount_eur_cents`), `razorpay_plan_id`, `creem_product_id_usd/eur`, connector API limits, `entitlements` (JSON `limits` + `features`), `feature_highlights` |
| `subscriptions` | `plan_name`, `billing_cycle`, `status`, `provider` (Razorpay, Creem or Shopify), provider IDs, `current_start`, `current_end`, `cancel_at_cycle_end`, `scheduled_billing_cycle` |
| `subscription_payments`, `subscription_webhook_events` | Payments with provider references and failure reasons; processed billing webhook IDs |
| `billing_details` | Invoice details: company, address, `tax_id` |
| `feature_flags` | Global `key`, `enabled` flags |

## Reports, notifications and website

| Table | Key columns |
|---|---|
| `inbox_report_schedules`, `call_report_schedules` | Weekly e-mail reports: `recipients`, `report_day`, `send_time` (`HH:MM`, default `09:00`), `timezone`, `next_run_at`, `last_sent_at` |
| `account_report_schedules` | Account reports: `repeat_every`, `report_day`, `send_time`, `timezone`, `recipients`, `next_sent_at` |
| `landing_page_notifications` | Marketing Website Web Push subscribers (`visitor_id`, `endpoint`, keys, `locale`, `last_seen_at`) |

## Laravel system tables

`cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `sessions` and `password_reset_tokens` come from Laravel. The queue, cache and sessions use them because `QUEUE_CONNECTION`, `CACHE_STORE` and `SESSION_DRIVER` are set to `database`.

## Encrypted columns

| Table | Encrypted columns |
|---|---|
| `businesses` | `access_token` (WhatsApp Cloud API token), `two_factor_secret` |
| `razorpay_connections` | `key_id_encrypted`, `key_secret_encrypted`, `webhook_secret_encrypted` |
| `creem_connections` | `api_key_encrypted`, `webhook_secret_encrypted` |
| `google_connections`, `hubspot_connections`, `shopify_connections` | `access_token_encrypted`, `refresh_token_encrypted` |
| `connector_webhooks` | `secret` |

Hashed (not reversible): `users.password` (bcrypt), `otps.code_hash`, `businesses.two_factor_recovery_codes` (SHA-256), `connector_api_tokens.token_hash` (SHA-256) and Sanctum `personal_access_tokens.token`.

## Migrations in version 1.0.2

Two migrations dated `2026_12_10_*` come with version 1.0.2. Both only add columns and indexes.

| Migration | Change |
|---|---|
| `…000100_add_retry_count_to_campaign_deliveries` | `retry_count` (default 0) and an index on `status`, `failed_at`, on `campaign_contacts` and `drip_recipient_messages` |
| `…000200_add_allowed_ips_to_connector_api_tokens_table` | `connector_api_tokens.allowed_ips` (JSON, nullable) |

## Migrations in version 1.0.1

Eight migrations dated `2026_12_08_*` come with version 1.0.1. Each checks for its column or table first, so it is safe to run on any database. Run `php artisan migrate` after updating.

| Migration | Change |
|---|---|
| `…000300_add_name_to_connector_webhooks_table` | `connector_webhooks.name` (nullable) |
| `…000410_add_two_factor_recovery_codes_to_businesses_table` | `businesses.two_factor_recovery_codes` (text, nullable) |
| `…000500_add_send_time_to_report_schedules` | `send_time` (default `09:00`) on the three report schedule tables, and `timezone` on `account_report_schedules` |
| `…000510_add_owner_to_empty_default_teams` | Data fix: adds the owner to any default team that has no members |
| `…000520_create_inbox_settings_table` | New `inbox_settings` table |
| `…000600_add_commerce_product_order_and_store_currency_fields` | `products`: `sale_price`, `stock`, `retailer_id`, `is_active`, `meta_synced_at`, `meta_sync_error`; `orders`: `shipping_amount`, `source`; `catalog_checkout_settings.currency` |
| `…000700_add_is_active_to_knowledge_base_entries_table` | `knowledge_base_entries.is_active` (default true) |
| `…000800_add_onboarding_completed_at_to_businesses_table` | `businesses.onboarding_completed_at`. Existing workspaces are marked as onboarded (set to their creation time), so current owners are not sent back to onboarding |

## Seed data

`php artisan db:seed` runs `CoreSeeder` (the template catalog from `database/seeders/data/template_catalog.json`) and `GrowthSeeder` (subscription plans, built-in automation rules, chatbot templates and feature flags). The seeders are safe to run again.

## Related

:::cards
- [Database, Migrations & Seeders](doc:installation/database) Create the database and run migrations.
- [Security, Tenancy, Roles & Plan Limits](doc:api/security) How the global scope and encryption protect data.
- [Architecture, Queues & Scheduler](doc:api/architecture) Which jobs write to these tables.
- [Backups & Data Export](doc:admin/data-backups) Export and import a workspace.
:::
