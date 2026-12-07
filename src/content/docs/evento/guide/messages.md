---
title: Messages & Group Chats
description: The Evento Messages tab: direct messages, group chats, event chats, match chats, invite links, message actions, muting, leaving and group administration.
---

The **Messages** tab holds every conversation a user has: one-to-one chats, groups, event chats and match chats. It is locked for guests ("Chat with your connections, groups and event attendees."). The code is in `lib/features/messages/` (`inbox_screen.dart`, `chat_screen.dart`, `chat_info_screen.dart`, `compose_screens.dart`, `join_chat_screen.dart`) and the server side is `evento_backend/functions/src/chat.js` plus the `onMessageCreated` trigger.

## 1. Chat types

| Type | Created by | Who is in it |
|---|---|---|
| **Direct** | **Message** on a profile or person row (`openDirectChat`) | Two people |
| **Group** | **New Group** (`createGroupChat`) | Up to 256 members; the creator is admin |
| **Event** | **Event Chat** on an event page (`openEventChat`) | Attendees who are going; the event's hosts are admins |
| **Match** | A mutual swipe or a host intro | The two matched people (plus the host for host intros) |

All chats live in the `chats` collection with messages in `chats/<id>/messages`.

## 2. The inbox

![Messages](/docs/evento/images/app-messages.webp "Inbox with filters, unread counts and the new message button")

The inbox (titled **Messages**, with "N unread") has a **Search** box and filters: **All**, **Unread**, **Groups**, **Events** and **Matches**. Each row shows the photo, name, the last message ("You: …" for your own), the time and an unread badge. Swipe a row to the left for **Mute** / **Unmute** and **Delete chat** (groups ask "Leave Group?" instead).

Empty states: "No Messages Yet: Start a new chat with a network!" with **Start a New Chat**, and on **Matches**, "No Matches Yet: Find a network match!" with **Match with New Networks**.

The **New message or group** button offers:

- **New Message**: "Chat 1:1 with someone in your network". Pick a person under "To:".
- **New Group**: "Start a group chat with your connections". Choose members, then give the group a **Group name**, an optional **Description (optional)** and photo, and tap **Create group**.

## 3. Inside a chat

![Chat](/docs/evento/images/app-chat.webp "A direct chat with photo attachments and message actions")

- Type in **Message...** and tap **Send message**. **Attach photo** sends an image; **Emoji** opens the emoji picker.
- Long-press a message to react (😂 😯 😍 😢 👏 🔥) or **Copy** it; on your own messages you can also **Edit** (marked "edited") and **Delete** ("This message will be deleted for everyone in this chat."). Deleted messages read "This message was deleted".
- **Search messages** in the app bar filters the conversation.
- Shared events appear as event cards; Network Sync invites appear as cards with their status ([AI Matching & Meetups](doc:guide/matching)).
- Match chats start with "You matched with <name> on <date>" (or "You were introduced to …"), a **Schedule a Network Sync** shortcut and **Rate This Match**.
- Event chats show "Network with people with similar interests!", a shortcut to matching at that event.

When a message is saved, the `onMessageCreated` trigger updates the chat's last message preview ("📷 Photo", "📅 Network Sync invite", "🎟️ <event>") and increases the unread count of every other member.

## 4. Chat info and group admin

Tapping the chat title opens the info page (`/chat/<id>/info`):

| Action | Who | Notes |
|---|---|---|
| **Change group name**, **Edit description**, **Change group photo** | Group admins | |
| **Add Members** | Group admins | Pick from your connections |
| **Make admin** / **Remove as admin** / **Remove from group** | Group admins | Tap a member (`updateGroupMembers`) |
| **Copy invite link** / **Share Invite** / **Share Group** | Members of groups and event chats | The link is `<web url>/join/<code>` (`chatInviteCode`) |
| **Mute notifications** / **Unmute notifications** | Everyone | "A muted chat won't send you any notifications." |
| **View Event** | Event chats | Opens the event |
| **Leave Group** | Group members | "You will leave this group and it will be removed from your inbox." (`leaveChat`) |
| **Delete Chat** | Everyone | Removes the chat and its history from your inbox |

### Joining with an invite link

Opening an invite link shows the group with **Join group**. `joinChatByInvite` adds you and posts "<name> joined via invite link". For an event chat you must be going to the event ("RSVP to the event to join its chat."). Invalid links show "This invite link is invalid or expired."

## 5. Rules and limits

- You cannot message someone who blocked you ("You can't message this person.").
- The event chat exists only if the host left **Enable Event Chat** on ("The host turned off the event chat.") and you RSVP'd as going ("RSVP to join the event chat.").
- Invite links are for groups and event chats only, not for direct or match chats.

:::note Plan copy versus enforcement
The attendee paywall says Explorer members cannot send direct messages, but this version does not block DMs on any plan. Only connection requests are limited (5 per month on Explorer). Add a plan check to `openDirectChat` in `chat.js` if you want to enforce it.
:::

:::note No push yet
New messages raise the unread badge on the Messages tab and in the inbox. They do not send push notifications until you add FCM ([Push Notifications](doc:app/push-notifications)).
:::

## Related

- [Network & Connections](doc:guide/network-connections)
- [AI Matching & Meetups](doc:guide/matching)
- [Messaging admin](doc:admin/messaging) (moderators can review reported chats)
