---
title: Cloud Functions Reference
description: Every Evento Cloud Function grouped by file: the 72 app callables, the payment webhook, 9 Firestore triggers and the reminders job, with auth, secrets and side effects.
---

Evento's backend has **126 functions**: 72 callables used by the app, 1 HTTPS endpoint (`paymentWebhook`), 9 Firestore triggers and 1 scheduled job (this page), plus 43 Admin Panel callables ([Admin API & Roles](doc:api/admin-api)). They are CommonJS modules for **Cloud Functions v2** on **Node.js 22**, all in region **`asia-south1`**. `functions/index.js` loads the modules and exports every function whose name does not start with `_`; internal helpers such as `_bookCore` are shared between modules but never deployed.

The `onCall` wrapper in `functions/src/common.js` sets the region, CORS, the auth check and error mapping, and accepts options: `auth` (default `true`), `secrets` (Secret Manager parameters from `secrets.js`), `timeoutSeconds` (default 60) and `memory` (default `256MiB`). Cloud Functions v2 only exposes a secret to a function that declares it, so every function that charges, refunds or sends email lists the secrets it needs (see [Secrets per function](#secrets-per-function)).

**Auth** in the tables below means:

| Value | Meaning |
|---|---|
| Public | Created with `{ auth: false }`; works signed out |
| Signed in | Any signed-in user (the default). Most also need a profile (`mustUser`) |
| Host | Signed in and `hostId` or in `hostIds` of the event (`mustHost`), otherwise *"Only the event host can do this."* |

Inputs are the fields of the `data` object the client sends. Every callable trims and length-limits its strings, and throws an `HttpsError` with a readable message on bad input.

## `users.js`: profile, connections, insights

| Function | Auth | Key inputs | What it does |
|---|---|---|---|
| `bootstrapUser` | Signed in | `firstName`, `lastName` | Creates `users/{uid}` on first sign-in (Explorer and Community plans, zero credits and stats, `onboarded: false`), filling name, e-mail, phone and photo from the sign-in token. Does nothing if the profile exists. Sends the welcome email |
| `checkUsername` | Signed in | `username` | Returns `available` (and a `reason`). Usernames are 3–24 characters: `a–z`, `0–9`, `.` and `_` |
| `setUsername` | Signed in | `username` | Transaction: reserves `usernames/{name}`, releases the old one, sets `users/{uid}.username`. *"That username is taken."* |
| `updateContact` | Signed in | – | Copies the Auth e-mail and phone into the profile |
| `sendConnectionRequest` | Signed in | `targetId`, `source` | Writes `outgoing` / `incoming` on both sides and notifies. Accepts at once if the other person already asked. Fails if blocked. **Explorer plan: 5 requests per month** (`resource-exhausted`, `reason: connections`) |
| `respondConnection` | Signed in | `fromId`, `accept` | Accept: both sides `connected`, `stats.connections` +1 and **+5 points** each, notification. Decline: removes both sides. Marks the request notification handled |
| `removeConnection` | Signed in | `targetId` | Removes both sides; if they were connected, reverses the counters and the 5 points each |
| `connectByCard` | Signed in | `targetId` | Scanned QR / NFC business card: connects immediately |
| `setFollow` | Signed in | `targetId`, `follow`, `posts`, `events` | Writes `following` / `followers` and the `followers`, `following` counters |
| `trackView` | Public | `kind` (`event`, `user`), `id` | Event: `stats.views` +1 and the host's `daily.eventViews` (not for the host's own views). Profile: `stats.views`, `daily.profileViews` and `viewers/{uid}` |
| `profileInsights` | Signed in | `range` (`7d`, `30d`, `90d`) | Profile and event views per day, revenue, attendance, SMS/e-mail sent, promo redemptions and per-event figures from paid orders |
| `blockUser` | Signed in | `targetId` | Writes `blocked/{targetId}` and removes any connection (with counters and points) |
| `deleteAccount` | Signed in | `reason` | Logs `deletedAccounts`, frees the username, removes the reverse connections, deletes `users/{uid}` recursively and the Auth account |

## `events.js`: events, bookings, check-in, campaigns

| Function | Auth | Key inputs | What it does |
|---|---|---|---|
| `publishEvent` | Host | `eventId` | Validates title (3+), start, end after start, location or virtual. **Community plan:** no paid tickets, no recurring events, at most **75** attendees per event and **3** events per month (`reason`: `paid_tickets`, `recurring`, `attendee_limit`, `events_limit`). Paid tickets need payouts connected (`reason: payouts`). Blocked when cancelled or `adminHold`. Sets `published`, `minPrice`, `publishedAt`; first publish adds `stats.hosted` +1, **+50 points**, notifies co-hosts/sponsors/speakers and followers who opted into events, and writes `invites` for people without an account |
| `generateRecurrences` | Host | `eventId` | Creates the occurrences of a series (up to 12, default 2) or an ongoing event (8) as sibling events with `seriesId`, using `dates` or `frequency` (`weekly`, `biweekly`, `monthly`, `custom` + `intervalDays`). Skips dates that already exist |
| `cancelEvent` | Host | `eventId`, `reason`, `notify` | Status `cancelled`. Gateway orders are refunded at the provider first; a provider failure leaves that order `paid` with `refundError` and lists it in `refundFailures`. Every other `paid`/`held` order becomes `refunded` (points reversed), every ticket `cancelled`, RSVPs notified, refund email to paying buyers |
| `validatePromo` | Public | `eventId`, `code` | Returns `valid`, `type`, `amount`, `label` ("20% off") or the reason it is invalid |
| `quoteOrder` | Public | `eventId`, `items` `{ticketTypeId: qty}`, `promoCode`, `donation` | Server-side quote: `lines`, `subtotal`, `discount`, `fees`, `donation`, `total`, `currency`, `promo`, `subscriber` |
| `bookEvent` | Signed in | `eventId`, `items`, `promoCode`, `donation`, `paymentMethod`, `checkoutId`, `guests`, `answers`, `waiverAccepted`, `plusOne`, `confirmRepeat` | Free bookings, approval requests and the simulated **Demo card** checkout. In live mode a paid booking without a gateway is refused (*"Choose a payment method to pay for these tickets."*, `reason: payment_required`). Gateway payments reach the same `bookCore` through `verifyPayment`. Sends the booking email with QR codes. See [Booking & Payment Flow](doc:api/payment-flow) |
| `setRsvp` | Signed in | `eventId`, `status` (`going`, `maybe`, `not_going`, `cancelled`), `answers`, `plusOne`, `waiverAccepted` | Free events only. *Going* creates a free order and ticket and **+10 points**; *going* on an approval event becomes `pending`. Checks capacity (*"This event is full."*). Sends the RSVP confirmation email with the QR code |
| `cancelBooking` | Signed in / Host | `eventId`, `userId` (host removing a guest), `orderId` (one order) | Cancels a booking: refunds gateway orders at the provider **before** anything else changes (a provider error cancels nothing), then restores inventory and stats, reverses points and sends the refund email |
| `reviewRsvp` | Host | `eventId`, `userId`, `approve` | Approve: held orders `paid`, tickets `valid` (or a free ticket is issued), RSVP `going`, **+10 points**. Decline: orders `refunded`, inventory released, RSVP `declined` |
| `hostAddGuest` | Host | `eventId`, `name`, `email`, `phone`, `ticketTypeId`, `qty` (1–20), `method` (`cash`, `inApp`, `tapToPay`, `comp`) | Adds a guest at the door: order with `addedBy`, tickets, RSVP (`guest_<code>` if the e-mail has no account). `comp` is free |
| `checkIn` | Host | `eventId`, `qr` or `userId`, `undo` | Parses `evento:ticket:<id>`; returns `result` `checked_in`, `duplicate`, `undone`, `not_checked_in`, `invalid` or `wrong_event` with the holder's name. Updates the ticket (`used`), RSVP `checkedIn`, `stats.checkins` and the attendee's `stats.attended` |
| `donate` | Signed in | `eventId`, `amount` ($1–$100,000), `paymentMethod`, `anonymous`, `message` | Simulated donation, only while `PAYMENTS_MODE=test`; real donations use `createPayment` with `purpose: 'donation'`. Fundraising events only: `donation` order, `donations/{orderId}`, `fundraising.raised` and `donors`, host notified, donation receipt email |
| `eventAnalytics` | Host | `eventId` | Revenue, fees, discounts, donations, tickets, orders, going/maybe/pending, check-in rate, sales by ticket type and day, payment methods, feedback average. **Self-heals** `stats.revenue`, `ticketsSold`, `going`, `checkins` |
| `submitFeedback` | Signed in | `eventId`, `rating` (1–5), `answers`, `comment` | Only attendees with a `going` RSVP. Editing keeps the original time and does not notify the host again |
| `getMyFeedback` | Signed in | `eventId` | The caller's own feedback (the rules let only hosts read `feedback`) |
| `sendCampaign` | Host | `eventId`, `channel` (`email`, `sms`, `push`), `title`, `subject`, `body`, `audience`, `scheduleAt`, `allowOverage` | Audiences: `all`, `going`, `checked_in`, `not_checked_in`, `maybe`, `pending`. E-mail/SMS need Growth or Enterprise and use the monthly allowance, then bought credits; beyond that it fails with the overage cost unless `allowOverage`. Every recipient gets an in-app notification; the **email** channel is also sent over SMTP (`delivery: 'email'`, per-status tally in `emailDelivery`). SMS has no gateway yet and is delivered in-app (`delivery: 'in_app'`). A future `scheduleAt` stores it as `scheduled` |
| `inviteRole` | Host | `eventId`, `role` (`cohost`, `sponsor`, `speaker`), `uid` or `name`/`email` | Adds the person to `hosts`, `sponsors` or `speakers` as `invited` and notifies them, or writes an e-mail `invites` document |
| `setRole` | Host | `eventId`, `uid`/`email`/`name`, `role` (or `none`) | Moves or removes a role (never the owner) and recomputes `hostIds` |
| `respondRoleInvite` | Signed in | `eventId`, `accept` | Accept: status `accepted`, co-hosts join `hostIds` and `stats.hosted`. Decline: removed |
| `generateEventDraft` | Signed in | `prompt`, `format`, `title`, `date`, `venue`, `tzOffset` | AI event draft (Gemini or the template generator) |
| `generateDescription` | Signed in | `title`, `category`, `notes`, `kind` (`event`, `session`) | AI description text |
| `askAiEvents` | Public | `question`, `city`, `tzOffset` | Natural-language search over up to 200 upcoming published events (understands *tonight*, *weekend*, *this week*, *free*); returns `answer` and `events` |
| `hostIntroSuggestions` | Host | `eventId`, `mode` (`interests`, `objectives`, `random`) | Pairs `going` attendees by match score |
| `sendHostIntros` | Host | `eventId`, `pairs` (≤ 200), `message` | Creates a `host_intro` match and match chat for each pair |

## `chat.js`: conversations

| Function | Auth | Key inputs | What it does |
|---|---|---|---|
| `openDirectChat` | Signed in | `otherId` | Opens or creates `chats/dm_{a}_{b}`. Fails if you are blocked |
| `createGroupChat` | Signed in | `name`, `memberIds` (≤ 256), `photoUrl`, `description` | Creates a group with you as admin, an `inviteCode` and a system message |
| `openEventChat` | Signed in | `eventId` | Joins `chats/event_{eventId}`: hosts, or attendees with a `going` RSVP. Fails if the host turned the event chat off |
| `joinChatByInvite` | Signed in | `code` | Joins a group by invite code (event chats still need a `going` RSVP) |
| `chatInviteCode` | Signed in | `chatId` | Returns (or creates) the group's invite code. Members only, not for direct or match chats |
| `leaveChat` | Signed in | `chatId` | Leaves; promotes the first member if the last admin left |
| `updateGroupMembers` | Group admin | `chatId`, `add`, `remove`, `admin` + `isAdmin` | Adds or removes members and admins of group and event chats |

## `business.js`: plans, credits, host plans, organizations

| Function | Auth | Key inputs | What it does |
|---|---|---|---|
| `purchasePlan` | Signed in | `audience` (`attendee`, `host`), `planId`, `period` (`monthly`, `annual`), `paymentMethod` | **Simulated checkout, only while `PAYMENTS_MODE=test`** (real purchases use `createPayment` with `purpose: 'plan'`). `plan` order, plan fields and end date on the profile; buying the same plan again extends it from its current end date; paid attendee plans set `verified`; receipt email |
| `cancelPlan` | Signed in | `audience`, `reason` | Status `cancelled`; access continues until the end date (`accessUntil`); no renewal reminder is sent |
| `undoCancelPlan` | Signed in | `audience` | Status back to `active` |
| `buyCredits` | Signed in | `packId`, `paymentMethod` | **Simulated checkout, only while `PAYMENTS_MODE=test`** (real purchases: `purpose: 'credits'`). `credits` order and the credits (`aiIntros`, `swipes`, `sms`, `email`), or unlimited swipes for 1 or 12 months; receipt email |
| `connectPayouts` | Signed in | – | **Still test mode**, even with Stripe configured for checkout: sets `stripeConnected: true`, `payouts.mode: 'test'`. Collected money settles in your own gateway account; real host payouts need Stripe Connect, which is not built |
| `syncPlanEvents` | Plan owner | `planId` | Growth+ only. Links the plan's `eventIds` to the events' `subscriptionPlanIds` (or unlinks an archived plan) |
| `subscribeHostPlan` | Signed in | `planId`, `period`, `paymentMethod` | Free plans always; paid plans only as a simulated checkout while `PAYMENTS_MODE=test` (real purchases: `purpose: 'hostPlan'`). `subscription` order, `subscriptions` document, plan `subscriberCount` and `revenue`, host `stats.subscribers`; milestone notification at 100, 500 and 1,000 subscribers. Not your own plan; a live paid plan is renewed (extended), a free one is refused twice; receipt email for paid plans |
| `unsubscribeHostPlan` | Subscriber | `subscriptionId`, `reason` | Cancels; access continues until `renewsAt` |
| `planAnalytics` | Plan owner | `planId` | Subscribers, MRR, revenue, churn, monthly/annual split and daily series |
| `createOrg` | Signed in | `name`, `about`, `category`, `city`, `logoUrl` | Creates `orgs/{id}` with you as owner, admin and member |
| `inviteOrgMember` | Org admin | `orgId`, `uid` or `email`, `role` (`admin`, `owner`) | Makes an existing user an admin, or transfers ownership (owner only); an unknown e-mail gets an `orgs/{id}/invites` entry |
| `removeOrgMember` | Org admin or self | `orgId`, `uid` | Removes a member; never the owner |
| `followOrg` | Signed in | `orgId`, `follow` | Follower document and `followerCount` |
| `proposeOrgEvent` | Event host | `orgId`, `eventId`, `message` | Org admins list the event at once; others create a `pending` proposal and notify the org admins |
| `reviewOrgProposal` | Org admin | `orgId`, `proposalId`, `accept` | Accepting lists the event (`orgId`, `orgName`, `eventCount`, `attendeeCount`) |
| `shareContent` | Signed in | `kind` (`event`, `post`), `id`, `target` (`feed` or `chat:<chatId>`), `note` | Shares to your feed as a `network` post, or as a message into a chat you belong to |

## `matching.js`: AI matching and Network Syncs

| Function | Auth | Key inputs | What it does |
|---|---|---|---|
| `matchSuggestions` | Signed in | `eventId`, `limit` (≤ 50) | Ranked profiles from an event's going/maybe RSVPs, or from up to 300 onboarded users. Skips swiped, connected and blocked people |
| `swipe` | Signed in | `targetId`, `like`, `eventId` | **10 free swipes a day**, then swipe credits (`reason: swipes`); unlimited on Founder Pass or with unlimited swipes. A mutual like creates a match and a match chat |
| `rewindSwipe` | Signed in | – | Undoes the last swipe. Not on Explorer unless unlimited (`reason: rewind`) |
| `rateIntro` | Match member | `matchId`, `rating` (1–5) | Stores your rating of the intro |
| `submitVerification` | Signed in | `method` (`linkedin`, `selfie`, `id`), `url` | **Auto-approves** a well-formed LinkedIn URL or an uploaded `https://` file, writes `verifications` and sets `verified` |
| `aiIntro` | Signed in | `targetId` | AI intro text and match reasons. Evento Member gets 5 a month and Founder Pass is unlimited; otherwise it uses one `credits.aiIntros`. Refused with `resource-exhausted` (`reason: intros`) when none are left, and refunded if generation fails |
| `sendSync` | Signed in | `toId`, `mode` (`in_person`, `virtual`), `proposals` (1–3, future times), `note`, `matchId` | Creates `syncs/{id}` (virtual gets a Jitsi link), a `sync_invite` message and a notification |
| `respondSync` | Sync member | `syncId`, `action` (`accept`, `decline`, `cancel`, `reschedule`), `choice`, `proposals`, `mode` | Updates the sync, posts a system message and notifies the other person |
| `unmatch` | Match member | `matchId` | Deletes the match and removes you from the match chat |

## `payments.js`: hosted checkout and webhooks

Real payments use the providers' hosted pages: Stripe Checkout, PayPal Orders v2 and Razorpay Payment Links. The provider REST calls live in `gateways.js`; the business flow is here. See [Booking & Payment Flow](doc:api/payment-flow) and [Payment Gateways](doc:admin/payment-gateways).

| Function | Auth | Key inputs | What it does |
|---|---|---|---|
| `paymentConfig` | Public | – | Returns `currency` (`USD`), `simulated` and `mode` (`test` while `PAYMENTS_MODE=test`), the `providers` usable for USD orders (`id`, `label`, `sub`, `currency`, `fx`, `test`) and the configured providers that are `unavailable` because they charge another currency and no `PAYMENTS_FX_*` rate is set |
| `createPayment` | Signed in | `purpose` (`tickets`, `donation`, `plan`, `credits`, `hostPlan`), `provider` (`stripe`, `paypal`, `razorpay`), `returnBase`, plus the fields the direct callable takes | Prices the purchase on the server (client amounts are ignored), runs the same eligibility checks, writes `payments/{pid}` and returns `pid` and `url`, the provider's hosted page. Refuses free orders (`reason: free`), approval-required events (`reason: requires_approval`) and unavailable providers (`reason: provider_unavailable`). The provider returns to `<origin>/?evpay=<pid>`; the origin must be one of the app origins allowed by `returnOrigin` in `payments.js` |
| `verifyPayment` | Payer or staff | `pid`, `cancel` | Asks the provider (and captures an approved PayPal order), checks amount and currency, then fulfils exactly once through `bookCore`, `donateCore`, `purchasePlanCore`, `buyCreditsCore` or `subscribeCore`. If fulfilment fails for a business reason (sold out, price changed, event closed, already subscribed) the payment is refunded in full. Returns `status`: `pending`, `processing`, `fulfilled`, `cancelled`, `failed` or `refunded` |
| `paymentWebhook` | HTTPS (`onRequest`) | Provider event (POST) | Safety net: reads the `pid` from a Stripe (`stripe-signature`), PayPal (`paypal-transmission-id`) or Razorpay (`x-razorpay-signature`) event and runs the same verify-and-fulfil. Stripe signatures are checked with `STRIPE_WEBHOOK_SECRET`, Razorpay with `RAZORPAY_WEBHOOK_SECRET` when it is set. The provider API is always re-queried, so a forged event cannot fulfil anything. Answers 500 on errors so the provider retries |

## Helper modules (not deployed)

| File | Purpose |
|---|---|
| `common.js` | Admin SDK, `REGION`, `APP_URL`, the `onCall` wrapper, `notify()`, `paymentsSimulated()` (reads `PAYMENTS_MODE`) |
| `secrets.js` | `defineSecret` for `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD`, and the lists `PAY`, `MAIL` and `PAY_MAIL` |
| `gateways.js` | Provider clients over REST (no SDKs): create, status, cancel and refund for Stripe, PayPal and Razorpay; webhook signature checks; fixed FX rates (`PAYMENTS_FX_<FROM>_<TO>`) |
| `refunds.js` | `refundOrderPayment` and `refundOrders`: full, idempotent provider refunds (key `evrefund_<orderId>`) for orders with `testMode: false`. Simulated orders are refunded in Firestore only |
| `mail.js` | SMTP over nodemailer and the HTML templates (welcome, booking with QR, receipt, plan notice, donation, refund, campaign). Never throws; every attempt is logged to `mailLog`. See [Email (SMTP) & Templates](doc:admin/email-smtp) |
| `plans.js`, `ai.js`, `matching_core.js` | Prices and limits, AI generation, match scoring |

## `triggers.js`: triggers and the scheduler

| Function | Fires on | What it does |
|---|---|---|
| `onMessageCreated` | `chats/{chatId}/messages/{id}` created | Sets `lastMessage` (with previews such as "📷 Photo"), `lastSenderId`, `lastAt`, and `unread.{uid}` +1 for the other members (not for system messages) |
| `onPostCreated` | `posts/{postId}` created | Fans the post out to `users/{uid}/feed` for the author and their connections (batches of 400); **+2 points** |
| `onPostDeleted` | `posts/{postId}` deleted | **−2 points**; deletes likes and comments |
| `onLikeCreated` / `onLikeDeleted` | `posts/{id}/likes/{uid}` | `likeCount` ±1; notifies the author on a like |
| `onCommentCreated` / `onCommentDeleted` | `posts/{id}/comments/{id}` | `commentCount` ±1; notifies the author on a comment |
| `onEventWritten` | `events/{eventId}` written | Adds the city of a published event to `meta/cities` |
| `onUserWritten` | `users/{uid}` written | Awards badges in a transaction (`first_host`, `super_host`, `first_event`, `regular`, `connector`, `networker`, `verified`, `rising_star`) and sends one notification per badge |
| `reminders` | Every 15 minutes (UTC) | Plan lifecycle (`lifecycle.js`): renewal reminders 3 days before a plan or paid host-plan subscription ends, then the move to the free plan or `expired`. Network Sync reminders ~30 minutes before, "starts in 1 hour" reminders to `going` RSVPs (once, `reminderSent`), and sends scheduled campaigns that are due (email campaigns over SMTP) |

## Secrets per function

| Secrets declared | Functions |
|---|---|
| `PAY` (Stripe, PayPal and Razorpay secrets) | `paymentConfig`, `createPayment` |
| `PAY_MAIL` (payment secrets and the SMTP login) | `verifyPayment`, `cancelEvent`, `cancelBooking`, `adminRefundOrder`, `adminUpdateEvent` |
| `PAY_MAIL` and `STRIPE_WEBHOOK_SECRET` | `paymentWebhook` |
| `MAIL` (SMTP login) | `bootstrapUser`, `bookEvent`, `setRsvp`, `donate`, `sendCampaign`, `purchasePlan`, `buyCredits`, `subscribeHostPlan`, `reminders` |

All six secrets must exist in Secret Manager before these functions deploy, even for a provider you do not use. See [Secrets & Environment](doc:installation/environment-configuration).

## Configuration

| Setting | Where | Default | Used by |
|---|---|---|---|
| `PAYMENTS_MODE` | `functions/.env` | `test` | `common.js`: `test` keeps the simulated **Demo card** checkout, `live` refuses it |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET` | Secret Manager | – | `gateways.js`, `payments.js` (`sk_test_...` and `rzp_test_...` keys mean test mode) |
| `STRIPE_CURRENCY`, `PAYPAL_CLIENT_ID`, `PAYPAL_ENV`, `PAYPAL_CURRENCY`, `RAZORPAY_KEY_ID`, `RAZORPAY_CURRENCY`, `PAYMENTS_FX_USD_INR`, `RAZORPAY_WEBHOOK_SECRET` | `functions/.env` | `USD`, –, `sandbox`, `USD`, –, `INR`, unset, unset | `gateways.js`, `payments.js` |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Secret Manager | – | `mail.js` |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_SCHEME`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `MAIL_LOGO_URL`, `MAIL_BLOCK_DOMAINS`, `TEST_EMAIL_TO` | `functions/.env` | `smtp.gmail.com`, `587`, `smtp`, … | `mail.js` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | `functions/.env` or a secret | empty (template generator), `gemini-2.0-flash` | `ai.js`: event drafts, descriptions, intros, Ask AI |
| `REGION`, `APP_URL` | Constants in `common.js` | `asia-south1`, `https://evento-infidec.web.app` | Everything; `APP_URL` is also the fallback payment return origin and the link base in emails |

A value in `functions/.env` is loaded into `process.env` on deploy. A Secret Manager value reaches a function only when the function declares it. If you store the Gemini key as a secret, add it to `secrets.js` and to the `secrets` option of the AI callables. See [Secrets & Environment](doc:installation/environment-configuration) and [AI Features (Gemini)](doc:app/ai-features).

:::tip Deploying many functions
Deploying 126 functions at once can hit the Cloud Functions per-minute quota (HTTP 429). `tools/deploy_batches.sh` and `tools/deploy_admin_functions.sh` deploy in batches of 15. See [Test & Maintenance Tools](doc:api/tools#deploy-scripts).
:::

**Next:** [Admin API & Roles →](doc:api/admin-api)
