---
title: Data Model (Firestore)
description: Every Firestore collection and sub-collection Evento uses, with its key fields and whether the app or a Cloud Function writes it.
---

Evento stores everything in Cloud Firestore. The app's models are in `evento_app/lib/data/models/` (`app_user.dart`, `event.dart`, `business.dart`, `social.dart`) and the repositories that read and write them are in `evento_app/lib/data/repositories/`. The fields written by the server are set in `evento_backend/functions/src/*.js`. Read both before you add or rename a field.

## Conventions

- **Who writes what.** Each collection below says whether the **client** (the app, under the security rules) or a **function** (Admin SDK, which bypasses the rules) writes it. Money, inventory, counters, plans, credits, connections, memberships, RSVPs, orders and tickets are function-only.
- **Timestamps** are server timestamps (`createdAt`, `updatedAt`, `sentAt`…). The Admin Panel callables return them as ISO-8601 strings in UTC.
- **User snippets.** Orders, RSVPs, chats, connections, matches and posts carry a copy of the person: `{ uid, name, photoUrl, username, verified }` (`snippet()` in `common.js`).
- **Money** is in **USD**, rounded to cents (`round2`). `quoteOrder` returns `currency: 'USD'`.
- **Deterministic IDs** are used where a document must be unique: `usernames/{name}`, `rsvps/{uid}`, `promoCodes/{CODE}`, `feedback/{uid}`, `chats/dm_{a}_{b}`, `chats/event_{eventId}`, `chats/match_{a}_{b}` (the two uids sorted).
- **Indexes.** `firestore.indexes.json` holds 38 composite indexes (13 on `events`, 7 on `orders`, 4 on `adminAudit`, and others) plus field overrides on `rsvps.uid`, `rsvps.status` and `campaigns.createdAt` for collection-group queries. Deploy them with the rules.

## `users/{uid}`

Created by **`bootstrapUser`** on first sign-in; the client can never create or delete it. The client edits profile fields only.

| Group | Fields | Written by |
|---|---|---|
| Profile | `firstName`, `lastName`, `nameLower`, `username`, `photoUrl`, `coverUrl`, `photos`, `about`, `jobTitle`, `company`, `college`, `city`, `lat`, `lng`, `incognito`, `birthday`, `gender`, `links`, `interests`, `hobbies`, `objectives`, `vibes`, `peopleTypes`, `matchProfile`, `matchProfileDone`, `onboarded`, `accountType`, `notificationPrefs`, `appIcon` | Client (`username` through `setUsername`) |
| Contact | `email`, `phone` | `bootstrapUser`, `updateContact` |
| Plans | `attendeePlan` (`explorer`, `member`, `founder`), `hostPlan` (`community`, `growth`, `enterprise`), `…PlanStatus`, `…PlanPeriod`, `…PlanRenewsAt` (end of the paid period), `…PlanCancelReason`, `…PlanRemindedFor`, `…PlanEndedPlan`, `planEndedAt`, `planRenewsAt` | `purchasePlan`, `cancelPlan`, `adminCompPlan`, `reminders` |
| Credits and limits | `credits` (`aiIntros`, `swipes`, `sms`, `email`, `smsUsed`, `emailUsed`), `usageMonth`, `swipeUnlimitedUntil`, `swipeDay`, `swipeCount`, `connReqMonth`, `connReqCount`, `introMonth`, `introCount` | Functions |
| Stats | `stats` (`connections`, `followers`, `following`, `hosted`, `attended`, `views`, `subscribers`), `points`, `badges` | Functions and triggers |
| Trust | `verified`, `verification`, `stripeConnected`, `payouts` (`mode`, `connectedAt`, `adminStatus`, `reviewedAt`, `disabledReason`…) | `submitVerification`, `connectPayouts`, admin callables |
| Admin | `accountStatus`, `suspendedAt`, `suspendReason`, `suspendedBy`, `reactivatedAt`, `adminRole`, `adminMeta` | Admin callables, `tools/set_admin.js` |

### Sub-collections of `users/{uid}`

| Path | Fields | Written by |
|---|---|---|
| `notifications/{id}` | `type`, `title`, `body`, `category`, `data`, `actor`, `imageUrl`, `read`, `actionState`, `createdAt` | `notify()`; the owner may change only `read` and `actionState`, or delete |
| `connections/{otherId}` | `status` (`outgoing`, `incoming`, `connected`), `user` snippet, `source`, `createdAt` | Connection functions |
| `following/{otherId}`, `followers/{otherId}` | `posts`, `events` (what to be notified about), `createdAt` | `setFollow` |
| `feed/{postId}` | `authorId`, `createdAt` | `onPostCreated`, admin hide/unhide |
| `cards/{cardId}` | `brand`, `last4`, `expiry`, `holder`, `createdAt` (metadata only, never a card number) | Client |
| `blocked/{otherId}` | `createdAt` | `blockUser` |
| `saved/{eventId}` | `createdAt` (saved events) | Client |
| `daily/{YYYY-MM-DD}` | `profileViews`, `eventViews`, `smsSent`, `emailSent` | `trackView`, `sendCampaign` |
| `viewers/{viewerId}` | `at` | `trackView` |

`usernames/{name}` (`uid`, `createdAt`) reserves each username and is written only by `setUsername`.

## `events/{eventId}`

The host's client creates the document as a **draft** and edits its content; `publishEvent` publishes it.

| Group | Fields | Written by |
|---|---|---|
| Content | `title`, `titleLower`, `description`, `category`, `tags`, `flyerUrl`, `photos`, `theme`, `startAt`, `endAt`, `isMultiDay`, `days`, `sessions`, `isVirtual`, `virtualLink`, `location` (`name`, `address`, `lat`, `lng`), `city` | Client |
| Hosting | `hostId`, `host`, `hostIds`, `hosts`, `sponsors`, `speakers` | Client on create; `inviteRole`, `setRole`, `respondRoleInvite` |
| Access | `visibility` (`public`, `private`, `subscribers`), `requiresApproval`, `showGuestList`, `allowPlusOne`, `eventChat`, `showCountdown`, `waiver`, `preQuestions`, `postQuestions`, `subscriptionPlanIds` | Client; `subscriptionPlanIds` by `syncPlanEvents` |
| Tickets | `tickets[]`: `id`, `name`, `kind`, `price`, `quantity`, `sold`, `maxPerOrder` (default 10), `salesStart`, `salesEnd`, `subscriberOnly`, `freeForSubscribers` | Client edits tiers; `sold` is changed only by functions |
| Status | `status` (`draft`, `published`, `cancelled`, `unpublished`), `publishedAt`, `minPrice`, `cancelReason`, `cancelledAt`, `cancelledBy`, `reminderSent` | Functions |
| Series | `recurrence` (`type`, `frequency`, `count`, `intervalDays`, `dates`, `names`, `autoNumber`), `seriesId` | Client; occurrences by `generateRecurrences` |
| Counters | `stats` (`views`, `going`, `maybe`, `revenue`, `checkins`, `ticketsSold`), `fundraising` (`enabled`, `goal`, `charity`, `title`, `raised`, `donors`) | Functions (`raised` and `donors` only) |
| Organization | `orgId`, `orgName` | `proposeOrgEvent`, `reviewOrgProposal` |
| Admin | `featured`, `featuredAt`, `featuredBy`, `adminHold`, `adminHoldReason`, `adminHoldAt`, `adminHoldBy` | `adminUpdateEvent` |

### Sub-collections of `events/{eventId}`

| Path | Fields | Written by |
|---|---|---|
| `rsvps/{uid}` | `uid`, `eventId`, `user`, `status` (`going`, `maybe`, `not_going`, `pending`, `declined`, `cancelled`), `ticketCount`, `orderId`, `answers`, `plusOne`, `waiverAcceptedAt`, `source`, `checkedIn`, `checkedInAt`, `cancelledBy`, `reviewedAt` | `setRsvp`, `bookEvent`, `reviewRsvp`, `cancelBooking`, `checkIn`, `hostAddGuest`. Guests without an account get the ID `guest_<code>` |
| `promoCodes/{CODE}` | `type` (`percent`, `fixed`), `amount`, `maxUses`, `used`, `expiresAt`, `active`, `ticketTypeIds`, `adminDisabled`, `adminDisabledReason` | Host's client; `used` by `bookEvent`; `adminDisabled` by `adminSetPromoActive` |
| `campaigns/{id}` | `channel` (`email`, `sms`, `push`), `title`, `subject`, `body`, `audience`, `recipients`, `status` (`scheduled`, `sent`, `cancelled`), `scheduledAt`, `sentAt`, `overage`, `overageCost`, `delivery` (`email` for the email channel, sent over SMTP; `in_app` for SMS and push), `emailDelivery` (count per mail status, e.g. `{ sent: 12, 'skipped-example': 3 }`), `createdBy` | `sendCampaign`, `reminders`, `adminCancelCampaign` |
| `feedback/{uid}` | `rating` (1–5), `answers`, `comment`, `user`, `createdAt`, `updatedAt` | `submitFeedback` |
| `donations/{orderId}` | `uid`, `name`, `photoUrl`, `amount`, `message`, `anonymous`, `source`, `createdAt` | `donate`, `bookEvent` (donation at checkout) |

## `orders/{orderId}` and `tickets/{ticketId}`

Written **only by functions**. See [Booking & Payment Flow](doc:api/payment-flow).

| Collection | Fields |
|---|---|
| `orders` | `orderNo` (`EV-` + 8 characters), `checkoutId`, `kind` (`tickets`, `donation`, `plan`, `credits`, `subscription`), `eventId`, `eventTitle`, `userId`, `buyer`, `hostIds`, `items` (`ticketTypeId`, `name`, `qty`, `price`), `subtotal`, `discount`, `fees`, `donation`, `tax`, `total`, `promoCode`, `status` (`paid`, `held`, `refunded`, `cancelled`), `paymentMethod`, `testMode`, `payment`, `paymentId`, `refund`, `refundError`, `refundErrorAt`, `emailStatus`, `refundEmailStatus`, `ticketIds`, `addedBy` (host-added guests), `description`, `reviewedAt`, `refundedAt`, `refundedBy`, `refundReason`, `createdAt` |
| `tickets` | `eventId`, `orderId`, `userId`, `holderName`, `holderEmail`, `ticketTypeId`, `ticketTypeName`, `price`, `eventTitle`, `eventStartAt`, `eventLocation`, `eventImage`, `status` (`valid`, `held`, `used`, `cancelled`), `hostIds`, `seq` (position in the order, 0 = buyer), `checkedInAt`, `createdAt` |

A ticket's QR code holds `evento:ticket:<ticketId>`, which `checkIn` parses.

### Payment fields on an order

| Field | Meaning |
|---|---|
| `testMode` | `true` for simulated **Demo card** orders, host-added guests and free orders; `false` when a gateway took the money |
| `payment` | Gateway orders only: `id` (the `payments` document), `provider` (`stripe`, `paypal`, `razorpay`), `providerTxn` (Stripe PaymentIntent, PayPal capture or Razorpay payment ID), `method` (`card`, `paypal`, `upi`, a wallet such as `apple_pay`…), `brand`, `last4`, `amount` and `currency` (USD price), `chargeAmount` and `chargeCurrency` (what the provider charged), `mode` (`test` or `live`) |
| `paymentId` | Same as `payment.id`; used to fulfil a payment only once |
| `refund` | Provider refund: `provider`, `id`, `status` (`succeeded`, `pending`, `failed`), `providerStatus`, `amount`, `currency`, `at` |
| `refundError`, `refundErrorAt` | Set when cancelling an event could not refund this order at the provider; the order stays `paid` for support |
| `emailStatus`, `refundEmailStatus` | Result of the booking/receipt email and of the refund email: `sent`, `sent-test-override`, `skipped-example`, `skipped-prefs`, `no-address`, `not-configured`, `failed` |

## `payments/{pid}`

One document per hosted checkout, written **only by `payments.js`**. The payer can read their own (the app follows it live on the waiting screen).

| Field | Meaning |
|---|---|
| `uid`, `purpose` | Payer and purchase type: `tickets`, `donation`, `plan`, `credits`, `hostPlan` |
| `payload` | Server-priced inputs used at fulfilment (event, items, promo code, answers, guests; or plan, period, pack) |
| `eventId`, `hostId`, `quote`, `description` | Context for the order |
| `amount`, `currency` | Price in USD |
| `provider`, `chargeAmount`, `chargeCurrency`, `fx`, `mode` | Gateway, amount charged in its currency, fixed FX rate (or `null`), `test` or `live` |
| `status` | `creating` → `pending` → `fulfilling` → `fulfilled`; or `cancelled`, `failed`, `refunded`; `paid` if fulfilment hit an unexpected error and will be retried |
| `providerRef`, `checkoutUrl`, `returnOrigin` | Checkout Session / PayPal order / Payment Link ID, the hosted page URL and the app origin it returns to |
| `providerPayment` | `providerTxn`, `method`, `brand`, `last4`, `receiptUrl`, `payerEmail`, `vpa` |
| `orderId`, `result`, `error` | The order created and the result returned to the app, or the error |
| `refund`, `refundedAt` | Automatic or later refund record |
| `createdAt`, `paidAt`, `fulfillingAt`, `fulfilledAt`, `cancelledAt`, `lastWebhookAt` | Timestamps |

## `mailLog/{id}`

Every email attempt from `mail.js`: `template` (`welcome`, `booking`, `receipt_plan`, `receipt_credits`, `receipt_subscription`, `plan_notice`, `donation`, `refund`, `campaign`), `to` (masked, e.g. `jo***@gmail.com`), `uid`, `status` (as `emailStatus` above), `error`, `ref` (`orders/<id>`), `at`. No security rule matches it, so only the server can read or write it. See [Email (SMTP) & Templates](doc:admin/email-smtp).

## Social and messaging

| Path | Fields | Written by |
|---|---|---|
| `posts/{postId}` | `author`, `text` (≤ 5,000), `media`, `visibility` (`public`, `network`, `hidden`), `eventId`, `eventTitle`, `eventImage`, `location`, `orgId`, `sharedPostId`, `likeCount`, `commentCount`, `shareCount`, `editedAt`, `adminHidden`, `adminHiddenReason`, `visibilityBeforeHide` | Client (author); counters by triggers; hide fields by `adminModeratePost` |
| `posts/{id}/likes/{uid}` | `createdAt` | Client |
| `posts/{id}/comments/{id}` | `author`, `text` (≤ 2,000), `likeCount`, `createdAt` | Client |
| `chats/{chatId}` | `type` (`direct`, `group`, `event`, `match`), `memberIds`, `members`, `adminIds`, `unread`, `mutedBy`, `lastMessage`, `lastSenderId`, `lastAt`, `title`, `photoUrl`, `description`, `inviteCode`, `eventId`, `matchId`, `createdBy`, `adminLocked`, `adminArchived` | Chat functions; members change `unread`/`mutedBy`, group admins change `title`/`photoUrl`/`description` |
| `chats/{id}/messages/{id}` | `senderId`, `senderName`, `senderPhoto`, `type` (`text`, `image`, `event`, `post`, `system`, `sync_invite`, `intro`), `text`, `payload`, `media`, `reactions`, `deleted`, `editedAt`, `createdAt` | Client (`text`, `image`, `event`); functions for the rest |

## Networking

| Path | Fields | Written by |
|---|---|---|
| `matches/{id}` | `userIds`, `users`, `chatId`, `eventId`, `source` (`swipe`, `host_intro`), `score`, `reasons`, `rating`, `introducer`, `createdAt`. ID `m_…` (swipe) or `i_…` (host intro) | `swipe`, `sendHostIntros`, `rateIntro`, `unmatch` |
| `syncs/{id}` | `fromId`, `toId`, `userIds`, `users`, `mode` (`in_person`, `virtual`), `proposals` (up to 3: `title`, `address`, `eventId`, `at`), `note`, `status` (`pending`, `accepted`, `declined`, `cancelled`, `rescheduled`), `meetLink` (`https://meet.jit.si/Evento-<id>`), `chosenIndex`, `scheduledAt`, `lastProposerId`, `reminded`, `chatId` | `sendSync`, `respondSync`, `reminders` |
| `swipes/{uid}` and `swipes/{uid}/out/{targetId}` | `last`, `lastAt`; `like`, `eventId`, `at` | `swipe`, `rewindSwipe` |
| `verifications/{id}` | `uid`, `method` (`linkedin`, `selfie`, `id`, `admin`), `url`, `status` (`approved`, `revoked`), `by`, `note`, `revokedAt`, `createdAt` | `submitVerification`, `adminSetVerified` |

## Plans and organizations

| Path | Fields | Written by |
|---|---|---|
| `hostPlans/{planId}` | `hostId`, `host`, `kind`, `title`, `description`, `monthlyPrice`, `annualPrice`, `annualDiscountPct`, `showDiscountAs`, `benefits`, `eventIds`, `status` (`active`, `archived`), `subscriberCount`, `revenue` | Host's client; counters by `subscribeHostPlan` and the cancel path |
| `subscriptions/{id}` | `planId`, `hostId`, `userId`, `user`, `planTitle`, `kind`, `period`, `price`, `status` (`active`, `cancelled`, `expired`), `startedAt`, `renewsAt`, `orderId`, `cancelledAt`, `cancelReason`, `cancelledBy` | `subscribeHostPlan`, `unsubscribeHostPlan`, `adminCancelSubscription`, `reminders` |
| `orgs/{orgId}` | `name`, `nameLower`, `handle`, `about`, `category`, `city`, `logoUrl`, `coverUrl`, `links`, `ownerId`, `adminIds`, `memberIds`, `followerCount`, `eventCount`, `attendeeCount`, `verified`, `status` (`active`, `suspended`), `suspendReason` | `createOrg`; org admins edit content; members, counters and status by functions |
| `orgs/{id}/followers/{uid}` | `at` | `followOrg` |
| `orgs/{id}/proposals/{id}` | `orgId`, `eventId`, `eventTitle`, `eventImage`, `proposer`, `message`, `status` (`pending`, `accepted`, `declined`), `reviewedBy`, `reviewedAt` | `proposeOrgEvent`, `reviewOrgProposal` |
| `orgs/{id}/invites/{id}` | `email`, `role`, `invitedBy`, `status: 'pending'` | `inviteOrgMember` (no Evento account yet) |

## Platform, moderation and admin

| Path | Fields | Written by |
|---|---|---|
| `reports/{id}` | `kind` (`user`, `post`, `comment`, `event`, `message`, `org`), `targetId`, `reason`, `details`, `createdAt`; `status`, `resolution`, `note`, `resolvedAt`, `resolvedBy` | Client creates; `adminResolveReport` closes |
| `invites/{id}` | `kind: 'event_role'`, `eventId`, `role`, `email`, `name`, `invitedBy` | `publishEvent`, `inviteRole` (people without an account) |
| `meta/cities` | `list` | `onEventWritten` (adds the city of every published event), `adminUpdateConfig` |
| `config/categories`, `config/interests`, `config/app` | `items` (`name`, `emoji`); `items`; `supportEmail`, `announcement`, `announcementLevel`, `maintenanceMode` | `adminUpdateConfig` |
| `adminAudit/{id}` | `actor` (`uid`, `email`, `role`), `action`, `target` (`kind`, `id`, `label`), `before`, `after`, `reason`, `at` | Admin callables, `tools/set_admin.js` |
| `broadcasts/{id}` | `title`, `body`, `deepLink`, `audience`, `targeted`, `delivered`, `status` (`sending`, `sent`), `createdBy`, `sentAt`, `batches` | `adminSendBroadcast` |
| `adminInvites/{id}` | `email`, `uid`, `role`, `created`, `invitedBy` | `adminInviteAdmin` |
| `deletedAccounts/{id}` | `uid`, `reason`, `at` | `deleteAccount` |

:::note What the app reads live
The app reads `meta/cities` live. `config/categories`, `config/interests` and `config/app` are saved and validated by the Admin Panel, but the app still uses its built-in lists. See [Content & Config](doc:admin/content).
:::

**Next:** [Cloud Functions Reference →](doc:api/cloud-functions)
