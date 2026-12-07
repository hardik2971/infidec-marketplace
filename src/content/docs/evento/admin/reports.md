---
title: Reports & Moderation
description: Work the report queue — target previews, the account responsible, revealing a reported message, and resolving with warn, suspend, hide, unpublish or delete, or dismissing.
---

**Reports & Moderation** (`/reports`) is the queue of everything members flag in the app: users, posts, comments, events, organizations and chat messages. Support can read the queue; moderators decide. The page is `lib/features/reports/reports_page.dart`; the backend is `adminListReports`, `adminGetReport`, `adminGetReportedMessage` and `adminResolveReport`. Reports are stored in the `reports` collection with `kind`, `targetId`, `reason`, `details`, `status` and `reporterId`.

![Reports](/docs/evento/images/admin-reports.webp "The report queue with Open, Resolved, Dismissed and All tabs")

## The queue

- **KPIs**: Open, Resolved, Dismissed, All time.
- **Status switch**: **Open** (default), **Resolved**, **Dismissed**, **All**.
- **Search**: "Search reason or details" (also matches the target ID).
- **Type** filter: User, Post, Comment, Event, Message, Organization.
- **Columns**: **Target** (picture and name, or "Target no longer exists"), **Reason** (with details), **Status**, **Outcome** (the action taken), **Reported**.

When nothing is open the list shows "Inbox zero — No open reports right now. New reports from the app land here."

Deep links: `/reports?open=<reportId>` opens a report's drawer directly (used from posts and the audit log) and `/reports?status=open|resolved|dismissed` sets the tab.

## Report drawer

Click a row to open the **Report** drawer:

- The reason, type, date and status, with the reporter's details text.
- **Reported *kind***: a preview of the target. Users, posts, comments, events and orgs link to their pages. If the target was deleted: "The reported *kind* no longer exists (deleted). You can still dismiss or resolve the report."
- **Account responsible**: the person behind the target (the user, the post or comment author, the event host or the org owner). Click to open their profile.
- **Other reports on this target**.
- **Admin history**.

### Message reports stay private

For a message report the drawer shows only metadata: chat type, member count and "Messages reported: *n* of *n* found". The banner reads: "Message content is private. Moderators can reveal only the reported message(s) — never the rest of the conversation — and each reveal is recorded in the audit log."

Moderators see **Reveal reported message**. It calls `adminGetReportedMessage`, which returns only the referenced messages (sender, time, text and media) and writes a `report.view_message` audit entry. **Chat metadata** opens the conversation in [Messaging](doc:admin/messaging).

:::note The app does not create message reports yet
The console and backend fully support them, but the current app has no "report message" action. The supported format is `kind: 'message'` with `targetId: 'chatId/messageId'` (up to 10, comma-separated). See [Data Model](doc:api/data-model).
:::

## Resolve or dismiss (Moderator role)

Open reports show **Resolve…** and **Dismiss**.

:::steps
### Click Resolve…
"Resolve report — Pick what happens to the reported *kind*. Other open reports on the same target are closed too."

### Pick the action
Only the actions that make sense for this target are offered:

| Action | Shown description | Available when |
|---|---|---|
| No action | Close the report without changes | Always |
| Warn the account | Sends your note as a notification from the Evento team | There is an account responsible |
| Suspend the account | Disables sign-in (same as Users → Suspend) | There is an account responsible |
| Hide the post | Removes it from Discover and feeds | Post report, post not already hidden |
| Unpublish the event | Takes it off sale and out of Discover | Event report, event is published |
| Delete the comment | Removes it for everyone | Comment report |

### Write the note
**Note (kept on the report; sent to the account when warning)** is required.

### Click Resolve
The toast reads "Report resolved".
:::

**Dismiss** asks "Dismiss this report? — Closes the report (and other open reports on the same target) without action." and also needs a note, for example "Not a guideline violation".

### Behind the scenes

`adminResolveReport` checks that the action is allowed for the target, then:

- **Warn** sends the note as the notification "A note from the Evento team".
- **Suspend** runs the same code as [Users → Suspend](doc:admin/users) (Auth disabled, tokens revoked, audit `user.suspend`). Suspending another staff member still needs a super admin.
- **Hide the post** runs the same hide as [Community](doc:admin/community) (audit `post.hide`).
- **Unpublish the event** runs the same unpublish as [Events](doc:admin/events) (audit `event.unpublish`).
- **Delete the comment** deletes it (audit `comment.delete`).

Then every open report of the same kind on the same target is closed with `status`, `resolution`, `note`, `resolvedAt` and your email, and the audit log records `report.resolve` or `report.dismiss` with the number of reports closed. A report that is already closed cannot be resolved again ("This report was already resolved.").

:::warning Hidden content can still be read through the API
Hiding a post or suspending an org is enforced by the app, not by the Firestore rules (QA finding FAD-004). For content that must disappear completely, delete it. See [Community](doc:admin/community).
:::

**Next:** [Networking & Verification →](doc:admin/networking)
