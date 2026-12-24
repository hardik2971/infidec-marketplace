---
title: Orders & Checkout
description: See every order from WhatsApp, Shopify and WooCommerce in one list, manage WhatsApp catalog orders, add orders by hand, change statuses, send payment links or QR codes, refund, export CSV and set up the in-chat checkout.
---

When a customer sends a cart from your WhatsApp catalog, OmniConnect records it as an **order**, can run the **checkout** in the chat (payment method, delivery address, payment) and keeps the customer updated. You can also add orders taken by phone, in a chat or in person. You manage these under **Commerce → Orders** (`/commerce/orders`) and **Commerce → Checkout** (`/commerce/checkout`). **Commerce → All orders** (`/commerce/all-orders`) shows them together with the orders of a connected Shopify or WooCommerce store.

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. Catalog orders need a connected catalog ([Catalog & Storefront](doc:admin/catalog-storefront)); manual orders only need products in your product list.

## All orders

![All orders](/docs/omniconnect/images/platform-all-orders.webp "Commerce → All orders: WhatsApp, manual, Shopify and WooCommerce orders in one list")

**Commerce → All orders** puts *orders from WhatsApp, the ones you add yourself*, and the orders of a connected Shopify or WooCommerce store in one list, newest first. Each store keeps its own page too. The list is read-only: you manage an order on its own store's page.

| Column | Shows |
|---|---|
| **Order** | The order number and date placed |
| **Customer** | Name (or *Guest*, linked to the contact when there is one) and email or phone |
| **Store** | **WhatsApp and manual**, **Shopify** or **WooCommerce** |
| **Items** | How many items |
| **Total** | Order total in its currency |
| **Payment** | Paid, unpaid, refunded or voided, plus a **COD** badge for cash on delivery |
| **Fulfillment** | Unfulfilled, partly fulfilled or fulfilled, or cancelled |

Search by order, customer, phone or email (*Search order, customer, phone or email*). The filters are:

| Filter | Options |
|---|---|
| **All stores** | WhatsApp and manual, Shopify, WooCommerce |
| **Any status** | Open, Completed, Cancelled |
| **Any payment** | Paid, Not paid yet, Refunded, Voided |
| **Any fulfillment** | Unfulfilled, Partly fulfilled, Fulfilled |
| Dates | A date range, in whole days of your workspace's time zone |

Each store uses its own statuses, so the list maps them to these shared ones. For example, a WhatsApp order that is `pending` or `processing` is **Open**, and a `completed` one counts as fulfilled.

On a row:

- **Shopify** orders have an eye icon that opens the order details, and a truck icon (**Mark as fulfilled**) while items are left to ship. See [Shopify Store & Orders](doc:admin/shopify#order-details).
- **WhatsApp and manual** orders and **WooCommerce** orders have an arrow that opens their own page (**Commerce → Orders** or **Commerce → WooCommerce**).

With a Shopify store connected, **Sync Shopify orders** in the page header copies the store's orders from the last 60 days. If Shopify has not yet allowed reading orders, the button is **Reconnect Shopify** instead. To connect a WooCommerce store and see its orders, see [Integrations](doc:admin/integrations#woocommerce).

From the API, the list is `GET /api/v1/orders/all` with the filters `source` (`own`, `shopify`, `woocommerce`), `status`, `payment_status` (`paid`, `pending`, `refunded`, `voided`), `fulfillment_status`, `search`, `from_date` and `to_date`.

## The checkout in the chat

```text
Customer sends a cart ─► order recorded (pending, unpaid) ─► "Order received" message
        │
        ▼  (when automatic payment requests are on)
Pay online or Cash on Delivery?  (buttons in the chat)
        │
        ▼
Delivery address  (WhatsApp address form, chatbot or text reply)
        │
        ├─ Pay online ─► payment link or QR (Razorpay or Creem) ─► paid ─► "Payment received"
        └─ Cash on Delivery ─► COD confirmed ─► collected later
```

1. The customer browses your catalog in WhatsApp and sends a cart. OmniConnect stores it as an order with the products, quantities and total, and sends the **Order received** message.
2. If **Send the payment request automatically after an order** is on, the checkout continues in the chat. When both online payment and cash on delivery are allowed, the customer picks **Pay online** or **Cash on Delivery**.
3. If you ask for an address, the customer shares it with the method you chose (the WhatsApp address form, one of your chatbots or a text reply).
4. For online payment, OmniConnect sends a payment link or QR code from your connected gateway. When the customer pays, the order becomes **paid** and the customer gets a confirmation.

If the customer has a discount code saved in the chat, it is taken off the new order. A code typed later is applied only while the order is still pending and no payment method or payment request has been set ([Discount Codes](doc:admin/discounts)).

With the automatic request off, orders wait in **Commerce → Orders** and you send the payment request yourself from the order's menu. The messages sent at each step are set in [Order Automations](doc:admin/order-automations).

## Checkout settings

![Checkout settings](/docs/omniconnect/images/platform-commerce-checkout.webp "Commerce → Checkout: checkout settings and the address form card")

**Commerce → Checkout** (*How customers pay and share their address when they order in WhatsApp.*) has a **Checkout settings** card. At least one payment method always stays on.

| Setting | What it does |
|---|---|
| **Store currency** | The currency new products and orders use |
| **Accept online payments** | Customers can pay with a link or QR code |
| **Accept cash on delivery** | Customers can choose Cash on Delivery |
| **Collect online payments with** | **Razorpay** or **Creem** (shown when online payments are on) |
| **Send customers** | **A payment link** or **A payment QR code** |
| **Send the payment request automatically after an order** | Runs the in-chat checkout as soon as an order arrives |
| **Payment request expires after (hours)** | Leave empty to use the gateway's default |
| **Ask customers to confirm cash on delivery** | COD customers tap **Confirm order** or **Cancel** first |
| **Cash on delivery limit** | Orders above this amount must be paid online. Leave empty for no limit. |
| **Ask for a delivery address** | Collect the address before payment |
| **Collect the address with** | **The WhatsApp address form**, **One of my chatbots** (then pick the **Chatbot**) or **A text message reply** |

Click **Save changes** on the card after changing it.

:::note Connect a gateway for online payments
Online payment needs Razorpay or Creem connected under **Commerce → Payments** ([Payment Links, QR & Transactions](doc:admin/payments)). Razorpay collects in INR; Creem in the USD or EUR currency chosen when it was connected.
:::

### Address form

The **Address form** card manages *a WhatsApp Flow that collects the delivery address inside the chat, so customers never leave WhatsApp.*

:::steps
### Create it
Click **Create address form**. OmniConnect builds a WhatsApp Flow named *Delivery address*, submits it to Meta and publishes it.

### Check the status
The card shows *Delivery address form is live* with its **Flow ID**. Checkout now uses it for every order.

### Publish if needed
If the form exists but is not published yet, the card says it is *waiting to be published*. Click **Publish form**. Until then customers type their address.
:::

The address form needs a connected WhatsApp channel and a plan that includes WhatsApp Flows publishing ([WhatsApp Flows](doc:admin/whatsapp-flows)). Without a form, choose a chatbot or a text reply under **Collect the address with**.

## The orders list

![Orders](/docs/omniconnect/images/platform-commerce-orders.webp "Commerce → Orders: order number, customer, items, total, status and payment with the actions menu")

**Commerce → Orders** lists *orders placed from your WhatsApp catalog, plus the ones you add yourself.*

| Column | Shows |
|---|---|
| **Order** | Order reference (for example `#0A9BA072`) and date |
| **Customer** | Contact name and phone |
| **Items** | For example *2× T-shirt, 1× Cap* |
| **Total** | Order total in its currency |
| **Status** | Order status, changeable in place |
| **Payment** | Payment status, plus the method (*Online* or *Cash on delivery*) once known |

Use the search box (*Search by customer name or number*) and the two filters (**All statuses**, **All payments**) to narrow the list. Click a row to open the order: its status, payment, source (*WhatsApp catalog* or *Added manually*), items, shipping, discount code and amount (when one was used), total, address, notes and payment link.

### Order statuses

| Status | Meaning | Customer message |
|---|---|---|
| `pending` | Just received | **Order received** (when the order arrives) |
| `processing` | Being prepared | **Order processing** |
| `completed` | Done or on its way | **Order completed** |
| `cancelled` | Called off | **Order cancelled** |

Change the status with the **Status** dropdown in the row. The matching customer message is sent if it is switched on in [Order Automations](doc:admin/order-automations).

### Payment statuses

| Status | Meaning |
|---|---|
| `unpaid` | No payment yet |
| `paid` | Paid online, marked as paid in cash, or recorded as paid when added |
| `refunded` | Refunded through the gateway |

## Add an order by hand

Click **New order** in the page header (*Record an order taken by phone, in a chat or in person.*).

:::steps
### Pick the customer
In **Customer**, search for the contact by name or number and select it.

### Add the items
Under **Items**, choose a product and a quantity for each line; **Add item** adds another line. Only active products with a price are listed, and the sale price is used when one is set. All items in an order must use the same currency.

### Fill in the rest
Set **Shipping charge** (added to the total), **Status** (`pending` by default), **Payment** (**Not paid yet** or **Already paid**), **Payment method** (**Not decided**, **Online** or **Cash on delivery**), and optionally a **Discount code**, a **Shipping address** and **Notes** (visible to your team). A discount code is checked as you type: the form shows what it takes off, or why it can't be used ([Discount Codes](doc:admin/discounts)).

### Create
Switch on **Send the order confirmation on WhatsApp** if the customer should get the **Order received** message, check the subtotal and total, and click **Create order**.
:::

The order is saved with the source *Added manually*, and the stock of products that track stock goes down by the quantities ordered (never below zero). From the API, the same form is `POST /api/v1/orders`.

## Order actions

The **⋯** menu on each order:

| Action | What it does |
|---|---|
| **View details** | Opens the order |
| **Send payment link** / **Send payment QR code** | Creates (or reuses) a payment request for the order total on the gateway set in checkout settings and sends it to the customer in WhatsApp. Unpaid orders only. |
| **Check payment status** | Asks the gateway for the latest state, for when a webhook was missed. Unpaid orders only. |
| **Mark paid in cash** | After confirmation (*Use this when cash on delivery has been collected.*), marks the order as paid |
| **Refund** | For orders paid online: opens *Refund order*. With Razorpay, enter a **Refund amount** or leave it empty to refund the full amount; Creem refunds the full amount. **Issue refund** refunds through the gateway and sends the **Refund processed** message. |

:::warning Refund rules
- Only paid orders can be refunded, and an order can be refunded once.
- Cash on Delivery orders are refunded outside the gateway, so **Refund** is not offered for them.
- A refund cannot be undone.
:::

Payment requests are WhatsApp messages, so the customer must have messaged you in the last 24 hours to receive a QR code or a Creem link.

## Export orders

Click **Export CSV** in the page header. The file (`orders-<date>-<time>.csv`) contains the orders that match the current search, status and payment filters, including the discount code and amount of each order.

## Daily routine

1. Open **Commerce → Orders** and filter **All payments → Unpaid** to see who still has to pay. Use **Send payment link** to nudge them.
2. Add phone and walk-in orders with **New order** so everything is in one list.
3. Move paid orders to **processing** when you start preparing them, and to **completed** when they ship. Customers get an update each time, if that message is switched on.
4. For COD orders, use **Mark paid in cash** when the courier hands over the cash.
5. Export the day's orders for your accounts with **Export CSV**.

## Related

:::cards
- [Catalog & Storefront](doc:admin/catalog-storefront) Products, the WhatsApp catalog and your storefront links.
- [Payment Links, QR & Transactions](doc:admin/payments) Connect Razorpay or Creem and track payments.
- [Order Automations](doc:admin/order-automations) The messages sent at each order step.
- [WhatsApp Flows](doc:admin/whatsapp-flows) How the address form works.
- [Discount Codes](doc:admin/discounts) Promo codes for WhatsApp and manual orders.
- [Shopify Store & Orders](doc:admin/shopify) Shopify orders, details and fulfilment.
:::
