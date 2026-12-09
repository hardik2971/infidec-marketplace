---
title: Team, Roles & Permissions
description: Invite teammates, assign one of seven built-in roles, create custom roles, adjust individual members with permission overrides, and see exactly what each permission allows.
---

Every workspace has its own team. **Team** (`/app/team`, under **Configure**) lists the members, pending invitations and the roles. The same roles editor is available in **Settings → Roles & permissions**. Permissions are checked by the API on every request; the web app and the mobile app only hide controls you cannot use.

![Team](/docs/voxpilot/images/platform-team.webp "Team: members with their roles, pending invitations and the roles panel")

## Invite a teammate

:::steps
### Open the invite window
Click **Invite teammate** (needs `members.manage`).

### Enter the e-mail and role
Type the **Email address** and pick a role. Each built-in role shows its description; custom roles carry a **Custom** badge.

### Send
Click **Send invitation**. The invitee gets an e-mail with a secure link, and the window shows the link so you can also share it directly.
:::

- Invitations expire after **7 days**. Pending ones are listed under **Pending invitations**, where you can **Revoke** them.
- E-mails are only delivered when SMTP is configured by the platform administrator ([Email (SMTP)](doc:superadmin/email-smtp)). Without SMTP, copy the link from the window.
- Each member, and each open invitation, counts toward the plan's **team members** limit (see [Seats](#seats)).
- Nobody can be invited as Owner. Only an owner can make an existing member an owner.

## Manage members

The **Members** table shows each member's role, status, join date and last activity.

- **Change a role** with the drop-down in the **Role** column. Owner roles can only be changed by owners.
- **Adjust permissions** (sliders icon) opens the per-member overrides (below). It needs `roles.manage`.
- **Remove** (person-minus icon) takes access away immediately. Past activity, calls and audit history are kept. A deactivated member can be reactivated.
- A workspace must keep at least one active owner, so the last owner cannot be demoted or removed.

## Seats

Each plan has a **team members** limit, set by the platform administrator in [Plans & Packages](doc:superadmin/plans-packages) (`-1` = unlimited). Under **Members** the Team page shows the usage, for example *“4 of 10 seats used · 2 held by open invitations”*. The same line appears on the mobile app's **Team** screen.

The API enforces the limit; the buttons only reflect it:

| Action | Rule |
|---|---|
| **Send an invitation** | Active members **plus open invitations** must stay within the limit. Re-sending to the same e-mail does not use another seat. |
| **Accept an invitation** | Checked again when the invitee accepts. If the seats filled up meanwhile, they see *Your … plan allows N team members* and **no account is created**. Several people accepting at once can never exceed the plan. |
| **Reactivate a member** | Needs a free seat (open invitations count). |
| **Revoke an invitation** | Frees its seat immediately. |

When no seat is free, **Invite teammate** and **Reactivate** are disabled and a note suggests revoking an unused invitation or upgrading.

:::warning Over the seat limit
If the workspace has more active members than its plan allows (after the platform moved it to a smaller plan), **nobody loses access**. An amber notice explains how many members to remove, and you cannot invite or reactivate anyone until the workspace is within the plan or you upgrade ([Billing, Plans & Credits](doc:admin/billing-credits#plan-changes-and-team-seats)).
:::

## Built-in roles

The seven built-in (system) roles are read-only. Click **View** on a role to see its permissions.

| Role | Key | Purpose |
|---|---|---|
| **Owner** | `owner` | Full control of the workspace, billing, users and integrations |
| **Admin** | `admin` | Manage users, agents, contacts, campaigns and knowledge bases |
| **Campaign Manager** | `campaign_manager` | Manage contacts, campaigns, schedules, leads and reports |
| **Agent Builder** | `agent_builder` | Create and edit agents, prompts, voices and knowledge bases |
| **Analyst** | `analyst` | Read dashboards, calls, transcripts and reports |
| **Billing Manager** | `billing_manager` | View plans, usage, invoices and payment status |
| **Read-only** | `readonly` | Read dashboards, agents and campaigns |

### Permission matrix

O = Owner, A = Admin, CM = Campaign Manager, AB = Agent Builder, An = Analyst, BM = Billing Manager, RO = Read-only.

| Permission | O | A | CM | AB | An | BM | RO |
|---|---|---|---|---|---|---|---|
| `dashboard.view` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `tenant.manage` | ✓ | ✓ |  |  |  |  |  |
| `members.view` | ✓ | ✓ | ✓ |  |  | ✓ |  |
| `members.manage` | ✓ | ✓ |  |  |  |  |  |
| `billing.view` | ✓ | ✓ |  |  |  | ✓ |  |
| `billing.manage` | ✓ |  |  |  |  | ✓ |  |
| `agents.view` | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ |
| `agents.manage` | ✓ | ✓ |  | ✓ |  |  |  |
| `knowledge.view` | ✓ | ✓ | ✓ | ✓ |  |  |  |
| `knowledge.manage` | ✓ | ✓ |  | ✓ |  |  |  |
| `contacts.view` | ✓ | ✓ | ✓ |  | ✓ |  |  |
| `contacts.manage` | ✓ | ✓ | ✓ |  |  |  |  |
| `contacts.export` | ✓ | ✓ | ✓ |  |  |  |  |
| `leads.view` | ✓ | ✓ | ✓ |  | ✓ |  |  |
| `leads.manage` | ✓ | ✓ | ✓ |  |  |  |  |
| `campaigns.view` | ✓ | ✓ | ✓ |  | ✓ |  | ✓ |
| `campaigns.manage` | ✓ | ✓ | ✓ |  |  |  |  |
| `calls.view` | ✓ | ✓ | ✓ | ✓ | ✓ |  |  |
| `calls.transcripts` | ✓ | ✓ | ✓ | ✓ | ✓ |  |  |
| `calls.recordings` | ✓ | ✓ | ✓ |  |  |  |  |
| `calls.export` | ✓ | ✓ | ✓ |  |  |  |  |
| `analytics.view` | ✓ | ✓ | ✓ |  | ✓ |  | ✓ |
| `numbers.view` | ✓ | ✓ | ✓ | ✓ |  |  |  |
| `numbers.manage` | ✓ | ✓ |  |  |  |  |  |
| `integrations.view` | ✓ | ✓ |  |  |  |  |  |
| `integrations.manage` | ✓ | ✓ |  |  |  |  |  |
| `workflows.manage` | ✓ | ✓ |  |  |  |  |  |
| `compliance.manage` | ✓ | ✓ |  |  |  |  |  |
| `audit.view` | ✓ | ✓ |  |  |  |  |  |
| `forms.view` | ✓ | ✓ | ✓ | ✓ | ✓ |  |  |
| `forms.manage` | ✓ | ✓ | ✓ | ✓ |  |  |  |
| `messaging.view` | ✓ | ✓ | ✓ |  | ✓ |  |  |
| `messaging.send` | ✓ | ✓ | ✓ |  |  |  |  |
| `widgets.manage` | ✓ | ✓ |  | ✓ |  |  |  |
| `roles.manage` | ✓ |  |  |  |  |  |  |
| `voices.clone` | ✓ | ✓ |  | ✓ |  |  |  |

Admins have every permission except `billing.manage` and `roles.manage`.

### What the permissions allow

| Group | Permissions |
|---|---|
| Workspace | `dashboard.view` see the dashboard and onboarding checklist; `tenant.manage` edit workspace name, time zone, locale, settings and storage |
| Team & access | `members.view` see members, roles and invitations; `members.manage` invite, remove and change roles; `roles.manage` create custom roles and adjust members; `audit.view` read the audit log |
| Agents & knowledge | `agents.view` / `agents.manage` AI agents and flows; `knowledge.view` / `knowledge.manage` knowledge bases; `voices.clone` create cloned voices (consent attestation required) |
| Contacts & leads | `contacts.view` contacts, lists and the do-not-call list; `contacts.manage` create, import, edit and delete; `contacts.export` download CSV; `leads.view` / `leads.manage` pipeline, appointments and tasks |
| Campaigns | `campaigns.view` campaigns and live status; `campaigns.manage` create, launch, pause and cancel campaigns, place test calls |
| Calls | `calls.view` the call log; `calls.transcripts` transcripts, summaries and AI insights; `calls.recordings` play and download recordings; `calls.export` download CSV |
| Analytics | `analytics.view` analytics and reports |
| Phone numbers | `numbers.view` see numbers and verification; `numbers.manage` buy, release and configure numbers |
| Messaging & forms | `messaging.view` / `messaging.send` WhatsApp conversations and templates; `forms.view` / `forms.manage` forms and submissions |
| Integrations | `integrations.view` / `integrations.manage` providers, webhooks and API keys; `workflows.manage` automation workflows; `widgets.manage` website voice widgets |
| Compliance | `compliance.manage` consent, calling hours, recording policy and business verification |
| Billing | `billing.view` plan, usage, credits and invoices; `billing.manage` change plan and buy credits |

## Custom roles

Workspaces can add up to **50 custom roles** with any mix of permissions. Managing them needs `roles.manage`; owners always have it, and it can be granted to others.

:::steps
### Create the role
In the **Roles & permissions** panel click **New role**.

### Name it and pick a template
Enter a **Role name** and optional **Description**. **Start from** copies the permissions of a built-in role, another custom role or a **Blank role**.

### Choose the permissions
Tick the permissions, grouped as in the table above. **Select all I can grant** and **Clear** help with bulk changes. Click **Create role**.
:::

Custom roles can be edited, duplicated and deleted from their row. Changes apply immediately to everyone with the role. When you delete a role that is in use, you choose the role its members and pending invitations move to.

## Per-member overrides

**Adjust permissions** on a member fine-tunes one person without creating a role:

- **Effective permissions = role + granted − revoked.**
- Each permission shows a tag: **From role**, **Granted** or **Revoked**. The counters show how many come from the role and how many are granted or revoked.
- **Reset to role** removes all overrides; **Save overrides** applies them immediately.
- Members with overrides show a **+granted / −revoked** badge next to their role.

## Safety rules

- **No privilege escalation**: you can only grant permissions you hold yourself.
- **Owner-only powers** (billing ownership, deleting the workspace and transferring ownership) always stay with owners. They cannot be put into a custom role or granted.
- Overrides never apply to owners; owners always have every permission.
- You cannot remove `roles.manage` from yourself, so you cannot lock yourself out.
- Every change is recorded in the audit log ([Settings → Audit log](doc:admin/settings#audit-log)).

:::tip Demo team
The demo workspace has an admin, a campaign manager and an analyst (password `Demo@1234`). Sign in as each to see how the menus change. See [Demo Instructions](doc:admin/demo-instructions).
:::

## Related

- [Workspace Settings & Storage](doc:admin/settings)
- [Security & Multi-Tenancy](doc:api/security)
- [Users (Super Admin)](doc:superadmin/users)
