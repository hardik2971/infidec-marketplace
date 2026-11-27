---
title: Plugins
description: Switch VoxPilot's eleven built-in feature modules on or off for every workspace, store per-plugin JSON settings, and learn how requirePlugin blocks API routes while a module is off.
---

**Plugins** (`/admin/plugins`) is the registry of VoxPilot's **built-in feature modules**. Switching a module off hides it from every workspace and blocks its API routes. It is how you sell a lean product, roll out a feature gradually or quickly kill a feature that misbehaves.

![Plugins](/docs/voxpilot/images/admin-plugins.webp "Plugin cards with category, version, on/off switch and the tenant features that depend on each module")

:::note No third-party code
Plugins are switches for modules that ship with VoxPilot. Uploading or running third-party code is intentionally not supported.
:::

## The built-in plugins

All plugins are **enabled** on a fresh install.

| Plugin | Key | Category | What workspaces lose when it is off |
|---|---|---|---|
| Flow Builder | `flow_builder` | agents | Flow Builder page, flow agents, flow execution logs |
| Realtime Voice Engines | `realtime_voice` | voice | Realtime engine selection on agents and browser test calls with realtime engines (OpenAI Realtime, ElevenLabs Conversational AI) |
| SIP Trunking | `sip_trunking` | telephony | Tenant SIP trunks and SIP inbound routing |
| Website Voice Widget | `website_widget` | channels | Website Widget page, widget embed script and sessions |
| Forms | `forms` | channels | Forms page, submissions and routing, form steps in flows |
| Google Workspace | `google_workspace` | integrations | Google Calendar two-way sync and Google Sheets sync |
| WhatsApp Messaging | `whatsapp` | channels | WhatsApp inbox, message templates and post-call follow-ups |
| Business Verification (KYC) | `kyc` | compliance | Business Verification page, Verified badge, KYC review queue |
| Public REST API | `rest_api` | developer | API keys, REST API v1 and the API playground |
| PDF Reports | `pdf_reports` | reporting | Call and campaign PDF exports, analytics report downloads |
| Voice Cloning | `voice_cloning` | voice | Cloning a voice on the Voices page and cloned voices in voice pickers |

Each card shows the name, category, version, description, "Tenant features that depend on it", the key and when it was last updated.

## Turn a plugin on or off

:::steps
### Filter the list
Use **All**, **Enabled** or **Disabled**.

### Flip the switch
Disabling asks for confirmation: "Workspaces lose access to: … Data is kept and returns when re-enabled." Enabling says "The feature becomes available to every workspace immediately."

### Wait a moment
"Changes apply platform-wide within ~15 seconds." The API caches the plugin list for 15 seconds.
:::

The change is audited as `admin.plugin_enabled` or `admin.plugin_disabled`. Disabling never deletes data: forms, flows, widgets and so on come back as they were.

## How enforcement works

Hiding a menu is not enough, so the API enforces plugins itself.

- **Sidebar**: the workspace app reads the enabled plugin keys from `/api/v1/public/config` and hides pages such as `/app/flows`, `/app/widgets`, `/app/forms`, `/app/messaging` and `/app/verification` when their plugin is off.
- **`requirePlugin(key)`**: an Express guard in `apps/api/src/services/plugins.ts`. It is mounted on whole routers (Forms, Google, KYC, PDF reports, WhatsApp, website widgets, voice clones and SIP trunk management). While the plugin is off, every request gets **HTTP 403** with code `plugin_disabled` and "This feature is disabled by the platform administrator."
- **Engine checks**: background code calls `isPluginEnabled(key)` and degrades instead of failing. With SIP Trunking off, campaigns dial over the PSTN; with Realtime Voice off, realtime agents fall back to the standard pipeline; form and Google Sheets syncing stop; requests made with an API key are refused while Public REST API is off.

```ts title="apps/api/src/modules/forms.ts"
formsRouter.use(requireTenant, requirePlugin('forms'));
```

:::tip Adding your own module
If you build a new module, add its key to `PLUGIN_KEYS` and `PLUGIN_CATALOG` in `packages/shared/src/platform.ts` and guard its router with `requirePlugin('<key>')`. Its database row is created automatically the first time the restarted API reads the plugin list. To hide its sidebar entry, give the menu item a `plugin` key in `apps/web/src/components/layout/AppLayout.tsx`.
:::

## Plugin configuration (JSON)

Each card has a **Config** button that opens a JSON editor for that module.

- The value must be a JSON object, at most 16 KB.
- It is stored with the plugin and audited as `admin.plugin_configured`.
- "Secrets belong in Providers & Keys, not here."

## Plugins, feature flags and plans

| Control | Where | Scope |
|---|---|---|
| Plugins | This page | A whole module, for every workspace |
| Feature flags | [Platform Settings → Configuration](doc:superadmin/settings-storage#configuration) | Workflows, Public API & API keys, Inbound calling, Plivo, Knowledge URL ingestion |
| Plan limits | [Plans & Credit Packages](doc:superadmin/plans-packages) | Counts per workspace (agents, campaigns, concurrent calls…) |

Plugins are platform-wide: you cannot enable a plugin for one plan only.

## Related

- [Super Admin Overview](doc:superadmin/overview)
- [Flow Builder](doc:admin/flow-builder), [Forms](doc:admin/forms), [Website Voice Widget](doc:admin/website-widget), [WhatsApp Messaging](doc:admin/whatsapp)
- [Security & Multi-Tenancy](doc:api/security)
