---
title: Community Feed & Posts
description: The Evento community feed on Home: Public and Network feeds, creating posts with photos, location and an attached event, likes, comments, sharing, post actions and moderation.
---

The feed is the social layer of Evento. Users share updates, photos and events with everyone or with their network, and react with likes, comments and shares. It sits behind the **My Feed** switch on Home. The code is in `lib/features/home/` (`feed_view.dart`, `screens/compose_post_screen.dart`, `screens/post_detail_screen.dart`, `widgets/post_card.dart`) and the backend triggers are in `evento_backend/functions/src/triggers.js`.

## 1. The feed

![Feed](/docs/evento/images/app-feed.webp "My Feed with the Public and Network tabs")

**My Feed** has two tabs:

| Tab | Shows | Empty state |
|---|---|---|
| **Public** | Posts visible to everyone, newest first, plus "Suggested for you" posts | "No posts yet: Be the first to share something with the community." |
| **Network** | Posts from you and your connections | "Your network is quiet: Posts from your connections will show up here. Add people to grow your network." |

The top of the feed has a **Start a new post...** box. A **GROW YOUR CIRCLE** card suggests **People you might know**. Guests can read the public feed; the Network tab asks them to sign in ("See posts from your network").

## 2. Create a post

:::steps
### Open the composer
Tap **Start a new post...**, or **+** → **New Post**. The **New Post** screen opens with "Start writing here...".

### Add content
- **Add photos** from the gallery or the camera (the app asks "Allow Evento to access your camera" the first time).
- **Location**: search a place or use **Current city** to tag the post.
- **Attach event**: "Add Event to Post" lists **All Events** and **My Events**; the post then shows an event card with **RSVP Now**.

### Choose who sees it
**Public** ("Anyone on Evento can see this post") or **Network** ("Only people in your network").

### Post
**Post** shows "Posting..." and then a "Posted" toast with **Share**.
:::

**Behind the scenes** the post is saved in `posts/<id>`. The `onPostCreated` trigger copies it into the feed of the author and every connection (`users/<uid>/feed/<postId>`) and adds 2 networking points. Organization admins can also **Post as Organization** from the organization page ([Organizations](doc:guide/organizations)).

## 3. Like, comment and share

Each post card shows the author, time, text, photos, location and any attached event, then three counters:

- **Like**: adds you to `posts/<id>/likes`; the author gets "<name> liked your post".
- **Comment**: opens the post (`/post/<id>`) with "All Comments (N)" and **Reply to this post...**. The author gets "<name> commented on your post". You can **Reply** to a comment and delete your own comments.
- **Share**: a sheet to send the post to selected connections or **Send to Entire Network** (`shareContent`), **Link** (copy) or **Share to** (the device share sheet).

## 4. Post actions

The **More options** menu on a post depends on who you are:

| Your own post | Someone else's post |
|---|---|
| **Edit post** (opens **Edit Post** with **Save**) | **Not interested** ("You'll see fewer posts like this", with **Undo**) |
| **Delete post** ("This post will be removed for everyone.") | **Unfollow @handle**, **Add @handle to network**, **Mute @handle** |
| | **Block @handle**, **Report post** |

Deleting a post runs the `onPostDeleted` trigger, which removes its likes and comments and takes back the 2 points.

## 5. Moderation

Reported posts appear in the admin panel ([Community](doc:admin/community) and [Reports](doc:admin/reports)). When a moderator hides a post, it disappears from the public feed, and its author sees it with the banner "Hidden by Evento moderators. Only you can see this post."

:::note Change the share link
The "Posted" toast builds its share link from a fixed address in `compose_post_screen.dart` (`https://evento-infidec.web.app/post/<id>`). Replace it with your own web domain when you rebrand, together with `webUrl` in `lib/core/config/app_config.dart` ([Change App Name](doc:app/change-app-name)).
:::

## Tips

- Event hosts get more reach by attaching the event to a post: the card links straight to the event and shows **RSVP Now**.
- Use the **Network** visibility for updates meant only for people you know.

## Related

- [Network & Connections](doc:guide/network-connections)
- [Notifications](doc:guide/notifications)
- [Home & Discover Events](doc:guide/home-discover)
