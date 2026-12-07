---
title: Messaging
description: Conversation metadata for direct, match, group and event chats — never message content — and how moderators lock, unlock, archive or restore group and event chats.
---

**Messaging** (`/messaging`) lets staff see that conversations exist, who is in them and how active they are, without reading them. "Conversation metadata only — the console never shows message content (except a reported message, from Reports)." All roles can browse; moderators can lock and archive group and event chats. The page is `lib/features/messaging/messaging_page.dart`; the backend is `adminListChats`, `adminGetChat` and `adminSetChatState`.

![Messaging](/docs/evento/images/admin-messaging.webp "Conversations by type and state, with member avatars and last activity")

## Conversation list

- **KPIs**: Conversations, Direct (direct and match chats), Groups, Event chats, Active this week, Locked.
- **Search**: "Search title or member".
- **Filters**: **Type** (Direct, Match, Group, Event) and **State** (Active, Locked, Archived).
- **Columns**: **Conversation** (title, type and member count), **Members** (avatar stack), **State**, **Last activity**, **Created**.
- Sorted by last activity.

Direct and match chats have no title, so the console shows the members' names joined with "&".

Deep link: `/messaging?open=<chatId>` opens a conversation's drawer. Reports and the audit log use it.

## Conversation drawer

- Title, state chip and type tag.
- A banner: "Only metadata is shown. Message content is never loaded here." For direct and match chats: "Direct and match conversations are private between two members and can't be locked. Act on the account from a report instead."
- **Activity**: Messages (a count only), Members, Muted by, Last activity, Created, Event (for event chats), Invite link (*Enabled* or *None*), Chat ID.
- **Members**: everyone in the chat, with *Group admin* tags. Click a member to open their profile.
- **Admin history**.

## Lock, archive and restore (Moderator role)

The buttons appear only on **group** and **event** chats.

| Button | Dialog | Reason | Effect | Audit |
|---|---|---|---|---|
| **Lock** | "Lock '*title*'? — Members can still read the history but can't send new messages (enforced by Firestore rules). A system message explains the pause." | **Reason (audit log)** required | `adminLocked: true` | `chat.lock` |
| **Unlock** | "Unlock '*title*'? — Members can send messages again." | Optional | Lock cleared | `chat.unlock` |
| **Archive** | "Archive '*title*'? — Locks the conversation and flags it archived." | Required | `adminLocked: true` and `adminArchived: true` | `chat.archive` |
| **Unarchive** | "Restore '*title*'? — Clears the archive and lock; members can message again." | Optional | Both flags cleared | `chat.unarchive` |

Each action also posts a system message from "Evento" into the chat:

- Lock: "This conversation was locked by Evento moderators. New messages are paused."
- Archive: "This conversation was archived by Evento moderators."
- Unlock or unarchive: "Evento moderators re-opened this conversation."

**In the app**, a lock takes effect immediately: the Firestore rule for new messages requires `adminLocked != true`, so sending fails for every member. A red banner in the drawer shows who locked the chat, when and why.

:::warning Archive is not honoured by the app yet
The app does not read `adminArchived`. An archived chat stays in members' inboxes; it behaves exactly like a locked chat (readable, no new messages). Treat **Archive** as "lock and mark for record keeping" until the app filters archived chats.
:::

To deal with a person rather than a chat, use [Reports & Moderation](doc:admin/reports) or [Users → Suspend](doc:admin/users).

## Related

:::cards
- [Messages & Group Chats](doc:guide/messages) Chats from the member's side.
- [Reports & Moderation](doc:admin/reports) Reveal a single reported message.
- [Security Rules](doc:api/security-rules) The rule that blocks messages in locked chats.
:::

**Next:** [Notifications & Broadcast →](doc:admin/broadcast)
