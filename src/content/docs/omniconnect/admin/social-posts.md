---
title: Social Posts
description: Write once and publish on your Facebook Pages and Instagram accounts, right away or at a chosen time: places, pictures and videos, drafts, statuses and the scheduler.
---

**Social posts** lets you write a post once and publish it on your Facebook Pages and the Instagram accounts linked to them, right away or at a chosen time. Drafts, scheduled and published posts are kept in one list, with a link to each published Facebook post.

Social posts live under **Campaigns → Social posts** (`/campaigns/social`). The page opens for the **Owner**, **Administrator** and **Broadcast manager** roles.

![Social posts](/docs/omniconnect/images/platform-social-posts.webp "The social posts list with status tabs and the places each post went to")

## Before you start

- The server has a Meta app with Facebook Login ([Meta App & WhatsApp Cloud API](doc:providers/meta-app)).
- An owner or administrator has signed in with Facebook (the card at the top of the page, or **Settings → Channels**) and ticked the Pages to use. The same sign-in is used by [Meta Ads](doc:admin/meta-ads) and [Comment to DM](doc:admin/comment-automations).
- To post on Instagram, the Instagram professional account is linked to the Facebook Page.

When no Page was allowed, the post form says *No Facebook Page was allowed. Sign in with Facebook again and tick your Pages.*

## Write a post

:::steps
### Open the form
Click **New post**.

### Choose where to post
Under **Where to post**, tick each Facebook Page and Instagram account. Every Page you allowed is listed, and its linked Instagram account appears as a separate place.

### Write the text
Type the **Text**, up to 5,000 characters. Instagram allows at most 2,200.

### Add a picture or video
Click **Add a picture or video** (JPG, PNG or MP4). Facebook can post text alone; **Instagram needs a picture or a video**. Use **Change** to replace the file or × to remove it.

### Choose when
Under **When** pick **Right away** or **At a chosen time**, and then the **Day and time** (*In the time of this device.*).

### Publish
Click **Publish** (or **Schedule**). **Save as draft** keeps the post without publishing it.
:::

The bottom line of the form says what is still missing: *Write something or add a picture.*, *Choose where to post.*, *Instagram needs a picture or a video.*, *Instagram allows at most 2,200 characters.* or *Choose a day and time.*

:::note Files need a public HTTPS address
Facebook and Instagram fetch the picture or video themselves, so your uploads must be reachable on a public `https://` address. Otherwise publishing fails with *Facebook fetches the file itself, so it needs a public https address.*
:::

### How publishing works

- Each place is published on its own. A place that worked is never posted to twice, even when another place fails.
- Instagram prepares a video before it can be published. OmniConnect checks again every 20 seconds, for up to about 10 minutes; a video that takes longer fails with *Instagram took too long to prepare the video. Try a shorter one.*
- Instagram takes JPG pictures and MP4 videos up to 15 minutes. Videos are posted as reels.

## The post list

The tabs **All**, **Draft**, **Scheduled**, **Published**, **Partly published** and **Failed** show how many posts each has. **Search posts** finds a post by its text, and the **All channels** / **Facebook** / **Instagram** filter narrows the list.

| Column | Contents |
|---|---|
| **Post** | The picture and the first lines of the text |
| **Where** | Each Page or Instagram account, with a link to the published Facebook post and the error for a place that failed |
| **Status** | See below |
| **When** | When it was published, or when it is scheduled, or when it was created |

| Status | Meaning |
|---|---|
| Draft | Saved, not published |
| Scheduled | Waits for its time |
| Publishing | Going out now (the list refreshes until it is done) |
| Published | Out on every chosen place |
| Partly published | Out on some places; the others show their error |
| Failed | Not published anywhere |

The row menu offers:

- **Edit**: drafts, scheduled and failed posts. A post that is out can't be changed here.
- **Duplicate**: a new draft with the same text, picture and places. Nothing is published.
- **Remove**: takes the post out of this list. A published post stays on Facebook or Instagram; delete it there yourself if it should go.

## Scheduled posts

The `social:publish-scheduled` command runs every minute and publishes the posts whose time has come. It is part of the Laravel scheduler, so the `php artisan schedule:run` cron line and the queue worker must be running on the server ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Related

:::cards
- [Meta Ads](doc:admin/meta-ads) Paid ads on Facebook and Instagram.
- [Comment to DM](doc:admin/comment-automations) Answer the comments your posts get.
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) The app behind the Facebook sign-in.
:::
