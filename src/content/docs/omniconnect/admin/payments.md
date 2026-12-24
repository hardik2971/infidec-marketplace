---
title: Payment Links, QR & Transactions
description: Connect Razorpay or Creem, create payment links and QR codes, send them in WhatsApp chats, track and cancel requests, refund payments and show buyers a receipt page.
---

OmniConnect collects payments through **your own** payment gateway account, so the money goes straight to you. Two gateways are built in:

| Gateway | Best for | Currency |
|---|---|---|
| **Razorpay** | Indian businesses: UPI, cards, net banking; links and UPI QR codes | INR |
| **Creem** | International card payments with hosted checkout | USD or EUR (chosen when you connect) |

Payments live under **Commerce → Payments** (`/commerce/payments`) with four pages: **Overview**, **Payment links**, **QR codes** and **Transactions**. A **Razorpay / Creem** tab switch on every page selects the gateway. The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles.

![Payment links](/docs/omniconnect/images/platform-payment-links.webp "Payment links for the selected gateway, with status, customer, amount and the actions menu")

## Connect a gateway

You can start from **Connectors → Integrations** (the **Razorpay** and **Creem** cards have **Connect Razorpay** / **Connect Creem**, which open the payments page) or go to **Commerce → Payments** directly. The connection card is on the **Overview** page.

![Integrations](/docs/omniconnect/images/platform-connectors.webp "Connectors → Integrations with the Razorpay and Creem cards")

### Razorpay

:::steps
### Get your API keys
In the Razorpay Dashboard, open **Account & Settings → API Keys** and generate a key. Copy the **Key ID** (starts with `rzp_test_` or `rzp_live_`) and the **Key secret**.

### Create the webhook in Razorpay
In **Commerce → Payments** with the **Razorpay** tab selected, the **Razorpay connection** card shows the **Webhook URL** with a copy button:

```text
https://api.yourdomain.com/api/v1/connectors/razorpay/webhook
```

In the Razorpay Dashboard, add a webhook with this URL, choose a **secret**, and subscribe to these events: `qr_code.credited`, `qr_code.closed`, `payment_link.paid`, `payment_link.expired`, `payment_link.cancelled`.

### Connect
Back in OmniConnect, enter **Key ID**, **Key secret** and **Webhook secret** and click **Connect Razorpay**. The card shows the masked key, the mode and the **Connected** date.
:::

Use a `rzp_test_` key first to try everything without real money, then reconnect with the live key. If QR codes are not enabled on the Razorpay account, the card says so; payment links still work.

### Creem

:::steps
### Get your API key
In the Creem dashboard, create an API key (it starts with `creem_` or `creem_test_`).

### Create the webhook in Creem
Select the **Creem** tab. Copy the **Webhook URL** from the **Creem connection** card:

```text
https://api.yourdomain.com/api/v1/connectors/creem/webhook
```

Add it as a webhook in Creem for the events `checkout.completed`, `refund.created` and `dispute.created`, and copy its signing secret.

### Fill in the form
| Field | What it does |
|---|---|
| **API key** | Your Creem key |
| **Webhook secret** | The signing secret from Creem |
| **Currency** | **USD** or **EUR**: the currency every request on this account uses |
| **Tax** | **Prices include tax** (the customer pays exactly the amount you request) or **Tax is added on top** (Creem adds the customer's sales tax at checkout) |
| **What you sell** | Required; pick one or more: **Digital goods or services**, **Software (SaaS)**, **E-books**. Creem uses it to apply the right tax. |

### Connect
Click **Connect Creem**. The card shows the account, the date and *collects in USD* (or EUR).
:::

The setup of both gateway accounts is covered in more detail in [Payments (Razorpay & Creem)](doc:providers/payments).

### Manage the connection

| Button | What it does |
|---|---|
| **Check connection** | Re-tests the saved keys against the gateway |
| **Disconnect** | Removes the keys. *Open payment links and QR codes stop accepting payments.* |

Connecting a different account closes the requests that are still open on the old one. If a webhook delivery failed, the card shows the last problem.

Razorpay and Creem each count as one connected app towards your plan's integration limit. On a plan with a limit, connecting a new one when the limit is used up is refused with `PLAN_LIMIT_REACHED` ([Billing, Plans & Limits](doc:admin/billing)).

## Overview

The **Overview** page shows the connection card, four figures for the selected gateway and the **Latest payment requests**:

| Figure | Meaning |
|---|---|
| **Collected today** | Total paid today |
| **Collected, last 30 days** | Total paid in the last 30 days |
| **Payments, last 30 days** | Number of payments in the last 30 days |
| **Open links and QR codes** | Requests still open, split into links and QR codes |

## Create a payment link or QR code

:::steps
### Open the page
Go to **Payment links** (*links you send in a chat that open a secure checkout*) or **QR codes** (*QR codes customers scan to pay, sent in the chat or printed*), with the right gateway tab selected.

### Fill in the request
Click **New payment link** or **New QR code**:

| Field | What it does |
|---|---|
| **Who can pay** | QR codes only: **One payment (closes once paid)** or **Many payments (a reusable QR code)** |
| **Amount** | In the gateway's currency; at least 1. A reusable QR code can leave it empty so the customer enters the amount. |
| **Expires** | **Default** (30 minutes), **1 hour**, **1 day** or **7 days** |
| **What is it for?** | Required; shown to the customer, for example *Order #1042* |
| **Type of sale** | Creem only, when you sell more than one kind of product |
| **Customer (optional)** | Pick a contact to send the request in their WhatsApp chat |
| **Send it in … WhatsApp chat now** | Shown once a customer is picked; on by default, with an optional **Message** |

### Create
Click **Create** (or **Create and send** when it goes straight to the chat). The request appears in the list with status `active`.

### Share it
For a link, use **Copy link** in the **Link** column. For a QR code, click **Show** to open the QR, then **Download QR code** to print or share it.
:::

:::tip Requests from chats, bots and rules
You don't have to create every request by hand. Orders get their request from **Send payment link** or **Send payment QR code** ([Orders & Checkout](doc:admin/orders-checkout)), automation rules have **Send a Razorpay payment request** and **Send a Creem payment request** actions, and the **Collect Payment on WhatsApp** and **Creem Payment** chatbot templates ask for the amount and send a QR or link inside the conversation ([Chatbots & Chatbot Builder](doc:admin/chatbots)). The payment steps in the chatbot builder are not part of every plan ([Billing, Plans & Limits](doc:admin/billing)).
:::

### Send a request in a chat

Use **Send on WhatsApp** in a request's menu (open requests only). If the request already has a customer, it goes to that contact's latest chat that you have access to; otherwise pick the **Customer** first. Add an optional **Message** and click **Send**. WhatsApp delivers it only if the customer messaged you in the last 24 hours.

From the API, `POST /api/v1/payments/{razorpay|creem}/requests/{id}/send` takes either a `contact_id` (the contact's latest chat) or a `conversation_id` (a specific chat), plus an optional `message`.

### Request statuses

| Status | Meaning |
|---|---|
| `active` | Open; the customer can pay |
| `paid` | Paid |
| `expired` | The expiry time passed without payment |
| `cancelled` | Cancelled by you or closed by the gateway |

Filter the list with **All statuses** or use the search box.

### Request actions

| Action | What it does |
|---|---|
| **Send on WhatsApp** | Sends the request in a chat (see above) |
| **Open checkout** | Opens the payment page in a new tab |
| **Refresh status** | Fetches the latest state from the gateway |
| **Cancel request** | After confirmation, stops the request: *The customer won't be able to pay with it any more.* |

Statuses update automatically from the gateway's webhooks. A background check also reconciles requests whose webhook did not arrive, and expires requests past their expiry time, so the scheduler must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## The buyer's receipt page

After paying a **Razorpay payment link** or a **Creem checkout**, the buyer is sent to the platform's public page `/pay/complete`. It needs no sign-in and reads the result from OmniConnect's own records, which the verified webhook updates, not from what the redirect claims:

| Shown | When |
|---|---|
| **Payment received** | The payment is recorded, with the amount, the seller and the date paid |
| **Confirming your payment** | The gateway has not confirmed it yet. The page keeps checking; the buyer can close it and the seller confirms on WhatsApp. |
| **Payment not completed** | The request expired or was cancelled, so no payment was recorded |

The page uses the public endpoints `GET /api/v1/connectors/razorpay/requests/{id}/public-status` and `GET /api/v1/connectors/creem/requests/{id}/public-status`, which return only what the buyer already saw at checkout. QR code payments have no redirect, so there is no receipt page for them.

## Transactions

**Transactions** lists every payment collected through the connected account: **Payment** (ID and date), **For** (the request description), **Customer**, **Method** (for example UPI or card), **Amount** and **Status** (`captured`, `partially_refunded`, `refunded` or `disputed`). Search by payment ID, payer or customer, or filter by status.

For captured payments, **Refund** returns the money to the customer after confirmation (*The remaining amount goes back to the customer's original payment method.*). With Razorpay, a partly refunded payment can be refunded again for the rest. Refunds are processed by the gateway and cannot be undone. To refund only part of an order paid through Razorpay, use **Refund** on the order instead ([Orders & Checkout](doc:admin/orders-checkout#order-actions)); Creem refunds the full amount only.

## Security

- Gateway keys and webhook secrets are stored encrypted on the server and never shown again after saving.
- Every incoming webhook is verified against your webhook secret (`X-Razorpay-Signature` for Razorpay, `creem-signature` for Creem). Requests with a wrong signature are rejected.
- The Creem return redirect is verified with your API key before a payment is recorded from it.

## Related

:::cards
- [Payments (Razorpay & Creem)](doc:providers/payments) Set up the gateway accounts.
- [Orders & Checkout](doc:admin/orders-checkout) Payment requests for catalog and manual orders.
- [Automation Rules](doc:admin/automation-rules) React when a payment is received.
:::
