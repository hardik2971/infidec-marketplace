---
title: Super Admin & First Workspace
description: Sign in as the Super Admin on a fresh VoxPilot server, secure the account, review providers, plans and sign-up settings, then create and check the first customer workspace.
---

Your server is running. Two kinds of account now matter: the **Super Admin**, who runs the platform, and the **workspace owners**, who use it. This page sets up both.

## How the first Super Admin is created

You do not run a seed on a production server. Every time the API starts, it checks whether a Super Admin exists and, if not, creates one from `.env`:

| Variable | Set by the Ubuntu script to |
|---|---|
| `SEED_SUPERADMIN_EMAIL` | The third script argument, or the Let's Encrypt e-mail |
| `SEED_SUPERADMIN_PASSWORD` | A random password, printed once at the end of the install |

In production the API **refuses** to create a Super Admin with an empty password or the demo password `SuperAdmin@123`. It logs *"No Super Admin exists…"* instead. Set a strong password in `.env` and run `vpm2 restart all`.

The same start-up check creates the default plans (Starter, Growth, Scale, Enterprise) and credit packages if there are none.

## Secure the Super Admin

:::steps
### Sign in
Open `https://your-domain.com/login` and sign in with the e-mail and password from the install output. A platform user without a workspace lands in the Super Admin console at `/admin`.

### Change the password
Use **Forgot password?** on the sign-in page to set a new password. The reset e-mail needs working SMTP; without SMTP, the reset link is written to the API log (`vpm2 logs voxpilot-api`). If your Super Admin account also belongs to a workspace, you can instead use **Settings → Profile & security → Change password** in the workspace app.

### Remove the password from `.env`
Delete the `SEED_SUPERADMIN_PASSWORD` line from `.env`. It is only used when no Super Admin exists.
:::

To add more platform staff, let them register normally, then open **Super Admin → Users**, click **Manage** on their row and choose a platform role: **Super Admin** (full access) or **Support** (read-only). A reason is required and the change is audited.

## Review the platform before customers arrive

![Super Admin dashboard](/docs/voxpilot/images/admin-overview.webp "Super Admin → Overview with the provider status badges at the top")

| Where | What to check |
|---|---|
| **Overview** | The badges at the top show which providers are connected, and whether the call simulator or sandbox payments are on. |
| **Providers & Keys** | Add Twilio or Plivo, OpenAI, ElevenLabs and a payment gateway, then click **Health check** on each. See [Providers & API Keys](doc:superadmin/providers). |
| **Platform Settings → Sign-up** | Whether self-service registration is open, the **default plan for new workspaces** (`starter`) and the **trial credits on sign-up** (100). |
| **Platform Settings → Credit pricing** | Credits per billable minute (1), phone number rental (50 credits per month) and the minimum reserved minutes per call (2). |
| **Platform Settings → Feature flags** | Workflows, public API, inbound calling, Plivo and knowledge URL ingestion. |
| **Plans & Pricing** and **Credit Packages** | Rename, re-price or hide the default plans and packages. See [Plans & Credit Packages](doc:superadmin/plans-packages). |
| **Platform Settings → Branding** and **Languages** | Your product name, logo and colours, and the interface languages. See [Branding, SEO & Languages](doc:superadmin/branding-translations). |
| **Platform Settings → Email outbox** | That e-mails are really being sent rather than only logged. See [Email (SMTP)](doc:superadmin/email-smtp). |

![Platform settings](/docs/voxpilot/images/admin-settings.webp "Super Admin → Platform Settings: sign-up, feature flags, credit pricing, AI models and limits")

## Create the first workspace

Workspaces are created by **registering**. There is no separate "create tenant" form in the Super Admin console; registrations appear in **Tenants** automatically.

:::steps
### Open the registration page
In a private browser window, open `https://your-domain.com/register` (or click **Start free trial** on the website).

### Fill in the form
Enter the **Full name**, **Company name**, **Work email**, **Password**, **Country** and **Timezone**, accept the terms and click **Create my account**. Use a different e-mail from the Super Admin.

### Verify the e-mail
VoxPilot sends a verification e-mail. With SMTP configured it arrives in the inbox; otherwise the link is in the API log.

### Start in the workspace
You land in the Workspace Platform at `/app` as the workspace **Owner**, with the **Get your AI calling live** checklist on the dashboard. Continue with the [Setup Guide](doc:installation/setup-guide).
:::

![Registration page](/docs/voxpilot/images/public-register.webp "The registration page creates a user and a workspace in one step")

Every new workspace starts with:

| Setting | Value |
|---|---|
| Status | `trial` |
| Plan | The default plan from **Platform Settings → Sign-up** |
| Trial length | The plan's trial days (14 for Starter) |
| Credits | The trial credits from **Platform Settings → Sign-up**, valid for 30 days |
| Compliance and recording settings | Defaults for the chosen country |

A user who is already signed in can create another workspace from **Settings → Workspaces**, or from `/register` when their account has no workspace yet.

## Check the workspace as Super Admin

Back in the Super Admin console, open **Tenants**. The new workspace is listed with its plan and status. Open it to:

- **Adjust credits**, for example to give a pilot customer extra credits;
- change its **Status & plan** (for example move it to another plan, or suspend it);
- start a time-limited **Support session** to see the workspace as its users do. Support sessions are written to the audit log.

![Tenants](/docs/voxpilot/images/admin-tenants.webp "Super Admin → Tenants: every workspace with its plan, status and usage")

See [Tenants (Workspaces)](doc:superadmin/tenants).

:::tip Closing sign-up
For an invite-only platform, turn self-service registration off in **Platform Settings → Sign-up**. The registration page then tells visitors that sign-up is closed, while users who are already signed in can still create a workspace.
:::

**Next:** [Setup Guide (First 10 Steps) →](doc:installation/setup-guide)
