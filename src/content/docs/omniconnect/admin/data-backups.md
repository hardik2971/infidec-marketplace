---
title: Backups & Data Export
description: Download an encrypted backup of your OmniConnect workspace, restore it with merge or replace, and import chat history exported from the WhatsApp app.
---

**Settings → Backups** (`/settings/backups`) keeps a copy of your workspace, restores it, and brings old chats from the WhatsApp app into OmniConnect. The page has three cards: **Export a backup**, **Restore from a backup** and **Import a WhatsApp chat**.

Backups are limited to the **Owner** and **Administrator** roles, in the platform and in the API.

:::note Workspace backups versus server backups
This page backs up one workspace's conversation data. It does not replace backups of the server: the platform operator should still back up the MySQL database and the API's `storage/` folder ([Updates, Backups & Monitoring](doc:installation/backups)).
:::

## What a backup contains

A backup is a single `.zip` file. Inside, every conversation is stored with:

- the conversation itself (status, assignment, team)
- its contact
- the assigned member (name and e-mail)
- its tags and internal notes
- all its messages, with references to media and message templates

Each part of the file is encrypted with AES-256 using a key derived from the API's `APP_KEY`. Two consequences:

- Only an OmniConnect server with the **same `APP_KEY`** can read the file.
- A backup can only be restored into the **workspace that exported it**.

:::warning Keep APP_KEY safe
If the API's `APP_KEY` is lost or changed, existing backup files can no longer be restored. Keep a copy of the API `.env` in a secure place ([Environment Configuration](doc:installation/environment-configuration)).
:::

## Export a backup

:::steps
### Open Backups
Go to **Settings → Backups**.

### Choose what to include
In **Export a backup**, tick the parts of the workspace you want: Contacts & attributes, Tags, Segments, Message templates, Canned responses, Chatbots, Rules, Drips & sequences, Products and Materials.

### Download
Click **Download backup**. The file is named after your workspace. Keep it somewhere safe; it contains customer data.
:::

Large workspaces take a while to export because every conversation and message is written to the file.

## Restore from a backup

:::steps
### Choose the file
In **Restore from a backup**, drop the backup `.zip` on the drop zone or click to choose it (maximum 100 MB).

### Choose the mode
| Mode | What happens |
|---|---|
| **Add to existing** (merge) | Conversations from the file are added or updated; messages that already exist are skipped. Nothing is deleted. |
| **Replace matches** (replace) | The workspace's current conversations and their messages are deleted first, then the backup is imported. |

### Import
Click **Import**. With **Replace matches**, confirm **Replace existing data?** first. A toast reports the result.
:::

:::danger Replace deletes conversations
**Replace matches** removes the current conversations and messages before importing. Export a fresh backup first if you might need them.
:::

During a restore, references that no longer exist are cleaned up: an assignee who is no longer a member, a deleted team or an unknown template is dropped from the record instead of failing the import. Tags are matched by name and created when missing.

## Import a WhatsApp chat

Bring the history of a chat from the WhatsApp or WhatsApp Business app on a phone into an OmniConnect conversation.

:::steps
### Export the chat on the phone
In WhatsApp, open the chat, tap **More** (or the contact name), then **Export chat**. Choose **Without media** for a `.txt` file, or include media to get a `.zip`. Send the file to your computer.

### Upload it
In **Import a WhatsApp chat**, drop the `.txt` or `.zip` on the drop zone (maximum 20 MB).

### Choose the contact
Use **Find contact** (*Name or number*) and **Attach to contact** to pick the OmniConnect contact. Leave it on **Match automatically** to match by the number in the file.

### Import
Click **Import chat**. A toast shows how many messages were imported.
:::

How the import works:

- Both the Android format (`d/m/y, h:mm - Name: text`) and the iOS format (`[d/m/y, h:mm:ss] Name: text`) are understood.
- Only messages from the **last 2 months** can be imported.
- Each message gets a fixed ID, so importing the same file again does not create duplicates.
- Imported messages are history only: nothing is sent to the customer.

## Other ways to get data out

| Data | Where |
|---|---|
| Contacts as CSV or Excel | [Import & Export Contacts](doc:admin/contact-import) |
| Analytics as CSV | **Export** on the Analytics pages ([Analytics & Reports](doc:admin/analytics)) |
| Anything, programmatically | The public API with a scoped token ([API Access & Tokens](doc:admin/api-access)) |

## Related

:::cards
- [Updates, Backups & Monitoring](doc:installation/backups) Server and database backups for the operator.
- [Import & Export Contacts](doc:admin/contact-import) CSV and Excel import and export.
- [Team Inbox](doc:admin/team-inbox) Where restored and imported conversations appear.
- [Profile & Security (2FA)](doc:admin/security) Protect who can export data.
:::
