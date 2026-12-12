---
title: Security Rules
description: How Evento's Firestore and Storage rules protect server-owned data, which fields clients may change, the query patterns the app relies on and the known limitations.
---

The app reads Firestore directly and writes the content its users own (event drafts, posts, comments, likes, messages, promo codes, host plans, saved events, card metadata, reports). Everything else is written by Cloud Functions with the Admin SDK, which **bypasses** the rules. The rules make sure a client can never write money, inventory, counters, plans, credits, connections, memberships, RSVPs, orders, tickets or payments. They live in `evento_backend/firestore.rules` and `storage.rules`:

```bash title="Terminal"
cd evento_backend
firebase deploy --only firestore:rules,firestore:indexes,storage --project your-firebase-project-id
```

## Helpers

| Helper | Meaning |
|---|---|
| `signedIn()` | `request.auth != null` |
| `isMe(u)` | Signed in and the caller's uid is `u` |
| `changed()` | The keys an update changes: `request.resource.data.diff(resource.data).affectedKeys()` |
| `onlyChanges(keys)` | The update changes nothing but `keys` |
| `isAdmin()` | The caller's token has the custom claim `admin == true` (any staff role). Gives **read** access only |
| `isHostOf(data)` | Signed in and `data.get('hostId', '') == uid()` or `uid() in data.get('hostIds', [])` |
| `isMember(chat)`, `isChatAdmin(chat)` | Caller is in `chat.memberIds` / `chat.adminIds` |

`isHostOf` deliberately uses `get('hostIds', [])` with a default and **no** `is list` type check. Firestore cannot prove a type check for a list query, so a check like that made the hosts' own query `events.where('hostIds', arrayContains: uid)` fail with *permission-denied*.

## Users

| Path | Read | Write |
|---|---|---|
| `users/{uid}` | **Everyone** (public profiles; incognito hides location in the app) | Update by the owner only, and never these fields: `attendeePlan`, `hostPlan`, every `…PlanStatus` / `…Period` / `…RenewsAt` / `…CancelReason` / `…RemindedFor` / `…EndedPlan`, `planRenewsAt`, `planEndedAt`, `introMonth`, `introCount`, `credits`, `stats`, `points`, `badges`, `verified`, `verification`, `username`, `email`, `phone`, `stripeConnected`, `payouts`, `swipeUnlimitedUntil`, `swipeDay`, `swipeCount`, `connReqCount`, `connReqMonth`, `usageMonth`, `linkedin`, `createdAt`, `accountStatus`, `suspendedAt`, `suspendReason`, `suspendedBy`, `reactivatedAt`, `adminRole`, `adminMeta`. Create and delete: never (functions) |
| `notifications/{id}` | Owner, staff | Owner updates only `read` and `actionState`, or deletes |
| `connections`, `following`, `followers` | Signed in | Functions |
| `feed`, `blocked`, and any other sub-collection | Owner, staff | Functions |
| `saved/{eventId}` | Owner, staff | Owner |
| `cards/{cardId}` | Owner, staff | Owner creates with only `brand`, `last4` (exactly 4 characters), `expiry`, `holder`, `createdAt`; owner deletes |
| `usernames/{name}` | Everyone | Functions (`setUsername`) |

## Events

| Operation | Rule |
|---|---|
| Read | Missing document (so the app can show *"Event not found"*), `status` `published` or `cancelled`, a host, or staff |
| Create | Signed in, `hostId` is the caller, `status == 'draft'`, no admin fields |
| Update | A host, and: `stats`, `hostId`, `publishedAt` unchanged; no admin fields; `status` unchanged or set to `draft`; the total `sold` across ticket tiers unchanged |
| Delete | A host, drafts only |

Admin fields (`featured`, `featuredAt`, `featuredBy`, `adminHold`, `adminHoldReason`, `adminHoldAt`, `adminHoldBy`, `cancelledBy`) are set only by `adminUpdateEvent`. Publishing and cancelling go through `publishEvent` and `cancelEvent`.

:::note Ticket inventory check
`ticketsSoldUnchanged()` sums `sold` over the first **8** ticket tiers. Hosts may add, rename and re-price tiers, but cannot raise or lower what was sold. If you allow more than 8 tiers in the app, extend `soldSum()`.
:::

| Sub-collection | Read | Write |
|---|---|---|
| `rsvps/{uid}` | Own RSVP, hosts, staff, or any signed-in user when the event has `showGuestList == true` | Functions only |
| `promoCodes/{code}` | Hosts, staff | Hosts, unless the code has `adminDisabled == true` (then not even delete) |
| `campaigns`, `feedback` | Hosts, staff | Functions |
| `donations` | Everyone | Functions |

A collection-group rule, `match /{path=**}/rsvps/{rsvpId}`, lets a user read RSVPs whose `uid` is their own. The app uses it for *My events*, the schedule and the home banner.

## Orders, tickets, plans and organizations

| Path | Read | Write |
|---|---|---|
| `orders/{id}`, `tickets/{id}` | Staff, the buyer (`userId`), or a host in the document's `hostIds` | **Functions only** |
| `payments/{id}` | Staff, or the payer (`resource.data.uid == uid`) | **Functions only** (`payments.js`, `refunds.js`) |
| `mailLog/{id}` | Nobody (no rule matches, so the default deny applies) | Functions only (`mail.js`) |
| `hostPlans/{id}` | Everyone | Create with `hostId` = caller; update by the owner without changing `hostId`, `subscriberCount`, `revenue`; never delete (archive instead) |
| `subscriptions/{id}` | Staff, the subscriber, the host | Functions |
| `orgs/{id}` | Everyone | Owner or admins update, never `ownerId`, `adminIds`, `memberIds`, `followerCount`, `eventCount`, `verified`, `verifiedAt`, `verifiedBy`, `status`, `suspendedAt`, `suspendedBy`, `suspendReason`. Create: functions (`createOrg`) |
| `orgs/{id}/followers` | Everyone | Functions |
| `orgs/{id}/proposals` | Staff, the org's admins, the proposer | Functions |

## Posts and chats

| Path | Read | Write |
|---|---|---|
| `posts/{id}` | Public posts by everyone; every post by any signed-in user | Create as yourself with `likeCount` and `commentCount` 0 and text ≤ 5,000; the author edits only `text`, `editedAt` and deletes |
| `likes/{uid}` | Signed in | Create/delete your own |
| `comments/{id}` | Everyone | Create as yourself, ≤ 2,000 characters; delete by the comment's or the post's author |
| `chats/{id}` | Members, staff (metadata only) | Members change only `unread` and `mutedBy`; chat admins change only `title`, `photoUrl`, `description`. Create: functions |
| `chats/{id}/messages/{id}` | Members only (**never staff**) | Members create as themselves, `type` `text`, `image` or `event`, and only while `adminLocked` is not true. The sender edits `text`, `editedAt`, `deleted`, `media`; any member changes `reactions` |

## Networking, moderation and admin

| Path | Read | Write |
|---|---|---|
| `matches`, `syncs` | Staff, people in `userIds` | Functions |
| `swipes/{uid}/**` | Owner | Functions |
| `reports/{id}` | Staff | Signed-in users create with only `kind`, `targetId`, `reason`, `details`, `createdAt`, `reporterId` |
| `meta/{doc}`, `config/{doc}` | Everyone | Functions (`adminUpdateConfig`, `onEventWritten`) |
| `adminAudit`, `broadcasts`, `verifications`, `adminInvites`, `deletedAccounts` | Staff | Functions |
| Anything not listed | Denied | Denied |

## Rules are not filters

Firestore evaluates a **query** against the rules before it runs: if any document the query *could* return is not readable, the whole query fails. A rule never silently skips documents. So every query in the app is written to match a rule exactly:

| Query in the app | Rule it satisfies |
|---|---|
| `events.where('status', '==', 'published').where('visibility', whereIn: ['public', 'subscribers'])…` | `status == 'published'` |
| `events.where('hostIds', arrayContains: uid)` | `isHostOf` (`uid in hostIds`) |
| `collectionGroup('rsvps').where('uid', '==', uid)` | Collection-group rule on `resource.data.uid` |
| `orders.where('userId', '==', uid)`, `tickets.where('userId', '==', uid)` | Buyer clause |
| `orders.where('eventId', '==', id).where('hostIds', arrayContains: uid)` | Host clause |
| `payments/{pid}` (single document, followed live by the payment return screen) | Payer clause |
| `chats.where('memberIds', arrayContains: uid)` | `isMember` |
| `matches` / `syncs` `.where('userIds', arrayContains: uid)` | `uid in userIds` |
| `subscriptions.where('userId', '==', uid)` or `.where('hostId', '==', uid)` | Subscriber / host clause |
| `users/{uid}/notifications.orderBy('createdAt')` | Owner |

If you add a query, add the matching `where` clause, or the query fails with *permission-denied* for everyone, even when every actual result would be allowed.

## Storage

| Path | Read | Write (signed in, file < 25 MB, `image/*` or `video/*`) |
|---|---|---|
| `users/{uid}/**`, `posts/{uid}/**` | Public | Only that user |
| `events/{eventId}/**`, `orgs/{orgId}/**` | Public | Any signed-in user |
| `chats/{chatId}/**` | Signed in | Any signed-in user |
| `verification/{uid}/**` | Staff only | Only that user |

## Known limitations

- **Hidden posts and suspended organizations are filtered in the app, not by the rules.** The app's repositories skip posts with `adminHidden` (except for their author) and organizations with `status: 'suspended'` (except for their admins). Any signed-in user can still read those documents directly through the Firestore API, including a hidden post's text. A rule that denied them would make every profile and organization post-list query fail for other users instead of skipping the hidden ones. To harden it, move the content into a server-only collection when it is hidden (or strip `text` and `media` into one) and restore it on unhide; do the same for a suspended organization's public fields.
- **Event and org Storage folders** accept uploads from any signed-in user. Tighten them with `firestore.get()` host checks if you need to.
- **The app never creates message reports.** The supported format is `kind: 'message'`, `targetId: 'chatId/messageId'`.

## Testing changes

`node tools/live_test.js` runs rule checks against your deployed project (a user cannot raise their own credits or plan, cannot create orders or tickets, must create events as drafts, cannot read other people's tickets or chats, cannot fake like counts) together with the booking flow. Use the Rules Playground in the Firebase console or the emulator for quick checks:

```bash title="Terminal"
firebase emulators:start --only firestore,storage
```

**Next:** [Test & Maintenance Tools →](doc:api/tools)
