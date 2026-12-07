---
title: Organizations
description: Communities and companies on Evento — members, followers, events and proposals — and verifying, suspending, reinstating organizations or removing members.
---

**Organizations** (`/orgs`) lists the communities and companies people create in the app ([Organizations](doc:guide/organizations)). All roles can browse them; moderators can verify, suspend and remove members. The pages are `lib/features/orgs/orgs_page.dart` and `org_detail_page.dart`; the backend is `adminListOrgs`, `adminGetOrg` and `adminUpdateOrg`.

## Organization list

![Organizations](/docs/evento/images/admin-orgs.webp "The organization list with owner, members, followers and status")

- **Search**: "Search name, handle, city". It also matches the category.
- **Filters**: **Status** (Active, Suspended) and **Verified** (Verified, Not verified).
- **Columns**: **Organization** (logo, name, handle), **Owner**, **Members**, **Followers**, **Events**, **Status**, **Created**.

## Organization detail

Click a row to open `/orgs/<orgId>`.

- **Hero**: logo, name, status, a *verified* chip and *Seed data* for demo records.
- **KPIs**: Members, Admins, Followers, Events listed, Attendees, Pending proposals.
- **Members & admins**: every person with their role (*Owner*, *Admin* or *Member*). Click a row to open the user. Moderators see **Remove** on every row except the owner.
- **Events**: events listed under the organization, with status and going count.
- **About**: Owner, Created, Verified (with date), Links.
- **Event proposals**: events hosts proposed to the organization, with proposer and status. Click to open the event.
- **Pending email invites**: invites sent by the org's admins, with role.
- **Admin history**: audit entries for this organization.

## Actions (Moderator role)

| Button | Dialog and reason | What happens | Audit |
|---|---|---|---|
| **Verify** | "Verify *org*?", optional note | `verified: true` with time and your uid. The owner is notified: "*Org* is now verified" | `org.verify` |
| **Remove verification** | "Remove verification?", optional reason | Badge removed | `org.unverify` |
| **Suspend** | "Suspend *org*?", **Reason (shared with the owner)** required | `status: 'suspended'` with reason; owner notified "*Org* was suspended by Evento" | `org.suspend` |
| **Reinstate** | "Reinstate *org*?", optional note | `status: 'active'`; owner notified "*Org* is active again" | `org.reinstate` |
| **Remove** (member row) | "Remove *name*?", **Reason (shared with the member)** required | The person is removed from `adminIds` and `memberIds` and notified "You were removed from *org*" | `org.remove_member` |

### What a suspension does in the app

As the suspend dialog says: "The organization disappears from search and its page in the app for everyone except its own admins, and the owner is notified." The org's own admins still see the normal page, with no notice in the app; the notification is their only signal.

:::warning Suspended orgs are filtered in the app, not in the rules
The app's repository (`BusinessRepository`) skips orgs with `status: 'suspended'`. The Firestore rules still allow anyone to read `orgs` documents directly through the API. If that matters for your deployment, harden the rules or move public fields to a server-only collection on suspension, as recommended in the project README (QA finding FAD-004).
:::

### Removing members

The owner can never be removed ("The owner can't be removed. Ownership must be transferred first."), the same rule the app applies. Removing someone who is not a member returns "Not a member of this organization."

## Related

:::cards
- [Organizations (app guide)](doc:guide/organizations) How members create and run organizations.
- [Reports & Moderation](doc:admin/reports) Resolve reports filed against an organization.
- [Audit Log](doc:admin/audit-log) Every verify, suspend and member removal.
:::

**Next:** [Plans & Subscriptions →](doc:admin/plans)
