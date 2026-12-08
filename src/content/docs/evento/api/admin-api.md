---
title: Admin API & Roles
description: How the Evento Admin Panel API works: custom claims, the four staff roles, the adminCall(minRole) guard, audit entries and every admin callable with its minimum role.
---

The Admin Panel never writes Firestore directly. Every change goes through one of the **43 admin callables** in `evento_backend/functions/src/admin.js`. Each one checks the caller's staff role, validates its input, makes the change and writes an entry to `adminAudit`. Reads that need joins or pagination also go through callables; a few plain collections (`adminAudit`, `broadcasts`, `meta/*`, `config/*`) are read straight from Firestore because the rules allow staff to read them.

![Evento admin roles](/docs/evento/images/evento-admin-roles.webp "Each role includes everything the roles below it can do")

## Staff roles are custom claims

A staff member is a normal Firebase Auth account with the custom claims:

```json title="Custom claims"
{ "admin": true, "role": "moderator" }
```

| Role (`role` claim) | Rank | Adds |
|---|---|---|
| `support` | 0 | Read every module: dashboard, users, events, orders, tickets, hosts, orgs, plans, campaigns, promo codes, posts, reports, networking, chat metadata, audit log |
| `moderator` | 1 | Suspend/reactivate users, verify or revoke verification, feature/unpublish events, verify/suspend orgs and remove members, hide/unhide/delete posts and comments, resolve/dismiss reports, reveal a reported message, lock/archive chats, cancel scheduled campaigns |
| `admin` | 2 | Refunds, cancel events, payout review/disable, comp/extend plans, grant credits, cancel subscriptions, deactivate promo codes, broadcasts, content and config |
| `super_admin` | 3 | Admin Team & Roles: list staff, invite staff, change roles |

Claims are set by `tools/set_admin.js` (first Super Admin, see [Create the Super Admin](doc:installation/super-admin)) or by `adminSetRole` / `adminInviteAdmin` from the console. `adminSetRole` and `set_admin.js` also copy the role to `users/{uid}.adminRole` when the person has an app profile, which the Users list uses for its role filter.

**Read-only demo accounts.** A staff account with the extra claim `demo: true` (`tools/set_admin.js <email> <role> --demo`) passes the role check for reading but is refused by every callable that changes data, with `failed-precondition` and the message *"This is a read-only demo account: changes are disabled in the live demo."* In `functions/src/admin.js`, `adminCall` (the default, for changes) blocks demo accounts and `adminRead` (lists, details, overview, broadcast preview) allows them, so a new callable is blocked for demo accounts unless it is explicitly declared as a read. `adminListAdmins` only shows `@example.com` staff to demo accounts.

A role change reaches the person's ID token on their next token refresh. The Admin Panel forces a refresh when someone signs in (`getIdToken(true)` in `evento_admin/lib/data/session.dart`), so the safe instruction is: **sign out and sign in again**. A signed-in account without the claims lands on the *no access* page.

## The guard: `requireAdmin` and `adminCall`

```js title="functions/src/admin.js"
const ROLES = ['support', 'moderator', 'admin', 'super_admin'];
const rank = (r) => ROLES.indexOf(r);

function requireAdmin(req, minRole = 'support') {
  const t = (req && req.auth && req.auth.token) || {};
  need(t.admin === true && rank(t.role) >= 0, 'permission-denied', 'Admin access required.');
  need(rank(t.role) >= rank(minRole), 'permission-denied', `This action requires the ${minRole.replace('_', ' ')} role.`);
  return { uid: req.auth.uid, email: t.email || null, role: t.role };
}

function adminCall(minRole, handler) {
  return onCall(async (data, _uid, req) => handler(data, requireAdmin(req, minRole), req));
}
```

Every admin callable is `adminCall('<minRole>', handler)`, except two that check the role **per action**: `adminUpdateEvent` and `adminUpdateOrg`. The `actor` (`uid`, `email`, `role`) returned by the guard is what the audit entry records. The console mirrors the same order in `AdminRole.atLeast()` to show or hide buttons, but the server check is the one that counts.

### Adding your own admin callable

```js title="functions/src/admin.js"
exports.adminDoSomething = adminCall('moderator', async (data, actor) => {
  const reason = str(data.reason, 500);
  needReason(reason);                                  // at least 3 characters
  // ...validate, change data...
  await audit(actor, 'thing.do', { kind: 'thing', id, label }, { before, after, reason });
  return { ok: true };
});
```

Export it from `admin.js` and it is deployed automatically (`index.js` picks up every exported function). Deploy it with `bash tools/deploy_admin_functions.sh adminDoSomething`.

## Audit log entries

`audit(actor, action, target, { before, after, reason })` writes one `adminAudit` document:

| Field | Content |
|---|---|
| `actor` | `{ uid, email, role }` of the staff member (`{ uid: 'cli', email: 'tools/set_admin.js' }` for the CLI) |
| `action` | `user.suspend`, `user.reactivate`, `user.verify`, `user.unverify`, `admin.set_role`, `admin.revoke`, `admin.invite`, `event.feature`, `event.unfeature`, `event.unpublish`, `event.republish`, `event.cancel`, `order.refund`, `payouts.review`, `payouts.disable`, `payouts.enable`, `org.verify`, `org.unverify`, `org.suspend`, `org.reinstate`, `org.remove_member`, `plan.comp`, `plan.downgrade`, `credits.grant`, `subscription.cancel`, `campaign.cancel`, `promo.activate`, `promo.deactivate`, `post.hide`, `post.unhide`, `post.delete`, `comment.delete`, `report.resolve`, `report.dismiss`, `report.view_message`, `chat.lock`, `chat.unlock`, `chat.archive`, `chat.unarchive`, `broadcast.send`, `config.update` |
| `target` | `{ kind, id, label }`, for example `{ kind: 'order', id, label: 'EV-…' }` |
| `before`, `after` | The changed values, shown as a diff in **Audit Log** |
| `reason` | The reason or note typed in the dialog |
| `at` | Server timestamp |

Only staff can read `adminAudit`, and no client can write it. See [Audit Log](doc:admin/audit-log).

![Audit log](/docs/evento/images/admin-audit.webp "Audit Log: every admin change with actor, target and before/after")

## Every admin callable

Lists accept `cursor` and `limit` (1–100, default 25) and return `{ items, nextCursor }`. Filters that Firestore cannot index are applied in memory, scanning up to 1,500 documents per page. Inputs marked *reason* need at least 3 characters.

### Overview, users and team

| Callable | Min role | Key inputs | Effect |
|---|---|---|---|
| `adminOverview` | support | `rangeDays` (7, 30, 90) | KPIs, daily series, top events, categories, recent activity |
| `adminListUsers` | support | `query`, `status`, `role`, `plan`, `verified` | User list; a 20+ character query is tried as a uid |
| `adminGetUser` | support | `uid` | Profile, Auth record and claims, plan, hosted events, orders, subscriptions, reports (never saved cards) |
| `adminSetUserStatus` | moderator | `uid`, `status` (`active`, `suspended`), reason | Disables the Auth account and revokes refresh tokens; sets `accountStatus`. Not yourself; **only a super admin can suspend another staff member** |
| `adminSetVerified` | moderator | `uid`, `verified`, `reason` | Sets or removes the badge and records it in `verifications` |
| `adminSetRole` | super_admin | `uid` or `email`, `role` (empty = revoke), `reason` | Sets or removes the claims. Not your own role |
| `adminListAdmins` | super_admin | – | Staff accounts, role counts, recent invites |
| `adminInviteAdmin` | super_admin | `email`, `role`, `name`, `reason` | Grants a role; creates the account if needed and returns a one-time password `setupLink` |

### Events, orders and tickets

| Callable | Min role | Key inputs | Effect |
|---|---|---|---|
| `adminListEvents` | support | `query`, `status`, `city`, `timeframe`, `featured` | Event list |
| `adminGetEvent` | support | `eventId` | Event, tiers (with held tickets), money, RSVP and ticket counts, orders, campaigns, promo codes |
| `adminUpdateEvent` | **per action** | `eventId`, `action`, `reason`, `notify` | `feature`, `unfeature`, `unpublish`, `republish`: **moderator**. `cancel`: **admin**, same path as the host cancelling (refunds gateway orders at the provider, voids tickets, notifies, emails refunds). Unpublish and cancel need a reason. Declares the payment and SMTP secrets, timeout 300 s |
| `adminListOrders` | support | `query`, `status`, `kind`, `eventId`, `uid` | Order list |
| `adminGetOrder` | support | `orderId` | Order, tickets and its audit trail |
| `adminRefundOrder` | admin | `orderId`, reason | Refunds one order through `refundOrderCore`: gateway orders (`testMode: false`) are refunded in full at Stripe, PayPal or Razorpay first; if the provider fails nothing changes and the error is returned. Simulated orders are refunded in Firestore only. Sends the refund email. See [Booking & Payment Flow](doc:api/payment-flow) |
| `adminListTickets` | support | `eventId`, `status`, `checkedIn`, `query` | Tickets, plus a summary per event |

### Business and growth

| Callable | Min role | Key inputs | Effect |
|---|---|---|---|
| `adminListHosts`, `adminGetHost` | support | `query`, `payout`, `plan`; `uid` | Hosts with revenue and payout state |
| `adminSetPayoutStatus` | admin | `uid`, `action` (`review`, `disable`, `enable`), reason for disable | Sets `payouts.adminStatus`. Payouts are test mode, so this is a marker |
| `adminListOrgs`, `adminGetOrg` | support | `query`, `status`, `verified`; `orgId` | Organizations, members, events, proposals |
| `adminUpdateOrg` | moderator (all actions) | `orgId`, `action` (`verify`, `unverify`, `suspend`, `reinstate`, `remove_member`), `uid`, reason | Suspend and remove need a reason; the owner can't be removed |
| `adminListPlans` | support | `kind` (`members`, `hostPlans`, `subscriptions`), `plan`, `status`, `query` | Paid members, host plans, subscriptions |
| `adminCompPlan` | admin | `uid`, `audience`, `planId`, `months` (1–24), reason | Gifts or extends a plan with no charge; a free `planId` downgrades |
| `adminGrantCredits` | admin | `uid`, `kind` (`aiIntros`, `swipes`, `sms`, `email`), `qty` (1–100,000), reason | Adds credits |
| `adminCancelSubscription` | admin | `subscriptionId`, reason | Same path as the subscriber cancelling; access continues until `renewsAt` |
| `adminListCampaigns` | support | `eventId`, `status`, `channel`, `query` | Host campaigns |
| `adminCancelCampaign` | moderator | `eventId`, `campaignId`, reason | Cancels a `scheduled` campaign; credits already counted are not restored |
| `adminListPromos` | support | `eventId`, `status`, `query` | Every promo code with state |
| `adminSetPromoActive` | admin | `eventId`, `code`, `active`, reason to deactivate | Deactivates with `adminDisabled: true`, so the host can't switch it back on |

### Community, trust and platform

| Callable | Min role | Key inputs | Effect |
|---|---|---|---|
| `adminListPosts`, `adminGetPost` | support | `query`, `status`, `reported`; `postId` | Posts with open report counts and comments |
| `adminModeratePost` | moderator | `postId`, `action` (`hide`, `unhide`, `delete`, `delete_comment`), `commentId`, reason | Hide sets `adminHidden` and `visibility: 'hidden'` and removes feed entries |
| `adminListReports`, `adminGetReport` | support | `status`, `kind`, `query`; `reportId` | Report queue with target previews and the allowed actions. Message reports show metadata only |
| `adminGetReportedMessage` | moderator | `reportId` | Returns only the reported message(s). **Each view is audited** (`report.view_message`) |
| `adminResolveReport` | moderator | `reportId`, `status` (`resolved`, `dismissed`), `action` (`none`, `warn`, `suspend`, `hide_post`, `unpublish_event`, `delete_comment`), `note` | Applies the action and closes every open report of the same kind on the same target |
| `adminListNetwork` | support | `kind` (`matches`, `syncs`, `verified`, `verifications`) | Networking lists |
| `adminListChats`, `adminGetChat` | support | `type`, `state`, `query`; `chatId` | Chat metadata only, never message text |
| `adminSetChatState` | moderator | `chatId`, `action` (`lock`, `unlock`, `archive`, `unarchive`), reason | Group and event chats only. Lock and archive set `adminLocked`, which the rules use to block new messages |
| `adminPreviewBroadcast` | admin | `audience` | Audience size and a sample |
| `adminSendBroadcast` | admin | `title`, `body`, `eventId`, `audience` (`user`, `event`, `city`, `hosts`, `all`), `confirmAll` | In-app notifications through `notify()` in batches of 100; suspended accounts skipped. `all` needs `confirmAll: true` (the console asks you to type SEND ALL) |
| `adminUpdateConfig` | admin | `key` (`cities`, `categories`, `interests`, `app`), `value`, reason | Validated write to `meta/cities` or `config/*` |

## Calling admin callables from scripts

`tools/admin_smoke.js` calls every admin callable over HTTPS with a staff ID token, the same way the console does:

```bash title="Terminal"
curl -X POST "https://asia-south1-<your-project-id>.cloudfunctions.net/adminOverview" \
  -H "Authorization: Bearer <staff ID token>" -H "Content-Type: application/json" \
  -d '{"data":{"rangeDays":30}}'
```

**Next:** [Booking & Payment Flow →](doc:api/payment-flow)
