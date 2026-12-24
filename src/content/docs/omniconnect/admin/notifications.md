---
title: Notifications
description: Use the OmniConnect notification centre: the bell and unread badge, what triggers an alert, marking read or unread, clearing, realtime pop-ups and browser push.
---

Notifications tell team members when something needs them: a chat assigned to them, a new message in an unassigned chat on any channel, an incoming WhatsApp or phone call, a voicemail, a new booking or lead, a template decision and more. They appear in three places: the **bell** in the top bar, the **Notifications** page (`/notifications`), and, when switched on, as **browser push** notifications on the device.

The notification centre belongs to the inbox module, so it opens for the **Owner**, **Administrator** and **Operator** roles. Which alerts each person receives, and through which channel, is set per user in **Settings → Notifications** ([Notification Preferences & Push](doc:admin/notification-settings)).

![Notifications centre](/docs/omniconnect/images/platform-notifications.webp "The notification centre with All and Unread tabs")

## The bell

The bell in the top bar shows a pulsing dot when you have unread notifications (the unread count is also on the **Notifications** item in the sidebar). Click it to see your five latest notifications; an unread one has a coloured dot. Click a notification to jump to the related page, or **View all** to open the notification centre. With nothing new the menu says *You're all caught up.*

The unread count refreshes every minute and immediately when a realtime event arrives.

## The notification centre

*Assignments, mentions and activity that needs your attention.*

| Control | What it does |
|---|---|
| **All** / **Unread** tabs | Show every notification or only the unread ones |
| Click a notification | Marks it read and opens its link (for example the conversation) |
| Tick button | **Mark as read** / **Mark as unread** for one notification |
| × button | **Delete notification** |
| **Mark all as read** | Marks every notification read (*All caught up*) |
| **Clear all** | Deletes every notification after confirming *Clear every notification?* |

Unread rows have a coloured bar on the left and a bold title. Each row shows an icon for its kind (assignment, mention, campaign, call, order/payment, message), the title, up to two lines of detail and how long ago it arrived. Long lists are paged (**Page n of m** with previous/next).

## What creates a notification

| Event | Who receives it |
|---|---|
| **Chat assigned to you** | The new assignee |
| **Chat assigned to your team** | Members of the assigned team |
| **New chat from …** / **New message from …** | The assignee; for an unassigned chat, the members of its team, or otherwise every active member. Follow-up messages in an unassigned chat that a chatbot is handling don't notify anyone. |
| **Incoming WhatsApp call** | The assigned agent, or otherwise every **available** owner, administrator and operator ([WhatsApp Calling](doc:admin/calling#incoming-calls)) |
| **Incoming phone call** (Exotel number) | The members the phone line forwards to, or otherwise every member |
| **New voicemail** | The members the phone line forwards to, or otherwise owners and administrators |
| **New appointment** | The staff member's own account, or owners and administrators when the staff member has no sign-in |
| **New lead from …** (Meta lead ads) | Owners, administrators, contact managers and operators |
| Template approved or rejected | Owners, administrators and template managers |
| Inbox materials with a notification step | The users chosen in the material |
| **Support answered ticket #…** | The member who opened the support ticket |
| AI notices: **AI reply limit reached**, an AI provider key that needs attention, AI spending limits | The workspace owner (spending limits: owners and administrators) |
| **Chatbot alert not sent** | The workspace owner, when a chatbot's e-mail alert could not be delivered |
| System notices about the workspace | The workspace owner |

Notifications about a conversation (new chats, messages, assignments and calls) link to it as `/inbox?c=<id>`, so clicking one in the bell, the centre or a push notification opens that chat directly in the [Team Inbox](doc:admin/team-inbox). Opening the conversation marks its notifications read.

Each member chooses in **Settings → Notifications** whether alerts reach the bell, whether they are pushed (with or without sound) per chat event, and which alert types are muted. Those choices are applied on the server. See [Notification Preferences & Push](doc:admin/notification-settings).

## Realtime pop-ups

While the platform is open, new notifications arrive over the realtime connection (Laravel Reverb). A small pop-up (toast) with the title and detail appears in the corner, the bell updates and the notification centre refreshes, without reloading the page.

## Browser push

Browser push delivers alerts even when the OmniConnect tab is in the background or closed (as long as the browser is running).

:::steps
### Open the settings
Go to **Settings → Notifications** and find the **Browser notifications** card (*Get alerts on this device even when the tab is in the background.*).

### Turn it on
Click **Turn on for this device** and allow notifications when the browser asks. The badge changes from **Not set up** to **Allowed**.

### Test it
Click **Send a test**. A test notification should appear on the device.

### Turn it off later
**Turn off** stops push for this device only; other devices keep their own setting.
:::

| Badge or message | Meaning |
|---|---|
| **Allowed** | Push is on for this browser |
| **Blocked** | Notifications are blocked in the browser's site settings; allow them there first |
| **Not supported** / *This browser doesn't support web push.* | Use a recent Chrome, Edge, Firefox or Safari |
| *Browser push isn't configured for this workspace yet…* | The VAPID keys are not set on the installation |

:::note For the installer
Browser push needs VAPID keys: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` on the API, and the same public key in `NEXT_PUBLIC_VAPID_PUBLIC_KEY` for the Customer Platform. Push sending is skipped when they are empty. The API also supports mobile push (FCM and APNs) for a mobile app you build yourself. See [Push Notifications (Web, FCM, APNs)](doc:providers/push).
:::

A push notification can be marked read straight from the notification's action button, without opening the platform.

## Tips

- Operators: keep the **Unread** tab open next to the inbox during busy hours, or rely on the sidebar badges.
- Clear old notifications from time to time with **Clear all**; it only affects your own list.
- Muted an alert type by mistake? Switch it back on under **Alert types** in [Notification Preferences & Push](doc:admin/notification-settings).

## Related

:::cards
- [Notification Preferences & Push](doc:admin/notification-settings) Choose which alerts reach you and where.
- [Team Inbox](doc:admin/team-inbox) Where most alerts lead.
- [WhatsApp Calling](doc:admin/calling) Incoming call alerts.
- [Push Notifications (Web, FCM, APNs)](doc:providers/push) Set up VAPID, FCM and APNs keys.
:::
