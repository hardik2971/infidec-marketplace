---
title: Catalog & Storefront
description: Connect your Meta commerce catalog to WhatsApp, manage your product list, and set up the Shopify storefront that sends order updates to customers.
---

OmniConnect lets customers browse products and order **inside WhatsApp**. Two pages set this up:

- **Commerce → Catalog** (`/commerce/catalog`): connect your Meta commerce catalog to your WhatsApp number and manage your product list.
- **Commerce → Storefront** (`/commerce/storefront`): connect a Shopify store and choose which messages it sends on WhatsApp.

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. Connecting or disconnecting the Meta catalog is limited to the Owner and Administrator.

![Commerce catalog](/docs/omniconnect/images/platform-commerce-catalog.webp "Commerce → Catalog: the WhatsApp catalog card and the product list")

## How WhatsApp commerce works

```text
Meta catalog ──connected to──► your WhatsApp number
                                   │
Customer browses the catalog in WhatsApp, adds items to the cart and sends it
                                   │
                                   ▼
OmniConnect receives the order ─► Orders, checkout, payment, order updates
```

Products shown to customers inside WhatsApp come from a **Meta commerce catalog** that you manage in Meta Commerce Manager. OmniConnect connects that catalog to your WhatsApp number, turns on the catalog and cart in WhatsApp, and processes the orders customers send. See [Orders & Checkout](doc:admin/orders-checkout).

## Connect your WhatsApp catalog

:::steps
### Create the catalog in Meta
In Meta Commerce Manager, create a catalog (or use your existing one) and add your products. Make sure the catalog belongs to the same Meta Business as your WhatsApp Business Account.

### Copy the catalog ID
In Commerce Manager, open **Catalog settings** and copy the numeric **Catalog ID**.

### Connect it in OmniConnect
Go to **Commerce → Catalog**. In the **WhatsApp catalog** card, paste the ID into **Catalog ID** and click **Connect catalog**. The card switches to **Connected** and shows the catalog name and ID.

### Check the product sets
Under **Product sets**, the card lists the catalog's sets with their product counts (for example *Summer collection (24)*). Sets let chatbots and campaigns show a selection instead of the whole catalog. *This catalog has no product sets yet.* means you can create some in Commerce Manager.
:::

When the catalog is connected, OmniConnect enables the catalog icon and the cart for your WhatsApp number, so customers can open your products from the chat header and send a cart.

:::note WhatsApp must be connected first
Connecting a catalog needs a connected WhatsApp channel ([WhatsApp Channel](doc:admin/channel)). The Catalog ID is digits only.
:::

To stop selling in WhatsApp, click **Disconnect** and confirm (*Product messages will stop working until you connect a catalog again.*).

## Products

Below the catalog card, the product list is your own product register in OmniConnect, used when you send products in chats, chatbots and campaigns.

| Column | Shows |
|---|---|
| **Product** | Image, name and SKU |
| **Price** | Price, or the sale price next to the struck-through price |
| **Stock** | Units in stock, or **Out of stock** |
| **Status** | Active or inactive |

Click **New product** to add one, or a row's **Edit** / **Delete** in its menu.

| Field | What it does |
|---|---|
| **Product name** | Required |
| **Price** | Required; the regular price |
| **Sale price** | Optional discounted price |
| **Currency** | Defaults to `USD` |
| **SKU** | Your stock-keeping code |
| **Stock** | Units available |
| **Meta retailer ID** | *Links this product to an item in your WhatsApp catalog.* Use the same retailer ID (content ID) as in Commerce Manager. |
| **Image URL** | A public image link |
| **Description** | Product description |
| **Visible to customers** | Switch the product on or off |

:::tip
Your WhatsApp catalog and your OmniConnect product list are separate. Edit what customers see in WhatsApp in Meta Commerce Manager; use the retailer ID to keep the two matched.
:::

## Storefront (Shopify)

**Commerce → Storefront** is the control panel for a connected **Shopify** store: *How your Shopify store talks to customers on WhatsApp.*

![Shopify orders and carts](/docs/omniconnect/images/platform-shopify-orders.webp "Shopify orders synced into OmniConnect")

:::steps
### Connect the store
In the **Shopify store** card, enter your **Store address** (`your-store.myshopify.com`) and click **Connect Shopify**. Approve the access in Shopify and you are sent back to OmniConnect. Only the Owner and Administrator can connect.

### Turn on store automations
In **Store automations**, choose what to send: **Send order updates**, **Recover abandoned carts** (with **First reminder after (minutes)**), **Confirm COD orders** and **Only message shoppers who opted in**. Save.

### Activate the add-on
The **Shopify add-on** card shows the price and status. Click **Activate add-on** and approve the charge in Shopify. The add-on is billed by Shopify.

### Create the templates
In **Message templates**, click **Create missing templates**. Meta reviews them, usually within minutes.

### Pick the template per event
In **Automatic messages**, switch each store event on or off and pick its template (or keep **Default template**). Click **Save**.
:::

The full Shopify guide, including abandoned-cart recovery and COD confirmation, is in [Shopify & Abandoned Carts](doc:admin/shopify).

## Related

:::cards
- [Orders & Checkout](doc:admin/orders-checkout) What happens when a customer sends a cart.
- [Shopify & Abandoned Carts](doc:admin/shopify) Order updates and cart recovery for Shopify stores.
- [Payment Links, QR & Transactions](doc:admin/payments) Collect payment for orders.
- [Order Automations](doc:admin/order-automations) Automatic order status messages.
:::
