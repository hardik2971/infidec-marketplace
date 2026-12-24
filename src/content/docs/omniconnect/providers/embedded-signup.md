---
title: Embedded Signup & Phone Numbers
description: Create the WhatsApp Embedded Signup configuration, enable the Connect with Meta button in the platform and understand what happens when a workspace connects a number.
---

**Embedded Signup** is Meta's guided popup that lets a workspace owner pick or create a WhatsApp Business Account, add and verify a phone number and grant your app access, without leaving OmniConnect. When it is configured, **Settings → WhatsApp channel** (and the **Connect WhatsApp** step of the onboarding wizard) shows a **Connect with Meta** button above the manual form.

You (the platform operator) set it up once in the Meta app. Workspace owners and administrators then use it; other roles cannot connect or disconnect a number.

![WhatsApp channel settings](/docs/omniconnect/images/platform-settings-channel.webp "Settings → WhatsApp channel: Connect with Meta, or enter the IDs and a permanent token by hand")

## What you need

- The Meta app from [Meta App & WhatsApp Cloud API](doc:providers/meta-app), with `META_APP_ID` and `META_APP_SECRET` set on the API.
- The Customer Platform on its public HTTPS domain, for example `https://app.yourdomain.com`.
- To onboard businesses other than your own: a verified business portfolio, Tech Provider status and advanced access to the WhatsApp permissions. In Development mode only people with a role on your app can complete the popup.

## 1. Create the Embedded Signup configuration

:::note Labels vary
Meta has moved this screen several times. On some accounts it is under **Facebook Login for Business → Configurations**, on others under **WhatsApp → Embedded Signup** or **Quickstart**. The settings to choose are the same.
:::

:::steps
### Add Facebook Login for Business
In your app dashboard click **Add product** and set up **Facebook Login for Business** (skip this if it is already listed in the left menu).

### Allow your platform domain
Open **Facebook Login for Business → Settings**. Under **Client OAuth settings** turn on **Client OAuth login**, **Web OAuth login** and **Login with the JavaScript SDK**. Add your platform origin to **Allowed Domains for the JavaScript SDK** (`https://app.yourdomain.com`) and to **Valid OAuth Redirect URIs** (`https://app.yourdomain.com/`). Click **Save changes**. For local testing also add `https://localhost:3001` (the popup refuses plain `http` origins).

### Create a configuration
Go to **Facebook Login for Business → Configurations** and click **Create configuration** (or **Create from template** and pick the WhatsApp Embedded Signup template).

### Choose the login variation
Name it (for example *OmniConnect signup*) and choose the **WhatsApp Embedded Signup** login variation.

### Choose the token
Choose a **System-user access token** and set **Token expiration** to **Never**.

### Choose assets and permissions
Under assets tick **WhatsApp accounts** (and **Catalogs** if workspaces will connect a Commerce catalog). Under permissions tick `whatsapp_business_management` and `whatsapp_business_messaging`, plus `business_management` and `catalog_management` if offered and workspaces will use **Sync to WhatsApp** for their catalog.

### Copy the Configuration ID
Click **Create**. Copy the **Configuration ID** shown in the list.
:::

## 2. Add the values to the API and the platform

API (`omniconnect-api/.env` on the server):

```bash title="/var/www/omniconnect-api/shared/.env"
META_APP_ID=123456789012345
META_APP_SECRET=your-app-secret
META_CONFIG_ID=987654321098765
META_GRAPH_VERSION=v23.0
```

Customer Platform (`omniconnect-front/.env.production.local` when you deploy to Firebase Hosting, or `.env.local` for a Node.js server):

```bash title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_META_APP_ID=123456789012345
NEXT_PUBLIC_META_CONFIG_ID=987654321098765
NEXT_PUBLIC_META_GRAPH_VERSION=v23.0
```

| Variable | What it does |
|---|---|
| `NEXT_PUBLIC_META_APP_ID` | Initialises the Facebook JavaScript SDK in the browser. Must equal `META_APP_ID` |
| `NEXT_PUBLIC_META_CONFIG_ID` | The configuration the popup opens. The button only appears when both this and the App ID are set |
| `NEXT_PUBLIC_META_GRAPH_VERSION` | SDK version, default `v21.0` in the example file. Use the same version as `META_GRAPH_VERSION` |

Delete the `.next` folder, rebuild and redeploy the platform: `NEXT_PUBLIC_*` values are compiled into the build. Then run `php8.3 artisan optimize` on the API.

## 3. How a workspace connects a number

:::steps
### Open the channel page
The owner or an administrator signs in and goes to **Settings → WhatsApp channel** (also reached with **Set up** on the WhatsApp card of **Settings → Channels**), or reaches the WhatsApp step of the onboarding wizard right after sign-up.

### Click Connect with Meta
The **Continue with Facebook** card shows *Pick or create your business account and number in Meta's guided popup.* Clicking **Connect with Meta** loads Facebook's SDK and opens the popup. Ad blockers can stop the SDK; the platform then shows *Couldn't load the Facebook SDK. Check your network or ad blocker.*

### Complete Meta's popup
In the popup the user logs in to Facebook, chooses or creates a business portfolio, chooses or creates a WhatsApp Business Account, enters the **display name**, adds a phone number and verifies it with an SMS or voice code, and approves access for your app.

### Done
When the popup closes, the platform sends the authorisation code (plus the WABA and phone number IDs Meta posts back) to the API. The toast *WhatsApp number connected* appears and the page switches to the **Connected** card.
:::

If the user closes the popup early, the platform shows *Signup was closed before it finished.* Nothing is saved.

## What the API does on connect

`POST /api/v1/settings/whatsapp-business-account/embedded-signup` (owner/administrator, 10 requests per minute):

1. **Exchanges the code** for an access token at `https://graph.facebook.com/{META_GRAPH_VERSION}/oauth/access_token` using `META_APP_ID` and `META_APP_SECRET`.
2. **Finds the assets.** If the popup did not report the WABA or phone number ID, the API reads them from the token's granted scopes and the WABA's phone numbers.
3. **Checks the number** is not already connected to another workspace.
4. **Subscribes your app** to the WABA's webhooks (`POST /{waba-id}/subscribed_apps`), so this workspace's events reach your [webhook](doc:providers/whatsapp-webhook).
5. **Registers the number** with the Cloud API (`POST /{phone-number-id}/register`) when it is not already *Connected*, with a two-step verification PIN (see below).
6. **Stores** the WABA ID, phone number ID, number, display name, quality rating and messaging limit, and the **access token encrypted** with `APP_KEY`. The token is never sent back to the browser.
7. **Syncs** the business profile and the message templates.

### Coexistence numbers

A number that is still in use in the **WhatsApp Business app** on a phone (Meta's coexistence onboarding) is connected without registering it, so the phone app keeps working. Messages sent from the phone are mirrored into the inbox through the `smb_message_echoes` webhook field.

## Phone numbers

### Display name

The display name is entered in the popup and reviewed by Meta. The platform shows it as **Display name** on the connected card. When Meta approves a new name, the `phone_number_name_update` webhook updates it automatically and the owner gets a notification. While the name is not approved, the card lists *Display name status: …* under issues.

### Two-step verification PIN

Registering a number requires a 6-digit two-step verification PIN. The platform does not ask for one, so the API sets a **random PIN** and does not display it. If you later need the PIN (for example to move the number to another provider), reset it in **WhatsApp Manager → Phone numbers → (number) → Settings → Two-step verification**.

If registration fails (for example because the number already has a PIN set elsewhere), the connection is still saved and the failure is logged. Set or remove the PIN in WhatsApp Manager and click **Sync** on the channel page.

### Quality rating and messaging limit

The **Connected** card shows **Number**, **Display name**, **Quality rating** and **Messaging limit**. Clicking **Sync** refreshes them from Meta and pulls the business profile. Meta's quality and tier changes also arrive by webhook.

| Meta number status | Platform channel status |
|---|---|
| `CONNECTED` | connected |
| `FLAGGED`, `RESTRICTED`, `RATE_LIMITED` | restricted |
| `BANNED`, `DELETED`, `DISCONNECTED` | disconnected |
| `PENDING`, `UNVERIFIED` | pending |

## Connecting manually instead

Without Embedded Signup, the same card shows the form only: **WhatsApp Business Account ID**, **Phone number ID** and **Permanent access token** (*Use a system-user token with whatsapp_business_messaging and whatsapp_business_management.*). See [Creating a permanent system user token](doc:providers/meta-app#3-tokens-system-users-and-permanent-tokens). Manual connect does not register the number; it must already be registered.

## Disconnecting

On the **Connected** card click **Disconnect** and confirm *Disconnect this number?* The API:

- unsubscribes your app from the WABA's webhooks (best effort),
- deletes the stored access token, WABA ID and phone number ID,
- disconnects the Commerce catalog and turns calling off,
- sets the channel to *not connected*.

Contacts, conversations, templates and campaigns stay in the workspace. Reconnecting the same number later restores sending and receiving.

:::warning Removing the app on Meta's side
If the customer removes your app from their business portfolio, or Meta deletes the account, the `account_update` webhook (`PARTNER_REMOVED` or `ACCOUNT_DELETED`) marks the channel *disconnected* and the owner is notified.
:::

## Troubleshooting

| Symptom | Fix |
|---|---|
| No **Connect with Meta** button | `NEXT_PUBLIC_META_APP_ID` or `NEXT_PUBLIC_META_CONFIG_ID` is empty in the deployed build. Set both, delete `.next`, rebuild and redeploy. |
| Popup says the app is not available or the domain is not allowed | Add the platform origin to **Allowed Domains for the JavaScript SDK**, make sure the app is Live, or add the tester as an app role while in Development mode. |
| *Meta rejected the signup code. Please retry the signup.* | App ID and App Secret do not belong to the same app, or the code expired (retry straight away). |
| *Could not determine the WhatsApp Business Account / phone number from the signup* | The user finished the popup without selecting a number. Run the signup again and add a number. |
| *This WhatsApp number is already connected to another account.* | Disconnect it in the other workspace first. |
| *Could not subscribe the app to the WhatsApp Business Account.* | The token lacks `whatsapp_business_management` on that WABA. Check the configuration's permissions. |

## Related

:::cards
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) The app, its secret and app review.
- [WhatsApp Webhook](doc:providers/whatsapp-webhook) Register the callback that receives every event.
- [WhatsApp Channel](doc:admin/channel) Business profile, photo and catalog for workspace owners.
- [Sign Up, Sign In & Onboarding](doc:admin/getting-started) Where new workspaces meet the connect step.
:::
