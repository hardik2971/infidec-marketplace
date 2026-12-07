---
title: Community (Posts)
description: Moderate the Evento community feed — post list with report counts, the post detail with comments, and hiding, unhiding or deleting posts and comments.
---

**Community (Posts)** (`/community`) lists the posts members share in the app's feed ([Community Feed & Posts](doc:guide/community-feed)). All roles can read posts and comments; moderators can hide, unhide and delete. The pages are `lib/features/community/community_page.dart` and `post_detail_page.dart`; the backend is `adminListPosts`, `adminGetPost` and `adminModeratePost`.

![Community](/docs/evento/images/admin-community.webp "Posts with likes, comments, open reports and visibility")

## Post list

- **KPIs**: Posts, Hidden by Evento, Posts with open reports, Open reports.
- **Search**: "Search text, author or event".
- **Filters**: **Visibility** (Visible, Hidden by Evento) and **Reports** (All posts, With open reports).
- **Columns**: **Post** (thumbnail, text or "*n* photos", "at *event*"), **Author**, **Likes**, **Comments**, **Reports** (open reports on the post and its comments), **Status**, **Posted**.

Deep link: `/community?reported=1` opens the list filtered to posts with open reports.

## Post detail

Click a row to open `/community/<postId>`.

- **Hero**: author, date and event, a status chip (*Visible · Public* or *Hidden by Evento*), the number of open reports and *Seed data* for demo posts. **Author profile** opens the user.
- **Content**: the full text, photos, and Likes, Comments and Shares.
- **Comments**: every comment with author, time and its own report count. Moderators see **Delete** on each.
- **Reports**: reports on the post and its comments. Click one to open it in Reports (`/reports?open=<reportId>`).
- **Details**: Visibility, Posted, Event, Location, Post ID.
- **Admin history**.

## Actions (Moderator role)

| Button | Dialog | Reason | Audit |
|---|---|---|---|
| **Hide post** | "Hide this post?" | **Reason (shared with the author)** required | `post.hide` |
| **Unhide** | "Restore this post?" | Optional note | `post.unhide` |
| **Delete post** | "Delete this post permanently?" | Required | `post.delete` |
| **Delete** (comment) | "Delete this comment?" | **Reason (shared with the commenter)** required | `comment.delete` |

### Hide a post (preferred)

The dialog explains: "In the app it disappears for everyone except *author*: Discover and network feeds, their profile, org pages and direct links. The author can still see it and is notified. You can unhide it later, so prefer hiding over deleting."

Behind the scenes `adminModeratePost` (action `hide`):

1. Saves the current visibility in `visibilityBeforeHide` and sets `visibility: 'hidden'`, `adminHidden: true`, `adminHiddenReason`, `adminHiddenAt` and `adminHiddenBy`.
2. Removes the post from the `users/<uid>/feed` of the author and all their connections.
3. Notifies the author: "Your post was hidden by Evento" with your reason.

Other members then see "Post not available" on a direct link, and the post is gone from the public feed and the author's profile. The author still sees it on their own profile and by direct link, without an in-app marker; the notification is their only signal.

**Unhide** restores the previous visibility and puts the post back into the same feeds.

### Delete a post or comment

**Delete post** ("The post, its likes and comments are removed for everyone. This can't be undone.") removes the post from feeds and deletes the document; the `onPostDeleted` trigger removes likes and comments. The author is told "Your post was removed by Evento". The audit entry keeps the first 300 characters of the text, the author and the like and comment counts, so you have a record after deletion. You return to the post list.

Deleting a comment removes it (the `onCommentDeleted` trigger lowers the comment count) and notifies the commenter.

:::warning Hidden posts are filtered by the app, not by the rules (FAD-004)
The app's `SocialRepository` skips posts with `adminHidden`. The Firestore rule for `posts` still lets any signed-in user read the document through the Firestore API, including the hidden text. The project README recommends moving hidden content to a server-only collection on hide (and back on unhide) before you rely on hiding for legal takedowns. Until then, **delete** content that must not be readable at all.
:::

**Next:** [Reports & Moderation →](doc:admin/reports)
