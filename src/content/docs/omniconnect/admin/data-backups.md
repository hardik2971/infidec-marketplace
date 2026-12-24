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

A backup is a single `.zip` file holding the modules you choose when you export:

| Module | What it holds |
|---|---|
| **Conversations** | Chats with their messages (with references to media and message templates), internal notes, tags, status, assignment and team |
| **Contacts** | Contacts with their attributes and tags |
| **Tags** | Your tag list |
| **Canned responses** | Saved quick replies |
| **Text materials** | Reusable text snippets |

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
In **Export a backup**, all five modules are selected: **Conversations**, **Contacts**, **Tags**, **Canned responses** and **Text materials**. Click a module to leave it out (hover it to see what it holds). At least one must stay selected.

### Download
Click **Download backup**. The file downloads as `omniconnect-backup-<date>.zip`. Keep it somewhere safe; it contains customer data.
:::

Segments, templates, chatbots, automation rules, drips and products are not part of a backup; the server backup covers them. Also left out:

- Chats that were hidden (removed) from the inbox.
- Files attached to canned responses. A restored canned response keeps its file only when that file still exists in the same workspace.

Large workspaces take a while to export because every conversation and message is written to the file.

## Restore from a backup

:::steps
### Choose the file
In **Restore from a backup**, drop the backup on the drop zone or click to choose it (maximum 100 MB). Only an OmniConnect backup `.zip` is accepted; any other file is refused with *Choose an OmniConnect backup (.zip)*.

### Choose the mode
| Mode | What happens |
|---|---|
| **Add to existing** (merge) | Conversations from the file are added; messages that already exist are skipped. Contacts, tags, canned responses and text materials that already exist (same ID or same number, name or title) are kept as they are. Nothing is deleted. |
| **Replace matches** (replace) | When the file holds conversations, the workspace's current conversations and their messages are deleted first. Contacts, tags, canned responses and text materials that match are overwritten with the backup's version. |

### Restore
Click **Restore**. With **Replace matches**, confirm **Replace existing data?** first. A summary shows how many of each item were imported, and how many were already there and skipped.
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

### Fill in the fields
| Field | What to enter |
|---|---|
| **Find contact** | Type a name or number (*Name or number*) to narrow the list |
| **Contact** (required) | The OmniConnect contact the chat belongs to. The chat is added to this contact's WhatsApp conversation (one is created if there is none; a hidden one is shown again). The contact needs a full number with country code. |
| **Your name in the chat** (required) | The name your side has in the exported file. It starts as your workspace name. Lines from this name are imported as messages you sent; all other lines as messages from the customer. |
| **Date format in the file** | **Detect automatically**, **Day / month / year** or **Month / day / year**. Pick one if the dates in the file are ambiguous. |
| **From** / **To** (required) | The date range to import. It starts as the last 2 months, which is also the furthest back you can go. |

### Import
Click **Import chat**. A toast shows how many messages were imported and how many were skipped as already imported.
:::

How the import works:

- Both the Android format (`d/m/y, h:mm - Name: text`) and the iOS format (`[d/m/y, h:mm:ss] Name: text`) are understood.
- Only messages from the **last 2 months**, within **From** and **To**, are imported.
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
