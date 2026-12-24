---
title: Google Sign-In, Sheets & Calendar
description: Set up the Google Cloud project, consent screen and web OAuth client for the Sheets and Calendar connectors and Google sign-in, with APIs, scopes, origins, redirect URIs and publishing.
---

OmniConnect uses **one Google OAuth client** for three things:

- **Google Sheets connector**: a workspace owner or administrator clicks **Connect Google** in **Connectors → Integrations**. The workspace can then add a row to a spreadsheet from an automation rule (the **Add a row to Google Sheets** action) or from a chatbot's **Google Sheet** step, use a sheet as AI knowledge, and check and preview spreadsheets on the connector card. The API also exposes read, append and update (`/api/v1/connectors/google/sheets/metadata`, `/read`, `/append`, `/update`).
- **Google Calendar connector**: an owner or administrator clicks **Connect Google Calendar** on the same page. Appointments are added to the calendar, and busy times there block bookings ([Calendar & Bookings](doc:admin/calendar-bookings#google-calendar)).
- **Google sign-in**: when the Customer Platform has `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `/signin` and `/signup` show a Google button. It sends the Google ID token to `POST /api/v1/auth/google`, which signs the user in or creates their account and workspace. The same endpoint works for a mobile app you build.

You, the platform operator, create the Google project once. Workspaces only click **Connect Google** and approve access.

![Integrations](/docs/omniconnect/images/platform-connectors.webp "Connectors → Integrations: the Google Sheets card with Connect Google")

## What you need

- A Google account and access to [console.cloud.google.com](https://console.cloud.google.com).
- Your API's public URL, for example `https://api.yourdomain.com`, and the platform URL, for example `https://app.yourdomain.com`.
- A privacy policy and terms page (for example `https://www.yourdomain.com/legal/privacy` and `/legal/terms` on the Marketing Website) and a domain you can verify in Google Search Console, for publishing.

:::note Console labels
Google has renamed the OAuth screens to **Google Auth Platform** (Branding, Audience, Data access, Clients). Older projects still show **APIs & Services → OAuth consent screen** and **Credentials**. Both lead to the same settings.
:::

## 1. Create the project and enable the API

:::steps
### Create a project
In the Cloud Console click the project picker at the top, then **New project**. Name it (for example *OmniConnect*) and click **Create**. Select it.

### Enable the Google Sheets API
Go to **APIs & Services → Library**, search for **Google Sheets API** and click **Enable**.

### Enable the Google Calendar API
In the same library, search for **Google Calendar API** and click **Enable**. Without it, the Calendar connector cannot read or add events.
:::

## 2. Configure the consent screen

:::steps
### Start the configuration
Go to **Google Auth Platform → Branding** (or **APIs & Services → OAuth consent screen**) and click **Get started**.

### App information
Enter the **App name** your customers will see (your product name), a **User support email**, and click **Next**.

### Audience
Choose **External** (your workspaces use their own Google accounts). Click **Next**.

### Contact information
Add a developer contact e-mail, accept the policy and click **Create**.

### Branding details
Back on **Branding**, add your logo, **Application home page** (`https://www.yourdomain.com`), **Privacy policy link**, **Terms of service link**, and under **Authorized domains** add `yourdomain.com`. Save.

### Data access (scopes)
Open **Data access → Add or remove scopes** and add the scopes OmniConnect requests:
- `https://www.googleapis.com/auth/spreadsheets` (read and write spreadsheets, a *sensitive* scope)
- `https://www.googleapis.com/auth/drive.file` (files the user opens or creates with the app)
- `https://www.googleapis.com/auth/userinfo.email` (shows which account is connected)
- `https://www.googleapis.com/auth/calendar.events` (add and change appointment events, Calendar connector)
- `https://www.googleapis.com/auth/calendar.freebusy` (read busy times, Calendar connector)
- `openid`, `email`, `profile` (only needed for Google sign-in)

Click **Update**, then **Save**.
:::

## 3. Create the OAuth client

:::steps
### Create a client
Go to **Google Auth Platform → Clients** (or **APIs & Services → Credentials → Create credentials → OAuth client ID**) and click **Create client**.

### Choose Web application
Set **Application type** to **Web application** and name it *OmniConnect web*.

### Authorised JavaScript origins
Add the Customer Platform's address, which shows the Google sign-in button: `https://app.yourdomain.com` (and `http://localhost:3001` for local development). Exact scheme, host and port, no path or trailing slash. The Sheets connector itself does not need any origin.

### Authorised redirect URIs
Add both callbacks:
- Sheets, on the API: `https://api.yourdomain.com/api/v1/connectors/google/callback` (locally `http://localhost:8000/api/v1/connectors/google/callback`)
- Calendar, on the platform: `https://app.yourdomain.com/connect/google-calendar`, that is `{FRONTEND_URL}/connect/google-calendar` (locally `http://localhost:3001/connect/google-calendar`)

### Copy the credentials
Click **Create**. Copy the **Client ID** (ends in `.apps.googleusercontent.com`) and the **Client secret**.
:::

## 4. Add the values to the API

```bash title="/var/www/omniconnect-api/shared/.env"
GOOGLE_CLIENT_ID=1234567890-abc123.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
GOOGLE_SHEETS_REDIRECT_URI=https://api.yourdomain.com/api/v1/connectors/google/callback
```

| Variable | What it does |
|---|---|
| `GOOGLE_CLIENT_ID` | OAuth client for Sheets and Calendar; also the expected audience (`aud`) of Google ID tokens on `POST /auth/google` |
| `GOOGLE_CLIENT_SECRET` | Exchanges the Sheets and Calendar authorisation codes for tokens |
| `GOOGLE_SHEETS_REDIRECT_URI` | Sheets callback sent to Google. Empty = `{APP_URL}/api/v1/connectors/google/callback`. Must match a redirect URI on the client **exactly** |

The Calendar callback is always `{FRONTEND_URL}/connect/google-calendar`, so `FRONTEND_URL` in the API `.env` must be the platform's public address.

Run `php8.3 artisan optimize` afterwards. The Sheets and Calendar connectors are available only when both the client ID and secret are set; without them their **Connect** buttons are disabled.

To show the Google sign-in button, put the same client ID into the Customer Platform and rebuild it:

```ini title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_GOOGLE_CLIENT_ID=1234567890-abc123.apps.googleusercontent.com
```

## 5. How a workspace connects Google Sheets

:::steps
### Connect
An owner or administrator opens **Connectors → Integrations** and clicks **Connect Google** on the **Google Sheets** card.

### Approve
Google's consent screen opens. The user picks an account and allows access. The API requests offline access, so it receives a refresh token and keeps working after the user leaves.

### Back in the platform
Google redirects to the API callback, which returns the browser to `/connectors/integrations?google=connected`. The card shows **Connected** with the Google account's e-mail.

### Check a spreadsheet
Paste a spreadsheet URL or ID into **Test a spreadsheet** and click **Check**. The card shows the spreadsheet title.

### Pick a tab and preview it
Choose a tab in **Sheet** and click **Preview**. The card shows the first 10 rows (columns A to Z), with the first row as the header, so you can confirm the connected account can read it.
:::

**Disconnect** removes the token from OmniConnect. Sheets and Calendar are separate connections, but to Google they are one permission for your app, so the token is revoked at Google only when no other Sheets or Calendar connection of that Google account is left. Disconnecting one never signs out the other. Connecting Google Sheets counts as a **Connected app** on the workspace's plan; Google Calendar does not.

## 5b. How a workspace connects Google Calendar

:::steps
### Connect
An owner or administrator opens **Connectors → Integrations** and clicks **Connect Google Calendar**.

### Approve
Google's consent screen asks for access to calendar events and free/busy times. Google then returns to `{FRONTEND_URL}/connect/google-calendar`, which finishes the connection and opens the Integrations page again.

### Choose whose calendar it is
On the card, **Whose calendar is this?** links the calendar to a staff member. Staff members can also use calendars of their own that are shared with the connected account ([Calendar & Bookings](doc:admin/calendar-bookings#google-calendar)).
:::

## 6. Add rows from rules and chatbots

Once Google is connected, a workspace can write a row to a sheet automatically. Both places show a notice with a **Connect Google** link while Google is not connected.

| Where | Setup |
|---|---|
| **Automations → Rules**, action **Add a row to Google Sheets** | **Spreadsheet link or ID**, **Sheet (tab) name** (default `Sheet1`) and **Columns**: a header and a value per column, for example `Name` = `{{name}}`, `Phone` = `{{phone}}`. Values can use contact variables, `{{message}}` and `{{date}}`. Each time the rule runs it adds one row. |
| **Chatbot builder**, step **Google Sheet** (group *Integrations*) | **Spreadsheet** (link or ID), **Sheet (tab)**, an optional **Label**, and **Columns** (name and value, with variables the bot collected). Each time a conversation passes the step it adds one row. |

When the sheet is empty, the column names are written as the header row first. The connected Google account needs **edit** access to the spreadsheet. See [Automation Rules](doc:admin/automation-rules) and [Chatbots & Chatbot Builder](doc:admin/chatbots).

## 7. Testing vs production

| Publishing status | Who can connect | Notes |
|---|---|---|
| **Testing** | Only the **test users** you list under **Audience → Test users** (up to 100) | Refresh tokens expire after **7 days**, so Sheets connections stop working weekly. Fine for development only |
| **In production** (unverified) | Any Google account, after an *unverified app* warning | Sensitive scopes are capped at 100 new users until verified |
| **In production** (verified) | Anyone, no warning | Required for real customers |

:::steps
### Add test users while building
Under **Audience → Test users** click **Add users** and add the Google accounts you test with.

### Publish
When ready, click **Publish app** under **Audience** and confirm.

### Verify the app
Because `spreadsheets` and the Calendar scopes are sensitive scopes, Google asks for verification: a verified domain (Search Console), the privacy policy, a short video showing the Sheets and Calendar connect flows in OmniConnect and how the data is used, and a justification per scope. Submit under **Verification center**. Review usually takes a few days to a few weeks and varies by app.
:::

## Google sign-in

:::steps
### Set both client IDs
`GOOGLE_CLIENT_ID` in the API `.env` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in the Customer Platform must be the **same** web client ID. Rebuild the platform after setting it.

### Allow the platform origin
Under **Authorised JavaScript origins** add `https://app.yourdomain.com` (and `http://localhost:3001` locally). Without it the Google popup refuses to open the sign-in.

### Try it
Open `/signin`. The Google button appears under the form; on `/signup` it appears too. Pick an account in the popup.
:::

The platform sends the Google ID token to `POST /api/v1/auth/google` as `{"credential": "..."}`. The API checks the token with Google, requires a verified e-mail, then signs in the matching account (by Google ID, then by e-mail) or creates a new account and workspace; a new account continues to onboarding. Workspace two-step verification still applies. Without `GOOGLE_CLIENT_ID` the endpoint answers *Google sign-in is not configured (GOOGLE_CLIENT_ID).*

For a mobile app, create Android or iOS OAuth clients in the same project, but request the ID token for the **web** client ID (the *server client ID*), because the API only accepts tokens whose audience is `GOOGLE_CLIENT_ID`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Google shows `Error 400: redirect_uri_mismatch` | For Sheets, the redirect URI on the client differs from `GOOGLE_SHEETS_REDIRECT_URI` (or from `APP_URL` + `/api/v1/connectors/google/callback`). For Calendar, `{FRONTEND_URL}/connect/google-calendar` is missing on the client. Check http vs https and trailing slashes. |
| Google Calendar connects but no events appear | The Google Calendar API is not enabled, or a staff member's own calendar is not shared with the connected account with permission to make changes to events. |
| `Error 403: access_denied` | The app is in Testing and the account is not a test user. |
| Platform returns to `?google=error` | The code exchange failed: wrong client secret, or the Sheets API is not enabled. Check `storage/logs/laravel.log`. |
| Connection stops working after a week | The consent screen is still in Testing. Publish the app. |
| **Check** fails for a spreadsheet | The connected Google account cannot open that spreadsheet. Share it with that account. |
| A rule or chatbot adds no rows | Google is not connected, the tab name is wrong, or the connected account only has view access. Give it edit access and check the tab name. Failures are logged in `storage/logs/laravel.log`. |
| No Google button on `/signin` | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` was empty when the platform was built. Set it and rebuild. |
| Google popup: *origin is not allowed* / `origin_mismatch` | Add the platform's exact address to **Authorised JavaScript origins**. Changes can take a few minutes to apply. |

## Related

:::cards
- [Integrations (CRM, Google, WooCommerce)](doc:admin/integrations) Using the Sheets and Calendar connectors in workspaces.
- [Calendar & Bookings](doc:admin/calendar-bookings) Appointments, staff and booking links.
- [Providers Overview](doc:providers/overview) Every provider and where it is configured.
- [HubSpot, Shopify, Salesforce & Zoho Apps](doc:providers/hubspot-shopify) The other OAuth connectors.
:::
