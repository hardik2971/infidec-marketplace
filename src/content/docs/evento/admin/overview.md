---
title: Admin Panel Overview
description: What the Evento Admin Panel manages, who can sign in, how the four staff roles work and the full list of modules and routes.
---

The **Admin Panel** is the operations console of Evento. It is a separate Flutter Web app (`evento_admin/`) deployed to its own Firebase Hosting site (Hosting target `admin`). The live demo runs at `https://evento-infidec-admin.web.app`; your installation runs on your own site, for example `https://your-admin-site.web.app` (see [Demo Instructions](doc:admin/demo-instructions)).

It uses the **same Firebase project** as the Evento app. It reads through admin callables (`evento_backend/functions/src/admin.js`, region `asia-south1`) and, where the rules allow staff reads, straight from Firestore (`adminAudit`, `broadcasts`, `meta/*`, `config/*`). It **never writes Firestore directly**: every change is a callable that checks the caller's role, validates the input and writes an `adminAudit` entry with actor, target, reason and before/after values.

![Admin dashboard](/docs/evento/images/admin-dashboard.webp "The Dashboard: KPIs, revenue, orders and sign-up charts, the health strip and recent activity")

## Who signs in

Only accounts with the **admin custom claim** can use the console. A normal Evento app account that signs in sees **Access denied** ("… doesn't have an admin role. Ask a super admin to grant access, then sign in again.") with **Check again** and **Sign out**.

| Who | How they get access |
|---|---|
| **First Super Admin** | You create it from your computer with `node tools/set_admin.js <email> super_admin --create` ([Create the Super Admin](doc:installation/super-admin)) |
| **Other staff** | A Super Admin invites them in **Admin Team & Roles**. The callable creates the account if needed and returns a one-time setup link (a password-reset link) |
| **App users** | Never get console access unless a Super Admin grants a role |

Staff sign in with **e-mail and password** at `/sign-in`. A role change takes effect after the person signs out and in again (or after the ID token refreshes, up to one hour); **Check again** on the Access denied page refreshes the claims at once.

## The four roles

Roles are stored as Firebase Auth custom claims `{ admin: true, role }`. The order is `support` < `moderator` < `admin` < `super_admin`, and each role includes everything the roles below it can do.

| Role | Can do |
|---|---|
| **support** | Read every module: dashboard, users, events, orders, tickets, hosts, orgs, plans, campaigns, promo codes, posts, reports, networking, chat metadata, audit log |
| **moderator** | Suspend and reactivate users, verify or revoke verification, feature and unpublish events, verify or suspend orgs and remove members, hide, unhide and delete posts and comments, resolve or dismiss reports, reveal a reported message, lock or archive group and event chats, cancel scheduled campaigns |
| **admin** | Refunds, cancel events, payout review and disable, comp and extend plans, grant credits, cancel subscriptions, deactivate promo codes, send broadcasts, edit content and config |
| **super_admin** | **Admin Team & Roles**: invite staff and change roles (nobody can change their own role) |

The role is checked **twice**: the console hides buttons the role cannot use, and every callable checks the role again on the server (`requireAdmin(req, minRole)`), so a hidden button can never be forced. See [Admin Team & Roles](doc:admin/team-roles) and [Admin API & Roles](doc:api/admin-api).

![Admin roles](/docs/evento/images/evento-admin-roles.webp "The role ladder: support, moderator, admin, super_admin")

## The 19 modules

The sidebar groups the modules into five sections. Every module is visible to every role except **Admin Team & Roles**, which only a Super Admin sees.

| Section | Module | Route | Docs |
|---|---|---|---|
| Overview | Dashboard | `/` | [Dashboard](doc:admin/dashboard) |
| Operations | Users | `/users`, `/users/:uid` | [Users](doc:admin/users) |
| Operations | Events | `/events`, `/events/:eventId` | [Events](doc:admin/events) |
| Operations | Orders & Payments | `/orders`, `/orders/:orderId` | [Orders & Payments](doc:admin/orders) |
| Operations | Tickets & Check-ins | `/tickets` | [Tickets & Check-ins](doc:admin/tickets) |
| Business | Hosts & Payouts | `/hosts`, `/hosts/:uid` | [Hosts & Payouts](doc:admin/hosts) |
| Business | Organizations | `/orgs`, `/orgs/:orgId` | [Organizations](doc:admin/organizations) |
| Business | Plans & Subscriptions | `/plans` | [Plans & Subscriptions](doc:admin/plans) |
| Business | Campaigns | `/campaigns` | [Campaigns](doc:admin/campaigns) |
| Business | Promo Codes | `/promos` | [Promo Codes](doc:admin/promo-codes) |
| Community & trust | Community (Posts) | `/community`, `/community/:postId` | [Community (Posts)](doc:admin/community) |
| Community & trust | Reports & Moderation | `/reports` | [Reports & Moderation](doc:admin/reports) |
| Community & trust | Networking | `/networking` | [Networking & Verification](doc:admin/networking) |
| Community & trust | Messaging | `/messaging` | [Messaging](doc:admin/messaging) |
| Platform | Notifications & Broadcast | `/broadcast` | [Notifications & Broadcast](doc:admin/broadcast) |
| Platform | Content & Config | `/content` | [Content & Config](doc:admin/content) |
| Platform | Admin Team & Roles | `/team` (super_admin only) | [Admin Team & Roles](doc:admin/team-roles) |
| Platform | Audit Log | `/audit` | [Audit Log](doc:admin/audit-log) |
| Platform | Settings | `/settings` | [Settings](doc:admin/settings) |

## Public and system routes

| Route | Page |
|---|---|
| `/splash` | Loading screen while the session and claims load |
| `/sign-in` | **Welcome back** sign-in form, with the **Try a demo account** panel (if enabled) |
| `/denied` | **Access denied** for signed-in accounts without the admin claim |
| `/no-access` | **You don't have access to this section** when a role opens a module above its level, with **Go to dashboard** |

The router (`lib/app/router.dart`) sends signed-out visitors to `/sign-in` and returns them to the page they asked for after sign-in.

## Console conveniences

- **Collapsible sidebar**: **Collapse** at the bottom of the sidebar turns it into an icon rail. It collapses automatically on windows narrower than 1180 px.
- **Health strip** on the Dashboard: each tile links straight to its module (for example open reports).
- **Deep links**: list pages accept filters in the address, for example `/orders?eventId=…`, `/promos?eventId=…`, `/audit?target=…`.
- **Settings**: your display name, compact density, reduce motion, environment info (project, functions region, console URL) and **Sign out**.
- **Every action is audited**: the sign-in page says so, and the Audit Log shows each entry with a before/after diff.

![Collapsed sidebar](/docs/evento/images/admin-collapsed-rail.webp "The sidebar collapsed to an icon rail")

## What the app acts on

Admin flags that change the Evento app right away: a **suspended user** cannot sign in; a **hidden post** (`adminHidden`) disappears for everyone except its author; a **suspended org** disappears from search and its page for everyone except its own admins; a **locked chat** blocks new messages (enforced by the rules); a **deactivated promo code** stops working at checkout.

:::note Flags the app does not act on yet
The action is recorded and audited, but the app ignores it: `featured` on events (shown in the console only), `payouts.adminStatus` (payouts are test mode), `adminArchived` on chats (locking does work), and `config/categories`, `config/interests` and `config/app` (the app uses its built-in lists; only `meta/cities` is read live).
:::

## Where the code lives

| What | Where |
|---|---|
| Modules, sidebar, routes and role gating (add new modules here only) | `evento_admin/lib/app/module_registry.dart` |
| Router and redirects | `evento_admin/lib/app/router.dart` |
| Screens | `evento_admin/lib/features/<module>/` |
| Demo account panel | `evento_admin/lib/features/auth/demo_logins.dart` |
| Callable wrapper (region `asia-south1`) | `evento_admin/lib/data/api.dart` |
| Backend | `evento_backend/functions/src/admin.js`, see [Admin API & Roles](doc:api/admin-api) |

**Next:** [Demo Instructions →](doc:admin/demo-instructions)
