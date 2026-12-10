---
title: Testing & Quality
description: Run the OmniConnect checks: the Laravel feature test suite, what it covers, its hermetic environment, and lint and build checks for both Next.js apps.
---

OmniConnect ships with an automated test suite for the API and lint and build checks for the Customer Platform and the Marketing Website. Run them after any customisation and before every deployment.

| Check | Where | Command |
|---|---|---|
| API tests | `omniconnect-api/` | `php artisan test` |
| API code style | `omniconnect-api/` | `vendor/bin/pint --test` |
| Platform lint | `omniconnect-front/` | `npm run lint` |
| Platform build (includes the TypeScript check) | `omniconnect-front/` | `npm run build` |
| Website lint, types, build | `omniconnect-website/` | `npm run lint`, `npm run typecheck`, `npm run build` |

## API tests

```bash title="Terminal"
cd omniconnect-api
composer install
php artisan test
```

The suite uses PHPUnit through Laravel's test runner: **260 tests in 50 files**, almost all of them feature tests that call the real HTTP endpoints. Useful variations:

```bash title="Terminal"
php artisan test --filter=PublicApiTest          # one class
php artisan test tests/Feature/Growth/Connectors # one folder
php artisan test --stop-on-failure               # stop at the first failure
```

### Hermetic by design

The suite never touches your real database, mail server, queue or providers. `phpunit.xml` pins the environment:

| Variable | Test value | Why |
|---|---|---|
| `APP_ENV` | `testing` | Test mode |
| `DB_CONNECTION`, `DB_DATABASE` | `sqlite`, `:memory:` | A fresh in-memory database for each test (`RefreshDatabase` runs every migration) |
| `QUEUE_CONNECTION` | `sync` | Jobs run immediately inside the test |
| `BROADCAST_CONNECTION` | `null` | No Reverb server needed |
| `MAIL_MAILER` | `array` | Mails are captured, never sent |
| `CACHE_STORE`, `SESSION_DRIVER` | `array` | In-memory |
| `BCRYPT_ROUNDS` | `4` | Fast password hashing |
| `AI_PROVIDER`, `OPENAI_BASE_URL`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | empty | See below |

External APIs (Meta Graph, Razorpay, Creem, Shopify, HubSpot, Google, FCM, APNs, AI providers) are replaced with `Http::fake()` responses or stub services, so no keys are needed and nothing is sent.

:::note Why the AI variables are blanked
The AI client picks its provider from `AI_PROVIDER` and whichever key is set. Without the blank values in `phpunit.xml`, an `OPENAI_API_KEY` or `AI_PROVIDER` in your own `.env` would leak into the tests and change which provider they expect. The AI tests set the keys they need themselves with `config([...])`, so keep these four lines when you edit `phpunit.xml`.
:::

You only need PHP 8.2+ with the `pdo_sqlite` extension to run the suite; MySQL is not required.

### What is covered

Tests live in `tests/Feature/Core` (inbox and messaging core) and `tests/Feature/Growth` (growth, commerce and platform modules), with shared base classes `CoreTestCase` and `GrowthTestCase`.

| Area | Test files | Examples |
|---|---|---|
| Auth and members | `AuthInvitationTest`, `AuthFlowsTest`, `TwoFactorRecoveryAndProfileTest`, `OnboardingTest` | Invite and accept, owner role protection, social sign-in when not configured, login keys, account selection and 2FA aliases; forgot password, the sign-up e-mail code (on and off), the `ai_enabled` flag, invitation links, resend and existing or disabled accounts; 2FA recovery codes at sign-in and to turn 2FA off, admin-only code management, every role editing its own profile; completing onboarding |
| Realtime | `BroadcastAuthTest` | `/broadcasting/auth` requires a token, own user and business channels allowed, foreign channels rejected |
| Inbox and contacts | `ConversationMessagingTest`, `ContactsTest`, `EngagementContractTest` | Webhook verify handshake and bad signature, inbound message, reply and status flow, refusal outside the 24-hour window and when not connected, template status updates; contact CRUD, import and export, segment preview; the contact form, dropdown-only attribute options, segment operators, import checks and the row cap, blocking a number, template drafts submitted later, a new chat with a template, reactions, calls list search |
| Calling | `CallingSdpTest`, `CallAvailabilityTest` | Inbound offer and browser answer, decline, outbound offer and Meta answer, permission request, failures, role and tenant scope, oversized SDP left out of the broadcast; call settings and ringing only available members |
| Push | `MobilePushTest` | FCM with a service account, silent call pushes, APNs over HTTP, unconfigured transports skipped |
| WhatsApp Flows | `WhatsAppFlowTest` | Create, publish, sync, delete, role checks |
| AI | `AiProviderTest`, `AiTest`, `AiKnowledgeBaseTest`, `AiReplyLimitTest` | Provider switch (OpenAI-only key, explicit provider, OpenAI-compatible base URL), copywriter, unconfigured AI, compliance check, flow generation, knowledge and suggested replies; `/ai/status`, knowledge base screens, the agent answering from active entries only; the monthly AI reply limit |
| Automation and chatbots | `RuleEngineTest`, `BotEngineTest`, `BotFlowApiTest`, `AutomationContractTest`, `BotBuilderContractTest`, `BotCatalogGraphShapeTest` | Keyword rules, monthly trigger limit, built-in rules, AI agent mode, unresponsive follow-ups; chatbot buttons, fallback, conditions, time delays resumed by the scheduler, webhook nodes; flow graph save, duplicate and import; every rule trigger and action, Google Sheet rows from a rule or a bot step, drips and sequences (enrol, pause); new chatbots as drafts, the go-live check, templates and AI flows imported as drafts, per-option branches |
| Campaigns | `CampaignDispatchTest`, `TrackedLinkAndSequenceTest`, `CampaignWizardContractTest`, `CampaignAutoRetryTest` | Chunked sending, status sync to recipients, scheduled dispatch and role gate, drips stopped on reply; tracked link clicks, sequences, campaign simulation; every audience type, send now, schedule, unschedule and the list tabs; automatic retries of temporary failures |
| Commerce | `CommerceTest`, `ShopifyIntegrationTest`, `CommerceFrontContractTest` | Products, order status messages, Razorpay payment requests and signed webhooks, catalog orders; Shopify HMAC webhooks, replay protection, abandoned carts, GDPR compliance, OAuth claim, add-on gating; sale price, stock and store currency, catalog sync, manual orders, payment requests sent in chat, the Creem connect form, storefront links and QR, the `/pay/complete` return |
| Connectors | `ConnectorApiTokenTest`, `PublicApiTest`, `ConnectorWebhookTest`, `GoogleSheetsTest`, `HubspotTest`, `ConnectorDashboardContractTest`, `ConnectorIpAllowListTest` | Token hashing and prefix, scopes, revocation; public API auth errors, scopes, tenant isolation, rate limit and monthly quota, inactive subscription; signed outgoing webhooks; Google OAuth and token refresh; HubSpot signatures and sync; the token list and logs, webhook names, secrets and test deliveries; IP allow-lists on API tokens |
| Billing and limits | `SubscriptionsTest`, `PlanLimitsTest`, `FeatureFlagsAndLandingTest`, `BillingScreensContractTest`, `CreemBillingTest` | Trial and expired access, entitlement middleware, Razorpay subscription webhooks and signatures; seat, campaign, contact, segment and knowledge base limits; feature flags and website push; plans with prices, cycles and currencies, plan switches at period end without proration, dated payments; Creem subscription checkout and webhooks |
| Settings, analytics and backups | `DashboardTest`, `InboxAnalyticsTest`, `WhatsAppCallsAnalyticsTest`, `ReportSchedulesTest`, `BackupTest`, `SettingsAnalyticsContractTest`, `SettingsPagesContractTest` | Dashboard, inbox and call metrics, CSV export, role checks, scheduled reports mailed once; backup export and import, chat import, admin-only access; report send times, business-hours time zones, the default team with its owner, inbox rules (auto-assign, open-chat cap, auto-solve, signed replies), notification preferences, materials, member edits and resends |

### Writing new tests

Extend one of the base classes. `CoreTestCase` fakes the Meta Graph API, and its `createTenant()` creates a business, a member with the given roles and a Sanctum token; `api()` sends requests with that token. `GrowthTestCase` offers `createTenant()`, `authHeaders()`, `inTenant()`, factories such as `makeContact()` and `makeTemplate()`, and `fakeCore()` to stub WhatsApp sending, AI and notifications.

```php title="tests/Feature/Core/MyFeatureTest.php"
public function test_tags_are_tenant_scoped(): void
{
    $this->createTenant();

    $this->api()->postJson('/api/v1/tags', ['name' => 'VIP'])
        ->assertCreated()
        ->assertJsonPath('success', true)
        ->assertJsonPath('data.name', 'VIP');
}
```

Always add a test for the role gate and for tenant isolation when you add an endpoint.

## Code style

The API uses Laravel Pint:

```bash title="Terminal"
vendor/bin/pint --test   # report only
vendor/bin/pint          # fix
```

## Next.js apps

Both apps use ESLint and TypeScript in strict mode. `next build` fails on type errors, so a successful build is also the type check.

```bash title="Terminal"
cd omniconnect-front
npm ci
npm run lint
npm run build

cd ../omniconnect-website
npm ci
npm run lint
npm run typecheck
npm run build
```

:::tip Build with production values
`NEXT_PUBLIC_*` values are baked into the build. Build with the same `.env.production.local` you deploy, and delete `.next` after changing any `NEXT_PUBLIC_*` value. See [Deploy the Platform & Website](doc:installation/frontend-hosting).
:::

## Before every release

:::steps
### Run the API suite
`php artisan test` must be green, and `vendor/bin/pint --test` clean.

### Lint and build both apps
`npm run lint` and `npm run build` in `omniconnect-front` and `omniconnect-website`.

### Migrate a copy first
Run `php artisan migrate` against a copy of the production database to catch migration problems before they reach live data.

### Smoke test the deployment
After deploying, open `GET /api/v1/health`, sign in to the Customer Platform, open the inbox and check that a test message or notification arrives live (queue worker and Reverb running).
:::

## Related

:::cards
- [Backend Overview](doc:api/overview) Folder structure and conventions.
- [Localhost Setup](doc:installation/localhost-setup) Run everything locally.
- [Updates, Backups & Monitoring](doc:installation/backups) Deploy updates safely.
- [Troubleshooting](doc:installation/troubleshooting) Fix common problems.
:::
