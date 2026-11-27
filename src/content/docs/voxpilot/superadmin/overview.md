---
title: Super Admin Overview
description: How the VoxPilot Super Admin console at /admin works, who can use it, the Super Admin and Support roles, the sidebar menu and the platform dashboard KPIs.
---

The **Super Admin console** is where you, the SaaS owner, run the VoxPilot business: customer workspaces (tenants), plans and credit packages, provider keys, the phone number pool, KYC review, plugins, branding, announcements and platform health. It lives in the same web app as the workspace app, at `/admin`.

![Super Admin dashboard](/docs/voxpilot/images/admin-overview.webp "The Super Admin dashboard with KPIs, call volume, plan distribution and queue health")

## Who can open it

Access is controlled by the **platform role** on a user account, not by a workspace role.

| Platform role | Label in the console | What it can do |
|---|---|---|
| `super_admin` | Super Admin (full control) | Everything: create plans, adjust credits, rotate provider keys, approve KYC, toggle plugins, save settings |
| `support` | Platform Support (read-only console) | Views every console page except KYC Review, runs provider health checks, tests banned words and starts read-only support sessions. Pages show a **Read-only (support role)** badge |
| none | – | A normal workspace user. Visiting `/admin` redirects to `/app` |

The first Super Admin is created by `npm run db:seed` from `SEED_SUPERADMIN_EMAIL` and `SEED_SUPERADMIN_PASSWORD`. In production the seed refuses to create one with the demo password `SuperAdmin@123`, so set a strong password first. More admins are promoted from [Users](doc:superadmin/users). See [Super Admin & First Workspace](doc:installation/first-workspace).

:::tip Signing in
Sign in at `/login`. A platform admin without a workspace lands on `/admin` automatically. If your admin account also belongs to a workspace, open the profile menu in the workspace app and choose **Super Admin console**.
:::

## The sidebar

| Group | Menu | Route | Docs |
|---|---|---|---|
| Platform | Overview | `/admin` | This page |
| Customers | Tenants | `/admin/tenants`, `/admin/tenants/:id` | [Tenants](doc:superadmin/tenants) |
| | Users | `/admin/users` | [Users](doc:superadmin/users) |
| | KYC Review | `/admin/kyc` | [KYC Review](doc:superadmin/kyc) |
| Commerce | Plans & Pricing | `/admin/plans` | [Plans & Credit Packages](doc:superadmin/plans-packages) |
| | Credit Packages | `/admin/packages` | [Plans & Credit Packages](doc:superadmin/plans-packages) |
| | Usage & Costs | `/admin/usage` | [Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit) |
| Operations | Providers & Keys | `/admin/providers` | [Providers & API Keys](doc:superadmin/providers), [Payment Gateways](doc:superadmin/payment-gateways) |
| | Phone Inventory | `/admin/numbers` | [Phone Numbers & SIP Trunks](doc:superadmin/numbers-sip) |
| | SIP Trunks | `/admin/sip-trunks` | [Phone Numbers & SIP Trunks](doc:superadmin/numbers-sip) |
| | Calls & Queue | `/admin/queue` | [Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit) |
| | Webhook Monitor | `/admin/webhooks` | [Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit) |
| Governance | Announcements | `/admin/announcements` | [Announcements](doc:superadmin/announcements) |
| | Audit Logs | `/admin/audit` | [Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit) |
| | Plugins | `/admin/plugins` | [Plugins](doc:superadmin/plugins) |
| | Languages | `/admin/translations` | [Branding, SEO & Languages](doc:superadmin/branding-translations) |
| | Platform Settings | `/admin/settings` | [Platform Settings & Storage](doc:superadmin/settings-storage) |

The language switcher at the bottom of the sidebar changes the console language. The API checks the platform role on every `/api/v1/admin/*` request, so hiding a menu is never the only protection.

## The dashboard

**Overview** (`/admin`) is titled **Super Admin Dashboard** and refreshes every 30 seconds.

The header shows status pills for **Twilio**, **ElevenLabs**, **OpenAI** and **Stripe** (`connected`, `unhealthy` or `not configured`), plus **Call simulator on** and **Sandbox payments** badges when those fallbacks are active.

| KPI | What it counts |
|---|---|
| Tenants | All workspaces, with active, trial and "at risk" (suspended or past due) counts |
| Monthly recurring revenue | Active subscriptions; yearly plans count as one twelfth of the yearly price |
| Revenue (30 days) | Paid payments in the last 30 days, with the lifetime total |
| Users | All accounts, with new workspaces in 30 days |
| Calls (30 days) | All calls with the connection rate |
| Billable minutes | Rounded-up minutes, with the estimated provider cost |
| Failed calls | Provider or carrier failures |
| Live calls now | Calls not yet finished, with a link to the live monitor |

Below the KPIs: **Call volume** (attempted and connected per day), **Plan distribution**, **Revenue** per day, **Top tenants** by calls, **Queue health** (pending, running, completed, failed), **Webhooks & providers** and **System** (database driver, Node.js version, API uptime, telephony mode and payments mode).

:::note Demo data
After `npm run db:seed` the console contains demo tenants such as Brightline Solar, Northwind Realty and Cobalt Logistics (suspended), so every screen has something to show. Sign in with `superadmin@voxpilot.test` / `SuperAdmin@123` locally.
:::

## A typical week as the SaaS owner

:::steps
### Check the dashboard
Look at failed calls, the queue health card and the provider pills on [Overview](doc:superadmin/overview).

### Review new customers
Approve pending business verifications in [KYC Review](doc:superadmin/kyc) and look at new tenants in [Tenants](doc:superadmin/tenants).

### Watch margins
Compare credits consumed with provider cost in [Usage & Costs](doc:superadmin/usage-queue-audit#usage-costs).

### Clear the dead-letter queue
Retry or discard failed jobs in [Calls & Queue](doc:superadmin/usage-queue-audit#calls-queue).

### Talk to customers
Send release notes or maintenance windows with [Announcements](doc:superadmin/announcements).
:::

## Next steps

:::cards
- [Tenants (Workspaces)](doc:superadmin/tenants) Suspend workspaces, change plans, adjust credits and open support sessions.
- [Plans & Credit Packages](doc:superadmin/plans-packages) Decide what customers pay and what they get.
- [Providers & API Keys](doc:superadmin/providers) Add Twilio, ElevenLabs, OpenAI and payment keys.
- [Platform Settings & Storage](doc:superadmin/settings-storage) Maintenance mode, sign-up, credit pricing and storage.
:::
