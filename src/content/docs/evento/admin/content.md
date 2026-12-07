---
title: Content & Config
description: Edit the city list, event categories, interests and app settings stored in Firestore, which of them the mobile app reads today, and how saves are validated and audited.
---

**Content & Config** (`/content`) edits the reference lists and settings stored in Firestore. Everyone can view them; only admins can save. The page is `lib/features/content/content_page.dart`. Documents are read directly from Firestore and saved through `adminUpdateConfig`, which validates the value, overwrites the document and records the old and new version in the audit log.

![Content & Config](/docs/evento/images/admin-content.webp "The Cities tab with the list editor")

## Tabs

Deep link: `/content?tab=cities|categories|interests|app`.

| Tab | Firestore document | Read by the mobile app? |
|---|---|---|
| **Cities** | `meta/cities` (`list`) | **Yes**, live. Edits show up in the app's city pickers right away |
| **Event categories** | `config/categories` (`items` of name and emoji) | No, the app uses its built-in list |
| **Interests** | `config/interests` (`items`) | No, the app uses its built-in list |
| **App settings** | `config/app` | No |

Each tab shows a banner saying which case applies: "Used by the app" or "Not read by the app yet — Stored at *path* for upcoming app releases. The current mobile app still uses its built-in list, so edits here don't change the app yet." Under it you see "Last updated *time* by *email*", or "This document doesn't exist yet — saving creates it."

:::warning Only the city list is live
`config/categories`, `config/interests` and `config/app` are stored and audited, but the current `evento_app` does not read them. To make them live, load them in the app (for example in a Riverpod provider) and fall back to the built-in lists when the document is missing.
:::

## Editing a list

Cities and Interests use the same editor:

1. Type a value in the field (for example "Austin, TX" or "Climate tech") and press **Add** or <kbd>Enter</kbd>.
2. Remove a value with the × on its chip. Use **Filter** to find one in a long list.
3. "Unsaved changes" appears. **Discard** reverts; **Save cities** or **Save interests** saves.
4. In the dialog "Save *list*? — Writes *path*. The previous version is kept in the audit log." enter **Reason (audit log)**, for example "Launching in Austin next month", and click **Save changes**.

Event categories work the same way with two fields, **Emoji** and **Category name** (for example "AI & Machine Learning"), and a **Save categories** button. Until `config/categories` exists, the editor starts from the app's built-in 19 categories; interests start from its 14 built-in interests.

### Server-side validation

| List | Rules |
|---|---|
| Cities | At most 500 entries, each 2–80 characters, duplicates removed, sorted A–Z, at least one city |
| Interests | At most 200 entries, each 2–40 characters, duplicates removed |
| Categories | 1 to 60 categories, every name 2+ characters (up to 60), names unique ignoring case, emoji optional |

## App settings

| Field | Notes |
|---|---|
| **Support email** | Must be a valid email or empty |
| **In-app announcement banner** | Up to 200 characters; leave empty for none. A **Banner preview** shows how it would look |
| **Banner style** | Info, Warning or Success |
| **Maintenance mode** | "Flag for a future 'we'll be right back' screen" |

**Save settings** asks for a reason like the lists. None of these fields change the app today; they are ready for when you wire them up.

Every save is recorded as `config.update` with the document path, the full previous value and the new value, so you can restore an older list from the [Audit Log](doc:admin/audit-log).

**Next:** [Admin Team & Roles →](doc:admin/team-roles)
