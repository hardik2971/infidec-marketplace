---
title: Team, Teams & Roles
description: Invite members to your OmniConnect workspace, give them roles, reset passwords, sign them out, transfer ownership and group members into teams for routing.
---

Every OmniConnect workspace has one **Owner** and any number of members. Each member has one or more **roles**, which decide which parts of the platform they can open. Members can also be grouped into **teams** (for example *Sales* or *Support*) so conversations can be routed to the right people.

Both pages live under **Settings → Workspace**: **Members** (`/settings/team`) and **Teams** (`/settings/teams`). They open for the **Owner** and **Administrator**; only they can invite, edit and remove members or change teams.

![Team members](/docs/omniconnect/images/platform-settings-team.webp "Settings → Members: members with their roles, status and last activity")

## Roles

A member can hold several roles; their access is the sum of them. **Owner** and **Administrator** pass every check, in the platform and in the API.

| Role | Opens | Typical person |
|---|---|---|
| **Owner** | Everything, including billing and transferring ownership. Exactly one per workspace; cannot be assigned, only transferred. | The account holder |
| **Administrator** | Everything except transferring ownership | Business manager |
| **Broadcast manager** | Campaigns and message templates | Marketing |
| **Template manager** | Message templates | Copywriter |
| **Contact manager** | Contacts, segments, attributes and import | Data / CRM admin |
| **Operator** | Team inbox, groups, calls and notifications | Support or sales agent |
| **Developer** | Connectors: API access, API logs, webhooks and integrations | Developer |
| **Dashboard viewer** | Dashboard and analytics | Manager who only reads numbers |
| **Billing manager** | Billing: plan, payment, invoices and billing details | Finance |
| **Automation manager** | Automations (rules, chatbots, drips, sequences, WhatsApp Flows, knowledge base) and commerce | Operations |

Every member, whatever their role, can open their own **Profile**, **Security** and **Notifications** settings. Pages outside a member's roles are hidden from the sidebar and redirect if opened directly; the API refuses the same actions with `403`.

:::tip Least privilege
Give agents only **Operator**. Add **Administrator** only to people who must manage members, the WhatsApp channel or workspace settings.
:::

:::note What happens when someone loses inbox access
If a member's roles change so they no longer include Operator, Administrator or Owner, their assigned conversations are handed back to the bot. The same happens when a member is removed.
:::

## Invite a member

:::steps
### Open Members
Go to **Settings → Members** and click **Invite member**.

### Fill in the form
| Field | What it does |
|---|---|
| **Full name** | Shown in the inbox and on replies |
| **Email** | The sign-in e-mail (required) |
| **Phone** | Optional |
| **Roles** | One or more roles (required). *Administrators can open every part of the workspace.* |

### Send the invitation
Click **Create**. OmniConnect e-mails an invitation with an **Accept invitation** button that opens `/accept-invite?token=…`. The link is valid for **7 days**. The member appears in the list straight away as **Invited** and holds a seat while the invitation is pending.

### The member joins
The invitee opens the link and sees **Join** *your business*, with the e-mail and roles they were invited with.

- **New to OmniConnect:** they enter **Your name** and **Create a password** (at least 8 characters, with a letter and a number), then click **Accept invitation**.
- **Already have an OmniConnect account** with that e-mail: the link is enough. They click **Accept invitation** without a password, and the workspace is added to their account.

Either way they are signed in and land in the workspace.
:::

:::note
Invitation e-mails need working SMTP ([E-mail (SMTP)](doc:providers/email-smtp)). Someone who already has an account with the same e-mail joins this workspace in addition to the ones they belong to and can switch between them. If the e-mail is lost or the link has expired, use **Resend invitation** (below).
:::

## Manage members

The **Members** list shows each member's **Member** (name, e-mail, *(you)* for yourself), **Roles**, **Status** (**Active**, **Invited** or **Disabled**), **Teams** and **Last active**. Search and sort by name. The row menu offers:

| Action | What it does |
|---|---|
| **Edit** | Change the member's name, phone and roles. The Owner's roles cannot be changed. |
| **Resend invitation** | Only for members who are still **Invited**. E-mails a fresh link, valid for another 7 days; the previous link stops working. |
| **Send password reset** | Sets a new temporary password and e-mails it to the member, and signs them out everywhere. Not available for yourself, for pending invitations, for the Owner, or for a member who also belongs to other workspaces (they must reset it themselves). |
| **Disable access** | Signs the member out and blocks them from this workspace until you click **Enable access**. Their account and roles stay. Not available for yourself or the Owner. Enabling someone again takes a seat back. |
| **Sign out everywhere** | Ends all of the member's sessions in this workspace; they must sign in again |
| **Delete** | Removes the member from the workspace: their conversations go back to the bot, they leave all teams and their sessions end. You cannot remove yourself or the Owner. |

:::tip Disable or delete?
Use **Disable access** for someone who is away for a while: switch them back on later with everything intact. Use **Delete** when they have left for good.
:::

## Transfer ownership

Only the current Owner sees **Transfer ownership** at the top of the Members page.

:::steps
### Open the dialog
Click **Transfer ownership**.

### Choose the new owner
Pick a member in **New owner**. It must be an active member who has accepted their invitation.

### Confirm with your password
Enter **Your password** and click **Transfer ownership**.
:::

:::warning
The new Owner gets full control, including billing. You become an **Administrator**. Only the new Owner can transfer it back.
:::

## Teams

**Settings → Teams** groups members so conversations can be assigned to a whole team instead of one person, for example from the inbox, an automation rule, a chatbot step or a **Team assignment** material.

:::steps
### Create a team
Click **New team**, enter a **Team name** and an optional **Description**, and pick the people in **Members** (*Chats routed to this team reach these people.*). Click **Create**.

### Change its members later
Click the team (or **Manage members** in its menu). In the panel, choose someone in **Add a member…** and click **Add**. Remove someone with the remove icon next to their name. **Edit** also lets you change the **Members** list.

### Route conversations to it
Assign conversations to the team from the [Team Inbox](doc:admin/team-inbox), or automatically with [Automation Rules](doc:admin/automation-rules) and [Chatbots](doc:admin/chatbots).
:::

The list shows each team with its description, member avatars and member count. Deleting a team removes it from every conversation it was assigned to; the conversations themselves stay.

### The default team

Every workspace has one team marked **Default**. It is created as **General**, with the Owner as its first member, so conversations routed to the default team always reach someone. Add your agents to it or create more teams. If you delete the default team, the next oldest team becomes the default; it can't be deleted while it is the only team.

## Seats and plan limits

Every active membership holds a seat, including the Owner and pending invitations. The paid plan and the trial include unlimited seats. If a plan with a seat limit is ever configured, inviting beyond it is refused with `403 PLAN_LIMIT_REACHED`. See [Billing, Plans & Limits](doc:admin/billing).

## Related

:::cards
- [Profile & Security (2FA)](doc:admin/security) Turn on two-step verification for every member.
- [Inbox Settings & Materials](doc:admin/inbox-settings) Canned responses, business hours and assignment materials.
- [Team Inbox](doc:admin/team-inbox) Assign and answer conversations.
- [Security, Tenancy, Roles & Plan Limits](doc:api/security) How the API enforces roles.
:::
