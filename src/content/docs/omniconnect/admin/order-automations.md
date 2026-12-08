---
title: Order Automations
description: Send automatic WhatsApp updates for catalog orders, from order placed to refund, by creating the order templates in one click and mapping a template to each event.
---

**Order automations** keep customers updated *from cart to doorstep without typing a message*. When an order from your WhatsApp catalog is placed, paid, prepared, completed, cancelled or refunded, OmniConnect sends the matching message automatically.

The page is **Commerce → Order automations** (`/commerce/order-automations`). The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles.

![Order automations](/docs/omniconnect/images/platform-order-automations.webp "Order automations: the on/off switches, the message templates and the template chosen for each event")

## Why templates

Order updates are often sent hours or days after the customer's last message, outside WhatsApp's 24-hour customer service window. Outside that window WhatsApp only delivers **approved templates**, so order updates are sent as templates. OmniConnect ships with a ready-made set and creates them in your WhatsApp account for you.

## Set up order automations

:::steps
### Create the templates
In the **Message templates** card, click **Create missing templates**. OmniConnect submits the built-in order templates to Meta (*Templates submitted to WhatsApp for approval*). Each row shows the template and its status: `missing`, `pending`, `approved` or `rejected`. Meta usually reviews them within minutes.

### Turn the updates on
In **Order updates**, switch on **Send automatic order updates** and the options you want (see the table below). Save the card.

### Choose a template per event
In **Automatic messages**, each order event has an on/off switch and a template dropdown. Keep **Default template** to use the built-in one, or pick one of your own approved templates. Click **Save** (*Automatic messages saved*).

### Test with a real order
Send a cart from your catalog with a test phone, then change the order's status in **Commerce → Orders**. You receive the matching update.
:::

### Order updates settings

| Setting | What it does |
|---|---|
| **Send automatic order updates** | Master switch for all automatic order messages |
| **Confirm new orders automatically** | Confirms an order as soon as it arrives |
| **Allow cash on delivery** | Offers Cash on Delivery in the checkout |
| **Remind unpaid customers** | Sends a reminder when an order is still unpaid |
| **Reminder after (hours)** | How long to wait before the reminder |
| **Notify my team about new orders** | Alerts your team when an order comes in |

## The built-in templates

All built-in templates are **Utility** templates in English (`en_US`):

| Event | Template name | Sent when | Default |
|---|---|---|---|
| Order placed | `catalog_order_placed` | The customer sends a cart | On |
| Payment link | `catalog_payment_link` | A payment link is sent for the order | On |
| Payment received | `catalog_payment_received` | The order is paid | On |
| Order processing | `catalog_order_processing` | You set the order to *processing* | Off |
| Order completed | `catalog_order_completed` | You set the order to *completed* | Off |
| Order cancelled | `catalog_order_cancelled` | You set the order to *cancelled* | Off |
| Refund processed | `catalog_refund` | A refund is issued | On |

Example (*Order placed*):

```text
Hi {{1}}, thanks for your order! 🛒

Order number: {{2}}
Order total: {{3}}

We have received it and will keep you posted right here.
```

### Variables

Templates are filled in with the order's data. These values are available:

| Variable | Value |
|---|---|
| Customer name | The contact's name |
| Order number | The order reference |
| Order total | Total with currency |
| Currency | The order currency |
| Payment link | The payment URL (payment events) |

When you pick your own template for an event, its variables are mapped to these values in order (for example `{{1}}` = customer name, `{{2}}` = order number).

:::tip Your own wording
Want a different tone or language? Create your own Utility template in [Message Templates](doc:admin/message-templates), wait for approval, then choose it for the event in **Automatic messages**.
:::

## When messages are not sent

- **Template not approved yet:** while the customer's 24-hour window is open, OmniConnect sends a plain-text version of the update instead (for example *🛒 Thanks! We've received your order …*). Outside the window nothing can be sent until Meta approves the template. Check the status in **Message templates**.
- **Event switched off:** turn it on in **Automatic messages** or **Order updates**.
- **No WhatsApp channel:** connect your number ([WhatsApp Channel](doc:admin/channel)).
- **Rejected template:** edit the template text in **Message templates** and resubmit, or choose another approved template.

Messages are sent by the queue worker, so it must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Shopify stores

Orders from a Shopify store have their own automations and templates (`shopify_order_confirmation`, `shopify_order_shipped` and others) on **Commerce → Storefront**. See [Shopify & Abandoned Carts](doc:admin/shopify).

## Related

:::cards
- [Orders & Checkout](doc:admin/orders-checkout) Change order statuses that trigger these messages.
- [Message Templates](doc:admin/message-templates) Write your own order templates.
- [Shopify & Abandoned Carts](doc:admin/shopify) Order updates for Shopify orders.
:::
