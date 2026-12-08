---
title: Payment Links, QR & Transactions
description: Connect Razorpay or Creem, create payment links and QR codes, send them on WhatsApp, and track, refresh, close and refund payments.
---

OmniConnect collects payments through **your own** payment gateway account, so the money goes straight to you. Two gateways are built in:

| Gateway | Best for | Currency |
|---|---|---|
| **Razorpay** | Indian businesses: UPI, cards, net banking; links and UPI QR codes | INR |
| **Creem** | International card payments with hosted checkout | USD or EUR |

Payments live under **Commerce → Payments** (`/commerce/payments`) with four pages: **Overview**, **Payment links**, **QR codes** and **Transactions**. A **Razorpay / Creem** tab switch on every page selects the gateway. The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles.

![Payment links](/docs/omniconnect/images/platform-payment-links.webp "Payment links for the selected gateway, with status, customer, amount and the actions menu")

## Connect a gateway

You can start from **Connectors → Integrations** (the **Razorpay** and **Creem** cards have **Connect Razorpay** / **Connect Creem**, which open the payments page) or go to **Commerce → Payments** directly.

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
Back in OmniConnect, enter **Key ID**, **Key secret** and **Webhook secret** and click **Connect Razorpay**. The card shows the account and **Connected** date.
:::

Use a `rzp_test_` key first to try everything without real money, then reconnect with the live key.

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

### Connect
Enter the **API key** and **Webhook secret** and click **Connect Creem**.
:::

The setup of both gateway accounts is covered in more detail in [Payments (Razorpay & Creem)](doc:providers/payments).

### Manage the connection

| Button | What it does |
|---|---|
| **Check connection** | Re-tests the saved keys against the gateway |
| **Disconnect** | Removes the keys. *Open payment links stop accepting payments.* |

Connecting a different account closes the requests that are still open on the old one.

## Overview

The **Overview** page shows the connection card, four figures for the selected gateway and the five latest requests:

| Figure | Meaning |
|---|---|
| **Collected** | Total paid |
| **Awaiting payment** | Total of open requests |
| **Paid requests** | Paid requests, *of n sent* |
| **Refunded** | Total refunded |

## Create a payment link or QR code

:::steps
### Open the page
Go to **Payment links** (links that open a secure checkout) or **QR codes** (codes customers scan to pay), with the right gateway tab selected.

### Fill in the request
Click **New payment link** or **New QR code**:

| Field | What it does |
|---|---|
| **Amount** | Required. Razorpay's minimum is ₹1. |
| **Currency** | Defaults to the gateway's currency |
| **What is it for?** | Required; shown to the customer, for example *Order #1042* |
| **Contact ID (optional)** | Set it to send the request in that contact's chat |
| **Expires** | When the request stops accepting payment |

### Create
Click **Create**. The request appears in the list with status `active`.

### Share it
For a link, use **Copy link** in the **Link** column, or **Send on WhatsApp** when a contact is set. For a QR code, click **Show** to open the QR, then **Download QR code** to print or share it.
:::

:::tip Requests from chats, bots and rules
You don't have to create every request by hand. Orders get their request from **Send payment request** ([Orders & Checkout](doc:admin/orders-checkout)), and the **Collect Payment on WhatsApp** and **Creem Payment** chatbot templates ask for the amount and send a QR or link inside the conversation ([Chatbots & Chatbot Builder](doc:admin/chatbots)).
:::

Requests expire after 30 minutes by default; the longest allowed expiry is 7 days.

### Request statuses

| Status | Meaning |
|---|---|
| `active` | Open; the customer can pay |
| `paid` | Paid |
| `expired` | The expiry time passed without payment |
| `cancelled` | Closed by you or by the gateway |

### Request actions

| Action | What it does |
|---|---|
| **Send on WhatsApp** | Sends the request in the contact's chat (only when a contact is set) |
| **Open checkout** | Opens the payment page in a new tab |
| **Refresh status** | Fetches the latest state from the gateway |
| **Close request** | After confirmation, stops the request: *The customer won't be able to pay with it any more.* |

Statuses update automatically from the gateway's webhooks. A background check also reconciles requests whose webhook did not arrive, and expires requests past their expiry time, so the scheduler must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Transactions

**Transactions** lists every payment collected through the connected account: payment ID and date, **Customer**, **Method** (for example UPI or card), **Amount** and **Status**. Search by payment ID or customer.

For captured payments, **Refund** returns the full amount to the customer after confirmation (*The full amount goes back to the customer.*). Refunds are processed by the gateway and cannot be undone. To refund only part of an order paid through Razorpay, use **Refund** on the order instead ([Orders & Checkout](doc:admin/orders-checkout#order-actions)); Creem refunds the full amount only.

## Security

- Gateway keys and webhook secrets are stored encrypted on the server and never shown again after saving.
- Every incoming webhook is verified against your webhook secret (`X-Razorpay-Signature` for Razorpay, `creem-signature` for Creem). Requests with a wrong signature are rejected.

## Related

:::cards
- [Payments (Razorpay & Creem)](doc:providers/payments) Set up the gateway accounts.
- [Orders & Checkout](doc:admin/orders-checkout) Payment requests for catalog orders.
- [Automation Rules](doc:admin/automation-rules) React when a payment is received.
:::
