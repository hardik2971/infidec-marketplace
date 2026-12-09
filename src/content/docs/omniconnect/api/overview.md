---
title: Backend Overview
description: The OmniConnect API at a glance: Laravel 12 stack, folder structure, coding conventions, how routes are organised under /api/v1 and the main services.
---

The OmniConnect backend is a single Laravel 12 application in `omniconnect-api/`. It serves the versioned JSON API that the **Customer Platform** (and any mobile app or integration you build) talks to, receives the WhatsApp, payment and connector webhooks, runs the queue worker and the scheduler, and publishes realtime events through Laravel Reverb.

This section is for developers who customise or extend OmniConnect. If you only want to install it, start with [Installation Overview](doc:installation/overview).

## Stack

| Layer | Technology |
|---|---|
| Runtime | PHP 8.2 or newer (8.3 recommended), Composer |
| Framework | Laravel 12 (`laravel/framework ^12.0`) |
| Database | MySQL 8 (SQLite in-memory for tests) |
| Authentication | Laravel Sanctum personal access tokens (`Authorization: Bearer …`) |
| Public connector API | Separate scoped tokens (`wa_live_…`) stored as SHA-256 hashes |
| Queue | Laravel queue on the `database` driver (`QUEUE_CONNECTION=database`) |
| Scheduler | `routes/console.php`, run by cron (`schedule:run`) or `schedule:work` |
| Realtime | Laravel Reverb (Pusher protocol), private channels authorised with the Sanctum token |
| Cache / sessions | `database` store by default (`CACHE_STORE=database`, `SESSION_DRIVER=database`) |
| Files | `public` disk under `storage/app/public`, served at `{APP_URL}/storage` |
| Code style | Laravel Pint (`vendor/bin/pint`) |

## Folder structure

```text title="omniconnect-api/"
app/
  Console/Commands/      Scheduled and maintenance commands (Inbox, Campaigns, Bot, Commerce,
                         Shopify, Subscriptions, Landing, Analytics) + DemoAccount
  Enums/Role.php         The ten membership roles
  Events/Domain/         Internal domain events (ContactCreated, InboundMessageReceived, …)
  Events/Realtime/       Broadcast events (conversation.updated, message.created, …)
  Http/Controllers/Api/V1/   One folder per module (Inbox, Campaigns, Bot, Commerce, Connectors,
                         PublicApi, Subscriptions …); CrudController + TagController as the model
  Http/Middleware/       ResolveBusiness, EnsureBusiness, EnsureRole, EnsureEntitlement,
                         connector-token auth, scopes and limits, landing rate limit
  Jobs/                  Queued jobs (campaigns, webhooks, connectors, payments, reports …)
  Listeners/             Reactions to domain events (automation, campaigns, commerce, connectors)
  Mail/                  Invitation, OTP and report e-mails
  Models/                Eloquent models; tenant models extend TenantModel
  Services/              Business logic and every external call (WhatsApp, AI, payments …)
  Support/               ApiResponse, Tenant, Realtime, Phone, Jwt helpers
bootstrap/app.php        Routing (/api/v1), broadcasting, middleware aliases, JSON error rendering
config/                  services.php (all integrations), reverb.php, cors.php, queue.php …
database/migrations/     Real migration files, one per table group
database/seeders/        CoreSeeder (template catalog) + GrowthSeeder (plans, built-in rules,
                         chatbot templates, feature flags)
resources/openapi/       public-connector.json (OpenAPI document of the public API)
routes/api.php           Loads every routes/api/*.php file
routes/api/*.php         One file per feature
routes/channels.php      Private channel authorisation
routes/console.php       Schedule
tests/Feature/           Feature tests (Core and Growth modules)
```

## Conventions

These rules apply everywhere in the codebase. Follow them when you add features so the Customer Platform keeps working unchanged.

| Convention | Rule |
|---|---|
| IDs | UUID (`char(36)`) primary key on every table |
| Naming | `snake_case` for columns and JSON keys; ISO-8601 `created_at` / `updated_at` |
| Tenancy | Every business table has a `business_id` foreign key to `businesses.id` with cascade delete; tenant models apply a global scope on it |
| Responses | Always through `App\Support\ApiResponse` (`success`, `created`, `paginated`, `error`), never hand-written JSON |
| Validation | `$request->validate()` or FormRequests; failures become a `422` envelope automatically |
| Controllers | Thin: validate, call a service, return an `ApiResponse` |
| Services | All business logic and every external HTTP call live in `app/Services/**` |
| Secrets | Only in `.env`, read through `config/*.php` (never `env()` outside config); stored secrets use the `encrypted` cast and `$hidden` |
| External calls | `Http` facade with timeouts; a missing integration returns a clear 4xx/5xx envelope instead of a fatal error |
| Migrations | Never edit a migration that may have run in production; add a new file |

Every response uses one envelope:

```json
{ "success": true, "message": "OK", "data": { } }
```

Lists add a `pagination` object. See [REST API Conventions](doc:api/rest-api) for the full rules.

## How routes are organised

`bootstrap/app.php` mounts `routes/api.php` with the prefix **`/api/v1`**. That file defines `GET /api/v1/health` and then `require`s every file in `routes/api/` in name order, so adding a feature means adding one file:

```php title="routes/api/tags.php (pattern)"
Route::middleware(['auth:sanctum', 'business', 'business.required'])
    ->prefix('tags')->group(function () {
        Route::get('names', [TagController::class, 'names']);
        Route::get('/', [TagController::class, 'index']);
        Route::get('{id}', [TagController::class, 'show'])->whereUuid('id');
        Route::middleware('role:contact_manager,operator')->group(function () {
            Route::post('/', [TagController::class, 'store']);
            Route::patch('{id}', [TagController::class, 'update'])->whereUuid('id');
            Route::delete('{id}', [TagController::class, 'destroy'])->whereUuid('id');
        });
    });
```

- Tenant routes use the middleware stack `auth:sanctum` → `business` → `business.required`, then `role:<roles>` on writes and, where a plan feature is involved, `EnsureEntitlement`.
- Literal paths are declared before `{id}` routes, and IDs are constrained with `->whereUuid('id')`.
- Public routes (auth, OTP, webhooks, the public connector API, short links, landing notifications, plans) skip Sanctum and use their own checks.
- Laravel's own health check answers at `/up`.

The route files in `routes/api/` cover: `2fa`, `account-report-schedules`, `ai`, `analytics_inbox`, `analytics_whatsapp-calls`, `auth`, `backups`, `billing`, `bot`, `broadcasting`, `calling`, `campaign-simulation`, `campaigns`, `chatbot-templates`, `checkout`, `connectors_api`, `connectors_creem`, `connectors_google`, `connectors_hubspot`, `connectors_razorpay`, `connectors_shopify`, `connectors_webhooks`, `contacts`, `conversations`, `dashboard`, `drips`, `feature-flags`, `groups`, `inbox-settings`, `landing-notifications`, `materials`, `message-templates`, `notifications`, `onboarding`, `order-automations`, `orders`, `payments_creem`, `payments_razorpay`, `products`, `public`, `r`, `rules`, `sequences`, `settings_whatsapp-business-account`, `subscriptions`, `tags`, `teams`, `uploads`, `users`, `webhooks` and `whatsapp-flows`.

## Main services

| Folder in `app/Services` | Responsibility |
|---|---|
| `WhatsApp/` | `WhatsAppCloudService` (send text, template, media, interactive, reactions, mark read, media upload/download through the Meta Graph API), `WabaService` (channel, Embedded Signup, profile, catalog), `TemplateService`, `WebhookProcessor` |
| `Inbox/`, `Settings/` | Conversations, outbound messages, message formatting, uploads, business hours; workspace inbox rules (auto-assign, open-chat cap, auto-solve, welcome message) |
| `Calling/` | WhatsApp Business Calling: call state, SDP offer/answer, permission requests |
| `Groups/` | WhatsApp groups, participants, invite links, join requests |
| `Contacts/` | Contacts, imports, segments |
| `Campaigns/` | Audience resolution, dispatching in chunks, stats, drips, tracked links, simulation |
| `Sequences/`, `Rules/`, `Bot/` | Sequences, automation rules (rule engine, built-in rules, unresponsive follow-ups), chatbot engine and builder |
| `WhatsAppFlows/` | Flow JSON builder and Meta Flows client |
| `AI/` | `ClaudeClient` (provider switch Anthropic / OpenAI-compatible), AI agent, copywriter, flow generation, image generation |
| `Commerce/`, `Payments/`, `Shopify/` | Catalog checkout, products and WhatsApp catalog sync, orders (including manual orders), Razorpay and Creem payment requests and reconciliation, Shopify orders and abandoned carts |
| `Connectors/` | Public API tokens, scopes, usage and limits, outgoing webhooks, HubSpot, Google Sheets |
| `Subscriptions/`, `Billing/` | Plans, entitlements and plan limits, Razorpay / Creem / Shopify billing, invoices, Meta charge estimates |
| `Notifications/`, `Landing/` | In-app notifications, Web Push, FCM, APNs; website push notifications |
| `Analytics/`, `Backups/` | Dashboard, inbox and calls analytics, scheduled reports; workspace export/import and chat import |

## Main commands

| Command | Purpose |
|---|---|
| `php artisan serve --port=8000` | Run the API locally |
| `php artisan migrate --seed` | Create the schema and seed plans, template catalog, built-in rules (after an update, `php artisan migrate` adds new migrations) |
| `php artisan queue:work` | Process queued jobs and broadcasts |
| `php artisan schedule:work` | Run the scheduler in the foreground (development) |
| `php artisan reverb:start` | Start the websocket server |
| `php artisan omniconnect:demo-account` | Create or reset the demo workspace |
| `php artisan test` | Run the test suite |

## Further reading

:::cards
- [Architecture, Queues & Scheduler](doc:api/architecture) Request lifecycle, jobs, scheduled commands and external clients.
- [Data Model (MySQL)](doc:api/data-model) The tables grouped by domain.
- [REST API Conventions](doc:api/rest-api) Auth, envelope, pagination, errors and the endpoint index.
- [Security, Tenancy, Roles & Plan Limits](doc:api/security) Tenant isolation, roles, entitlements and hardening.
:::
