---
title: Abandoned Carts & Cart Recovery
description: See the shoppers who left your Shopify checkout, send them a WhatsApp reminder with a link back to their cart, and track what the reminders recovered.
---

When a shopper starts checkout in your **Shopify** store and leaves without paying, OmniConnect can send them a **WhatsApp reminder** with a link back to their cart. **Commerce → Abandoned carts** (`/commerce/abandoned-carts`) shows every checkout left unfinished, the reminder sent for it and whether the shopper came back.

![Abandoned carts](/docs/omniconnect/images/platform-abandoned-carts.webp "Commerce → Abandoned carts: totals, the cart recovery message and the list of carts")

## Before you start

- **A connected Shopify store.** Abandoned carts come from Shopify. Without a store the page shows the **Shopify store** card to connect one ([Shopify Store & Orders](doc:admin/shopify#connect-your-store)).
- **Shopify automations turned on.** Cart recovery is part of the Shopify automations add-on ([Shopify automations](doc:admin/shopify#shopify-automations-add-on)).
- **An approved reminder template.** The reminder uses the built-in `shopify_abandoned_cart` template, created with **Create missing templates** on **Commerce → Shopify store**. Reminders go out once Meta approves it.
- **A connected WhatsApp channel** ([WhatsApp Channel](doc:admin/channel)).

The Commerce module opens for the **Owner**, **Administrator** and **Automation manager** roles. Only the Owner and Administrator can change the cart recovery settings. Others see *Only administrators can change cart recovery.*

## Turn on cart recovery

:::steps
### Open the page
Go to **Commerce → Abandoned carts**.

### Switch it on
In the **Cart recovery message** card (*A WhatsApp reminder with a link back to the shopper's cart.*), turn on **Send a reminder to shoppers who leave checkout**.

### Set the delay
In **Send it after (minutes)**, enter how long to wait before the reminder: between 5 and 1,440 minutes (24 hours). The default is 60.

### Save
Click **Save** (*Cart recovery saved*).
:::

The card also shows the reminder template's status. It tells you when something is missing:

| Notice | What to do |
|---|---|
| *Cart recovery needs Shopify automations.* | Click **Turn them on** and approve the add-on in Shopify |
| *The reminder template (…) is pending. Reminders go out once Meta approves it.* | Wait for approval, or click **Manage templates** to create or check it |

The **Abandoned cart reminder** switch in the **Store messages** card on **Commerce → Shopify store** is the same setting. You can also choose your own approved template for it there.

## How recovery works

1. A shopper enters a phone number at checkout and leaves without paying. Shopify tells OmniConnect.
2. OmniConnect waits for the delay you set.
3. If the checkout has not turned into an order by then, it sends the reminder on WhatsApp with a link back to the checkout.
4. If the shopper completes the order before the reminder is due, no reminder is sent and the cart shows `completed`.

Checkouts without a usable phone number are skipped.

### Use a chatbot instead of the template

If you have an active chatbot whose trigger is **An abandoned cart**, OmniConnect starts that chatbot instead of sending the reminder template. Its first step must be a template, and `{{recovery_url}}`, `{{order_total}}` and `{{customer_name}}` are filled in. This lets you follow up with buttons, questions or a hand-over to your team. The chatbot is not started when the chat is assigned to a team member or another chatbot is already running; the reminder template is sent then. See [Chatbots & Chatbot Builder](doc:admin/chatbots).

:::warning Consent
A cart reminder is a marketing message. Only shoppers who gave marketing consent in Shopify receive it. Shoppers who unsubscribed in Shopify, and contacts who opted out of campaigns in OmniConnect, are skipped.
:::

## Totals

Four figures sit at the top of the page:

| Figure | Meaning |
|---|---|
| **Abandoned carts** | All checkouts left unfinished |
| **Waiting for a reminder** | Carts whose reminder is still due |
| **Recovered** | Carts with the status `recovered`: their reminder (or chatbot) went out |
| **Recovered revenue** | The cart value of those carts, in the store currency |

:::note What "recovered" means here
A cart is marked `recovered` as soon as its WhatsApp reminder is sent. It does not check whether the shopper then paid. To see real sales, compare with **Commerce → Shopify orders**.
:::

## The carts list

| Column | Shows |
|---|---|
| **Shopper** | Name (or *Guest*) and phone or email |
| **Cart value** | The checkout total |
| **Reminder** | *Sent …* with the time, *Due …* with the date, or *Not sent* |
| **Outcome** | The cart's status (see below) |
| **Abandoned** | When the checkout was left |

**Cart** opens the shopper's checkout link in a new tab. Search by name, phone or email (*Search shoppers by name, phone or email*), or filter by status with **All carts**.

| Status | Meaning |
|---|---|
| `pending` | Waiting for the reminder |
| `processing` | The reminder is being sent |
| `recovered` | The reminder (or chatbot) was sent |
| `completed` | The shopper placed the order before the reminder was due |
| `cancelled` | No reminder was sent: cart recovery or Shopify automations were off, the store was disconnected, the shopper had no usable phone number, had not given marketing consent, or had opted out |
| `failed` | The reminder could not be sent, for example because the template is not approved |

Shopify customer data, including abandoned carts, is kept for 365 days.

## Reports

**Analytics → Cart recovery** shows the same figures over time, and dashboard viewers can open it too. See [Analytics & Reports](doc:admin/analytics). The **Shopify orders** page also shows **Carts recovered** (*of n abandoned*).

## Related

:::cards
- [Shopify Store & Orders](doc:admin/shopify) Connect the store, turn on Shopify automations and choose the store messages.
- [Analytics & Reports](doc:admin/analytics) Cart recovery over time.
- [Message Templates](doc:admin/message-templates) Write your own reminder template.
- [Discount Codes](doc:admin/discounts) Codes that also work at your Shopify checkout.
:::
