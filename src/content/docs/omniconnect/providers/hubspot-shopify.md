---
title: HubSpot, Shopify, Salesforce & Zoho Apps
description: Create the HubSpot public app, the Shopify app, the Salesforce connected app and the Zoho client behind the connectors: redirect URIs, scopes, webhooks, workflow action, compliance webhooks and API version.
---

OmniConnect's HubSpot, Shopify, Salesforce and Zoho CRM connectors use **your** developer apps. You, the platform operator, create one app per provider and put its credentials in the API `.env`. Each workspace then connects its own HubSpot portal, Shopify store, Salesforce org or Zoho CRM account by OAuth; tokens are stored per workspace.

| Connector | What workspaces get | Where they connect |
|---|---|---|
| **HubSpot** | Two-way contact sync with field mapping, a "Send WhatsApp template" action in HubSpot workflows, WhatsApp messages on the contact timeline | **Connectors → Integrations → Connect HubSpot** |
| **Shopify** | Order confirmations, shipping updates, COD confirmation, abandoned cart recovery, Shopify orders, products and discount codes in the platform | **Commerce → Shopify store**, or by installing your app from Shopify |
| **Salesforce** | Two-way contact copy with field mapping | **Connectors → Integrations → Connect Salesforce** |
| **Zoho CRM** | Two-way contact copy with field mapping | **Connectors → Integrations → Connect Zoho CRM** |

Only owners and administrators can connect or disconnect. HubSpot and Shopify count as **Connected apps** on the workspace's plan. HubSpot, Salesforce and Zoho need the plan's **HubSpot, Salesforce and Zoho** feature (Pro, Enterprise and the trial; not Starter). See [Integrations](doc:admin/integrations#plan-limits).

:::note Developer consoles change
HubSpot and Shopify both moved to new developer platforms in 2025 (HubSpot *projects*, Shopify's *Dev Dashboard*), while older accounts still show the classic screens. The settings below exist in both; the menu names vary by account.
:::

## Part 1: HubSpot

### 1. Create the app

:::steps
### Get a developer account
Sign up at [developers.hubspot.com](https://developers.hubspot.com) and create (or open) a **developer account**. Also create a **test account** from it for trying the app.

### Create a public app
Go to **Apps → Create app** (public app). Under **App info** set the name your customers will see, a logo and a description.

### Auth settings
Open the **Auth** tab. Add the **Redirect URL** `https://api.yourdomain.com/api/v1/connectors/hubspot/callback`.

### Scopes
Add these **required scopes**: `oauth`, `crm.objects.contacts.read` and `crm.objects.contacts.write`. Do not add the retired `automation` scope: HubSpot no longer offers it, and an app that asks for it cannot be connected.

### Copy the credentials
Copy the **Client ID** and **Client secret** from the Auth tab.
:::

### 2. Contact webhooks

HubSpot pushes contact changes to OmniConnect so the sync is two-way.

:::steps
### Open Webhooks
In the app, open **Webhooks** (on the projects platform, the app's webhooks component).

### Set the target URL
Set **Target URL** to `https://api.yourdomain.com/api/v1/connectors/hubspot/webhook`.

### Create subscriptions
Subscribe to **Contact → Created**, **Contact → Deleted** and **Contact → Property changed** for `firstname`, `lastname` and `phone` (the properties OmniConnect syncs). Activate the subscriptions.
:::

Creation and property-change events pull the contact into the workspace; deletion events remove the local link. Every request is verified with the `X-HubSpot-Signature-v3` header (HMAC-SHA256 with the client secret over method, URL, body and timestamp; requests older than 5 minutes are refused), with the older `X-HubSpot-Signature` as fallback.

### 3. Workflow action "Send WhatsApp template" (optional)

Lets HubSpot users add a step to a **contact-based workflow** that sends an approved WhatsApp template to the enrolled contact.

Create a **custom workflow action** for your app (HubSpot's automation actions API, or a workflow-action component on the projects platform) with:

| Setting | Value |
|---|---|
| Action URL | `https://api.yourdomain.com/api/v1/connectors/hubspot/workflow-action` |
| Object type | Contact |
| Input field `templateName` | Text, required: the exact WhatsApp template name |
| Input field `language` | Text, optional: template language code, such as `en_US` |
| Output field `message` | Text: OmniConnect's result message |

The contact must already be synced to OmniConnect. The action always answers `200` with `success`, `message` and `outputFields.message` (for example *WhatsApp template sent.* or *This contact is not synced to OmniConnect.*), so HubSpot never retries and double-sends.

### 4. Timeline events (optional)

To log WhatsApp messages on the HubSpot contact's activity timeline, create a **timeline event type** for your app with three properties: `direction` (Received/Sent), `messageType` and `body`. Put its identifier in `HUBSPOT_TIMELINE_EVENT_TYPE`. Leave it empty to turn timeline logging off.

### 5. Environment variables

```bash title="/var/www/omniconnect-api/shared/.env"
HUBSPOT_CLIENT_ID=...
HUBSPOT_CLIENT_SECRET=...
HUBSPOT_REDIRECT_URI=https://api.yourdomain.com/api/v1/connectors/hubspot/callback
HUBSPOT_WEBHOOK_URL=https://api.yourdomain.com/api/v1/connectors/hubspot/webhook
HUBSPOT_WORKFLOW_ACTION_URL=https://api.yourdomain.com/api/v1/connectors/hubspot/workflow-action
HUBSPOT_TIMELINE_EVENT_TYPE=
```

| Variable | What it does |
|---|---|
| `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET` | OAuth credentials; the secret also verifies webhook and workflow-action signatures |
| `HUBSPOT_REDIRECT_URI` | Must match the app's redirect URL. Empty = `{APP_URL}/api/v1/connectors/hubspot/callback` |
| `HUBSPOT_WEBHOOK_URL`, `HUBSPOT_WORKFLOW_ACTION_URL` | The exact public URLs HubSpot signs. Set them when the API sits behind a proxy, so the signature check uses the URL HubSpot called |
| `HUBSPOT_TIMELINE_EVENT_TYPE` | Timeline event type for message logging (optional) |

Run `php8.3 artisan optimize` afterwards.

### 6. How a workspace connects HubSpot

In **Connectors → Integrations** an owner or administrator clicks **Connect HubSpot**, picks the HubSpot account and approves the scopes. HubSpot returns to the API, which stores the tokens (refreshed automatically) and sends the browser back to `/connectors/integrations?hubspot=connected`. The card then offers **Sync contacts now** (a full backfill), **Map fields** (which contact fields are sent to which HubSpot properties) and **Disconnect**.

![Integrations](/docs/omniconnect/images/platform-integrations.webp "Connectors → Integrations: the CRM, Google, store and payment cards")

:::tip Listing on the HubSpot Marketplace
Unlisted public apps can be installed by up to a limited number of portals. To offer the connector to every customer, submit the app for HubSpot Marketplace listing (requirements and limits vary; check HubSpot's current app listing rules).
:::

## Part 2: Shopify

### 1. Create the app

:::steps
### Open the developer console
Sign in to the [Shopify Partner Dashboard](https://partners.shopify.com) (or Shopify's Dev Dashboard) and go to **Apps → Create app → Create app manually**. Name it.

### URLs
Set **App URL** to `https://api.yourdomain.com/api/v1/connectors/shopify/install` and add `https://api.yourdomain.com/api/v1/connectors/shopify/callback` to **Allowed redirection URL(s)**.

### Copy the credentials
Under **Client credentials** (or **Overview**), copy the **Client ID** (API key) and **Client secret** (API secret key).

### Request protected customer data
Orders and checkouts contain customer names, phone numbers, e-mails and addresses. Under **API access → Protected customer data access**, request access and select the **name**, **email**, **phone** and **address** fields, with your reasons (order notifications and cart recovery on WhatsApp).

### Compliance webhooks
Under **Compliance webhooks** (or in the app configuration) set:
- **Customer data request**: `https://api.yourdomain.com/api/v1/connectors/shopify/compliance/customers/data-request`
- **Customer data erasure**: `https://api.yourdomain.com/api/v1/connectors/shopify/compliance/customers/redact`
- **Shop data erasure**: `https://api.yourdomain.com/api/v1/connectors/shopify/compliance/shop/redact`
:::

These three are **mandatory** for every Shopify app. OmniConnect answers them: a data request e-mails an export of the shop's orders, abandoned checkouts and contacts to the store's e-mail (or to `MAIL_FROM_ADDRESS` when unknown); the redact requests erase the customer's or the shop's data.

### 2. Scopes

OmniConnect requests these scopes by default:

| Scope | Used for |
|---|---|
| `read_orders`, `write_orders` | Orders, and the first copy of past orders |
| `read_fulfillments`, `read_merchant_managed_fulfillment_orders`, `read_third_party_fulfillment_orders` | Shipping updates |
| `read_checkouts` | Abandoned cart recovery |
| `read_customers` | Customer names and phone numbers |
| `read_products` | Shopify products in the catalog |
| `write_merchant_managed_fulfillment_orders` | Marking orders as fulfilled from the orders view |
| `write_discounts` | Copying discount codes into the store |

Override them with `SHOPIFY_SCOPES` (comma-separated) only if you know you need different ones. If your app configuration declares scopes, keep them identical. A store connected with fewer scopes keeps working; the features that need a missing scope (importing past orders, products, fulfilling, discount codes) ask the merchant to reconnect the store and approve the new permission.

### 3. Webhooks

You do **not** add order webhooks by hand. When a store connects, the API registers these topics with the Admin GraphQL API, pointing at `SHOPIFY_WEBHOOK_URL`:

`ORDERS_CREATE`, `ORDERS_UPDATED`, `ORDERS_PAID`, `ORDERS_FULFILLED`, `FULFILLMENTS_CREATE`, `FULFILLMENTS_UPDATE`, `FULFILLMENT_ORDERS_PLACED_ON_HOLD`, `CHECKOUTS_CREATE`, `CHECKOUTS_UPDATE`, `APP_UNINSTALLED`, `APP_SUBSCRIPTIONS_UPDATE`.

Every Shopify webhook is verified with the `X-Shopify-Hmac-Sha256` header and the API secret.

### 4. Environment variables

```bash title="/var/www/omniconnect-api/shared/.env"
SHOPIFY_API_KEY=your-client-id
SHOPIFY_API_SECRET=your-client-secret
SHOPIFY_API_VERSION=2025-07
SHOPIFY_SCOPES=
SHOPIFY_REDIRECT_URI=https://api.yourdomain.com/api/v1/connectors/shopify/callback
SHOPIFY_WEBHOOK_URL=https://api.yourdomain.com/api/v1/connectors/shopify/webhook
SHOPIFY_APP_STORE_URL=
SHOPIFY_DEFAULT_COUNTRY=IN
```

| Variable | Default | What it does |
|---|---|---|
| `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET` | none | App credentials; the connector is off until both are set |
| `SHOPIFY_API_VERSION` | `2025-07` | Admin API version in every request. Shopify supports each version for about a year; move to a newer one before it is retired |
| `SHOPIFY_SCOPES` | the list above | OAuth scopes |
| `SHOPIFY_REDIRECT_URI` | `{APP_URL}/api/v1/connectors/shopify/callback` | Must be an allowed redirection URL |
| `SHOPIFY_WEBHOOK_URL` | `{APP_URL}/api/v1/connectors/shopify/webhook` | Where order and checkout webhooks are registered |
| `SHOPIFY_APP_STORE_URL` | empty | Your App Store listing. The **Install from Shopify App Store** button opens it; without it that button returns an error |
| `SHOPIFY_DEFAULT_COUNTRY` | `IN` | Country used to read Shopify phone numbers that have no country code |

### 5. How a store connects

There are two entry points; both end in the same consent screen:

- **From OmniConnect**: in **Commerce → Shopify store**, the **Shopify store** card asks for the **Store address** (`your-store.myshopify.com`). **Connect store** opens Shopify's consent screen for that store. The separate **Install from Shopify App Store** button opens your listing (`SHOPIFY_APP_STORE_URL`).
- **From Shopify**: the merchant installs your app from the Shopify App Store or their admin. Shopify opens your **App URL** (`/install`), which verifies Shopify's HMAC and redirects straight to consent.

:::steps
### Shopify calls the callback
After approval Shopify calls `/api/v1/connectors/shopify/callback`. The API verifies the request, exchanges the code for a store token and queues the webhook registration.

### The browser goes to the platform
The API redirects to `{FRONTEND_URL}/shopify/finish?shop=<store>&token=<claim token>`. The claim token is short-lived (30 minutes). If anything failed, the redirect is `/shopify/finish?error=1`.

### The finish page claims the store
`/shopify/finish` (signed in) calls `POST /api/v1/connectors/shopify/claim` with the token. This attaches the store to the signed-in workspace and provisions the Shopify message templates when WhatsApp is connected. Only an owner or administrator can claim. The page then shows **Shopify store connected** with **Set up store automations** (`/commerce/shopify`) and **View orders**.
:::

**Reconnect** re-runs consent to grant new scopes; **Disconnect** asks *Disconnect Shopify?* and stops order sync and cart recovery. Set `FRONTEND_URL` in the API `.env` to the platform's address so the finish redirect lands on the right host.

### 6. Billing through Shopify

Stores can pay through their Shopify bill: OmniConnect supports plans billed as a Shopify app subscription and the optional *Shopify automations* add-on (US$4.99 per 30 days). After the merchant approves the add-on charge, Shopify returns them to `{FRONTEND_URL}/commerce/shopify`, where the platform confirms the charge and turns the automations on. Charges are created as **test charges** unless `APP_ENV` is `production` or `staging`. Shopify requires apps listed in the App Store to bill through Shopify.

### 7. Distribution

| Distribution | Use when |
|---|---|
| **Public (App Store)** | You sell OmniConnect to any Shopify merchant. Requires Shopify's app review, including the compliance webhooks, protected data access and billing through Shopify |
| **Custom** | A single store (for example your own). No review, installed by link |

Create a development store in the Partner Dashboard to test installs before review.

## Part 3: Salesforce

Workspaces sign in to Salesforce from the app, and Salesforce returns them to the platform (not the API) at `{FRONTEND_URL}/connect/salesforce`.

:::steps
### Create the app
In Salesforce **Setup**, create an app with OAuth enabled (a **Connected App**, or an **External Client App** in newer orgs). Name it after your product.

### Callback URL
Set the **Callback URL** to `https://app.yourdomain.com/connect/salesforce`, that is `{FRONTEND_URL}/connect/salesforce`.

### OAuth scopes
Select **Manage user data via APIs (`api`)** and **Perform requests at any time (`refresh_token`, `offline_access`)**. OmniConnect signs in with PKCE, so PKCE can be required.

### Copy the credentials
Copy the **Consumer Key** and **Consumer Secret**.
:::

```bash title="/var/www/omniconnect-api/shared/.env"
SALESFORCE_CLIENT_ID=your-consumer-key
SALESFORCE_CLIENT_SECRET=your-consumer-secret
# empty = https://login.salesforce.com; https://test.salesforce.com for a sandbox
SALESFORCE_LOGIN_URL=
```

Contacts are read and written as Salesforce **Contact** records.

## Part 4: Zoho CRM

Zoho also returns to the platform, at `{FRONTEND_URL}/connect/zoho`.

:::steps
### Create the client
In the [Zoho API Console](https://api-console.zoho.com), click **Add Client** and choose **Server-based Applications**.

### URLs
Set **Homepage URL** to your platform address and **Authorized Redirect URIs** to `https://app.yourdomain.com/connect/zoho`.

### Copy the credentials
Copy the **Client ID** and **Client Secret**.
:::

```bash title="/var/www/omniconnect-api/shared/.env"
ZOHO_CLIENT_ID=your-client-id
ZOHO_CLIENT_SECRET=your-client-secret
# empty = https://accounts.zoho.com; the data centre where the client was registered, e.g. https://accounts.zoho.in
ZOHO_ACCOUNTS_URL=
```

OmniConnect asks for these scopes: `ZohoCRM.modules.contacts.ALL`, `ZohoCRM.org.READ`, `ZohoSearch.securesearch.READ` (without it no contact could be found or sent) and `ZohoCRM.settings.fields.READ` (for field mapping). Contacts are read and written in the **Contacts** module. When a person's account is in another Zoho data centre, Zoho names that data centre on sign-in and OmniConnect uses it; the client must be allowed to work in that data centre in the API Console.

Run `php8.3 artisan optimize` after setting the Salesforce or Zoho keys. Until both the ID and the secret are set, the card says *… isn't set up on this server yet.*

## Troubleshooting

| Symptom | Fix |
|---|---|
| HubSpot connect returns to `?hubspot=error` | Redirect URL or client secret mismatch. Check `HUBSPOT_REDIRECT_URI` against the app's Auth tab. |
| HubSpot webhooks return `401` *Invalid HubSpot signature.* | `HUBSPOT_WEBHOOK_URL` differs from the target URL HubSpot calls, the server clock is off by more than 5 minutes, or the client secret is wrong. |
| Workflow action says the contact is not synced | Run **Sync contacts now**, or wait for the contact webhook. |
| Shopify consent shows `redirect_uri is not whitelisted` | Add the exact `SHOPIFY_REDIRECT_URI` to **Allowed redirection URL(s)**. |
| Orders do not arrive | The store connected before `SHOPIFY_WEBHOOK_URL` was correct. Click **Reconnect** to register the webhooks again. |
| *To connect your store, install OmniConnect from your Shopify admin…* | **Install from Shopify App Store** was clicked while `SHOPIFY_APP_STORE_URL` is empty. Set it, or enter the `.myshopify.com` address and click **Connect store**. |
| `/shopify/finish` says *We couldn't connect your store* | The approval was cancelled, the claim token expired (30 minutes), or the callback failed (check the API log for `[Shopify] OAuth callback failed`). Connect again. |
| Salesforce or Zoho says the redirect URI does not match | The app's callback must be exactly `{FRONTEND_URL}/connect/salesforce` or `{FRONTEND_URL}/connect/zoho`, with the same scheme and host as `FRONTEND_URL` in the API `.env`. |
| Zoho connects but no contact is sent | The connection lacks a permission such as `ZohoSearch.securesearch.READ`. Click **Connect again** on the card to grant it. |
| Salesforce sign-in fails for a sandbox org | Set `SALESFORCE_LOGIN_URL=https://test.salesforce.com`. |

## Related

:::cards
- [Integrations (CRM, Google, WooCommerce)](doc:admin/integrations) Using the connectors inside a workspace.
- [Shopify & Abandoned Carts](doc:admin/shopify) Order updates, COD and cart recovery.
- [Google Sign-In, Sheets & Calendar](doc:providers/google) The Google OAuth client.
- [Outgoing Webhooks](doc:admin/webhooks) Send OmniConnect events to your own systems.
:::
