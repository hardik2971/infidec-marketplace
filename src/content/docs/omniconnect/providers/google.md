---
title: Google Sign-In & Sheets
description: Set up the Google Cloud project, consent screen and web OAuth client for the Sheets connector and Google sign-in, with origins, redirect URIs and publishing.
---

OmniConnect uses **one Google OAuth client** for two things:

- **Google Sheets connector**: a workspace owner or administrator clicks **Connect Google** in **Connectors → Integrations**. The workspace's Google account can then read, append and update spreadsheet rows through the API (`/api/v1/connectors/google/sheets/metadata`, `/read`, `/append`, `/update`); the chatbot engine's Google Sheet step uses it to append a row per conversation.
- **Google sign-in on the API**: `POST /api/v1/auth/google` accepts a Google ID token (or access token) and signs the user in or creates their account. The Customer Platform's sign-in page does not show a Google button out of the box; this endpoint is there for a mobile app or a custom front end you build.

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
Add the origins that will show a Google sign-in button, if you build one: `https://app.yourdomain.com` (and `http://localhost:3001` for local development). The Sheets connector does not need any origin.

### Authorised redirect URIs
Add the Sheets callback on the API:
- `https://api.yourdomain.com/api/v1/connectors/google/callback`
- for local development, `http://localhost:8000/api/v1/connectors/google/callback`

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
| `GOOGLE_CLIENT_ID` | OAuth client for Sheets; also the expected audience (`aud`) of Google ID tokens on `POST /auth/google` |
| `GOOGLE_CLIENT_SECRET` | Exchanges the Sheets authorisation code for tokens |
| `GOOGLE_SHEETS_REDIRECT_URI` | Callback sent to Google. Empty = `{APP_URL}/api/v1/connectors/google/callback`. Must match a redirect URI on the client **exactly** |

Run `php8.3 artisan optimize` afterwards. The Sheets connector is available only when both the client ID and secret are set.

## 5. How a workspace connects Google Sheets

:::steps
### Connect
An owner or administrator opens **Connectors → Integrations** and clicks **Connect Google** on the **Google Sheets** card.

### Approve
Google's consent screen opens. The user picks an account and allows access. The API requests offline access, so it receives a refresh token and keeps working after the user leaves.

### Back in the platform
Google redirects to the API callback, which returns the browser to `/connectors/integrations?google=connected`. The card shows **Connected** with the Google account's e-mail.

### Test a spreadsheet
Paste a spreadsheet URL or ID into **Test a spreadsheet** and click **Check**. The card shows the spreadsheet title and its sheet names.
:::

**Disconnect** revokes the token at Google and removes it from OmniConnect. Connecting Google counts as an integration on the workspace's plan.

## 6. Testing vs production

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
Because `spreadsheets` is a sensitive scope, Google asks for verification: a verified domain (Search Console), the privacy policy, a short video showing the Sheets connect flow in OmniConnect and how the data is used, and a justification per scope. Submit under **Verification center**. Review usually takes a few days to a few weeks and varies by app.
:::

## Google sign-in (API)

To add Google sign-in to your own front end or mobile app:

- **Web**: load Google Identity Services with `GOOGLE_CLIENT_ID`, add your origin under **Authorised JavaScript origins**, and send the returned `credential` (ID token) to `POST /api/v1/auth/google` as `{"credential": "..."}`.
- **Android/iOS**: create Android or iOS OAuth clients in the same project, but request the ID token for the **web** client ID (the *server client ID*), because the API only accepts tokens whose audience is `GOOGLE_CLIENT_ID`.

The API checks the token with Google, requires a verified e-mail, then signs in the matching account (by Google ID, then by e-mail) or creates a new account and workspace. Workspace two-step verification still applies. Without `GOOGLE_CLIENT_ID` the endpoint answers *Google sign-in is not configured (GOOGLE_CLIENT_ID).*

## Troubleshooting

| Symptom | Fix |
|---|---|
| Google shows `Error 400: redirect_uri_mismatch` | The redirect URI on the client differs from `GOOGLE_SHEETS_REDIRECT_URI` (or from `APP_URL` + `/api/v1/connectors/google/callback`). Check http vs https and trailing slashes. |
| `Error 403: access_denied` | The app is in Testing and the account is not a test user. |
| Platform returns to `?google=error` | The code exchange failed: wrong client secret, or the Sheets API is not enabled. Check `storage/logs/laravel.log`. |
| Connection stops working after a week | The consent screen is still in Testing. Publish the app. |
| **Check** fails for a spreadsheet | The connected Google account cannot open that spreadsheet. Share it with that account. |

## Related

:::cards
- [Integrations (HubSpot, Google Sheets)](doc:admin/integrations) Using the Sheets connector in workspaces.
- [Providers Overview](doc:providers/overview) Every provider and where it is configured.
- [API Access & Tokens](doc:admin/api-access) Automate the workspace from your own code.
- [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) The other OAuth connectors.
:::
