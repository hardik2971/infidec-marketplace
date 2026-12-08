---
title: Orders & Checkout
description: Manage WhatsApp catalog orders: statuses, filters, CSV export, payment requests, refunds and cash on delivery, plus checkout settings and the in-chat address form.
---

When a customer sends a cart from your WhatsApp catalog, OmniConnect records it as an **order**, runs the **checkout** in the chat (payment method, delivery address, payment) and keeps the customer updated. You manage everything under **Commerce → Orders** (`/commerce/orders`) and **Commerce → Checkout** (`/commerce/checkout`).

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. You need a connected catalog first ([Catalog & Storefront](doc:admin/catalog-storefront)).

## The checkout in the chat

```text
Customer sends a cart ─► order recorded (pending, unpaid) ─► "Order placed" message
        │
        ▼
Pay online or Cash on Delivery?  (buttons in the chat)
        │
        ▼
Delivery address  (WhatsApp Flow form, chatbot or plain text)
        │
        ├─ Pay online ─► payment link or QR (Razorpay or Creem) ─► paid ─► "Payment received"
        └─ Cash on Delivery ─► COD confirmed ─► collected later
```

1. The customer browses your catalog in WhatsApp and sends a cart. OmniConnect stores it as an order with the products, quantities and total, and sends the **Order placed** message.
2. The customer chooses how to pay: online or Cash on Delivery (if you allow it).
3. If you ask for an address, the customer fills in the address form inside WhatsApp.
4. For online payment, OmniConnect sends a payment link or QR code from your connected gateway. When the customer pays, the order becomes **paid** and the customer gets a confirmation.

The messages sent at each step are set in [Order Automations](doc:admin/order-automations).

## Checkout settings

![Checkout settings](/docs/omniconnect/images/platform-commerce-checkout.webp "Commerce → Checkout: checkout settings and the address form card")

**Commerce → Checkout** (*How customers pay and share their address when they order in WhatsApp*) has a **Checkout settings** card:

| Setting | What it does |
|---|---|
| **Accept orders in WhatsApp** | Turns the in-chat checkout on or off |
| **Payment methods** | **Razorpay**, **Creem** and/or **Cash on delivery** |
| **Ask for a delivery address** | Collect the address before payment |
| **Currency** | The order currency, for example `INR` or `USD` |
| **Minimum order amount** | Smallest order you accept |
| **Shipping fee** | Fee added to orders |
| **Free shipping above** | Order value from which shipping is free |
| **Order confirmation message** | Text sent when an order is confirmed, for example *Thanks {{name}}! Your order {{order_number}} is confirmed.* |

Click **Save** on the card after changing it.

:::note Connect a gateway for online payments
Online payment needs Razorpay or Creem connected under **Commerce → Payments** ([Payment Links, QR & Transactions](doc:admin/payments)). Razorpay collects in INR.
:::

### Address form

The **Address form** card manages *a WhatsApp Flow that collects the delivery address inside the chat, so customers never leave WhatsApp.*

:::steps
### Create it
Click **Create address form**. OmniConnect builds a WhatsApp Flow named *Delivery address*, submits it to Meta and publishes it.

### Check the status
The card shows **Address form is ready** with its **Flow ID** and status. Checkout now uses it for every order.

### Recreate if needed
If the flow was removed on Meta or you changed WhatsApp accounts, click **Recreate form**.
:::

The address form needs a connected WhatsApp channel and a plan that includes WhatsApp Flows publishing ([WhatsApp Flows](doc:admin/whatsapp-flows)). Without a form, the address can also be collected by a chatbot or as a plain text reply.

## The orders list

![Orders](/docs/omniconnect/images/platform-commerce-orders.webp "Commerce → Orders: order number, customer, items, total, status and payment with the actions menu")

| Column | Shows |
|---|---|
| **Order** | Order number and date |
| **Customer** | Contact name and phone |
| **Items** | For example *2× T-shirt, 1× Cap* |
| **Total** | Order total in its currency |
| **Status** | Order status, changeable in place |
| **Payment** | Payment status and method (for example *Cod*) |

Use the search box (*Search orders or customers*) and the two filters (**All statuses**, **All payments**) to narrow the list. New orders appear as customers send carts.

### Order statuses

| Status | Meaning | Customer message |
|---|---|---|
| `pending` | Just received | **Order placed** |
| `processing` | Being prepared | **Order processing** |
| `completed` | Done or on its way | **Order completed** |
| `cancelled` | Called off | **Order cancelled** |

Change the status with the **Status** dropdown in the row. The matching customer message is sent if it is switched on in [Order Automations](doc:admin/order-automations).

### Payment statuses

| Status | Meaning |
|---|---|
| `unpaid` | No payment yet |
| `paid` | Paid online or COD collected |
| `refunded` | Refunded through the gateway |

## Order actions

The **⋯** menu on each order:

| Action | What it does |
|---|---|
| **Send payment request** | Creates (or reuses) a payment link or QR for the order total on the order's gateway and sends it to the customer in WhatsApp. Hidden for paid orders. |
| **Refresh payment status** | Asks the gateway for the latest state, for when a webhook was missed |
| **Mark COD collected** | After confirmation, marks a Cash on Delivery order as paid (*The order will be marked as paid.*) |
| **Refund** | For paid orders: opens *Refund order* with the **Refund amount** (the full total by default). **Issue refund** refunds through the gateway and sends the **Refund processed** message. |

:::warning Refund rules
- Only paid orders can be refunded, and only once in full.
- Razorpay supports partial refunds (change **Refund amount**). Creem refunds the full amount only.
- Cash on Delivery orders are refunded outside the gateway; the **Refund** action refuses them.
- A refund cannot be undone.
:::

## Export orders

Click **Export CSV** in the page header. The file `orders-YYYY-MM-DD.csv` contains the orders that match the current status and payment filters.

## Daily routine

1. Open **Commerce → Orders** and filter **All payments → Unpaid** to see who still has to pay. Use **Send payment request** to nudge them.
2. Move paid orders to **processing** when you start preparing them, and to **completed** when they ship. Customers get an update each time.
3. For COD orders, use **Mark COD collected** when the courier hands over the cash.
4. Export the day's orders for your accounts with **Export CSV**.

## Related

:::cards
- [Catalog & Storefront](doc:admin/catalog-storefront) Connect the catalog customers order from.
- [Payment Links, QR & Transactions](doc:admin/payments) Connect Razorpay or Creem and track payments.
- [Order Automations](doc:admin/order-automations) The messages sent at each order step.
- [WhatsApp Flows](doc:admin/whatsapp-flows) How the address form works.
:::
