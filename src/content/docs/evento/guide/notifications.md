---
title: Notifications
description: The Evento in-app notification centre: what triggers each notification, filters and inline actions, scheduled reminders, Home pop-ups, notification settings, which messages are also emailed, and what is needed for real push and SMS.
---

Evento keeps users informed through an in-app notification centre. Every notification is written by the backend into `users/<uid>/notifications` by the `notify()` helper in `evento_backend/functions/src/common.js`, and the app shows them in real time. The screen is `lib/features/home/screens/notifications_screen.dart` (`/notifications`).

## Open the notification centre

Tap the bell on Home or on the Profile tab. The badge shows the unread count (up to "99+").

![Notifications](/docs/evento/images/app-notifications.webp "Notifications with filter chips and inline actions")

- Filter chips: **All**, **Unread**, **My Events**, **RSVP Requests**, **Invitations**, **Events**, **Network**, **Messages**, **Social**, **Subscriptions** and **Organizations**.
- **Mark all as read** in the app bar.
- Empty states: "No Notifications Yet: Your events, RSVPs, and connections are quiet for now." or "You have no notifications in this filter."

Tapping a notification marks it read and opens the related event, ticket, profile, post, chat, sync, plan or organization.

## What sends a notification

| Category | Examples |
|---|---|
| **Events** (as an attendee) | "You're going! Your ticket for … is ready.", "Request sent", "You're in! …", "Request not approved — …", "… starts in 1 hour", "… has been cancelled", "Your booking for … was cancelled by the host", campaign messages "<event>: <title>", "<host> is hosting <event>" (hosts you follow) |
| **My Events** (as a host) | "<name> is going to <event>" (with the order amount), "New 5★ feedback on …", "<name> donated $25.00" |
| **RSVP Requests** | "<name> requested to join <event>" |
| **Invitations** | "<host> invited you to be a co-host", "<name> made you an admin of <org>" |
| **Network** | "<name> wants to connect", "<name> accepted your request", "Someone wants to connect" (a swipe), Network Sync invites, changes and "Your Network Sync starts in 30 minutes" |
| **Social** | "<name> liked your post", "<name> commented on your post", "New achievement unlocked!" |
| **Subscriptions** | "<name> subscribed to <plan>", "🎉 100 subscribers!", "You're subscribed to <plan>", "Welcome to <plan>!" |
| **Organizations** | "<name> proposed an event for <org>", "<org> listed your event" |
| **Account** | "Order EV-… refunded" (refunds by Evento support) |

Admins can also send a broadcast to all users or a segment from the admin panel ([Broadcast](doc:admin/broadcast)).

## Inline actions

Some notifications can be answered without leaving the list:

| Notification | Buttons | What it calls |
|---|---|---|
| Connection request | **Accept** / **Decline** | `respondConnection` |
| Co-host, sponsor or speaker invitation | **Accept** / **Decline** | `respondRoleInvite` |
| RSVP request (host) | **Accept** / **Decline** | `reviewRsvp` |

After answering, the notification shows **Accepted**, **Approved**, **Declined** or "No longer pending". Other notifications carry shortcuts such as **View Ticket**, **View Event**, **Add to Calendar**, **Manage Event**, **RSVP List**, **View Response**, **RSVP Now** and **Share Your Feedback**.

## Scheduled reminders

The `reminders` Cloud Function runs every 15 minutes and:

1. sends "<event> starts in 1 hour" to everyone going to an event that starts within the next 75 minutes (once per event);
2. sends "Your Network Sync starts in 30 minutes" with the meeting link or place;
3. delivers scheduled campaigns that are due.

## Home pop-ups

Home can show one pop-up at a time, only for onboarded users, and remembers on the device which ones were already shown:

| Pop-up | When |
|---|---|
| **Complete Your Profile** | The profile is incomplete; lists missing items such as Add Profile Photo, Add Your City, Add Networking Preferences |
| **Stay in the Loop!** | Push is not enabled yet: **Enable Notifications** or **Maybe Later** |
| "You hit N Subscribers!" | For hosts whose plans pass a subscriber milestone |

The same file (`lib/features/home/popups.dart`) contains more ready-made pop-ups that nothing opens yet: "How was <event>?" (feedback), "<event> Starts in 1 hour", We've Missed You!, Don't Miss <host>'s Next Event!, Recognize Anyone?, Your Spot Isn't Saved Yet, Share the Fun!, New Event from …, and Turn Attendees to Subscribers. Call them from `maybeShowHomePopups` with your own triggers if you want them.

## Notification settings

Settings → **Notifications** (`/settings/notifications`) has an **Allow notifications** master switch and, under "WHAT YOU HEAR ABOUT", a row per category with **Push**, **Email** and **SMS** switches: **General**, **Events You Host**, **Invitations**, **Events You Attend**, **From People I'm Subscribed to** and **Networking and Socials**. "Important messages about your account, payments and tickets are always sent." **Save** stores the choices in `users/<uid>.notificationPrefs`.

### What the Email switches control

Evento sends real email over SMTP for a fixed set of messages ([Email (SMTP) & Templates](doc:admin/email-smtp)). The **Email** switches decide which of them you get:

| Email | Switch that can turn it off |
|---|---|
| Welcome to Evento (after sign-up) | **General** |
| RSVP confirmed (free RSVP) | **Events You Attend** |
| Host campaigns sent on the Email channel | **Events You Attend** |
| Paid booking confirmation with tickets and receipt, plan / credits / subscription receipts, donation thank-you, refund notice | None: these are receipts and are always sent ("Important messages about your account, payments and tickets are always sent.") |

Other notifications (connections, messages, reminders, achievements and so on) stay in the in-app centre; they are not emailed.

:::warning Push and SMS are not delivered yet
- There is no push delivery: **Enable Notifications** only saves your preference. To send real push notifications, add `firebase_messaging`, store FCM tokens, and send from `notify()` in `common.js` ([Push Notifications](doc:app/push-notifications)).
- No SMS is sent; SMS campaigns are delivered in-app (README §5).
- The **Push** and **SMS** switches are saved, but `notify()` only skips an in-app notification when `notificationPrefs.<category>.inApp` is `false`, a key the settings screen does not write. Map the saved channels onto `notify()` when you add push and SMS delivery.
:::

## Related

- [Settings, Payments & Privacy](doc:guide/settings)
- [Co-hosts, Roles & Requests](doc:guide/roles-requests)
- [Network & Connections](doc:guide/network-connections)
