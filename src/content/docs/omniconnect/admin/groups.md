---
title: WhatsApp Groups
description: Create and sync WhatsApp groups, share and reset invite links, approve join requests, manage participants, and send messages, files and pins to a group.
---

**Groups** (`/groups`) lets your team run WhatsApp groups from the business number, using the WhatsApp Cloud API Groups feature: create a group, invite customers with a link, approve join requests, remove participants and chat with the whole group from the browser.

Groups belong to the inbox module, so they open for the **Owner**, **Administrator** and **Operator** roles. A WhatsApp number must be connected ([WhatsApp Channel](doc:admin/channel)); in the demo workspace the page can be explored but nothing reaches WhatsApp.

![WhatsApp groups](/docs/omniconnect/images/platform-groups.webp "Groups: the group list, an open group chat and the group info panel")

## Layout

| Area | Contents |
|---|---|
| **Group list** (left) | **Sync groups from WhatsApp** (refresh icon), the **New group** button, **Search groups** and one row per group |
| **Group chat** (middle) | Header with name, description or participant count, **Group info** and **Group actions**; the pinned message bar; the messages; the composer |
| **Group info** (sheet) | Invite link, join requests and participants |

Before a group is selected the middle shows *Pick a group. Choose a group on the left to read and reply, or create a new one.* With no groups yet, the list says *No groups yet. Create a WhatsApp group or sync the ones you already have.*

## Sync existing groups

Groups you already created on the business number (for example from another tool) are not in OmniConnect until you sync them.

:::steps
### Sync
Click the refresh icon (**Sync groups from WhatsApp**) at the top of the group list.

### Check the list
Every group the number belongs to is added or refreshed with its subject, description, picture and participants. Syncing again is safe; existing groups are updated, not duplicated.
:::

Sync is limited to 10 runs per minute.

## Create a group

:::steps
### Open the form
Click **New group** at the top of the group list. The **New group** form opens.

### Fill in the details

| Field | Notes |
|---|---|
| **Group name** | Required, up to 100 characters. This is the group subject customers see. |
| **Description** | Optional |
| **Participants** | Optional. Type a phone number with country code (for example `+15550102030`) and press <kbd>Enter</kbd> for each one. |

### Create
Click **Create group**. WhatsApp creates the group on your number.
:::

:::note Participant limit
WhatsApp allows at most **7 customers** to be listed when a business group is created. They are shown as pending participants; the usual way to fill a group is to share its [invite link](#invite-link). If WhatsApp is still creating the group, sending is refused with *WhatsApp is still creating this group. Try again in a moment.*
:::

## Edit or delete a group

Open **Group actions** (**⋮**) in the chat header:

- **Edit group** changes the **Group name** and **Description** (click **Save**).
- **Delete group** asks *Delete “name”? The group is removed for every participant.* and deletes it on WhatsApp too. This cannot be undone.

## Group info

Click the group name or **Group info** to open the side sheet.

### Invite link

The **Invite link** section shows the group's link with **Copy link**. Share it on your website, in an e-mail or in a one-to-one chat. To stop an old link from working, use reset: *Reset the invite link? Anyone with the current link won't be able to join with it.* → **Reset link**. A new link is created immediately (*New invite link created; the old one no longer works*). Some groups do not offer links; the section then says *Invite links aren't available for this group.*

### Join requests

When the group requires approval, people who used the link appear under **Join requests** with a counter. For each request click **Approve** (tick) or **Decline** (×).

### Participants

**Participants (n)** lists everyone in the group with an **Admin** badge for group admins. Hover a participant and click remove to take them out (*Remove … from the group?* → **Remove**). With nobody in the group yet the sheet says *No participants yet. Share the invite link to add people.*

Participant changes made in WhatsApp (people joining or leaving) arrive through the WhatsApp webhook and update the list automatically.

## Messages

### Send text and files

Type in **Message the group** and press <kbd>Enter</kbd> (or the **Send** button); <kbd>Shift</kbd> + <kbd>Enter</kbd> adds a new line. The paperclip (**Attach a file**) uploads and sends an image, video, audio file or document to the group (up to 100 MB; WhatsApp's own per-type limits still apply).

Incoming group messages appear live with the sender's name. Images show inline, other files as a download link. When the group has no messages yet the chat says *Say hello to the group.*

### Templates

The API can also send an **approved** template to a group (`POST /api/v1/groups/{id}/template` with the template `name`, `language` and `variables`), for example from a custom front end. Template messages show as *Template: name* in the group chat. The platform's group composer sends text and files only. See [REST API Conventions](doc:api/rest-api).

### Pin a message

Hover a message and click the pin icon to pin it in the group for **7 days**; the latest pinned message is shown in a bar under the header. Click the icon again to unpin. Only messages that reached WhatsApp can be pinned (*This message was not delivered to WhatsApp and cannot be pinned.*). Through the API you can also choose `24h` or `30d`.

## Tips

- Use groups for communities, classes, VIP clubs or event attendees. For one-to-many announcements to people who have not joined a group, use [Broadcast Campaigns](doc:admin/campaigns).
- Group messages are separate from the [Team Inbox](doc:admin/team-inbox); one-to-one chats with the same people stay in the inbox.
- WhatsApp's own group rules and eligibility for the Groups API apply to your number. If an action is refused, the error from WhatsApp is shown as a message.

## Related

:::cards
- [Team Inbox](doc:admin/team-inbox) One-to-one conversations with customers.
- [WhatsApp Channel](doc:admin/channel) Connect the number that owns the groups.
- [WhatsApp Webhook](doc:providers/whatsapp-webhook) How group updates reach OmniConnect.
- [Broadcast Campaigns](doc:admin/campaigns) Reach many contacts at once with a template.
:::
