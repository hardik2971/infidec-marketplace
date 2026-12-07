---
title: Notifications & Broadcast
description: Send an in-app notification to one person, an event's attendees, a city, all hosts or everyone — composer, lock-screen preview, audience count, SEND ALL and history.
---

**Notifications & Broadcast** (`/broadcast`) sends a notification from Evento to a chosen audience and keeps a history of every send. Admins can send; support and moderators see the page read-only with the banner "Broadcasting needs the Admin role. You can view the history below." The page is `lib/features/broadcast/broadcast_page.dart`; the backend is `adminPreviewBroadcast` and `adminSendBroadcast`, and the history is read from the `broadcasts` collection.

![Broadcast](/docs/evento/images/admin-broadcast.webp "Composer, lock-screen preview with audience count, and history")

:::note In-app notifications today
Broadcasts are delivered through `notify()` in `common.js`, the same path the app uses for its own notifications. That writes to each member's in-app notification centre. The composer and confirmation mention "push", but real push only arrives once you add Firebase Cloud Messaging to `notify()` ([Push Notifications](doc:app/push-notifications)). Members' per-category notification settings are respected.
:::

## Audiences

| Option | Description in the composer | Who receives it |
|---|---|---|
| **One person** | A single account, by email — use for tests | The account with that email (it must have an Evento profile) |
| **Event attendees** | Everyone going to an event | Users whose RSVP is *going*; door guests without an account are skipped |
| **City** | Members whose home city matches | Users whose `city` equals the chosen city (the list comes from `meta/cities`) |
| **All hosts** | Everyone who has hosted an event | Users with `stats.hosted > 0` |
| **Everyone** | Every active member — needs extra confirmation | All users |

Suspended accounts are always skipped except for *One person* and *Event attendees*.

## Send a broadcast

:::steps
### Write the title and message
**Title** (up to 80 characters, for example "New: AI Founders Night is live") and **Message** (up to 500, "Keep it short — this shows on the lock screen"). Both need at least 3 characters.

### Add a deep link (optional)
**Deep link (optional)** lists published events. With one selected, tapping the notification opens that event and its flyer is attached as the image; otherwise it opens the app home.

### Pick the audience
Choose an option and fill in the email, event or city.

### Check the preview
The **Preview** card shows a lock-screen style notification and, after a short pause, the number of recipients with a few avatars (`adminPreviewBroadcast`). "Pick an audience to see who will receive it." appears until the audience is complete.

### Click Send to *n*
The confirmation reads "'*title*' goes to *n* people (*audience*) as an in-app notification + push. This can't be unsent." Click **Send to *n***.
:::

### Sending to everyone

With **Everyone** the button turns red and the dialog "Send to every member?" adds "This reaches every active account on Evento. Only do this for real announcements." You must type `SEND ALL` in the confirmation field before **Send to everyone** works. The server also refuses an all-users broadcast without its explicit `confirmAll` flag.

### Behind the scenes

`adminSendBroadcast` resolves the audience again on the server, creates a `broadcasts/<id>` document with status `sending`, calls `notify()` for 100 recipients at a time and updates the `delivered` count after each batch, then marks the broadcast `sent` with the duration and batch count. The audit log records `broadcast.send` with the audience, targeted and delivered counts and the deep-linked event. The form clears and the history refreshes.

:::tip Test with One person first
Send to your own account with **One person** and check the result in the app's notification centre before sending to a wider audience.
:::

## History

Every broadcast, newest first, with **Message**, **Audience**, **Delivered** (delivered / targeted), **Status**, **Sent by** and **When**. **Refresh history** reloads it.

**Next:** [Content & Config →](doc:admin/content)
