---
title: Users
description: Search and filter every Evento account, open a user profile, suspend or reactivate, verify or remove verification, and set a staff role.
---

**Users** (`/users`) lists every Evento account: attendees, hosts and staff. Support can look people up; moderators can suspend and verify; super admins can also grant console roles. The pages are `lib/features/users/users_page.dart` and `user_detail_page.dart`.

## User list

![Users](/docs/evento/images/admin-users.webp "The user list with search and the Status, Plan, Role and Verified filters")

- **Search**: "Search name, email, username, city". It also matches company. Pasting a full user ID (20+ characters, no spaces or @) jumps straight to that account.
- **Filters**:
  - **Status**: All, Active, Suspended.
  - **Plan**: Explorer, Member, Founder Pass (attendee plans) and Community, Growth, Enterprise (host plans).
  - **Role**: Any staff, Super admin, Admin, Moderator, Support.
  - **Verified**: Verified, Not verified.
- **Columns**: **User** (avatar, name, email or @username), **Plan** (attendee plan, plus the host plan when it is not Community), **Status**, **Role**, **City**, **Hosted**, **Joined**.
- Newest accounts come first. **Load more** fetches the next 25.
- **Refresh** reloads the list.

The list is served by `adminListUsers`. Deep link: `/users?q=<text>` opens the list with that search filled in.

## User profile

Click a row to open `/users/<uid>` (`adminGetUser`).

![User detail](/docs/evento/images/admin-user-detail.webp "User profile: hero with actions, stats, account, plan and credits")

- **Hero**: avatar, name with the verified tick, @username, email and city, and chips for status, attendee plan, host plan, staff role and *Seed data* (demo records). A red **Auth disabled** chip appears if the Firebase Auth user is disabled while the profile says active.
- **Suspension banner**: "Suspended *time ago* — *reason*".
- **Stats**: Events hosted, Attended, Tickets, Connections, Followers, Points.
- **Account**: Email, Phone, Sign-in providers, Email verified, Account created, Last sign-in, Last active, User ID (from Firebase Auth).
- **Plan & credits**: Attendee plan and Paid until, Host plan and Host paid until, Payouts (*Connected (test)* or *Not connected*), Credits.
- **Hosted events** (up to 20; click to open the event).
- **Recent orders** (up to 20; click to open the order) with **All orders**, which opens `/orders?uid=<uid>`.
- **Reports against**: reports whose target is this user, or "No reports filed".
- **Profile**: Headline, Account type, Interests, About.

Payment card metadata stored on the profile is never sent to the console.

## Actions

| Button | Who sees it | Callable | Audit action |
|---|---|---|---|
| **Suspend** / **Reactivate** | Moderator and up | `adminSetUserStatus` | `user.suspend` / `user.reactivate` |
| **Verify** / **Remove verification** | Moderator and up | `adminSetVerified` | `user.verify` / `user.unverify` |
| **Set role** | Super admin | `adminSetRole` | `admin.set_role` / `admin.revoke` |

None of the buttons appear on your own profile. The server also refuses to change your own status or role.

### Suspend an account

:::steps
### Click Suspend
The dialog "Suspend *name*?" explains: "This disables sign-in immediately and signs them out of every device. Their content stays in place."

### Enter a reason
**Reason** is required (at least 3 characters), for example "Repeated spam reports".

### Click Suspend account
The function disables the Firebase Auth user, revokes their refresh tokens and writes `accountStatus: 'suspended'`, `suspendReason`, `suspendedAt` and `suspendedBy` on `users/<uid>`.
:::

**In the app**, the person is signed out and sign-in fails with "The user account has been disabled by an administrator." Their posts, events and orders stay as they are.

Only a **super admin** can suspend another staff account ("Only a super admin can suspend another admin.").

### Reactivate

**Reactivate** opens "Reactivate *name*?" with an optional **Note**. Confirming re-enables the Auth user, clears the suspension fields and sends the in-app notification "Your account has been reactivated — Welcome back to Evento."

### Verify or remove verification

**Verify** ("Adds the verified badge to their profile. Use after checking their identity.") sets `verified: true` with `verification.method: 'admin'`, adds an *approved* record to the `verifications` collection and notifies the user ("You're verified"). **Remove verification** clears the badge and marks earlier approved records as *revoked*. Both take an optional note. The same actions are available from [Networking → Verification history](doc:admin/networking).

### Set a staff role

**Set role** (super admin only) opens a picker:

| Option | Shown description |
|---|---|
| No admin access | Regular Evento account |
| Support | Read-only access to users, events, orders and tickets |
| Moderator | Support + suspend users, verify, feature/unpublish events |
| Admin | Moderator + refunds and event cancellations |
| Super admin | Everything, including managing staff roles |

**Save role** sets the custom claims `{ admin: true, role }` (or removes them for *No admin access*) and stores `adminRole` on the profile so the Role filter works. "Takes effect the next time they sign in (or within an hour)", because Firebase ID tokens refresh hourly. Staff can also press **Check again** on the Access denied screen. Inviting new staff by email is done in [Admin Team & Roles](doc:admin/team-roles).

:::tip Every change is audited
Each action above writes an `adminAudit` entry with you as the actor, the before and after values and your reason. Open it from the [Audit Log](doc:admin/audit-log) with `/audit?target=<uid>`.
:::

**Next:** [Events →](doc:admin/events)
