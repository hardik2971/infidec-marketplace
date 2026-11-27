---
title: Announcements
description: Broadcast release notes, maintenance windows and policy updates to workspace notification bells, targeted by audience, plan and workspace status, with an optional e-mail copy.
---

**Announcements** (`/admin/announcements`) sends a message from you to your customers. Each announcement lands as an in-app notification in the bell of every targeted workspace, and can also be e-mailed.

![Announcements](/docs/voxpilot/images/admin-announcements.webp "Sent announcements with level, audience and schedule, and the New announcement button")

Use it for:

- release notes and new features;
- scheduled maintenance windows;
- policy, pricing or compliance changes;
- incident updates.

## Create an announcement

:::steps
### Click New announcement
Super Admins only.

### Write the title and message
**Title** (2–160 characters), for example "Scheduled maintenance on Sunday", and **Message** (up to 4,000 characters). The bell shows the first 400 characters.

### Choose the level
**Info**, **Success** or **Warning**. It sets the colour of the notification.

### Choose the audience
**All users** sends one notification to the whole workspace. **Workspace owners** sends a personal notification to each owner only; other members never see it.

### Optionally schedule it
**Starts** and **Ends** (date and time) control how long the announcement is listed under **Announcement** in the workspace app's notification panel.

### Target plans and statuses
**Plans**: tick plans to target ("None selected = every plan"). **Workspace status**: Active, Trial, Past due, Suspended ("None selected = active, trial and past-due").

### Also send by email
Optional. Sends a copy to the recipients.

### Send
The confirmation reads "Announcement sent to N workspaces · emailing M users".
:::

:::note Sent immediately
The bell notifications are created as soon as you click send, even if **Starts** is in the future. The start and end dates only limit when the announcement itself is listed in the workspace's notification panel, and only announcements without plan or status filters are listed there (targeted ones reach people through the bell notification). Write future-dated messages so they make sense when read early, for example "On Sunday at 02:00 UTC…".
:::

## Who receives it

| Setting | Workspaces targeted | People notified |
|---|---|---|
| Audience **All users**, no filters | Every active, trial and past-due workspace | One shared notification per workspace |
| Audience **Workspace owners** | Same | Each active owner, personally |
| Plans ticked | Only workspaces on those plans | As above |
| Statuses ticked | Only workspaces with those statuses | As above |

Suspended workspaces are excluded unless you tick **Suspended**. That is useful for "your account is suspended, here is how to restore it" messages.

## The e-mail copy

With **Also send by email**:

- **All users**: every active member of every targeted workspace; **Workspace owners**: owners only.
- Each address receives the message once, even if the person belongs to several targeted workspaces.
- At most 5,000 e-mails per announcement.
- The e-mail has an **Open dashboard** button linking to `/app`.
- E-mails are sent in the background through your SMTP server. Without SMTP they are only written to the **Email outbox** with status `logged` ([Email (SMTP)](doc:superadmin/email-smtp)).

## Delete an announcement

Click the bin icon and confirm. This removes the announcement and also the bell notifications it created in every workspace. E-mails already sent cannot be recalled. Deletions are audited as `admin.announcement_deleted`.

## Audit trail

Every send is recorded as `admin.announcement_sent` with the encoded audience, the number of workspaces and the number of e-mails. Find it under [Audit Logs](doc:superadmin/usage-queue-audit#audit-logs).

:::tip Maintenance windows
For real downtime, announce it here first, then switch on **Maintenance mode** in [Platform Settings](doc:superadmin/settings-storage#configuration) at the start of the window. Maintenance mode returns HTTP 503 with your message to tenants while you and webhooks keep working.
:::

## Related

- [Super Admin Overview](doc:superadmin/overview)
- [Email (SMTP)](doc:superadmin/email-smtp)
- [Plans & Credit Packages](doc:superadmin/plans-packages)
