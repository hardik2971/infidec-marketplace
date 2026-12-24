---
title: Integrations (CRM, Google, WooCommerce)
description: Connect HubSpot, Salesforce, Zoho CRM, Google Sheets, Google Calendar and WooCommerce, copy contacts both ways with field mapping, send templates from HubSpot workflows, add sheet rows from rules or bots, and see Shopify and payment connections.
---

**Connectors → Integrations** (`/connectors/integrations`) is where a workspace links the outside tools it already uses:

| Card | What it does |
|---|---|
| **HubSpot** | Copy contacts both ways and trigger WhatsApp messages from HubSpot workflows |
| **Google Sheets** | Append chat leads and orders to a spreadsheet, read rows in chatbots, and use sheets as AI knowledge |
| **Google Calendar** | Put appointments in a Google calendar and don't offer times that are already busy there |
| **Salesforce** | Copy contacts both ways |
| **Zoho CRM** | Copy contacts both ways |
| **Shopify** | Order updates, abandoned cart recovery and COD confirmation for your store |
| **WooCommerce** | Products, orders and discount codes from your WordPress store |
| **Razorpay**, **Creem** | Payment links, QR codes and transactions |

Every card shows a status badge (**Connected**, **Disconnected** or **Error**) and, once connected, the connected account, e-mail or shop with the date it was connected.

![Integrations](/docs/omniconnect/images/platform-integrations.webp "Connectors → Integrations: CRM, Google, store and payment cards")

## Who can connect

The Connectors area opens for the **Owner**, **Administrator** and **Developer** roles.

- The **HubSpot**, **Google Sheets**, **Google Calendar**, **Salesforce** and **Zoho CRM** cards are shown only to the **Owner** and **Administrator**, because only they may sign in to these accounts for the workspace.
- The **Shopify**, **WooCommerce**, **Razorpay** and **Creem** cards are shown to everyone in the area. Connecting WooCommerce needs an Owner or Administrator.

:::note Set up the provider apps first
HubSpot, Google, Salesforce, Zoho and Shopify use an OAuth app that you, the platform operator, register once with the provider and configure in the API `.env`. Until that is done, the **Connect** button stays disabled (for example *Salesforce isn't set up on this server yet. Ask your administrator to add its keys.*). See [Google Sign-In, Sheets & Calendar](doc:providers/google), [HubSpot, Shopify, Salesforce & Zoho Apps](doc:providers/hubspot-shopify) and [Payments (Razorpay & Creem)](doc:providers/payments). WooCommerce needs nothing on the server.
:::

## Plan limits

| Limit or feature | Starter | Pro (and trial) | Enterprise |
|---|---|---|---|
| **Connected apps** (`integrations_max`): Shopify, WooCommerce, HubSpot, Google Sheets, Razorpay and Creem together | 2 | Unlimited | Unlimited |
| **HubSpot, Salesforce and Zoho** (`crm_integrations`) | Not included | Included | Included |

Google Calendar, Salesforce and Zoho do not count towards **Connected apps**. Reconnecting an app that is already connected is always allowed. Going over the limit returns `403 PLAN_LIMIT_REACHED`; a missing feature returns `403 PLAN_UPGRADE_REQUIRED`; after the trial without a subscription, `402 SUBSCRIPTION_REQUIRED`. See [Billing, Plans & Limits](doc:admin/billing).

## HubSpot

### Connect HubSpot

:::steps
### Open the card
Go to **Connectors → Integrations** and click **Connect HubSpot**.

### Approve access in HubSpot
You are sent to HubSpot's consent screen. Pick the HubSpot account (portal) and approve. HubSpot redirects back to the API callback (`/api/v1/connectors/hubspot/callback`), which stores the tokens and returns you to the platform.

### Check the status
The card now shows **Connected** with the HubSpot portal. Access tokens refresh automatically; you do not need to reconnect unless you disconnect or revoke the app in HubSpot.
:::

If the platform operator has not set up HubSpot on the server, the card says *HubSpot isn't enabled on this OmniConnect server yet.*

### What the contact sync does

OmniConnect keeps one link per contact between the two systems. Contacts are matched by **phone number**. By default it copies the **first name**, **last name** and **phone**; **Map fields** lets you send more (see [Field mapping](#field-mapping)).

| Direction | When it runs |
|---|---|
| **Sync contacts now** (both ways) | When you click the button. It pages through every HubSpot contact and creates, updates or links the matching OmniConnect contact by phone number, then exports every OmniConnect contact to HubSpot. The toast reports how many were imported, exported and failed. It is safe to run again. |
| OmniConnect → HubSpot | Automatically, in the background, whenever a contact is created or its name or phone changes in OmniConnect. Changes that came from HubSpot are not sent back. |
| HubSpot → OmniConnect | In real time when HubSpot sends a contact webhook: created or changed contacts are pulled, deleted contacts are unlinked |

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

## Salesforce and Zoho CRM

The **Salesforce** and **Zoho CRM** cards copy contacts in both directions. They work the same way.

:::steps
### Connect
Click **Connect Salesforce** (or **Connect Zoho CRM**), sign in to the CRM and approve access. You return to the platform at `/connect/salesforce` (or `/connect/zoho`), which finishes the connection and opens the Integrations page again.

### Set the country code
In **Country code for numbers without one**, enter the dialling code for CRM phone numbers saved without one (for example `91`) and click **Save**. Left empty, such numbers are skipped.

### Copy contacts once
Click **Copy contacts now** to bring both lists together (*Copying contacts. This can take a few minutes.*). The card then shows how many were brought in, sent, skipped and failed, and when the last copy ran.
:::

How the copy works:

- Contacts are matched by **phone number or e-mail address**, so the mapping must always send at least one of them.
- **Importing** adds people who are missing here and fills empty e-mail addresses. It never changes a name you set here (*Names you changed here are never overwritten.*).
- **Exporting** adds people who are missing in the CRM. After that, new and changed contacts are sent by themselves; you only need **Copy contacts now** again to bring in people added in the CRM.
- Salesforce contacts are created as **Contact** records; Zoho contacts in the **Contacts** module.
- If the last copy stopped, the card says *The last copy stopped:* with the reason. When the CRM refuses a permission, the card offers **Connect again**.

**Disconnect** stops the copying (*Contacts stop being copied. Those already here and there stay.*).

## Field mapping

The HubSpot, Salesforce and Zoho CRM cards have **Map fields**. It decides which contact field here fills which field in the CRM, for contacts sent from now on.

| Contact field here | Default target in HubSpot | Salesforce | Zoho CRM |
|---|---|---|---|
| First name | `firstname` | `FirstName` | `First_Name` |
| Last name | `lastname` | `LastName` | `Last_Name` |
| Phone number | `phone` | `MobilePhone` | `Mobile` |
| Email | not sent | `Email` | `Email` |

You can add rows for **Full name**, **Company**, **Lifecycle stage**, **Tags**, **Source** and any of your **Custom attributes** ([Attributes & Segments](doc:admin/segments-attributes)), and choose the target from the CRM's own fields (**Field in Salesforce**, and so on). Tags are sent as one list separated by commas. Empty fields are left as they are in the CRM.

Keep the matching field mapped: phone for HubSpot, phone or e-mail for Salesforce and Zoho. Saving a mapping needs the plan's **HubSpot, Salesforce and Zoho** feature.

## Google Sheets

:::steps
### Connect Google
Click **Connect Google** on the **Google Sheets** card. Sign in with the Google account that owns or can edit the spreadsheets and approve access. Google redirects to `/api/v1/connectors/google/callback` and back to the platform.

### Check a spreadsheet
In **Test a spreadsheet**, paste the spreadsheet URL (for example `https://docs.google.com/spreadsheets/d/<id>/edit`) or just its ID and click **Check**. OmniConnect reads the spreadsheet and shows its title.

### Pick a tab and preview it
Choose a tab in **Sheet** and click **Preview**. The card shows the first 10 rows (columns A to Z) of that tab, with the first row as the header, or *This sheet is empty.*

### Use it
Add rows from a rule or a chatbot (below), or add the sheet as a source in a [knowledge base](doc:admin/knowledge-base#files-and-pages).
:::

### Append rows from a rule or a bot

| Where | How |
|---|---|
| **Automation rule** | Choose the action **Add a row to Google Sheets** ([Automation Rules](doc:admin/automation-rules)). Fill in **Spreadsheet link or ID**, **Sheet (tab) name** and the **Columns**: a header and a value per column. Values can use contact variables, `{{message}}` and `{{date}}`. |
| **Chatbot step** | Add the **Google Sheet** step (*Append a row to a spreadsheet*, in the Integrations group) in the [chatbot builder](doc:admin/chatbots). Fill in **Spreadsheet** (link or ID), **Sheet (tab)**, an optional **Label** and the **Columns**, whose values can use the variables collected in the flow. |

Each run adds one row at the end of the tab. When the tab is empty, the column names are written as the header row first. The connected Google account needs edit access to the spreadsheet. If Google is not connected, the rule and the step show *Google isn't connected yet* with a **Connect Google** link. The Google Sheet chatbot step is not available on the Starter plan.

### API operations

The Google connection supports these operations, all for **Owner** and **Administrator**:

| Endpoint (under `/api/v1/connectors/google`) | What it does |
|---|---|
| `POST sheets/metadata` | Spreadsheet title and its sheets (this is what **Check** calls) |
| `POST sheets/read` | Read the values of a range, for example `Sheet1!A1:D50` |
| `POST sheets/append` | Append rows to a sheet |
| `POST sheets/update` | Overwrite the values in a range |

If **Check** fails, the error says whether a permission, the Google Sheets API or sharing is the problem. Make sure the connected Google account can open the spreadsheet and that the Google Sheets API is enabled in your Google Cloud project ([Google Sign-In, Sheets & Calendar](doc:providers/google)).

**Disconnect** removes the stored Google tokens for the workspace. Google Sheets and Google Calendar are separate connections: disconnecting one does not sign out the other.

## Google Calendar

The **Google Calendar** card connects one Google account to the workspace for appointments and bookings ([Calendar & Bookings](doc:admin/calendar-bookings#google-calendar)).

:::steps
### Connect
Click **Connect Google Calendar**, pick the Google account and approve access to its calendar events and free/busy times.

### Choose whose calendar it is
In **Whose calendar is this?**, pick the staff member it belongs to (or leave *Nobody yet*). Busy times in it block bookings for this person, and their appointments are added to it.
:::

Each staff member can also have a calendar of their own. On the staff member's page, enter a **Google calendar** ID and share that calendar with the connected Google account, with permission to make changes to events. Appointments for that person go into it and busy times there block their bookings. Left empty, the workspace calendar is used.

**Disconnect** stops this: *Appointments stop going to the calendar, and busy times there no longer block bookings. Events already added stay.*

## WooCommerce

The **WooCommerce** card opens **Commerce → WooCommerce** (`/commerce/woocommerce`). Connect a WordPress store to copy products and orders, use your discount codes there and send order updates on WhatsApp.

![WooCommerce](/docs/omniconnect/images/platform-woocommerce.webp "Commerce → WooCommerce: the connected store, sync status and its orders")

You need the WooCommerce plugin and an administrator account in WordPress.

:::steps
### Create REST API keys in WooCommerce
In WordPress, open **WooCommerce → Settings → Advanced → REST API** and add a key with **Read/Write** access.

### Connect the store
In OmniConnect, under **Connect your store**, enter the **Store address** (it must start with `https://`), the **Consumer key** (starts with `ck_`) and the **Consumer secret** (starts with `cs_`). Click connect.

### Wait for the first copy
OmniConnect checks the keys (reading and writing), registers its webhooks in the store and starts copying: *Store connected. Products and orders are being copied.* Orders from the last 90 days and every new one show up.
:::

Once connected:

- **Products** are copied into your catalog, and kept up to date by the store's webhooks for created, updated and deleted products ([Catalog & Storefront](doc:admin/catalog-storefront)).
- **Orders** are listed on the WooCommerce page with search and status filter, and in **All orders** ([Orders & Checkout](doc:admin/orders-checkout)). Totals include shipping and tax.
- **Discount codes** created under **Commerce → Discounts** are copied to the store as coupons ([Discount Codes](doc:admin/discounts#codes-in-woocommerce-and-shopify)).
- **Send order updates on WhatsApp**: customers hear from you when an order is placed, prepared, completed, cancelled or refunded. Which messages go out, and their templates, are set in [Order Automations](doc:admin/order-automations).
- **Sync now** copies everything again. If a sync fails, the page says *The last sync failed.*

Only one store can be connected at a time. **Disconnect** removes OmniConnect's webhooks from the store: *New products and orders stop arriving. Those already copied stay, and you can edit the products here.* Connecting, syncing, changing the setting and disconnecting need an Owner or Administrator; other roles see *Ask an administrator to connect your WooCommerce store.*

## Shopify, Razorpay and Creem

These cards only show status here; the connection itself is made on the Commerce pages:

| Card | Button | Where it is connected |
|---|---|---|
| **Shopify** | **Connect Shopify** / **Manage store** | **Commerce → Shopify store** ([Shopify & Abandoned Carts](doc:admin/shopify)) |
| **Razorpay** | **Connect Razorpay** / **Manage payments** | **Commerce → Payments** ([Payment Links, QR & Transactions](doc:admin/payments)) |
| **Creem** | **Connect Creem** / **Manage payments** | **Commerce → Payments** |

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| The Connect button is disabled | The provider's client ID or secret is missing in the API `.env` |
| The Connect button shows an error toast | The redirect URI does not match the provider app, or the plan does not include the integration or has no free **Connected apps** slot |
| HubSpot says the redirect URI does not match | `HUBSPOT_REDIRECT_URI` must be exactly the callback URL registered in your HubSpot app |
| **Sync contacts now** says HubSpot is not connected | Connect it first; the sync needs a valid HubSpot connection |
| Workflow action replies *This contact is not synced* | Run **Sync contacts now**, or create the contact in OmniConnect so it is exported |
| HubSpot webhooks are rejected | The signature check failed: the app's client secret or `HUBSPOT_WEBHOOK_URL` does not match what HubSpot signs |
| Salesforce or Zoho skips many contacts | They have no phone or e-mail, or phone numbers without a country code and no **Country code for numbers without one** |
| A CRM card shows **Connect again** | The CRM refused a permission; sign in again to grant it |
| WooCommerce says *Another store is connected. Disconnect it first.* | Only one store per workspace. Disconnect the old one first |

## Related

:::cards
- [HubSpot, Shopify, Salesforce & Zoho Apps](doc:providers/hubspot-shopify) Register the provider apps, scopes and webhooks.
- [Google Sign-In, Sheets & Calendar](doc:providers/google) Create the Google OAuth client and enable the APIs.
- [API Access & Tokens](doc:admin/api-access) Connect your own systems with scoped API tokens.
- [Outgoing Webhooks](doc:admin/webhooks) Push WhatsApp events to your server.
:::
