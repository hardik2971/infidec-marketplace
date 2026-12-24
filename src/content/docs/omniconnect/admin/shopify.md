---
title: Shopify Store & Orders
description: Connect a Shopify store, copy its products and past orders, mark orders as fulfilled, turn on Shopify automations, send WhatsApp order updates and COD confirmations.
---

Connect your **Shopify** store and OmniConnect turns store events into WhatsApp messages: order confirmations, payment, shipping and delivery updates, cash-on-delivery (COD) confirmations and reminders for shoppers who left checkout. Store products are copied into your catalog, so you can send them in chats. Shopify orders are listed inside OmniConnect, where you can open them and mark them as fulfilled. Your discount codes can be copied to the store too.

Four pages under **Commerce** cover Shopify:

| Page | What it is for |
|---|---|
| **Shopify store** (`/commerce/shopify`) | Connect the store, turn on Shopify automations, choose the store messages and their templates, copy products |
| **Shopify orders** (`/commerce/shopify-orders`) | Store orders with their WhatsApp updates, totals, the copy of past orders, order details and fulfilment |
| **Abandoned carts** (`/commerce/abandoned-carts`) | Cart recovery reminders. See [Abandoned Carts & Cart Recovery](doc:admin/abandoned-carts). |
| **All orders** (`/commerce/all-orders`) | Shopify orders together with WhatsApp, manual and WooCommerce orders. See [All orders](doc:admin/orders-checkout#all-orders). |

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. Connecting, reconnecting, disconnecting, changing settings and store messages, creating templates, copying products and buying or cancelling the add-on are limited to the **Owner** and **Administrator**. Automation managers can view orders, copy past orders and mark orders as fulfilled.

:::note Server setup
The Shopify connection uses a Shopify app that the platform operator registers once (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET` and the related settings in the API's `.env`). See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify). A WhatsApp channel must be connected for messages to go out ([WhatsApp Channel](doc:admin/channel)).
:::

## Connect your store

There are two ways to connect, both on the **Shopify store** card of **Commerce → Shopify store** (also shown on the Shopify orders and Abandoned carts pages until a store is connected).

:::steps
### Enter the store address
Type your **Store address** (`your-store.myshopify.com`; the store name alone or an `admin.shopify.com/store/...` link also works) and click **Connect store**.

### Approve in Shopify
Shopify shows the permissions OmniConnect asks for: read orders, fulfilments, checkouts, customers and products, write orders (for order tags), manage fulfilments and write discounts. Approve them. *You'll approve access in Shopify, then come back here.*

### Finish in OmniConnect
Shopify sends you back to `/shopify/finish`, which shows *Connecting your Shopify store* and then **Shopify store connected**. Stay signed in to the workspace the store belongs to. Click **Set up store automations** to go to **Commerce → Shopify store**, or **View orders**.
:::

**Install from Shopify App Store** (under the form, for when you don't know your store address) opens the app's Shopify App Store listing; after you install it there, you also finish on `/shopify/finish`. This button works only when the platform operator has set the listing URL.

If the approval was cancelled or took too long, the finish page shows *We couldn't connect your store* with **Back to Shopify**. Only the account owner or an administrator can complete the connection.

Once connected, OmniConnect registers the store webhooks (orders created, updated, paid and fulfilled, fulfilment updates and holds, checkouts created and updated, app uninstalled, subscription updates) and, if your WhatsApp channel is connected, starts creating the Shopify message templates. The card shows the store name, domain, currency and date, with **Reconnect** (re-run the Shopify approval) and **Disconnect** (*Order sync and cart recovery stop until you connect again.*).

You can also reach this page from **Connectors → Integrations** (**Connect Shopify** / **Manage store**).

:::tip When a page asks you to reconnect
A store that was connected without one of the permissions above keeps working, but each feature that needs the missing permission asks for it once, for example *Shopify has to allow this once. Reconnect the store and approve the new permission.* An Owner or Administrator clicks **Reconnect** and approves. This applies to copying products, copying past orders, marking orders as fulfilled and adding discount codes to the store.
:::

## Products

The **Products** card on **Commerce → Shopify store** *copies your Shopify products into the catalog, so you can send them in chats.* It shows how many products were copied and when.

- **Copy products now** copies the store's active products (Owner and Administrator).
- The copy runs again by itself every night.
- Each product is copied with its name, description, price, sale price (Shopify's compare-at price), stock, SKU, image and product page link, taken from its first variant.
- Copied products appear on **Commerce → Catalog** marked *From Shopify*. Their name, price and stock come from the store, so change them in Shopify. In OmniConnect you can only change the **Catalog content ID** and whether the product is visible, and you can't delete them. See [Catalog & Storefront](doc:admin/catalog-storefront#products-from-a-connected-store).

## Shopify automations (add-on)

Automatic Shopify messages are unlocked by **Shopify automations**, an add-on billed by Shopify at **US$4.99 a month**, or by an OmniConnect plan that you pay through Shopify (the card then says *Included in your plan*).

:::steps
### Turn it on
In the **Shopify automations** card on **Commerce → Shopify store**, click **Turn on automations**. You are sent to Shopify to approve the charge.

### Approve and return
After approval Shopify returns you to `/commerce/shopify`, where OmniConnect confirms the charge (*Shopify automations are on*). The card shows the add-on as **active**, with the renewal date.
:::

If you leave Shopify before approving, the card shows **Approve in Shopify** to finish. **Cancel** cancels the add-on in Shopify after confirmation (*Automatic store messages stop right away.*). While the add-on is off, the store messages are locked (*Turn on Shopify automations to change these messages.*). Development stores are charged in Shopify's test mode.

## Store messages

The **Store messages** card switches each store message on or off (saved straight away) and chooses its template: **Built-in template** or one of your own approved templates. When you pick your own, map each of its variables to an order value. Click **Save templates** after changing templates.

| Message | Sent when | Template |
|---|---|---|
| **Order confirmation** | A new order is placed in your store | `shopify_order_confirmation` |
| **Cash on delivery confirmation** | A COD order comes in (asks the customer to confirm or cancel) | `shopify_cod_confirmation` |
| **Payment pending** | An order is waiting for payment | `shopify_payment_pending` |
| **Payment received** | An order is marked as paid | `shopify_payment_received` |
| **Order on hold** | Fulfilment of an order is put on hold | `shopify_order_on_hold` |
| **Shipment update** | An order ships, with its tracking link | `shopify_order_fulfilled` |
| **Order delivered** | The carrier marks the order delivered | `shopify_order_delivered` |
| **Abandoned cart reminder** | A shopper leaves checkout without paying | `shopify_abandoned_cart` |

Order confirmation, Cash on delivery confirmation and Shipment update are on by default; the others start off.

The **Store templates** card lists the built-in templates with their status (`missing`, `pending`, `approved` or `rejected`). Click **Create missing templates** to submit them to Meta, which usually reviews them within minutes.

## Shopify orders

![Shopify orders](/docs/omniconnect/images/platform-shopify-orders.webp "Shopify orders: totals and the synced order list")

**Commerce → Shopify orders** (*Orders from your Shopify store, with the WhatsApp updates sent for each.*) shows four totals, **Orders**, **Revenue**, **COD awaiting confirmation** (with how many were confirmed and cancelled) and **Carts recovered** (*of n abandoned*), above the order list:

| Column | Shows |
|---|---|
| **Order** | The Shopify order name, for example `#1042`, and the number of items |
| **Customer** | Name (or *Guest*) and phone |
| **Total** | Order total |
| **Payment** | Shopify financial status, for example *paid* or *pending*, plus the COD status for COD orders |
| **Fulfillment** | Shopify fulfilment status, for example *unfulfilled* |
| **WhatsApp** | The last update sent, for example *Confirmation 2 hours ago* |
| **Placed** | Order date |

Search by order number, customer or phone. Filter by payment (*paid*, *pending*, *partially paid*, *refunded*, *partially refunded*, *voided*), fulfilment (*unfulfilled*, *partial*, *fulfilled*) or COD status (*pending*, *confirmed*, *cancelled*). New store orders sync automatically through the webhooks. Shopify order data is kept for 365 days.

### Copy past orders

The **Past orders** card *copies orders you already have in Shopify. Shopify only gives orders from the last 60 days. New orders come in by themselves.* Click **Sync orders** to start. The card shows *Copying now… n so far* while it runs, then how many orders are here and when they were last copied. **Sync Shopify orders** on **Commerce → All orders** starts the same copy.

### Order details

Click the eye icon on a row to open the order. The panel shows:

- the payment and fulfilment status, a *Cash on delivery* badge and the date placed
- the **Items** with variant, SKU, quantity and price
- the **Subtotal**, **Discounts**, **Shipping**, **Tax** and **Total**
- the **Customer** (linked to the contact when there is one) and the payment method
- the **Ships to** and **Billing address**
- the **Fulfilment** history with tracking links (**Track**)
- **Open in Shopify** and **Customer's order page**

### Mark an order as fulfilled

When an order still has items to ship, the order panel has a fulfilment form:

| Field | What it does |
|---|---|
| **Tracking number** | Optional |
| **Carrier** | Optional, for example *DHL Express* |
| **Tracking link** | Optional. A full link starting with `https://`. |
| **Email the customer** | On by default: *Shopify emails the customer that it has shipped* |

Click **Mark as fulfilled**. Shopify fulfils every item still open on the order. When Shopify reports the shipment back, the **Shipment update** message goes out on WhatsApp if it is switched on. A cancelled order, or one with nothing left to fulfil, has no form. The truck icon on **Commerce → All orders** opens the same panel.

## Cash on delivery confirmation

When a COD order comes in and **Cash on delivery confirmation** is on, the customer receives the COD confirmation template with **Confirm order** and **Cancel order** buttons. Their tap is recorded on the Shopify order as the tag **COD Confirmed** or **COD Cancelled**, and the customer gets an acknowledgement in the chat. Filter by these tags in Shopify to ship only confirmed COD orders.

## Discount codes

Codes made on **Commerce → Discounts** are also created as discounts in your Shopify store, so they work at the Shopify checkout. Turning a code off or deleting it is copied to Shopify too. Fixed-amount codes are copied only when they use the store's currency. See [Discount Codes](doc:admin/discounts).

## Abandoned carts

Shoppers who leave checkout can get a WhatsApp reminder with a link back to their cart. The settings, totals and list of carts are on **Commerce → Abandoned carts**. See [Abandoned Carts & Cart Recovery](doc:admin/abandoned-carts).

## Privacy requests

OmniConnect answers Shopify's mandatory privacy webhooks (customer data request, customer redact and shop redact) automatically, so customer data is removed when a shopper or the store asks for it.

## Related

:::cards
- [Abandoned Carts & Cart Recovery](doc:admin/abandoned-carts) Reminders for shoppers who left checkout.
- [Orders & Checkout](doc:admin/orders-checkout) All orders in one list, and WhatsApp orders.
- [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) Register the Shopify app for your installation.
- [Message Templates](doc:admin/message-templates) Write your own Shopify templates.
:::
