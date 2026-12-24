---
title: Discount Codes
description: Create promo codes, send them in a chat, let customers type them in WhatsApp, use them on manual orders, and copy them to a connected WooCommerce or Shopify store.
---

**Discount codes** are promo codes for your orders. A customer can type a code in the WhatsApp chat, or your team can send one from the inbox. The code then comes off the customer's WhatsApp order by itself. You can also enter a code on an order you add by hand. When a WooCommerce or Shopify store is connected, each code is also added to that store, so it works at the store's checkout too.

The page is **Commerce → Discounts** (`/commerce/discounts`).

![Discount codes](/docs/omniconnect/images/platform-discounts.webp "Commerce → Discounts: codes with their rules, uses, end date and status")

## Who can use it

| Action | Roles |
|---|---|
| Open **Commerce → Discounts** | **Owner**, **Administrator**, **Automation manager** (the Commerce module) |
| Create a code, turn it on or off, delete it | Owner, Administrator, Automation manager, **Broadcast manager**, **Operator** |
| Send a code in a chat | Everyone who can reply in that chat |

Operators and broadcast managers do not see the Commerce pages. They create and send codes from a chat in the [Team Inbox](doc:admin/team-inbox).

## Create a code

:::steps
### Open the form
Click **New code** on **Commerce → Discounts**.

### Choose the value
Pick the **Type**: **Percentage**, or **Fixed amount** in your store currency. Enter **Percent off** (the quick buttons offer 5%, 10%, 15%, 20%, 25% and 30%) or **Amount off**. A percentage can be at most 100%.

### Name the code
Type a **Code**, for example `SUMMER10`, or leave it empty and OmniConnect makes one like `SAVE10-7KQ2`. A code has 4 to 32 letters, numbers or dashes and is saved in capitals.

### Set the limits
| Field | What it does |
|---|---|
| **Valid for** | **24 hours**, **3 days**, **7 days** (the default), **30 days** or **No end date** |
| **Smallest order** | Optional. The code only works when the items cost at least this much. |
| **Total uses** | Optional. How many orders can use the code. Leave empty for no limit. |
| **Each customer can use it once** | On by default. Turn it off to let a customer use it again. |

### Create
Click **Create code**.
:::

:::warning The value is fixed
You can't change a code's value after you create it, because customers may already have it. To offer something else, turn the code off and make a new one.
:::

Some words can't be codes because customers type them for other reasons: `STOP`, `START`, `HELP`, `HELLO`, `MENU`, `ORDER`, `CANCEL`, `CONFIRM`, `AGENT` and `UNSUBSCRIBE`. Each code must be unique in the workspace.

## The codes list

| Column | Shows |
|---|---|
| **Code** | The code (click it to copy) and what it takes off, for example *10% off* |
| **Rules** | The smallest order, and *Once per customer* or *Any number of times per customer* |
| **Used** | How many orders used it, and the limit if one is set (*12 of 100*) |
| **Ends** | The end date, or *No end date* |
| **Status** | **Active**, **Expired** or **Off**, plus where else the code lives (see below) |

Use the search box (*Search codes*) and the **All codes** / **Active** / **Ended** filter. The **⋯** menu on each row has **Copy code**, **Turn off** (or **Turn on**) and **Delete**.

**Used** counts orders in OmniConnect (WhatsApp orders and orders you add yourself) that are not cancelled. Deleting a code means customers who have it can't use it any more. Orders that already used it keep their discount.

## How customers use a code

Codes work in **WhatsApp** chats.

1. **The customer types the code** as their whole message, for example `SUMMER10`.
2. If they placed an order in that chat in the last 24 hours that is still waiting (pending, unpaid, no payment method chosen and no payment request sent yet), the code is taken off that order. The customer gets a reply such as *✅ SUMMER10 applied to your order #0A9BA072. You save ₹100.00. New total: ₹900.00.*
3. Otherwise the code is saved in the chat and taken off the customer's **next** WhatsApp order: *✅ SUMMER10 is saved (10% off). We'll take it off your next order here.*
4. If the code can't be used, the customer is told why, for example that it has expired, has been used up, was already used once, needs a bigger order, or only works on orders in another currency.

A code that needs a bigger order stays saved for the next order. The discount comes off the items only, never more than they cost. Shipping is not discounted.

## Send a code from a chat

:::steps
### Open the share menu
In an open conversation, click the share button in the composer (the one for templates, products, discounts and forms) and choose **Discount code**.

### Pick or create a code
**Send a discount code** lists your active codes. Pick one, or click **New code** to make one on the spot (a short form without the limits).

### Add a note
Optionally type a **Note**. It is sent above the code, for example *A little thank you*.

### Send
Click **Send code**. Or click **Put in reply** to add the text to your reply and edit it before sending.
:::

The message says what the code takes off, the smallest order and the end date. In a WhatsApp chat with a connected catalog it adds *Order here in WhatsApp and we'll take it off for you.*, and the code is saved for the customer's next order. If the code is in your WooCommerce store, the message also says *Use it at checkout on* followed by your store address.

## Codes on manual orders

When you add an order on **Commerce → Orders** with **New order**, type the code in **Discount code**. The form checks it straight away and shows what it takes off, or why it can't be used. See [Orders & Checkout](doc:admin/orders-checkout#add-an-order-by-hand). The order details and the CSV export show the code and the discount.

## Codes in WooCommerce and Shopify

When a store is connected, every new code is also created there as a coupon or discount. Turning the code on or off, and deleting it, is copied to the store too.

| Badge | Meaning |
|---|---|
| **In WooCommerce** / **In Shopify** | The code exists in the store and works at its checkout |
| **Not in WooCommerce** / **Not in Shopify** | The code could not be added. Hover over the badge for the reason. |

- A **fixed amount** code is only copied to a store that sells in the same currency. Otherwise it works on WhatsApp orders only.
- **Shopify** needs the discounts permission. If the store was connected without it, the form says *To add codes to your Shopify store too, reconnect it once and allow discounts.* Reconnect the store on **Commerce → Shopify store** ([Shopify Store & Orders](doc:admin/shopify)).
- If a store refuses to delete the code, OmniConnect keeps it too and says *The code is still in your … store, so it was not deleted.* Try again later.
- **Used** counts OmniConnect orders only. Redemptions at the store's own checkout are counted by the store.

To connect a WooCommerce store, see [Integrations](doc:admin/integrations#woocommerce).

## For developers

| Endpoint | What it does |
|---|---|
| `GET /api/v1/discount-codes` | List codes (`state=active` or `ended`, `search`) |
| `POST /api/v1/discount-codes` | Create a code (`type` `percent` or `fixed`, `value`, optional `code`, `currency`, `valid_days`, `expires_at`, `min_order_amount`, `max_uses`, `once_per_customer`) |
| `PATCH /api/v1/discount-codes/{id}` | Turn a code on or off (`is_active`) |
| `DELETE /api/v1/discount-codes/{id}` | Delete a code |
| `GET /api/v1/discount-codes/check` | What a code takes off an order (`code`, `subtotal`, optional `currency`, `contact_id`) |
| `POST /api/v1/conversations/{id}/send-discount` | Send a code in a chat (`discount_code_id`, optional `note`) |

## Related

:::cards
- [Orders & Checkout](doc:admin/orders-checkout) WhatsApp orders and orders you add yourself.
- [Team Inbox](doc:admin/team-inbox) Send codes, products and forms from a chat.
- [Shopify Store & Orders](doc:admin/shopify) Allow discounts when you connect Shopify.
- [Integrations](doc:admin/integrations#woocommerce) Connect a WooCommerce store.
:::
