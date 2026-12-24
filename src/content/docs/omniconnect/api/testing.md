---
title: Testing & Quality
description: Run the OmniConnect checks: the Laravel test suite, what it covers, its hermetic environment, and lint, type and build checks for both Next.js apps.
---

OmniConnect ships with an automated test suite for the API and lint and build checks for the Customer Platform and the Marketing Website. Run them after any customisation and before every deployment.

| Check | Where | Command |
|---|---|---|
| API tests | `api/` | `php artisan test` |
| API code style | `api/` | `vendor/bin/pint --test` |
| Platform lint | `platform/` | `npm run lint` |
| Platform build (includes the TypeScript check) | `platform/` | `npm run build` |
| Website lint, types, build | `website/` | `npm run lint`, `npm run typecheck`, `npm run build` |

## API tests

```bash title="Terminal"
cd api
composer install
php artisan test
```

The suite uses PHPUnit through Laravel's test runner: **739 tests in 102 files**, almost all of them feature tests that call the real HTTP endpoints (some test methods run once per data set, for example the role-gate table). Useful variations:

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

External APIs (Meta Graph, Telegram, Twilio, Exotel, IMAP and SMTP mailboxes, Razorpay, Creem, Shopify, WooCommerce, HubSpot, Salesforce, Zoho, Google, FCM, APNs, AI providers) are replaced with `Http::fake()` responses or stub services, so no keys are needed and nothing is sent. Tests that depend on push keys set or clear them themselves, so the suite gives the same result whether or not your own `.env` has push keys.

:::note Why the AI variables are blanked
The AI client picks its provider from `AI_PROVIDER` and whichever key is set. Without the blank values in `phpunit.xml`, an `OPENAI_API_KEY` or `AI_PROVIDER` in your own `.env` would leak into the tests and change which provider they expect. The AI tests set the keys they need themselves with `config([...])`, so keep these four lines when you edit `phpunit.xml`.
:::

You only need PHP 8.2+ with the `pdo_sqlite` extension to run the suite; MySQL is not required.

### What is covered

Tests live in `tests/Feature/Auth`, `tests/Feature/Core` (inbox, messaging, channels and calls), `tests/Feature/Growth` (growth, commerce and platform modules, in sub-folders by area) and `tests/Unit`, with shared base classes `CoreTestCase` and `GrowthTestCase`.

| Folder | Example test files | What they check |
|---|---|---|
| `Feature/Auth`, `Feature/Core` (accounts) | `UnauthenticatedResponseTest`, `AuthFlowsTest`, `AuthInvitationTest`, `ChangeEmailTest`, `TwoFactorRecoveryAndProfileTest`, `OnboardingTest`, `RoleGatesTest` | JSON `401` without a token, sign-in, social sign-in, sign-up e-mail code, forgot password, invitations, e-mail change, 2FA recovery codes, onboarding, and a table of role gates for every module |
| `Feature/Core` (inbox and channels) | `ConversationMessagingTest`, `ContactsTest`, `EngagementContractTest`, `ChannelsTest`, `WebChatAndDeletedChatsTest`, `LeadsFormsAndRepliesTest`, `BroadcastAuthTest`, `MobilePushTest`, `WhatsAppFlowTest` | Webhook verify and signature, inbound and outbound messages, the 24-hour window, contacts and import, Telegram, SMS, Messenger and Instagram channels, website chat and deleted chats, ad leads, channel auth for Reverb, FCM and APNs push, WhatsApp Flows |
| `Feature/Core` (calls and demo) | `CallingSdpTest`, `CallAvailabilityTest`, `CallRecordingTest`, `PhoneTest`, `DemoDataTest`, `AiProviderTest` | WhatsApp call offers and answers, who is rung, call recordings, phone lines and calls, the `omniconnect:demo-data` command (fills only an empty workspace, `--reset` refreshes only a workspace it filled), the AI provider switch |
| `Growth/AI`, `Growth/Automation`, `Growth/Bot` | `AiProvidersTest`, `CopilotActionsTest`, `AiChatbotsTest`, `AiKnowledgeBaseTest`, `AiReplyLimitTest`, `RuleEngineTest`, `FormBuilderTest`, `BotEngineTest`, `BotFlowApiTest`, `BotBuilderToolsTest`, `InboundRepliesTest` | Workspace AI keys and spending limits, copilot actions confirmed or cancelled, AI agents and knowledge sources, the monthly AI reply limit, automation rules, the chatbot engine, builder and go-live check |
| `Growth/Campaigns` | `CampaignDispatchTest`, `CampaignWizardContractTest`, `CampaignAutoRetryTest`, `MultiChannelCampaignTest`, `WrittenCampaignTest`, `CarouselTemplateTest`, `TrackedLinkAndSequenceTest`, `AdsAndSocialPostsTest`, `AdGoalsTest` | Chunked sending, scheduling, automatic retries, campaigns on several channels with fallback, SMS and e-mail campaigns, carousel templates, tracked links and sequences, Meta ads and social posts |
| `Growth/Channels` | `EmailChannelTest`, `EmailFixesTest`, `ExotelSmsTest` | The e-mail channel (IMAP and SMTP), Exotel SMS |
| `Growth/Commerce`, `Growth/Shopify` | `CommerceTest`, `CommerceFrontContractTest`, `DiscountCodesTest`, `WooCommerceTest`, `ShopifyIntegrationTest`, `ShopifyOrdersMediumTest` | Products, orders, checkout, payment links and signed webhooks, discount codes, WooCommerce, Shopify webhooks, abandoned carts and GDPR endpoints |
| `Growth/Connectors` | `PublicApiTest`, `ConnectorApiTokenTest`, `ConnectorIpAllowListTest`, `ConnectorWebhookTest`, `ConnectedAccountsTest`, `CrmFieldMappingTest`, `GoogleSheetsTest`, `HubspotTest`, `StaffCalendarTest` | Public API tokens, scopes, quotas and IP allow-lists, signed outgoing webhooks, Meta, Google Calendar, Salesforce and Zoho accounts, CRM field mapping, Google Sheets, HubSpot |
| `Growth/Crm`, `Growth/Phone` | `PipelineTest`, `SchedulingTest`, `WorkspaceToolsTest`, `VoiceFlowTest` | Pipelines and deals, booking links and appointments, contact notes and activity, support tickets and the support desk, workspace settings, voice bots and voice flows |
| `Growth/Billing`, `Growth/Subscriptions`, `Growth` | `SubscriptionsTest`, `CreemBillingTest`, `BillingScreensContractTest`, `FeatureFlagsAndLandingTest`, `PlanTiersTest`, `PlanLimitsTest` | Trial and expired access, Razorpay and Creem subscriptions, invoices, the three plan tiers (prices from config, unpriced tiers not sold, upgrades and refused downgrades), plan limits, feature flags and website push |
| `Growth/Analytics`, `Growth/Settings` | `DashboardTest`, `InboxAnalyticsTest`, `WhatsAppCallsAnalyticsTest`, `ReportSchedulesTest`, `BackupTest`, `SettingsPagesContractTest`, `CopilotAndWorkspacesTest` | Dashboard and analytics, scheduled reports, backups and chat import, settings pages, the AI copilot (answers limited to the member's roles) and extra workspaces |
| `Growth` (cross-module) | `ChannelAccessTest`, `ChannelAccessLeaksTest`, `CommentToDmTest`, `InboxBillingUnsubscribeTest` and others | Teammates limited to some channels never see other chats (lists, threads, realtime, calls), Comment to DM, e-mail unsubscribe with fallback to the next channel, invoice PDFs |
| `Unit` | `EnvExampleDefaultsTest` | Fails if a key left empty in `.env.example` would override a default in `config/*.php` (an empty value in `.env` reaches `env()` as `''`, not as missing) |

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

Always add a test for the role gate and for tenant isolation when you add an endpoint. When you add a config key with a default, read it as `env('KEY') ?: 'default'` if `.env.example` leaves it empty; `EnvExampleDefaultsTest` reminds you.

## Code style

The API uses Laravel Pint:

```bash title="Terminal"
vendor/bin/pint --test   # report only
vendor/bin/pint          # fix
```

## Next.js apps

Both apps use ESLint and TypeScript in strict mode. `next build` fails on type errors, so a successful build is also the type check.

```bash title="Terminal"
cd platform
npm ci
npm run lint
npm run build

cd ../website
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
`npm run lint` and `npm run build` in `platform/` and `website/`.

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
