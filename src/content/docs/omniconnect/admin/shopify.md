---
title: Shopify & Abandoned Carts
description: Connect a Shopify store to OmniConnect, sync its orders, send WhatsApp order updates and COD confirmations, and recover abandoned checkouts automatically.
---

Connect your **Shopify** store and OmniConnect turns store events into WhatsApp messages: order confirmations, shipping and delivery updates, cash-on-delivery (COD) confirmations and reminders for shoppers who left checkout. Shopify orders and abandoned checkouts are also listed inside OmniConnect.

Three pages under **Commerce** cover Shopify:

| Page | What it is for |
|---|---|
| **Storefront** (`/commerce/storefront`) | Connect the store, switch automations on, activate the add-on, create templates, choose the template per event |
| **Shopify orders** (`/commerce/shopify-orders`) | Store orders with their WhatsApp updates, plus totals |
| **Abandoned carts** (`/commerce/abandoned-carts`) | Checkouts left unfinished and whether the reminder brought the shopper back |

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. Connecting, reconnecting, disconnecting, changing settings, creating templates and buying or cancelling the add-on are limited to the **Owner** and **Administrator**.

:::note Server setup
The Shopify connection uses a Shopify app that the platform operator registers once (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET` and the related settings in the API's `.env`). See [HubSpot & Shopify Apps](doc:providers/hubspot-shopify). A WhatsApp channel must be connected for messages to go out ([WhatsApp Channel](doc:admin/channel)).
:::

## Connect your store

:::steps
### Enter the store address
Go to **Commerce → Storefront**. In the **Shopify store** card, type your **Store address** (`your-store.myshopify.com`) and click **Connect Shopify**.

### Approve in Shopify
Shopify shows the permissions OmniConnect needs (read orders, fulfilments, checkouts and customers, and write order tags). Approve them. *You'll approve access in Shopify, then return here.*

### Back in OmniConnect
The card shows **Connected** with the store name and date. OmniConnect registers the store webhooks (orders created, updated, paid and fulfilled, fulfilment updates, checkouts created and updated, app uninstalled) and, if your WhatsApp channel is connected, starts creating the Shopify message templates.
:::

The connected card offers **Reconnect** (re-run the Shopify approval, for example after permissions change) and **Disconnect** (*Order sync and cart recovery stop until you connect again.*).

You can also find Shopify under **Connectors → Integrations** (**Connect Shopify** / **Manage store**).

## The Shopify add-on

Automated Shopify messaging is unlocked by the **Shopify automations** add-on, billed by Shopify at **US$4.99 a month**, or by an OmniConnect plan that you pay through Shopify.

:::steps
### Activate
In the **Shopify add-on** card, click **Activate add-on**. You are sent to Shopify to approve the charge.

### Confirm
After approval you return to OmniConnect and the card shows the add-on as **active**, with the renewal date.
:::

**Cancel add-on** cancels it in Shopify after confirmation (*Automations stop at the end of the billing period.*). Without the add-on, saving store automations returns *Upgrade for $4.99 to access Shopify automated messaging.* Development stores are charged in Shopify's test mode.

## Store automations

The **Store automations** card on **Storefront**:

| Setting | What it does |
|---|---|
| **Send order updates** | Order confirmation, shipping and delivery messages |
| **Recover abandoned carts** | Sends a reminder to shoppers who left checkout |
| **First reminder after (minutes)** | Delay before the cart reminder (5 to 1,440 minutes; 60 by default) |
| **Confirm COD orders** | Asks COD customers to confirm or cancel their order |
| **Only message shoppers who opted in** | Respect the shopper's marketing consent |

Save the card after changing it.

### Templates and events

Store messages are WhatsApp templates. In **Message templates**, click **Create missing templates** to create the built-in set and submit it to Meta:

| Template | Used for |
|---|---|
| `shopify_order_confirmation` | Order created |
| `shopify_payment_pending` | Payment still pending |
| `shopify_payment_received` | Order paid |
| `shopify_order_shipped` / `shopify_order_fulfilled` | Order fulfilled or shipped |
| `shopify_order_delivered` | Order delivered |
| `shopify_order_on_hold` | Fulfilment placed on hold |
| `shopify_cod_confirmation` | COD confirm / cancel request |
| `shopify_abandoned_cart` | Abandoned checkout reminder |

In **Automatic messages** (*Choose the template sent for each store event.*), switch each event on or off and pick **Default template** or one of your own approved templates, then click **Save**.

## Shopify orders

![Shopify orders](/docs/omniconnect/images/platform-shopify-orders.webp "Shopify orders: totals for orders, revenue, messages sent and carts recovered, and the synced order list")

**Commerce → Shopify orders** (*Orders from your Shopify store, with the WhatsApp updates sent for each*) shows four totals, **Orders**, **Revenue**, **Messages sent** and **Carts recovered**, above the order list:

| Column | Shows |
|---|---|
| **Order** | The Shopify order name, for example `#1042` |
| **Customer** | Name (or *Guest*) and phone |
| **Total** | Order total |
| **Payment** | Shopify financial status, for example *paid* or *pending* |
| **Fulfillment** | Shopify fulfilment status, for example *unfulfilled* |
| **Placed** | Order date |

New store orders sync automatically through the webhooks. Shopify order data is kept for 365 days.

## Cash on delivery confirmation

When a COD order comes in and **Confirm COD orders** is on, the customer receives the COD confirmation template with **Confirm** and **Cancel** buttons. Their tap is recorded on the Shopify order as the tag **COD Confirmed** or **COD Cancelled**, and the customer gets an acknowledgement in the chat. Filter by these tags in Shopify to ship only confirmed COD orders.

## Abandoned cart recovery

How it works:

1. A shopper enters a phone number at checkout and leaves without paying. Shopify notifies OmniConnect.
2. OmniConnect waits for **First reminder after (minutes)**.
3. If the checkout has not turned into an order by then, it sends the `shopify_abandoned_cart` reminder on WhatsApp with a link back to the checkout.
4. If the shopper completes the order before the reminder is due, no reminder is sent.

Checkouts without a usable phone number are skipped.

**Commerce → Abandoned carts** lists every abandoned checkout:

| Column | Shows |
|---|---|
| **Shopper** | Name (or *Guest*) and phone |
| **Cart value** | Checkout total |
| **Reminder** | *Sent …* with the time, or **Not sent** |
| **Outcome** | **Recovered** or **Open** |
| **Abandoned** | When the checkout was left |

:::warning Consent
A cart reminder is a marketing message. Only shoppers who gave marketing consent in Shopify receive it; shoppers who unsubscribed are skipped. Keep **Only message shoppers who opted in** switched on to stay within WhatsApp's and Shopify's rules.
:::

## Privacy requests

OmniConnect answers Shopify's mandatory privacy webhooks (customer data request, customer redact and shop redact) automatically, so customer data is removed when a shopper or the store asks for it.

## Related

:::cards
- [Catalog & Storefront](doc:admin/catalog-storefront) The Storefront page and the WhatsApp catalog.
- [HubSpot & Shopify Apps](doc:providers/hubspot-shopify) Register the Shopify app for your installation.
- [Message Templates](doc:admin/message-templates) Write your own Shopify templates.
- [Integrations (HubSpot, Google Sheets)](doc:admin/integrations) Other connectors.
:::
