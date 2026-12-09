---
title: Integrations (HubSpot, Google Sheets)
description: Connect HubSpot and Google Sheets, sync contacts both ways, send templates from HubSpot workflows, add sheet rows from rules or bots, and open Shopify and payments.
---

**Connectors → Integrations** (`/connectors/integrations`) is where a workspace links the outside tools it already uses: **HubSpot**, **Google Sheets**, **Shopify**, **Razorpay** and **Creem**. Every card shows a status badge (**Connected**, **Disconnected** or **Error**) and, once connected, the connected account, e-mail or shop with the date it was connected.

The Connectors area opens for the **Owner**, **Administrator** and **Developer** roles. Connecting or disconnecting HubSpot and Google, running a HubSpot sync and reading or writing sheets needs **Owner** or **Administrator**; any member can see the status.

![Integrations](/docs/omniconnect/images/platform-connectors.webp "Connectors → Integrations with the HubSpot, Google Sheets, Shopify, Razorpay and Creem cards")

:::note Set up the provider apps first
Each card uses an OAuth app that you, the platform operator, register once with the provider and configure in the API `.env`. Until that is done the HubSpot and Google **Connect** buttons stay disabled, and connecting a Shopify store returns an error. See [Google Sign-In & Sheets](doc:providers/google), [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) and [Payments (Razorpay & Creem)](doc:providers/payments).
:::

## The integration cards

| Card | What it does | Button |
|---|---|---|
| **HubSpot** | Sync contacts both ways and trigger WhatsApp messages from HubSpot workflows | **Connect HubSpot**, then **Sync contacts now** and **Disconnect** |
| **Google Sheets** | Append chat leads and orders to a spreadsheet, or read rows inside chatbots | **Connect Google**, then **Check**, **Preview** and **Disconnect** |
| **Shopify** | Order updates, abandoned cart recovery and COD confirmation for your store | **Connect Shopify** / **Manage store** (opens Commerce → Shopify store) |
| **Razorpay** | Send payment links and QR codes in chats and track every payment | **Connect Razorpay** / **Manage payments** (opens Commerce → Payments) |
| **Creem** | Collect international card payments with links sent on WhatsApp | **Connect Creem** / **Manage payments** (opens Commerce → Payments) |

The Shopify, Razorpay and Creem cards only show status here; the connection itself is made on the Commerce pages (**Commerce → Shopify store** and **Commerce → Payments**). See [Shopify & Abandoned Carts](doc:admin/shopify) and [Payment Links, QR & Transactions](doc:admin/payments).

If the platform operator has not set up HubSpot or Google on the server yet, its **Connect** button is disabled (the HubSpot card also says *HubSpot isn't enabled on this OmniConnect server yet*).

## HubSpot

### Connect HubSpot

:::steps
### Open the card
Go to **Connectors → Integrations** and click **Connect HubSpot** on the HubSpot card.

### Approve access in HubSpot
You are sent to HubSpot's consent screen. Pick the HubSpot account (portal) and approve. HubSpot redirects back to the API callback (`/api/v1/connectors/hubspot/callback`), which stores the tokens and returns you to the platform.

### Check the status
The card now shows **Connected** with the HubSpot account. Access tokens refresh automatically; you do not need to reconnect unless you disconnect or revoke the app in HubSpot.
:::

:::note Plan feature
Connecting HubSpot is a plan feature (`integration:hubspot`). During the trial and on the paid plan it is included; when the trial has ended without a subscription the API answers `402 SUBSCRIPTION_REQUIRED`. See [Billing, Plans & Limits](doc:admin/billing).
:::

### What the contact sync does

OmniConnect keeps one link per contact between the two systems and syncs the **name** and **phone number**.

| Direction | When it runs |
|---|---|
| **Sync contacts now** (both ways) | When you click the button. It pages through every HubSpot contact and creates, updates or links the matching OmniConnect contact by phone number, then exports every OmniConnect contact to HubSpot. It is safe to run again: unchanged contacts are skipped. |
| OmniConnect → HubSpot | Automatically, in the background, whenever a contact is created or changed in OmniConnect (contacts that came from HubSpot are not echoed back) |
| HubSpot → OmniConnect | In real time when HubSpot sends a contact webhook: created or changed contacts are pulled, deleted contacts are removed |

A fingerprint of the synced fields is stored on each link, so a change OmniConnect itself just wrote is recognised and not bounced back and forth. If two OmniConnect contacts share the same phone number, only one of them is linked.

### Real-time webhook

For HubSpot → OmniConnect changes, subscribe your HubSpot app's webhooks to contact events and point them at:

```text
https://api.yourdomain.com/api/v1/connectors/hubspot/webhook
```

Every request is verified with HubSpot's signature (v3 `X-HubSpot-Signature-v3` with a 5-minute timestamp window, or the v1 signature as fallback) using your app's client secret. Set `HUBSPOT_WEBHOOK_URL` to the exact public URL HubSpot signs when the API sits behind a proxy.

### Workflow action: send a WhatsApp template

The API exposes a HubSpot workflow custom action endpoint:

```text
https://api.yourdomain.com/api/v1/connectors/hubspot/workflow-action
```

When a HubSpot workflow reaches the action for a contact, OmniConnect:

1. Finds the workspace connected to that HubSpot portal.
2. Finds the OmniConnect contact linked to the HubSpot contact.
3. Finds the template by the **templateName** input (and **language**, if given), preferring an approved one.
4. Sends the template into that contact's conversation, where it appears in the team inbox.

The action answers with a short result, for example *WhatsApp template sent.*, *This contact is not synced*, or *WhatsApp template "…" not found.* Run **Sync contacts now** first so HubSpot contacts are linked.

:::tip
Template messages can be sent at any time, unlike free-form replies, which WhatsApp only allows within 24 hours of the customer's last message. Make sure the template is **Approved** in [Message Templates](doc:admin/message-templates).
:::

### Activity timeline

If `HUBSPOT_TIMELINE_EVENT_TYPE` is set in the API `.env` and HubSpot is connected, WhatsApp messages of synced contacts are also logged on the contact's HubSpot activity timeline. Without it, this step is skipped.

### Disconnect HubSpot

Click **Disconnect** and confirm. Contacts already synced stay in OmniConnect; automatic sync, webhooks and workflow actions stop for this workspace.

## Google Sheets

:::steps
### Connect Google
Click **Connect Google**. Sign in with the Google account that owns or can edit the spreadsheets and approve access to Google Sheets. Google redirects to `/api/v1/connectors/google/callback` and back to the platform.

### Check a spreadsheet
In **Test a spreadsheet**, paste the spreadsheet URL (for example `https://docs.google.com/spreadsheets/d/<id>/edit`) or just its ID and click **Check**. OmniConnect reads the spreadsheet and shows its title.

### Pick a tab and preview it
Choose a tab in **Sheet** and click **Preview**. The card shows the first 10 rows (columns A to Z) of that tab, with the first row as the header, or *This sheet is empty.*

### Add rows from a rule or a chatbot
Use the connection in an automation rule or a chatbot step (see below).
:::

### Append rows from a rule or a bot

| Where | How |
|---|---|
| **Automation rule** | Choose the action **Add a row to Google Sheets** ([Automation Rules](doc:admin/automation-rules)). Fill in **Spreadsheet link or ID**, **Sheet (tab) name** and the **Columns**: a header and a value per column. Values can use contact variables, `{{message}}` and `{{date}}`. |
| **Chatbot step** | Add the **Google Sheet** step (*Append a row to a spreadsheet*, in the Integrations group) in the [chatbot builder](doc:admin/chatbots). Fill in **Spreadsheet** (link or ID), **Sheet (tab)**, an optional **Label** and the **Columns**, whose values can use the variables collected in the flow. |

Each run adds one row at the end of the tab. When the tab is empty, the column names are written as the header row first. The connected Google account needs edit access to the spreadsheet. If Google is not connected, the rule and the step show *Google isn't connected yet* with a **Connect Google** link.

### API operations

The Google connection supports these operations, all for **Owner** and **Administrator**:

| Endpoint (under `/api/v1/connectors/google`) | What it does |
|---|---|
| `POST sheets/metadata` | Spreadsheet title and its sheets (this is what **Check** calls) |
| `POST sheets/read` | Read the values of a range, for example `Sheet1!A1:D50` |
| `POST sheets/append` | Append rows to a sheet |
| `POST sheets/update` | Overwrite the values in a range |

If **Check** fails, make sure the Google account you connected can open the spreadsheet, and that the Google Sheets API is enabled in your Google Cloud project ([Google Sign-In & Sheets](doc:providers/google)).

**Disconnect** removes the stored Google tokens for the workspace.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| The Connect button shows an error toast | The provider's client ID, secret or redirect URI is missing in the API `.env`, or the plan does not include the integration |
| HubSpot says the redirect URI does not match | `HUBSPOT_REDIRECT_URI` must be exactly the callback URL registered in your HubSpot app |
| **Sync contacts now** says HubSpot is not connected | Connect it first; the sync needs a valid HubSpot connection |
| Workflow action replies *This contact is not synced* | Run **Sync contacts now**, or create the contact in OmniConnect so it is exported |
| HubSpot webhooks are rejected | The signature check failed: the app's client secret or `HUBSPOT_WEBHOOK_URL` does not match what HubSpot signs |

## Related

:::cards
- [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) Register the HubSpot app, scopes, webhook and workflow action.
- [Google Sign-In & Sheets](doc:providers/google) Create the Google OAuth client and enable the Sheets API.
- [API Access & Tokens](doc:admin/api-access) Connect your own systems with scoped API tokens.
- [Outgoing Webhooks](doc:admin/webhooks) Push WhatsApp events to your server.
:::
