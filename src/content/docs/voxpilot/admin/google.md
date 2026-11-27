---
title: Google Calendar & Sheets
description: Connect Google Workspace to sync appointments to Google Calendar in both directions and append completed calls, appointments and form submissions to Google Sheets in real time.
---

The **Google Workspace** tab in **Integrations** (`/app/integrations?tab=google`) connects one Google account to the workspace. It gives you:

- **Google Calendar**: appointments booked by agents or your team become calendar events, optionally with two-way sync.
- **Google Sheets**: a new row for every completed call, booked appointment or form submission.
- A **Sync log** of every calendar and sheet operation.

Viewing needs `integrations.view`; connecting and changing settings needs `integrations.manage`. The tab is available while the **Google Workspace** plugin is on in **Super Admin → Plugins**.

![Google Workspace](/docs/voxpilot/images/platform-google.webp "Google Workspace tab: connection, Calendar and Sheets settings and the sync log")

## Before you start (platform administrator)

The Google sign-in needs an OAuth web client created in Google Cloud. The platform administrator adds it once for the whole platform, either in **Super Admin → Providers** (provider `google`) or with `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`. Register this authorised redirect URI in Google Cloud:

```text
https://your-domain.com/api/v1/oauth/google/callback
```

The requested scopes include Calendar, Sheets and `drive.metadata.readonly` (Drive file names only, used by the sheet picker). Google treats that scope as restricted, so a public app needs Google's verification. See [Providers & API Keys](doc:superadmin/providers).

:::tip No OAuth client yet?
If Google OAuth is not configured, the tab shows **Google OAuth is not configured on this platform** and offers **Use a sandbox connection**. In sandbox mode every sync is written to the sync log, but nothing is sent to Google. It is useful for demos and testing your settings.
:::

## Connect

:::steps
### Start the sign-in
Click **Connect Google account**. You are sent to Google.

### Approve access
Sign in and approve calendar, spreadsheet and Drive (file names only) access. Google sends you back to the tab, which shows **Google account connected**.

### Configure Calendar and Sheets
Turn on the parts you need (below) and save each card.
:::

Tokens are encrypted on the server and never shown in the browser. The header of the tab then shows the connected account with **Sync now**, **Reconnect** and **Disconnect**.

| Badge | Meaning |
|---|---|
| **Connected** | Syncing normally |
| **Sandbox — not sending to Google** | Sandbox connection; operations are only logged |
| **Needs reconnect** | Google rejected the tokens (for example access was revoked). Click **Reconnect** |

## Google Calendar

| Setting | What it does |
|---|---|
| **Sync appointments to Google Calendar** | Creates, updates and deletes events as appointments change. Events include contact details, notes and a link to the call |
| **Two-way sync** | Every 5 minutes, reschedules and cancellations made in Google are applied to the VoxPilot appointment |
| **Calendar** | The calendar to write to |

Click **Save calendar settings**.

When agents book appointments, they also check the connected calendar's busy times, together with business hours, buffers and capacity, so they do not double-book you. See [Appointments & Tasks](doc:admin/appointments).

## Google Sheets

Rows are appended in real time. A header row is written when the sheet is empty, and cells that look like formulas are stored as text so a caller cannot inject a formula.

1. Under **Completed calls** and/or **Booked appointments**, pick a spreadsheet with **Choose from Google Drive** (search by name) or paste a Google Sheets URL or ID and click **Use sheet**.
2. Choose the **Sheet (tab)**. If the tab does not exist yet, it is created on the first sync.
3. Click **Save sheet mappings**.

Form submissions sync to the sheet chosen on each form in [Forms](doc:admin/forms). For custom columns per event, use the **Append row to Google Sheet** workflow action in [Integrations, Webhooks & Workflows](doc:admin/integrations#workflows-tab).

## Sync log

The **Sync log** lists every calendar and sheet operation, newest first, with **All**, **Success**, **Failed** and **Skipped** filters. Sandbox operations carry a **Sandbox** badge. If the last sync failed, a **Last sync problem** callout shows the error at the top of the tab.

**Sync now** runs the sync immediately instead of waiting for the next scheduled run.

## Disconnect

Click **Disconnect**. VoxPilot revokes its Google access. Existing calendar events and sheet rows stay in Google. For a sandbox connection, the connection and its settings are removed.

## Related

- [Appointments & Tasks](doc:admin/appointments)
- [Forms](doc:admin/forms)
- [Integrations, Webhooks & Workflows](doc:admin/integrations)
