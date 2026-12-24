---
title: WhatsApp Channel
description: Connect a WhatsApp Business number to your OmniConnect workspace with Embedded Signup or a system-user token, check its status and quality, and edit the business profile.
---

**Settings → WhatsApp channel** (`/settings/channel`) links one WhatsApp Business phone number to the workspace. Once connected, messages to that number arrive in the [Team Inbox](doc:admin/team-inbox), and campaigns, chatbots and automations send from it. The page also edits the **business profile** customers see in WhatsApp. You also reach it from **Settings → Channels**, with **Set up** on the WhatsApp card; the other channels (website chat, Telegram, SMS, Messenger, Instagram and e-mail) are connected there ([Channels](doc:admin/channels)).

The page opens for the **Owner** and **Administrator** roles. Connecting, disconnecting, syncing and editing the profile are limited to them on the API as well. Pages that need a number, such as Message Templates, Drips & Sequences and the Storefront, show a notice with a link here while no number is connected.

![WhatsApp channel](/docs/omniconnect/images/platform-settings-channel.webp "Settings → WhatsApp channel: connected number, quality rating, messaging limit and business profile")

:::note Demo workspace
The public demo has no WhatsApp number connected, so this page shows the connect card and sending is disabled everywhere.
:::

## Before you start

- The platform operator must have created the Meta app and set it up for the WhatsApp Cloud API ([Meta App & WhatsApp Cloud API](doc:providers/meta-app)).
- For the one-click **Connect with Meta** button, Embedded Signup must be configured: `META_APP_ID`, `META_APP_SECRET` and `META_CONFIG_ID` in the API `.env`, and `NEXT_PUBLIC_META_APP_ID` and `NEXT_PUBLIC_META_CONFIG_ID` in the platform's environment ([Embedded Signup & Phone Numbers](doc:providers/embedded-signup)). Without them the page shows only the manual form.
- A phone number can be connected to only one workspace at a time.

## Connect your number

The **Connect your WhatsApp number** card offers two ways.

### Option A: Continue with Facebook (Embedded Signup)

:::steps
### Start the signup
Click **Connect with Meta**. Meta's guided popup opens.

### Follow Meta's steps
Sign in to Facebook, then pick or create your Meta business portfolio, WhatsApp Business Account and phone number, and verify the number with the code Meta sends. Keep the popup open until Meta finishes.

### Let OmniConnect finish
OmniConnect exchanges the signup code for an access token, finds the WhatsApp Business Account and phone number, subscribes the app to the account's webhooks and registers the number with the Cloud API when needed. A toast says **WhatsApp number connected** and the page switches to the connected view.
:::

### Option B: Enter the credentials

Use this when you already have a WhatsApp Business Account and a permanent token, for example from your own Meta app.

:::steps
### Collect the three values
In your Meta app dashboard, open **WhatsApp → API setup** and copy the **WhatsApp Business Account ID** and the **Phone number ID**. Create a permanent **system-user access token** in Meta Business Settings with the `whatsapp_business_messaging` and `whatsapp_business_management` permissions.

### Fill in the form
Enter **WhatsApp Business Account ID**, **Phone number ID** and **Permanent access token**.

### Connect
Click **Connect number**. OmniConnect checks that the token can read the number, subscribes the app to the account's webhooks and saves the connection.
:::

:::warning Use a permanent token
A temporary token from the API setup page expires within a day. When the token stops working, the status card reports *The access token is no longer valid. Reconnect WhatsApp.* and sending stops.
:::

### Numbers already on the WhatsApp Business app

If Meta reports the number is also used in the WhatsApp Business app (coexistence), OmniConnect connects it without re-registering it, so the app on the phone keeps working.

## The connected view

When connected, the header shows a **Live** badge and the status card shows **Connected** with the number.

| Field | Meaning |
|---|---|
| **Number** | The connected phone number |
| **Display name** | The verified business name WhatsApp shows |
| **Quality rating** | Meta's rating of your recent messages: Green, Yellow or Red |
| **Messaging limit** | Your current tier: how many unique customers you can start conversations with in 24 hours |

Issues reported by Meta appear in an amber box under the fields, for example:

- *Display name status: …* when the display name is not approved yet
- *Phone number is not verified.*
- *Quality rating is low; messaging may be limited.*
- *The access token is no longer valid. Reconnect WhatsApp.*

**Sync** refreshes the status, quality rating, messaging limit and business profile from Meta. The status is also refreshed every time the page loads.

### Switch WhatsApp off for a while

On **Settings → Channels**, the WhatsApp card has an on/off switch while a number is connected. Switching it off keeps the connection: messages still arrive in the inbox, but nothing is sent on WhatsApp (replies, campaigns and chatbots stop) and no automation answers until you switch it on again. Use **Disconnect** below only when you want to remove the number. See [Channels](doc:admin/channels#whatsapp).

:::tip Protect your quality rating
Send marketing templates only to contacts who opted in, keep them relevant and make opting out easy. A Red rating can lower your messaging limit. See [Message Templates](doc:admin/message-templates).
:::

## Profile photo

The **Profile photo** card shows the photo customers see in WhatsApp.

- **Upload photo**: a square JPEG or PNG, at least 192 × 192 pixels and at most 5 MB. It is uploaded to WhatsApp straight away.
- **Pull from WhatsApp**: copies the photo currently set in WhatsApp into OmniConnect.
- **Remove**: removes the photo stored in OmniConnect. WhatsApp keeps showing its current photo until you upload a new one.

## Business profile

The **Business profile** form is saved straight to your WhatsApp profile with **Save changes**.

| Field | Limit |
|---|---|
| **About** | Up to 139 characters |
| **Description** | Up to 512 characters |
| **Address** | Up to 256 characters |
| **Contact email** | A valid e-mail address |
| **Industry** | One of WhatsApp's categories, for example Retail, Restaurant, Education, Health, Travel or Other |
| **Websites** | Up to two URLs; type a URL and press <kbd>Enter</kbd> |

**Pull from WhatsApp** at the bottom of the form loads the profile as it is currently set in WhatsApp, for example after someone changed it in WhatsApp Manager.

## WhatsApp catalog

A Meta commerce catalog is connected to the same WhatsApp account from **Commerce → Catalog**, in the **WhatsApp catalog** card: pick one of the catalogs your WhatsApp Business account can use (or enter the **Catalog ID** from Meta Commerce Manager) and click **Connect catalog**. Your storefront links and QR code on **Commerce → Storefront** point to this number. Disconnecting the WhatsApp number also clears the catalog connection. See [Catalog & Storefront](doc:admin/catalog-storefront).

## Disconnect the number

Click **Disconnect** and confirm. OmniConnect unsubscribes the app from the WhatsApp Business Account's webhooks and clears the stored token, phone number ID, catalog and calling setting.

:::danger What stops
After disconnecting you no longer send or receive WhatsApp messages in this workspace until you reconnect. Contacts, conversations and templates are kept. Reconnecting the same number later restores sending.
:::

## Related

:::cards
- [Embedded Signup & Phone Numbers](doc:providers/embedded-signup) Configure Meta Embedded Signup for your platform.
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) Create and configure the Meta app.
- [WhatsApp Webhook](doc:providers/whatsapp-webhook) How messages reach OmniConnect.
- [Team Inbox](doc:admin/team-inbox) Answer the messages that arrive.
- [Channels](doc:admin/channels) Connect your other channels to the same inbox.
:::
