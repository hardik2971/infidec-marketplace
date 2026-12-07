---
title: Audit Log
description: The append-only record of every console action — filters by target, actor, action, record type and date, the entry drawer with before/after diff and raw JSON.
---

The **Audit Log** (`/audit`) answers "who did what, to which record, why, and what changed". Every mutation in the console goes through a Cloud Function that writes one entry to the `adminAudit` collection. All staff roles can read it; nobody can edit it. The page is `lib/features/audit/audit_page.dart`.

![Audit log](/docs/evento/images/admin-audit.webp "Audit entries with action, target, actor, reason and time")

## How entries are written

Each callable in `evento_backend/functions/src/admin.js` calls `audit()` after the change succeeds:

```js title="functions/src/admin.js"
await db.collection('adminAudit').add({
  actor,   // { uid, email, role } of the staff member
  action,  // e.g. 'user.suspend'
  target,  // { kind, id, label }
  before, after, reason, at: FieldValue.serverTimestamp(),
});
```

The Firestore rules let staff read `adminAudit` and block every client write, so entries cannot be forged or changed from the browser. The console reads the collection directly (not through a callable).

## Filters

- **Target ID (uid, event, order…)**: exact ID of the record. Comment targets use `postId/commentId`, promo codes `eventId/CODE`, config `meta/cities` and so on.
- **Actor email (any part)**: case-insensitive "contains" match, so `admin.ops` finds `admin.ops@example.com`.
- **Action**: any of the 41 actions below.
- **Record**: User, Event, Order, Organization, Subscription, Campaign, Promo code, Post, Comment, Report, Chat, Broadcast, Config.
- **Date range**: **24h**, **7d**, **30d** or **All**.

The most selective filter (target, then action, then record type) runs in Firestore; the others are applied in the browser, scanning up to eight pages per **Load more** so a page is not empty just because the first batch had no match. Entries load 40 at a time, newest first.

Deep links: `/audit?target=<id>` and `/audit?actor=<email>`.

**Columns**: **Action** (label and code), **Target** (label, record type and ID), **Actor** (email and role), **Reason**, **When** (relative; hover for the exact time).

## Entry drawer

Click a row to open **Audit entry**:

- **Who & what**: Actor, Role, Target, Record, and **Reason** in full.
- **Open *record***: jumps to the user, event, order, org, post, report or chat.
- **Changes**: a FIELD / BEFORE / AFTER table built from `before` and `after`, or "No before/after recorded for this action."
- **Raw entry**: the full JSON, with timestamps in UTC ISO-8601 (ending in `Z`).

## Actions recorded

| Area | Actions |
|---|---|
| Users and staff | `user.suspend`, `user.reactivate`, `user.verify`, `user.unverify`, `admin.set_role`, `admin.revoke`, `admin.invite` |
| Events and orders | `event.feature`, `event.unfeature`, `event.unpublish`, `event.republish`, `event.cancel`, `order.refund` |
| Hosts and orgs | `payouts.review`, `payouts.disable`, `payouts.enable`, `org.verify`, `org.unverify`, `org.suspend`, `org.reinstate`, `org.remove_member` |
| Plans and marketing | `plan.comp`, `plan.downgrade`, `credits.grant`, `subscription.cancel`, `campaign.cancel`, `promo.deactivate`, `promo.activate` |
| Community and trust | `post.hide`, `post.unhide`, `post.delete`, `comment.delete`, `report.resolve`, `report.dismiss`, `report.view_message`, `chat.lock`, `chat.unlock`, `chat.archive`, `chat.unarchive` |
| Platform | `broadcast.send`, `config.update` |

Read-only lookups are not logged, with one exception: revealing a reported chat message (`report.view_message`), because it exposes private content.

## Where else you see the trail

Detail pages for orders, hosts, organizations, posts, reports and chats have an **Admin history** card with the entries for that record, and the Dashboard's **Recent activity** shows the latest six.

:::tip Keep the log
The console never deletes entries. If you need retention limits for privacy reasons, schedule an export and delete old entries with the Admin SDK, outside the console.
:::

**Next:** [Settings →](doc:admin/settings)
