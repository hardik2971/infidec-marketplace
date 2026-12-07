---
title: Sign-in & Navigation
description: Signing in to the Evento Admin Panel, the demo account panel, staff roles, the sidebar sections, the top bar and what happens when a role is too low.
---

The Evento Admin Panel is a separate Flutter web app in `evento_admin/`. It is deployed to its own Firebase Hosting target (`admin`), so it has its own URL next to the mobile web app. In the author's demo that is `https://evento-infidec-admin.web.app`; after you connect your own Firebase project it is the URL of your `admin` hosting site ([Build & Deploy to Hosting](doc:installation/hosting)).

Only staff accounts can use it. A staff account is a normal Firebase Authentication user with the custom claims `{ admin: true, role: '<role>' }`. Create the first one with `tools/set_admin.js` as described in [Create the Super Admin](doc:installation/super-admin).

## Signing in

![Admin sign-in](/docs/evento/images/admin-signin.webp "The split sign-in page: brand panel on the left, the form and the demo account panel on the right")

The sign-in page (`/sign-in`, file `lib/features/auth/sign_in_page.dart`) shows a dusk-gradient brand panel ("Run the night, behind the scenes.") on wide screens and the form on the right.

:::steps
### Enter your work email and password
Fill in **Email** and **Password**. The eye icon (**Show password** / **Hide password**) toggles the password.

### Click Sign in
Or press <kbd>Enter</kbd> in the password field. The console signs in with Firebase Authentication email and password, then forces a fresh ID token so newly granted claims apply immediately.

### The console checks your role
If the token has `admin: true` and a known `role`, you land on the page you originally asked for (the `from` parameter) or on the Dashboard. Otherwise you see **Access denied**.
:::

Error messages you may see under the form:

| Message | Cause |
|---|---|
| Enter your work email and password. | A field is empty |
| Email or password is incorrect. | Wrong credentials (any other Firebase Auth error code) |
| This account has been suspended. | The Auth user is disabled (for example suspended from **Users**) |
| Too many attempts. Try again in a few minutes. | Firebase rate limiting |
| Network error. Check your connection. | The browser is offline |

The line under the button reminds every user: "Every admin action is recorded in the audit log."

:::note No password reset on this page
The admin sign-in page has no "Forgot password" link. Staff accounts are ordinary Evento accounts in the same Firebase project, so a staff member can reset the password from **Forgot password** in the Evento app, or you can send a reset email from Firebase Console → Authentication. New staff created from **Admin Team & Roles** get a one-time setup link instead ([Admin Team & Roles](doc:admin/team-roles)).
:::

### The demo account panel

Below the form, a **Try a demo account** card (marked **DEMO**) lists three accounts. Clicking a tile fills the email and password and shows the toast "Demo account filled in". It never signs in by itself, so you still click **Sign in**.

| Tile | Role | Description on the tile |
|---|---|---|
| admin.ops@example.com | Super admin | Everything, incl. admin team and config |
| demo.moderator@example.com | Moderator | Reports, posts, chats and suspensions |
| demo.support@example.com | Support | Read-only lookups of users and orders |

The password for all three is shown on the card: `Evento@2026`. The accounts only exist in your project after you load the demo data and run `set_admin.js` for them ([Load the Demo Data](doc:installation/demo-data)). Hide the panel for production with `--dart-define=DEMO_LOGINS=false`, see [Customise the Admin Panel](doc:admin/customise#demo-login-panel).

## Roles

Roles are ordered. Each role includes everything the roles below it can do.

![Admin roles](/docs/evento/images/evento-admin-roles.webp "The role ladder: support < moderator < admin < super_admin")

| Role (claim) | Label | Can do |
|---|---|---|
| `support` | Support | Read every module: dashboard, users, events, orders, tickets, hosts, orgs, plans, campaigns, promo codes, posts, reports, networking, chat metadata, audit log |
| `moderator` | Moderator | Suspend and reactivate users, verify or revoke verification, feature and unpublish events, verify and suspend orgs and remove members, hide, unhide and delete posts and comments, resolve and dismiss reports, reveal a reported message, lock and archive group and event chats, cancel scheduled campaigns |
| `admin` | Admin | Refunds, cancel events, payout review and disable, comp and extend plans, grant credits, cancel subscriptions, deactivate promo codes, send broadcasts, edit content and config |
| `super_admin` | Super admin | Admin Team & Roles: invite staff and change roles (never your own) |

Role checks happen twice. The console hides buttons above your role, and every Cloud Function checks the role again (`requireAdmin(req, minRole)` in `evento_backend/functions/src/admin.js`) and answers "This action requires the … role." if it is too low. See [Admin API & Roles](doc:api/admin-api) for the per-callable table.

## Access denied and No access

- **Access denied** (`/denied`): you are signed in but the account has no admin claim. The card names the account and offers **Check again** (refreshes the token, useful right after someone granted you a role) and **Sign out**. Deep links stay on this screen.
- **No access** (`/no-access?section=<module>`): you are staff but opened a module above your role, for example a moderator opening `/team`. The card says "You don't have access to this section", names the role the section needs and your own role, and has a **Go to dashboard** button.

![No access](/docs/evento/images/admin-no-access.webp "A moderator opening Admin Team & Roles")

## The console layout

### Sidebar

The dark sidebar is built from the module registry (`lib/app/module_registry.dart`). Modules are grouped into five sections:

| Section | Modules |
|---|---|
| Overview | Dashboard |
| Operations | Users, Events, Orders & Payments, Tickets & Check-ins |
| Business | Hosts & Payouts, Organizations, Plans & Subscriptions, Campaigns, Promo Codes |
| Community & trust | Community (Posts), Reports & Moderation, Networking, Messaging |
| Platform | Notifications & Broadcast, Content & Config, Admin Team & Roles, Audit Log, Settings |

Every module except **Admin Team & Roles** needs only the Support role to open, so support and moderator accounts see 18 entries and super admins see 19. The actions inside each module are gated separately.

**Collapse** at the bottom shrinks the sidebar to an 84 px icon rail (hover an icon for its name). Below 1180 px browser width the sidebar starts collapsed.

![Collapsed rail](/docs/evento/images/admin-collapsed-rail.webp "The collapsed icon rail")

### Top bar

- A breadcrumb: **Console › <module>**.
- A green **Live · evento-infidec** chip and a yellow **Test-mode payments** chip. Both texts are fixed strings in `lib/core/widgets/admin_scaffold.dart`; change the project name there when you deploy to your own project ([Customise the Admin Panel](doc:admin/customise)).
- The **Account menu** with your name and role. It shows your email and "Role: …" and has **Sign out**.

### Lists, drawers and detail pages

All list modules share the same building blocks:

- **Search** fields wait 350 ms after you stop typing, then reload.
- **Filter pills** (for example *Status: All*) open a menu of options.
- Lists load 25 rows at a time (50 for tickets and promo codes). **Load more** fetches the next page, and the counter shows "25+ users" while more exist.
- Rows open either a **detail page** (with its own URL, such as `/users/<uid>`) or a **detail drawer** from the right. Drawers have **Open page** where a full page exists and close with the × button or <kbd>Esc</kbd>. Changing the URL or pressing browser Back closes any open drawer, dialog or menu.
- Every mutation asks for confirmation in a dialog. Most require a reason of at least 3 characters ("Visible in the audit log"). A green toast confirms success; errors appear as a red toast with the server's message.

Page changes cross-fade and detail pages slide in. You can turn animations off in [Settings](doc:admin/settings).

**Next:** [Dashboard →](doc:admin/dashboard)
