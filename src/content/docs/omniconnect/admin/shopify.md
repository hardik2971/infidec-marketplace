---
title: Shopify & Abandoned Carts
description: Connect a Shopify store, turn on Shopify automations, send WhatsApp order updates and COD confirmations, and recover abandoned checkouts from their own page.
---

Connect your **Shopify** store and OmniConnect turns store events into WhatsApp messages: order confirmations, payment, shipping and delivery updates, cash-on-delivery (COD) confirmations and reminders for shoppers who left checkout. Shopify orders and abandoned checkouts are also listed inside OmniConnect.

Three pages under **Commerce** cover Shopify:

| Page | What it is for |
|---|---|
| **Shopify store** (`/commerce/shopify`) | Connect the store, turn on Shopify automations, create templates, switch each store message on or off and choose its template |
| **Shopify orders** (`/commerce/shopify-orders`) | Store orders with their WhatsApp updates, plus totals |
| **Abandoned carts** (`/commerce/abandoned-carts`) | Cart recovery settings, totals, and every checkout left unfinished with its reminder and outcome |

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. Connecting, reconnecting, disconnecting, changing settings, creating templates and buying or cancelling the add-on are limited to the **Owner** and **Administrator**.

:::note Server setup
The Shopify connection uses a Shopify app that the platform operator registers once (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET` and the related settings in the API's `.env`). See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify). A WhatsApp channel must be connected for messages to go out ([WhatsApp Channel](doc:admin/channel)).
:::

## Connect your store

There are two ways to connect, both on the **Shopify store** card of **Commerce → Shopify store** (also shown on the Shopify orders and Abandoned carts pages until a store is connected).

:::steps
### Enter the store address
Type your **Store address** (`your-store.myshopify.com`; the store name alone or an `admin.shopify.com/store/...` link also works) and click **Connect store**.

### Approve in Shopify
Shopify shows the permissions OmniConnect needs (read orders, fulfilments, checkouts and customers, and write order tags). Approve them. *You'll approve access in Shopify, then come back here.*

### Finish in OmniConnect
Shopify sends you back to `/shopify/finish`, which shows *Connecting your Shopify store* and then **Shopify store connected**. Stay signed in to the workspace the store belongs to. Click **Set up store automations** to go to **Commerce → Shopify store**, or **View orders**.
:::

**Install from Shopify App Store** (under the form, for when you don't know your store address) opens the app's Shopify App Store listing; after you install it there, you also finish on `/shopify/finish`. This button works only when the platform operator has set the listing URL.

If the approval was cancelled or took too long, the finish page shows *We couldn't connect your store* with **Back to Shopify**. Only the account owner or an administrator can complete the connection.

Once connected, OmniConnect registers the store webhooks (orders created, updated, paid and fulfilled, fulfilment updates and holds, checkouts created and updated, app uninstalled, subscription updates) and, if your WhatsApp channel is connected, starts creating the Shopify message templates. The card shows the store name, domain, currency and date, with **Reconnect** (re-run the Shopify approval, for example after permissions change) and **Disconnect** (*Order sync and cart recovery stop until you connect again.*).

You can also reach this page from **Connectors → Integrations** (**Connect Shopify** / **Manage store**).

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
| **Order** | The Shopify order name, for example `#1042` |
| **Customer** | Name (or *Guest*) and phone |
| **Total** | Order total |
| **Payment** | Shopify financial status, for example *paid* or *pending*, plus the COD status for COD orders |
| **Fulfillment** | Shopify fulfilment status, for example *unfulfilled* |
| **WhatsApp** | The last update sent, for example *Confirmation 2 hours ago* |
| **Placed** | Order date |

Search by order number, customer or phone, or filter COD orders by their status. New store orders sync automatically through the webhooks. Shopify order data is kept for 365 days.

## Cash on delivery confirmation

When a COD order comes in and **Cash on delivery confirmation** is on, the customer receives the COD confirmation template with **Confirm order** and **Cancel order** buttons. Their tap is recorded on the Shopify order as the tag **COD Confirmed** or **COD Cancelled**, and the customer gets an acknowledgement in the chat. Filter by these tags in Shopify to ship only confirmed COD orders.

## Abandoned carts

**Commerce → Abandoned carts** (*Shoppers who left your Shopify checkout, and whether a WhatsApp reminder brought them back.*) has three parts.

### Totals

**Abandoned carts**, **Waiting for a reminder**, **Recovered** and **Recovered revenue**.

### Cart recovery settings

The **Cart recovery message** card (*A WhatsApp reminder with a link back to the shopper's cart.*) shows the reminder template's status and two settings:

| Setting | What it does |
|---|---|
| **Send a reminder to shoppers who leave checkout** | Turns cart recovery on or off |
| **Send it after (minutes)** | Delay before the reminder, between 5 and 1,440 minutes (60 by default) |

Click **Save**. The card tells you when cart recovery needs Shopify automations (**Turn them on**) or when the reminder template is not approved yet (**Manage templates**).

### The carts table

| Column | Shows |
|---|---|
| **Shopper** | Name (or *Guest*) and phone or e-mail |
| **Cart value** | Checkout total |
| **Reminder** | *Sent …*, *Due …* with the time, or *Not sent* |
| **Outcome** | The cart's status, for example `pending`, `recovered`, `completed` or `cancelled` |
| **Abandoned** | When the checkout was left |

**Cart** opens the shopper's checkout link. Search by name, phone or e-mail, or filter by status.

### How recovery works

1. A shopper enters a phone number at checkout and leaves without paying. Shopify notifies OmniConnect.
2. OmniConnect waits for the delay you set.
3. If the checkout has not turned into an order by then, it sends the `shopify_abandoned_cart` reminder on WhatsApp with a link back to the checkout.
4. If the shopper completes the order before the reminder is due, no reminder is sent.

Checkouts without a usable phone number are skipped.

:::warning Consent
A cart reminder is a marketing message. Only shoppers who gave marketing consent in Shopify receive it; shoppers who unsubscribed in Shopify, or contacts who opted out of campaigns in OmniConnect, are skipped.
:::

## Privacy requests

OmniConnect answers Shopify's mandatory privacy webhooks (customer data request, customer redact and shop redact) automatically, so customer data is removed when a shopper or the store asks for it.

## Related

:::cards
- [Catalog & Storefront](doc:admin/catalog-storefront) The WhatsApp catalog and storefront, without Shopify.
- [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) Register the Shopify app for your installation.
- [Message Templates](doc:admin/message-templates) Write your own Shopify templates.
- [Integrations (HubSpot, Google Sheets)](doc:admin/integrations) Other connectors.
:::
