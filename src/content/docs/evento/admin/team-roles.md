---
title: Admin Team & Roles
description: The super-admin page for console staff — role tiles, the team list, inviting staff by email with a one-time setup link, changing or removing roles, and the CLI alternative.
---

**Admin Team & Roles** (`/team`) manages who can use the console and with which role. Only **super admins** see it in the sidebar; other roles who open the URL get the "You don't have access to this section" page. The page is `lib/features/team/team_page.dart`; the backend is `adminListAdmins`, `adminInviteAdmin` and `adminSetRole`, all requiring the Super admin role.

![Admin team](/docs/evento/images/admin-team.webp "Role tiles, team members and recent invitations")

## Roles

The four tiles at the top show how many staff hold each role:

| Role | Tile description |
|---|---|
| Super admin | Everything + admin team & roles |
| Admin | Money, plans, broadcast, config + all moderation |
| Moderator | Reports, posts, chats, orgs, suspensions, events |
| Support | Read-only lookups across the console |

The full permission list is in [Sign-in & Navigation](doc:admin/sign-in-navigation#roles) and, per callable, in [Admin API & Roles](doc:api/admin-api).

## Team members

`adminListAdmins` scans Firebase Authentication for users whose custom claims contain `admin: true` and a valid `role`. The table shows **Member** (name and email), **Role**, **Last sign-in**, **Added**, and a **Change role** button. Your own row has a lock icon: "You can't change your own role."

**Recent invitations** lists the last 30 invitations from `adminInvites`, with role, who invited and when. The one-time setup link is never stored there.

## Invite a team member

:::steps
### Click Invite member
"Invite a team member — Grants console access to an email. If there's no Evento account yet, one is created and you get a one-time password-setup link to share."

### Fill in the form
**Work email** (required), **Name (for new accounts)** and **Role** (Super admin, Admin, Moderator or Support). **Note (optional)** goes to the audit log.

### Click Grant access
`adminInviteAdmin` looks the email up in Firebase Authentication. If there is no account, it creates one with a random password and generates a password-reset link. It then sets the claims `{ admin: true, role }`, stores `adminRole` on the profile if one exists, adds an `adminInvites` record and writes the audit entry `admin.invite`.

### Share the result
- **Account created**: the dialog shows the setup link with "Share this one-time link privately — it lets them set a password. It expires after first use." Use **Copy link**.
- **Access granted**: for an existing account: "They can sign in with their existing Evento password. Changes apply at their next sign-in."
:::

:::warning No email is sent
The console does not email the invitation (the SMTP email in `mail.js` covers attendee emails only). Send the setup link yourself over a private channel. If you lose it, the person can use **Forgot password** in the Evento app with the same email, or you can send a reset from Firebase Console → Authentication.
:::

## Change or remove a role

**Change role** opens "Change role for *name*" with the four roles plus **Remove access** ("Revokes the admin claim"). Pick a different role, enter the reason (for example "Moving to the trust & safety rota") and click **Save role**.

`adminSetRole` updates the custom claims, keeps `users/<uid>.adminRole` in sync and records `admin.set_role` or `admin.revoke` with the old and new role. Removing access keeps the person's Evento account. The change applies at their next sign-in, or within an hour when their ID token refreshes.

The same callable powers **Set role** on the [user profile](doc:admin/users).

## From the command line

Staff can also be managed with the service-account tool in `tools/` (it needs your own service-account key, see [Create the Super Admin](doc:installation/super-admin)):

```bash title="tools/set_admin.js"
node tools/set_admin.js <email> <super_admin|admin|moderator|support>       # grant or change a role
node tools/set_admin.js <email> moderator --create --name "Mia Moderator"   # create the Auth account first
node tools/set_admin.js <email> --revoke                                    # remove console access
node tools/set_admin.js <email> <role> --demo                               # read-only demo account (public demos)
node tools/set_admin.js --list                                              # list staff accounts
```

With `--create`, the password comes from the `EVENTO_ADMIN_PASSWORD` environment variable (default `Evento@2026`, so always set your own). Use the tool for the very first super admin and as a fallback if every super admin is locked out. Its changes are audited too, with the actor `tools/set_admin.js` and the reason "CLI".

:::tip Keep at least two super admins
Nobody can change their own role, so a second super admin is the only way to fix a mistake on the first without the command line.
:::

**Next:** [Audit Log →](doc:admin/audit-log)
