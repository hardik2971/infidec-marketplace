---
title: Networking & Verification
description: Matches, Syncs (1:1 meetups), verified members and verification history, and how moderators revoke or re-verify a member's badge.
---

**Networking** (`/networking`) gives staff a view of Evento's professional networking features: who matched, which meetups were proposed, and who carries the verified badge. All roles can read it; moderators can revoke or restore verification. The page is `lib/features/networking/networking_page.dart`; the backend is `adminListNetwork` and `adminSetVerified`.

![Networking](/docs/evento/images/admin-networking.webp "Networking with KPIs and the Matches, Syncs, Verified members and Verification history tabs")

## KPIs

Matches, Syncs, Accepted syncs, Verified members (profiles with `verified: true` now) and Revocations.

## Tabs

Switch with the pills or deep link with `/networking?tab=matches|syncs|verified|verifications`.

| Tab | Source | Columns | Filter |
|---|---|---|---|
| **Matches** | `matches` | Pair, Source, Score, Event, Matched | Source: Swipe, AI intro, At an event |
| **Syncs** | `syncs` | Members, Mode (in person or virtual), Place (or number of proposals), Status, When | Status: Pending, Accepted, Declined, Cancelled, Completed |
| **Verified members** | Users with the badge | Member, Record (method, or *No record (seeded or older)*), By, Verified | — |
| **Verification history** | `verifications` | Member, Method, By (staff email or *Member*), Status, Date | Status: Approved, Revoked, Pending |

Each tab has its own search ("Search member name", "Search name or email", "Search method or UID").

On the two verification tabs a banner explains the difference: "Verified members are everyone who has the verified badge right now. Verification history only holds verifications and revocations made in the app or this console, so seeded and older badges show 'No record'."

## Drawers

- **Match**: both people (click to open their profiles), source and score tags, **Why they matched** (the matching reasons), and Details (Matched, Event, Ratings, Match ID). "Conversations between matched members are private — the console shows only metadata."
- **Sync**: who *Proposed the Sync* and who was *Invited*, and the **Plan** (Proposals, Chosen place, Scheduled, Created, Sync ID).
- **Verification**: status and method, the **Record** (Recorded, By, Note, Revoked with reason, Document *On file* when the member submitted a LinkedIn URL, selfie or ID) and the actions below.
- Clicking a row on **Verified members** opens the user's profile directly.

Matches and Syncs are read-only. See [AI Matching & Meetups](doc:guide/matching) for how members create them.

## Revoke or re-verify (Moderator role)

The Verification drawer shows **Revoke verification** while the member has the badge, or **Re-verify** once it is gone, plus **Profile**.

| Action | Dialog | Effect |
|---|---|---|
| **Revoke verification** | "Revoke verification for *name*? — Removes the verified badge everywhere in the app and marks previous approvals as revoked." **Reason** required | `verified: false`, the `verification` field is deleted and every approved record for the user becomes `revoked` with your reason. Audit `user.unverify` |
| **Re-verify** | "Re-verify *name*? — Adds the verified badge back and records an approval." Optional note | `verified: true` with method `admin`, a new *approved* record, and the notification "You're verified". Audit `user.verify` |

The same callable is behind **Verify / Remove verification** on the [user profile](doc:admin/users).

:::note Identity verification auto-approves
In the shipped backend, `submitVerification` approves an uploaded ID immediately, so *Pending* records and the Dashboard's **Pending verifications** tile stay at 0. To review IDs manually or through a KYC provider, change `submitVerification` in `functions/src/matching.js` to leave the record pending and approve it later (README §5).
:::

## Related

:::cards
- [Users](doc:admin/users) Verify from the user profile.
- [AI Features (Gemini)](doc:app/ai-features) How AI intros are generated.
- [Your Profile, QR & Insights](doc:guide/profile) Where members see their badge.
:::

**Next:** [Messaging →](doc:admin/messaging)
