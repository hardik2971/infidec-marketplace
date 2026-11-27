---
title: Users
description: Look up any VoxPilot account, see its workspace memberships, disable sign-in and promote staff to the Super Admin or read-only Platform Support role.
---

**Users** (`/admin/users`) lists every account on the platform, across all workspaces. Use it to answer "who is this person and which workspaces are they in?", to disable an account and to give your own staff access to the Super Admin console.

![Users](/docs/voxpilot/images/admin-users.webp "All accounts with platform role, status, e-mail verification and workspace memberships")

## The list

Search by **name or e-mail**. The list shows 25 users per page, newest first.

| Column | Shows |
|---|---|
| User | Name and e-mail |
| Platform role | **Super Admin** or **Support** badge, or a dash for normal users |
| Status | `active` or `disabled` |
| Email | **Verified** or **Unverified** |
| Workspaces | One chip per membership, "<workspace> · <role>". Click a chip to open that tenant |
| Last login, Joined | Relative last sign-in and creation date |

Users and workspaces are separate: one person can belong to several workspaces with a different role in each. Workspace roles (owner, admin, campaign manager, agent builder, analyst, billing manager, read-only and custom roles) are managed by the customer in [Team, Roles & Permissions](doc:admin/team-roles). This page manages the **account** and the **platform role** only.

## Manage a user

Super Admins see a **Manage** button on every row except their own (marked **You**).

:::steps
### Click Manage
The dialog shows the user's name and e-mail.

### Set the account status
**Active** or **Disabled**. "Disabled users cannot sign in; their history is preserved."

### Set the platform role
- **None (tenant user)**: a normal customer account.
- **Platform Support (read-only console)**: can open `/admin` and view almost everything, but cannot change anything.
- **Super Admin (full control)**: every action in the console.

### Enter a reason and Save
A reason of at least 3 characters is required. The change is recorded as `admin.user_updated` in the audit log together with the reason.
:::

:::warning You cannot change yourself
The API refuses changes to your own account ("You cannot change your own account here"). This stops you from locking yourself out. Ask another Super Admin, or keep at least two Super Admin accounts.
:::

## What Support staff can and cannot do

| Action | Super Admin | Support |
|---|---|---|
| View tenants, users, plans, packages, usage, queue, webhooks, audit logs, settings | Yes | Yes |
| Start a read-only support session | Yes | Yes |
| Run a provider health **Check** | Yes | Yes |
| Test text against banned words | Yes | Yes |
| Open **KYC Review** | Yes | No |
| Change statuses, plans, credits, keys, plugins, settings, translations | Yes | No |

Support pages show a **Read-only (support role)** badge instead of action buttons.

## Disabling a customer

Disabling a user only stops that person from signing in. To stop a whole business, suspend its workspace instead from [Tenants](doc:superadmin/tenants#suspend-reactivate-or-change-the-plan): that also pauses its running campaigns.

## Related

- [Super Admin Overview](doc:superadmin/overview)
- [Tenants (Workspaces)](doc:superadmin/tenants)
- [Security & Multi-Tenancy](doc:api/security)
