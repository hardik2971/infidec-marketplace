---
title: Order Automations
description: Send automatic WhatsApp updates for orders, from order received to refund: create the built-in templates in one click and choose the template for each step.
---

**Order automations** keep customers updated *from cart to doorstep without typing a message*. When an order is received, a payment request is sent, the order is paid, prepared, completed, cancelled or refunded, OmniConnect sends the matching message automatically. They apply to orders from your WhatsApp catalog and to orders you add yourself in **Commerce → Orders**.

The page is **Commerce → Order automations** (`/commerce/order-automations`). The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles.

![Order automations](/docs/omniconnect/images/platform-order-automations.webp "Order automations: the on/off switches, the message templates and the template chosen for each event")

## Why templates

Order updates are often sent hours or days after the customer's last message, outside WhatsApp's 24-hour customer service window. Outside that window WhatsApp only delivers **approved templates**, so order updates are sent as templates. OmniConnect ships with a ready-made set and creates them in your WhatsApp account for you.

## Set up order automations

:::steps
### Create the templates
In the **Built-in templates** card, click **Create missing templates**. OmniConnect submits the built-in order templates to Meta (*Templates submitted to WhatsApp for approval*). Each row shows the template and its status: `missing`, `pending`, `approved` or `rejected`. Meta usually reviews them within minutes.

### Turn each message on or off
In **Automatic messages** (*Each message goes out automatically when its step happens.*), each order step has an on/off switch. A switch is saved as soon as you flip it.

### Choose a template per step
Next to each switch, keep **Built-in template** or pick one of your own approved templates. For your own template, map each of its variables to an order value. Click **Save templates** (*Automatic messages saved*).

### Test with a real order
Send a cart from your catalog with a test phone (or add an order for a test contact with **New order**), then change the order's status in **Commerce → Orders**. You receive the matching update.
:::

## The messages

| Message | Sent when | Built-in template | Default |
|---|---|---|---|
| **Order received** | A customer places an order from your WhatsApp catalog, or you add an order with *Send the order confirmation on WhatsApp* on | `catalog_order_placed` | On |
| **Payment request** | You send a payment link for an order | `catalog_payment_link` | On |
| **Payment received** | The order is paid online or marked as paid in cash | `catalog_payment_received` | On |
| **Order processing** | You change the order status to *Processing* | `catalog_order_processing` | Off |
| **Order completed** | You change the order status to *Completed* | `catalog_order_completed` | Off |
| **Order cancelled** | You change the order status to *Cancelled* | `catalog_order_cancelled` | Off |
| **Refund processed** | You refund a paid order | `catalog_refund` | On |

All built-in templates are **Utility** templates in English (`en_US`). Example (*Order placed*):

```text
Hi {{1}}, thanks for your order! 🛒

Order number: {{2}}
Order total: {{3}}

We have received it and will keep you posted right here.
```

### Variables

When you choose your own template, a dropdown appears for each variable in its body (`{{1}}`, `{{2}}` …). Pick the value to fill in, or **Leave blank**:

| Value | What it contains |
|---|---|
| **Customer name** | The contact's name |
| **Order number** | The order reference, for example `#0A9BA072` |
| **Order total** | Total with currency |
| **Currency** | The order currency |
| **Payment link** | The payment URL (payment and refund messages) |

:::tip Your own wording
Want a different tone or language? Create your own Utility template in [Message Templates](doc:admin/message-templates), wait for approval, then choose it for the step in **Automatic messages**.
:::

## When messages are not sent

- **Template not approved yet:** while the customer's 24-hour window is open, OmniConnect sends a plain-text version of the update instead (for example *🛒 Thanks! We've received your order …*). Outside the window nothing can be sent until Meta approves the template. Check the status in **Built-in templates**.
- **Message switched off:** turn it on in **Automatic messages**.
- **No WhatsApp channel:** connect your number ([WhatsApp Channel](doc:admin/channel)). In the demo workspace no number is connected, so no messages go out.
- **Rejected template:** fix the template in [Message Templates](doc:admin/message-templates) and resubmit it, or choose another approved template.

Messages are sent by the queue worker, so it must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Shopify stores

Orders from a Shopify store have their own messages and templates (`shopify_order_confirmation`, `shopify_order_fulfilled` and others) on **Commerce → Shopify store**. See [Shopify & Abandoned Carts](doc:admin/shopify).

## Related

:::cards
- [Orders & Checkout](doc:admin/orders-checkout) Change order statuses that trigger these messages.
- [Message Templates](doc:admin/message-templates) Write your own order templates.
- [Shopify & Abandoned Carts](doc:admin/shopify) Order updates for Shopify orders.
:::
