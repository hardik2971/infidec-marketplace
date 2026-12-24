---
title: Meta App & WhatsApp Cloud API
description: Create the Meta app behind OmniConnect, copy the App ID and App Secret, verify your business, pass app review, go live, and set up the Facebook sign-in for Messenger, Instagram, ads and social posts.
---

Every WhatsApp feature in OmniConnect (inbox, templates, campaigns, chatbots, flows, groups, calling) goes through **Meta's WhatsApp Cloud API**. To use it, you, the platform operator, create **one Meta app**. Each workspace then connects its own WhatsApp Business Account (WABA) and phone number to that app, usually with [Embedded Signup](doc:providers/embedded-signup).

The same app (`META_APP_ID` and `META_APP_SECRET`) also powers the **Sign in with Facebook** card on **Settings → Channels**, which workspaces use for Messenger, Instagram, Comment to DM, Meta ads, lead forms and social posts ([section 9](#9-messenger-instagram-ads-and-social-posts)).

The app is configured once, in the server `.env`. Workspace owners never see it.

:::note Meta's dashboard changes often
The menu names below match the Meta App Dashboard at the time of writing. Meta regularly renames menus and moves steps around, and some screens differ by account (new vs. older apps, Tech Provider vs. direct developer). When a label differs, look for the same setting nearby.
:::

## What you need

- A personal Facebook account with access to [developers.facebook.com](https://developers.facebook.com), registered as a Meta developer.
- A **Meta Business portfolio** (formerly Business Manager) at [business.facebook.com](https://business.facebook.com) that you are an admin of.
- Your API running on a public HTTPS domain, for example `https://api.yourdomain.com`.
- A privacy policy URL and terms URL (the Marketing Website has `/legal/privacy` and `/legal/terms` pages you can use).

## 1. Create the app

:::steps
### Start a new app
Open [developers.facebook.com/apps](https://developers.facebook.com/apps) and click **Create app**.

### Name it
Enter an **App name** such as *OmniConnect* and a contact e-mail. Meta shows this name in the Embedded Signup popup, so use your product brand.

### Choose the use case
Choose **Connect with customers through WhatsApp**. On dashboards that still ask for an *app type*, choose **Other**, then **Business**.

### Link your business portfolio
Select the business portfolio that will own the app. Click **Create app** and confirm your password.
:::

The new app opens on its dashboard. If the WhatsApp product was not added automatically, click **Add product** and choose **WhatsApp → Set up**. Meta creates a test WhatsApp Business Account with a **test phone number** for you.

## 2. Copy the App ID and App Secret

:::steps
### Open the basic settings
Go to **App settings → Basic**.

### Copy the App ID
Copy the **App ID** shown at the top.

### Reveal the App Secret
Click **Show** next to **App secret**, confirm your password and copy it.

### Fill in the rest of the page
Add the **Privacy policy URL** (for example `https://www.yourdomain.com/legal/privacy`), **Terms of service URL**, an **App icon** (1024×1024) and a **Category**, then click **Save changes**. You need these before you can switch the app to Live.
:::

Put the values in the API `.env`:

```bash title="/var/www/omniconnect-api/shared/.env"
META_APP_ID=123456789012345
META_APP_SECRET=your-app-secret
META_GRAPH_VERSION=v23.0
META_CONFIG_ID=            # filled in on the Embedded Signup page
META_FLOW_JSON_VERSION=    # optional, default 7.3
WHATSAPP_WEBHOOK_VERIFY_TOKEN=a-long-random-string
```

Then run `php8.3 artisan optimize` and restart the queue worker (see [Providers Overview](doc:providers/overview#applying-a-change-to-the-api-env)).

| Variable | What it does |
|---|---|
| `META_APP_ID` | Exchanges the Embedded Signup code for a token, starts media uploads for template headers (`/{app-id}/uploads`), runs the **Sign in with Facebook** for Messenger, Instagram, ads and posts, and verifies Facebook sign-in tokens when `FACEBOOK_APP_ID` is empty |
| `META_APP_SECRET` | Exchanges the signup and sign-in codes and checks the `X-Hub-Signature-256` signature on every WhatsApp, Messenger and Instagram webhook |
| `META_GRAPH_VERSION` | Graph API version for every call, default `v23.0`. Use a version Meta still supports |
| `META_CONFIG_ID` | The Embedded Signup configuration ID (kept for reference on the server; the platform reads `NEXT_PUBLIC_META_CONFIG_ID`) |
| `META_FLOW_JSON_VERSION` | Flow JSON version stamped on WhatsApp Flows built in the platform, default `7.3` |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | The secret you type into Meta's webhook form. See [WhatsApp Webhook](doc:providers/whatsapp-webhook) |

:::danger App ID and App Secret must come from the same app
The API exchanges the Embedded Signup code with `META_APP_ID` + `META_APP_SECRET`, and Meta signs webhooks with the secret of the app the webhook is configured on. If the ID belongs to one app and the secret to another (a common mistake when you have a test app and a production app), signup fails with *Meta rejected the signup code* and every webhook is rejected with `401 Invalid webhook signature`. The platform's `NEXT_PUBLIC_META_APP_ID` must also be this same App ID.
:::

## 3. Tokens: system users and permanent tokens

The WhatsApp Cloud API is called with an **access token** that has the `whatsapp_business_management` and `whatsapp_business_messaging` permissions on the WABA. OmniConnect stores one token per workspace, encrypted.

There are two ways a workspace gets that token:

| Method | Where the token comes from | Expires? |
|---|---|---|
| **Embedded Signup** (recommended) | The API exchanges the signup code for a **business integration system user token** issued to your app for that customer's WABA | No (until the customer removes your app or the WABA) |
| **Manual connect** | The workspace pastes a **system user** token from its own Meta business portfolio | Only if created with an expiry |

:::warning Do not use the temporary token
The **API Setup** page shows a temporary access token that expires after about 24 hours. Never paste it into OmniConnect: the channel turns *disconnected* the next day with *The access token is no longer valid. Reconnect WhatsApp.*
:::

### Creating a permanent system user token (manual connect)

Workspaces that cannot use Embedded Signup, and you while testing your own number, can create a permanent token:

:::steps
### Create a system user
In [Business Settings](https://business.facebook.com/settings) go to **Users → System users → Add**. Name it (for example *omniconnect*) and choose the **Admin** role.

### Assign assets
Select the system user, click **Assign assets**, then:
- **Apps**: your Meta app, with **Manage app** (full control).
- **WhatsApp accounts**: the WABA, with **Manage WhatsApp Business Accounts** (full control).

### Generate the token
Click **Generate new token**, choose your app, set **Token expiration** to **Never**, and tick `whatsapp_business_management` and `whatsapp_business_messaging` (add `catalog_management` and `business_management` if the workspace will use **Sync to WhatsApp**). Copy the token; Meta shows it once.

### Copy the IDs
In the app dashboard, under **WhatsApp → API Setup**, copy the **WhatsApp Business Account ID** and the **Phone number ID** of the number.

### Connect in OmniConnect
In the platform go to **Settings → WhatsApp channel**, fill in **WhatsApp Business Account ID**, **Phone number ID** and **Permanent access token**, and click **Connect number**.
:::

On connect the API checks the token can read the number, subscribes your app to the WABA's webhooks (`POST /{waba-id}/subscribed_apps`), syncs the business profile and syncs the message templates. A number already connected to another workspace is refused with *This WhatsApp number is already connected to another account.* Manual connect does **not** register the number with the Cloud API, so the number must already be registered (status *Connected* in WhatsApp Manager).

## 4. Try it with the test number

Before verification you can test end to end with Meta's test number:

:::steps
### Add recipient numbers
On **WhatsApp → API Setup**, under **To**, add up to five phone numbers you own and confirm each with the code Meta sends.

### Connect the test number
Connect it manually as described above, using a system user token (the test WABA appears under **WhatsApp accounts** in your business portfolio).

### Send and receive
Message the test number from one of your phones. With the [webhook](doc:providers/whatsapp-webhook) configured, the message appears in the **Team inbox**. Reply inside the 24-hour window.
:::

The test number can only message the numbers you added, and only the `hello_world` template is pre-approved.

## 5. Business verification

To message real customers at scale, and to onboard other businesses through Embedded Signup, Meta must verify **your** business portfolio.

:::steps
### Start verification
In [Business Settings](https://business.facebook.com/settings) open **Security Center** (or **Business info**) and click **Start verification**.

### Submit documents
Enter your legal business name, address, phone and website exactly as on your registration documents, then upload a document such as a certificate of incorporation, a tax registration (for example GST in India) or a utility bill.

### Confirm contact
Confirm by e-mail, phone call, SMS or domain verification. Review usually takes a few working days.
:::

Each workspace's own business also goes through Meta's checks inside Embedded Signup (display name review, and verification for higher messaging limits). That happens in their portfolio, not yours.

## 6. App review and permissions

While the app is in **Development** mode, only people with a role on the app (and their own assets) can use it. A SaaS that connects other companies' numbers needs **Advanced access** to these permissions:

| Permission | Why OmniConnect needs it |
|---|---|
| `whatsapp_business_management` | Read and manage the customer's WABA: phone numbers, templates, subscribed apps, calling settings, business profile |
| `whatsapp_business_messaging` | Send and receive messages, media, calls and group messages |
| `business_management` | Read the customer's business portfolio assets during signup, and the catalogs linked to the WABA (`GET /{waba-id}/product_catalogs`) |
| `catalog_management` | Only for **Sync to WhatsApp** in **Commerce → Catalog**: OmniConnect creates, updates and removes catalog items with `POST /{catalog-id}/items_batch` |
| `public_profile`, `email` | Only if you show the Facebook sign-in button (see section 8 below) |

:::steps
### Become a Tech Provider
To onboard businesses you do not own, Meta requires your app to be registered as a **Tech Provider** (or work through a Solution Partner). In the dashboard follow the WhatsApp **Become a Tech Provider** checklist. It asks for business verification, app review and access verification. The exact checklist varies by account and region.

### Request advanced access
Go to **App Review → Permissions and features**. Click **Request advanced access** for `whatsapp_business_management`, `whatsapp_business_messaging` and `business_management`, plus `catalog_management` if your workspaces sync products to their WhatsApp catalog. If you use Embedded Signup, add the same permissions to the Embedded Signup configuration so the token a business gets includes them.

### Record the screencasts
For each permission Meta asks how you use it and for a screen recording. Record the flow in the Customer Platform: **Settings → WhatsApp channel → Connect with Meta**, the signup popup, then sending a template from **Campaigns** and replying in the **Team inbox**. Use a test number and a live HTTPS domain.

### Complete data handling questions
Answer the data protection questions and submit. Review takes from a few days to a couple of weeks.
:::

## 7. Switch the app to Live

When the review is approved, switch the toggle at the top of the dashboard from **Development** to **Live** (some dashboards call it **App Mode: Live** under **App settings → Basic**). Real customers' webhooks are delivered only to Live apps.

:::tip Payment method
Meta bills each WABA for template messages it sends. With Embedded Signup the customer adds their own payment method in WhatsApp Manager, so you are not billed for your workspaces' messages. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

## 8. Facebook sign-in (optional)

The Customer Platform can show a Facebook button on `/signin` and `/signup`. It uses the Facebook Login redirect flow with the `email` and `public_profile` permissions, and comes back to `/signin`.

:::steps
### Add Facebook Login
In the app dashboard add the **Facebook Login** product (on newer dashboards, the use case *Authenticate and request data from users with Facebook Login*).

### Add the redirect URI
Under **Facebook Login → Settings**, add `https://app.yourdomain.com/signin` to **Valid OAuth Redirect URIs** (and `http://localhost:3001/signin` for local development; Meta may require HTTPS outside localhost).

### Set the app ID in the platform
```ini title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_FACEBOOK_APP_ID=123456789012345
```
Rebuild the platform. The button appears only when this value is set.

### Check the API values
The API checks the Facebook token against `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET`, or `META_APP_ID` and `META_APP_SECRET` when those are empty. Use the same app as `NEXT_PUBLIC_FACEBOOK_APP_ID`.
:::

The platform sends the Facebook access token to `POST /api/v1/auth/facebook`. The API verifies that it was issued to your app, reads the name and e-mail, and signs in the matching account or creates a new account and workspace. The person must allow access to their e-mail address; otherwise sign-in stops with *Allow access to your email address to sign in with Facebook.* While the app is in Development mode only people with a role on the app can sign in.

## 9. Messenger, Instagram, ads and social posts

Workspaces connect their Facebook Pages and Instagram accounts with the **Sign in with Facebook** card on **Settings → Channels** ([Channels](doc:admin/channels#sign-in-to-facebook)). The same sign-in is used for Comment to DM, Meta ads, lead forms and social posts. It runs on your Meta app: `META_APP_ID` and `META_APP_SECRET`. `FACEBOOK_APP_ID` is not used here; it is only for the sign-in button in section 8. While either Meta value is empty, the card's button and the Messenger and Instagram cards are greyed out.

:::steps
### Add the products
In the app dashboard add **Facebook Login for Business** (or **Facebook Login**), **Messenger** and **Instagram** (on newer dashboards, the matching use cases for Pages, Messenger and Instagram messaging). For ads, add **Marketing API**.

### Add the redirect address
Under the login product's **Settings**, add `https://app.your-domain.com/connect/meta` to **Valid OAuth Redirect URIs**. The address is your platform's `FRONTEND_URL` followed by `/connect/meta`, and it must match exactly.

### Set up the webhook
Register `https://api.your-domain.com/api/v1/webhooks/meta` for the **Page** and **Instagram** objects, with the same verify token as WhatsApp. See [WhatsApp Webhook](doc:providers/whatsapp-webhook#messenger-and-instagram-webhook).

### Request the permissions
Request advanced access to the permissions below in **App Review → Permissions and features**, with a screencast of each feature.
:::

The sign-in asks for these permissions. Workspaces only see a feature work once the permission behind it is approved (or, in Development mode, for people with a role on the app):

| Permission | Used for |
|---|---|
| `pages_show_list`, `pages_messaging`, `pages_manage_metadata` | Listing the Pages, Messenger chats, linking the Page to the app's webhook |
| `instagram_basic`, `instagram_manage_messages` | Instagram direct messages |
| `pages_read_engagement`, `pages_read_user_content`, `pages_manage_engagement`, `instagram_manage_comments` | Comment to DM: reading and answering comments |
| `pages_manage_posts`, `instagram_content_publish` | Social posts |
| `ads_read`, `ads_management`, `pages_manage_ads` | Meta ads |
| `leads_retrieval` | Leads from Instant Forms of lead ads |
| `business_management` | The business assets behind the Pages and ad accounts |

OmniConnect keeps a long-lived token from the sign-in. The card shows when it expires (*Sign in again before …*), and **Sign in again** renews it or adds Pages. Connected Messenger and Instagram channels use their Page's own token and keep working when the workspace disconnects Facebook.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| *Embedded signup is not configured (META_APP_ID / META_APP_SECRET)* | One of the two is empty on the server, or config is cached. Set them and run `artisan optimize`. |
| *Meta rejected the signup code* | App ID and App Secret are from different apps, or the platform's `NEXT_PUBLIC_META_APP_ID` differs from `META_APP_ID`. |
| *The access token cannot read this phone number* | Manual connect with a token that has no access to that WABA. Re-assign the WABA to the system user and generate a new token. |
| *Media uploads to Meta need META_APP_ID to be configured* | Templates with an image, video or document header need `META_APP_ID`. |
| Facebook sign-in shows *URL blocked* or *redirect_uri is not whitelisted* | Add `https://app.yourdomain.com/signin` (the exact platform address) to **Valid OAuth Redirect URIs**. |
| *Facebook sign-in could not be verified.* | `NEXT_PUBLIC_FACEBOOK_APP_ID` and the API's `FACEBOOK_APP_ID` (or `META_APP_ID`) belong to different apps, or the secret is wrong. |
| **Sync to WhatsApp** fails with a permissions error | The workspace's token lacks `catalog_management` for that catalog. Add the permission and reconnect, or regenerate the system user token with it. |
| Channel shows *disconnected* with an invalid-token message | The token was revoked, expired or the user removed your app. Reconnect from **Settings → WhatsApp channel**. |
| **Sign in with Facebook** on **Settings → Channels** is greyed out | `META_APP_ID` or `META_APP_SECRET` is empty on the server, or config is cached. |
| Facebook says the redirect URI is not allowed after **Sign in with Facebook** | Add `https://app.your-domain.com/connect/meta` (your `FRONTEND_URL` + `/connect/meta`) to **Valid OAuth Redirect URIs**. |
| No Pages to choose when connecting Messenger | The person did not tick the Page in Meta's dialog, or `pages_show_list` is not approved. Sign in again and tick the Page. |

## Related

:::cards
- [Embedded Signup & Phone Numbers](doc:providers/embedded-signup) Let workspaces connect their number in one click.
- [WhatsApp Webhook](doc:providers/whatsapp-webhook) Receive messages, statuses and template updates.
- [WhatsApp Channel](doc:admin/channel) What workspace owners see after connecting.
- [Channels](doc:admin/channels) Messenger, Instagram and the other channels.
- [WhatsApp Business Calling](doc:providers/calling) Voice calls on the same number.
:::
