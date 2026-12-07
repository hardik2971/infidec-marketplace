---
title: Settings
description: Your staff profile and display name, compact density and reduce motion, environment details, what your role can do, and signing out.
---

**Settings** (`/settings`) holds the signed-in staff member's own preferences. It is available to every role and changes nothing for other users. The page is `lib/features/settings/settings_page.dart`.

![Settings](/docs/evento/images/admin-settings.webp "Profile, appearance, environment and role capabilities")

The header card shows your avatar, name, email and role, with a **Sign out** button.

## Profile

- **Display name (shown in the sidebar and audit log)**: edit it and click **Save name**. It updates the `displayName` of your Firebase Auth account. Without a display name the console builds one from your email (`admin.ops@example.com` becomes "Admin Ops").
- Read-only: Email, Role, Last sign-in, Account created, UID.

The card notes that role changes are made by a super admin ([Admin Team & Roles](doc:admin/team-roles)). For a password change, use **Forgot password** in the Evento app with your staff email (the admin sign-in page has no reset link), or ask someone with Firebase Console access to send a reset email.

## Appearance

Saved in this browser only (`shared_preferences`, keys `admin.compactDensity` and `admin.reduceMotion`):

| Switch | Effect |
|---|---|
| **Compact density** | "Shorter table rows and tighter padding — more records per screen." |
| **Reduce motion** | "Turns off entrance animations and transitions (the OS setting is respected too)." |

## Environment

| Row | Value |
|---|---|
| Console version | `2.0.0` (`kConsoleVersion` in `settings_page.dart`) |
| Build | Release, Profile or Debug |
| Firebase project | The `projectId` from `lib/firebase_options.dart` |
| Functions region | `asia-south1` |
| Console URL | `evento-infidec-admin.web.app` |
| Payments | Test mode |

The Firebase project row follows your own configuration automatically. **Functions region**, **Console URL** and **Payments** are fixed text in `settings_page.dart`; update them when you deploy to your own project, change the region or go live with payments ([Customise the Admin Panel](doc:admin/customise)).

:::note The Payments row does not read the server
"Test mode" here, and the yellow **Test-mode payments** chip in the top bar (`lib/core/widgets/admin_scaffold.dart`), are static labels. The real payment mode is decided on the server: `PAYMENTS_MODE` in `functions/.env` (`test` keeps the simulated Demo card, `live` refuses it) and the keys themselves (`sk_test_...` / `rzp_test_...` / `PAYPAL_ENV=sandbox` are test mode). The console has no screen to change them. When you switch to live keys and `PAYMENTS_MODE=live`, change both labels to match (for example `'Live'`) and redeploy the Admin Panel. See [Payment Gateways](doc:admin/payment-gateways).
:::

## What your role can do

A checklist of the four roles, with a green tick for each level your role includes and a lock for the rest:

| Role | Listed capabilities |
|---|---|
| Support | Read users, events, orders, tickets, hosts, plans, reports, chats metadata, audit log |
| Moderator | Suspend users, verify, moderate posts/reports/chats/orgs, cancel campaigns, feature/unpublish events |
| Admin | Refunds, cancel events, payouts, plans & credits, promo codes, broadcast, config |
| Super admin | Admin team & roles |

## Signing out

**Sign out** asks "Sign out? — You'll return to the sign-in screen." You can also sign out from the Account menu in the top bar at any time.

## Related

:::cards
- [Sign-in & Navigation](doc:admin/sign-in-navigation) Roles and the console layout.
- [Admin Team & Roles](doc:admin/team-roles) Change someone's role.
- [Customise the Admin Panel](doc:admin/customise) Change the environment labels.
:::

**Next:** [Customise the Admin Panel →](doc:admin/customise)
