---
title: Catalog & Storefront
description: Connect your Meta catalog to WhatsApp, manage products and sync them to the catalog, and share your WhatsApp storefront with links and a QR code.
---

OmniConnect lets customers browse products and order **inside WhatsApp**. Two pages set this up:

- **Commerce → Catalog** (`/commerce/catalog`): connect your Meta commerce catalog to your WhatsApp number, manage your product list and sync it to the catalog.
- **Commerce → Storefront** (`/commerce/storefront`): your WhatsApp shop's catalog link, chat link, QR code and share message. No Shopify store is needed.

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. Connecting or disconnecting the Meta catalog is limited to the Owner and Administrator.

![Commerce catalog](/docs/omniconnect/images/platform-commerce-catalog.webp "Commerce → Catalog: the WhatsApp catalog card and the product list")

## How WhatsApp commerce works

```text
Products in OmniConnect ──Sync to WhatsApp──► Meta catalog ──connected to──► your WhatsApp number
                                                                     │
Customer opens the catalog in WhatsApp, adds items to the cart and sends it
                                                                     │
                                                                     ▼
OmniConnect receives the order ─► Orders, checkout, payment, order updates
```

Products shown to customers inside WhatsApp come from a **Meta commerce catalog**. OmniConnect connects that catalog to your WhatsApp number, turns on the catalog and cart in WhatsApp, can push your OmniConnect products into it, and processes the orders customers send. See [Orders & Checkout](doc:admin/orders-checkout).

## Connect your WhatsApp catalog

:::steps
### Create the catalog in Meta
In Meta Commerce Manager, create a catalog (or use your existing one). Make sure it belongs to the same Meta Business as your WhatsApp Business Account. You can add products there, or add them in OmniConnect and sync them (see below).

### Choose it in OmniConnect
Go to **Commerce → Catalog**. In the **WhatsApp catalog** card, pick it from **Catalog** (*Catalogs your WhatsApp Business account can use.*). If no list is shown, paste the numeric **Catalog ID** from Commerce Manager's **Catalog settings** instead.

### Connect
Click **Connect catalog**. The card switches to **Connected** and shows the catalog name, ID and connection date.

### Check the product sets
Under **Product sets**, the card lists the catalog's sets with their product counts (for example *Summer collection (24)*). Sets let chatbots and campaigns show a selection instead of the whole catalog. *This catalog has no product sets yet.* means you can create some in Commerce Manager.
:::

When the catalog is connected, OmniConnect enables the catalog icon and the cart for your WhatsApp number, so customers can open your products from the chat header and send a cart.

:::note WhatsApp must be connected first
Connecting a catalog needs a connected WhatsApp channel ([WhatsApp Channel](doc:admin/channel)). The Catalog ID is digits only.
:::

To stop selling in WhatsApp, click **Disconnect** and confirm (*Product messages will stop working until you connect a catalog again.*).

## Products

Below the catalog card, the product list is your own product register in OmniConnect. You use it for manual orders, in chats, chatbots and campaigns, and as the source for your WhatsApp catalog.

| Column | Shows |
|---|---|
| **Product** | Image, name and SKU |
| **Price** | Price, or the sale price next to the struck-through price |
| **Stock** | Units in stock, **Out of stock**, or *Not tracked* |
| **WhatsApp catalog** | **Synced**, **Not synced** or **Needs attention** (hover for the reason) |
| **Status** | Active or inactive |

Click **New product** to add one, or a row's **Edit** / **Delete** in its menu.

| Field | What it does |
|---|---|
| **Product name** | Required |
| **Price** | Required; the regular price |
| **Sale price** | Optional. *What customers pay instead of the price.* |
| **Currency** | A list of currencies; defaults to your store currency (set in **Commerce → Checkout**) |
| **Stock** | Units available. *Leave empty if you don't track stock.* Manual orders reduce it. |
| **SKU** | Your stock-keeping code |
| **Catalog content ID** | *The item's ID in your WhatsApp catalog. Leave empty to use the SKU.* Use the same retailer ID (content ID) as in Commerce Manager to match an existing item. |
| **Image URL** | A public image link. *Needed to show the product in your WhatsApp catalog.* |
| **Product page** | *Optional. A link to the product in your online store.* |
| **Description** | Product description |
| **Visible to customers** | Switch the product on or off |

### Find products

Above the list:

- Switch between the **list view** and the **grid view** (product cards with image, price and a *Hidden*, *Out of stock* or *n left* badge).
- Filter by stock: **In stock**, **Low stock** (5 or fewer left), **Out of stock** or **Not tracked**.
- When a store is connected, filter by where products come from: **From Shopify** or **From WooCommerce**.

Click a product to see its details: price, sale price, stock, where it comes from (*Added here* or the store), catalog content ID, WhatsApp catalog status, date added, description and a link to the product page.

### Products from a connected store

When a **Shopify** or **WooCommerce** store is connected, its products are copied into this list, so your team can send them in chats, chatbots and campaigns and sync them to WhatsApp.

- Their name, price and stock come from the store. Change them in the store.
- In OmniConnect you can only change the **Catalog content ID** and **Visible to customers**. These products can't be deleted here.
- Shopify products are copied with **Copy products now** on **Commerce → Shopify store** and again every night ([Shopify Store & Orders](doc:admin/shopify#products)). WooCommerce products are copied when the store syncs ([Integrations](doc:admin/integrations#woocommerce)).
- When a WooCommerce store is disconnected, its copied products stay and become editable.

### Sync to WhatsApp

Once the catalog is connected, click **Sync to WhatsApp** above the list to push every product to your WhatsApp catalog, or use **Sync to WhatsApp** in a row's menu for one product (`POST /api/v1/products/catalog-sync`). For each product, OmniConnect creates or updates the catalog item with the name, description, price, sale price, currency, image, stock and availability. Inactive products are archived in the catalog.

- A product needs a price and an **Image URL** to sync; otherwise it shows **Needs attention** with the reason.
- Editing a synced product sets it back to **Not synced** until you sync again.
- Deleting a product also removes it from the WhatsApp catalog.

The toast reports how many products were synced and how many need attention.

## Storefront

**Commerce → Storefront** is *your WhatsApp shop: the catalog link, QR code and share message for your products.* It works with any connected WhatsApp number; Shopify is not involved (`GET /api/v1/checkout/storefront`).

The page shows three figures, **Products**, **Active products** and the **WhatsApp catalog** connection, and the **Share your storefront** card:

| Item | What it is |
|---|---|
| **QR code** | Opens your storefront when scanned. **Download QR** saves it as `whatsapp-storefront-qr.svg` for print. |
| **Catalog link** | `https://wa.me/c/<your number>`: *Opens your WhatsApp catalog directly.* Shown when a catalog is connected. |
| **Chat link** | `https://wa.me/<your number>`: *Starts a WhatsApp chat with your business.* |
| **Share message** | Ready-made text with the link |

**Share** opens your device's share sheet (or WhatsApp on desktop), and **Copy message** copies the text. Each link has its own copy button.

- Without a WhatsApp number the page shows *Connect a WhatsApp number first* with a **Connect WhatsApp** button.
- Without a catalog, a notice offers **Set up catalog**; the chat link still lets customers order by message.
- With a catalog but no active products, a notice offers **Add products**.

Selling through a **Shopify** store is set up separately on **Commerce → Shopify store**. See [Shopify Store & Orders](doc:admin/shopify).

## Related

:::cards
- [Orders & Checkout](doc:admin/orders-checkout) What happens when a customer sends a cart.
- [Shopify Store & Orders](doc:admin/shopify) Products, orders and order updates for Shopify stores.
- [Discount Codes](doc:admin/discounts) Promo codes for WhatsApp orders and connected stores.
- [Payment Links, QR & Transactions](doc:admin/payments) Collect payment for orders.
- [Order Automations](doc:admin/order-automations) Automatic order status messages.
:::
