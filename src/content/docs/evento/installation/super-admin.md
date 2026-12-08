---
title: Create the Super Admin
description: Give yourself Super Admin access to the Evento Admin Panel with tools/set_admin.js, then invite the rest of your team with the right roles.
---

The Admin Panel only lets in accounts that carry the **admin custom claim** `{ admin: true, role }`. Nobody has it on a fresh installation, so you create the first **Super Admin** from your computer with `tools/set_admin.js`. After that, everyone else can be invited from inside the console.

## Before you start

- [x] The backend is deployed ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)) and the Admin Panel is live ([Build & Deploy to Hosting](doc:installation/hosting))
- [x] Your service-account key is at `secret/evento-infidec-firebase.json` ([Secrets & Environment](doc:installation/environment-configuration))
- [x] The tools' dependencies are installed (`cd tools && npm install`)

## 1. Create your Super Admin account

Run this from the package root. `--create` creates the Firebase Auth account if it does not exist yet; `--name` sets its display name.

```bash title="Terminal"
EVENTO_ADMIN_PASSWORD='<a-strong-password>' \
  node tools/set_admin.js you@yourcompany.com super_admin --create --name "Your Name"
```

```powershell title="Windows PowerShell"
$env:EVENTO_ADMIN_PASSWORD = "<a-strong-password>"
node tools/set_admin.js you@yourcompany.com super_admin --create --name "Your Name"
```

Output:

```text title="Output"
Created account you@yourcompany.com (<uid>)
you@yourcompany.com is now super_admin
```

:::danger Always set `EVENTO_ADMIN_PASSWORD`
Without it, `--create` gives the account the demo password **`Evento@2026`**, which is printed in this documentation and in the demo panels. A Super Admin with that password can be taken over by anyone. If you already created an account that way, change its password with **Forgot password** right away.
:::

If you already have an Evento app account with that e-mail, leave out `--create`. The script then only adds the role, and you keep your existing password.

## What the script does

`set_admin.js` uses the Admin SDK to:

1. find the account by e-mail (or create it, with `emailVerified: true`, when you pass `--create`);
2. set the custom claims `{ admin: true, role: 'super_admin' }`, keeping any other claims the account has;
3. copy the role to `users/{uid}.adminRole` if the account also has an Evento app profile (used by the Users list filters);
4. write an `adminAudit` entry with the actor `tools/set_admin.js`, the action `admin.set_role` and the before/after role.

## 2. Sign in to the Admin Panel

Open `https://your-admin-site.web.app/sign-in` and sign in. You land on the **Dashboard**, with every module in the sidebar including **Admin Team & Roles**.

:::tip "Access denied" right after a change
Claims are read from the sign-in token. If you were already signed in, click **Check again** on the Access denied page, or sign out and in again. Otherwise the token refreshes by itself within an hour.
:::

![Access denied](/docs/evento/images/admin-no-access.webp "What an account without the right role sees")

## 3. Invite your team

Open **Admin Team & Roles** and click **Invite member**. Fill in **Work email**, **Name (for new accounts)**, the **Role** and an optional **Note**, then confirm.

| If the e-mail… | What happens |
|---|---|
| has no account yet | The `adminInviteAdmin` callable creates one with a random password and shows **Account created** with a one-time **setup link** (a Firebase password-reset link). Click **Copy link** and send it to the person; they choose their own password |
| already has an Evento account | The role is added and the console shows **Access granted**. They sign in with their existing Evento password; the change applies at their next sign-in |

Every invite is stored in `adminInvites` and written to the **Audit Log**. Choose the lowest role that does the job:

| Role | In the console | Typical person |
|---|---|---|
| **Support** | Read-only lookups across the console | Customer support |
| **Moderator** | Reports, posts, chats, orgs, suspensions, events | Trust & safety |
| **Admin** | Money, plans, broadcast, config + all moderation | Operations lead |
| **Super admin** | Everything + admin team & roles | Owner, CTO |

![Admin Team & Roles](/docs/evento/images/admin-team.webp "Team members, roles and recent invitations")

To change someone's role, use **Change role** → **Save role**; to take console access away, use **Remove access** (it revokes the admin claim). You can't change your own role, so keep at least **two** Super Admins. See [Admin Team & Roles](doc:admin/team-roles).

## Managing staff from the command line

`set_admin.js` keeps working after setup, for example if you lock yourself out:

```bash title="Terminal"
node tools/set_admin.js <email> <super_admin|admin|moderator|support>   # grant or change a role
node tools/set_admin.js <email> moderator --create --name "Mia Moderator"  # create the account first
node tools/set_admin.js <email> --revoke                                 # remove console access
node tools/set_admin.js --list                                           # list every staff account
```

`--list` prints each account with the admin claim, its role, uid and `[disabled]` if the account is disabled.

## Optional: the demo staff accounts

The Admin Panel's **Try a demo account** panel lists three staff accounts. Create them only for a demo installation, never on a production platform:

```bash title="Terminal"
node tools/set_admin.js admin.ops@example.com super_admin --create --name "Ops Team" --demo
node tools/set_admin.js demo.moderator@example.com moderator --create --name "Mia Moderator" --demo
node tools/set_admin.js demo.support@example.com support --create --name "Sam Support" --demo
```

`--demo` makes them **read-only demo accounts** (claim `demo: true`): they can open every screen of their role, but every admin callable that changes data refuses them, and the console shows a "Live demo · read-only" banner. Their password is public, so always use `--demo` on a public demo. Remove the flag with `--no-demo`.

Without `EVENTO_ADMIN_PASSWORD` they get the demo password `Evento@2026`, which is what the panel expects. See [Demo Instructions](doc:admin/demo-instructions).

**Next:** [Load the Demo Data →](doc:installation/demo-data)
