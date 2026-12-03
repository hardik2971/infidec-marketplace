---
title: Checkout & Fulfillment
description: The Online Store checkout settings (form fields, payments in checkout, terms and conditions, after-checkout options) and the fulfillment settings for pickup and delivery.
---

Two sections decide what happens when a customer requests a booking: **Checkout** (what they fill in and pay) and **Fulfillment** (pickup or delivery). Both are saved in the workspace (`settings.checkout`, `settings.fulfillment`) and the public parts are mirrored to `publicStores/<slug>`.

![Checkout settings](/docs/booqora/images/platform-store-checkout.webp "Checkout form fields, payments in checkout, terms and after-checkout settings")

## Checkout

**Online store → Checkout** (`/online-store/checkout`).

### Checkout form fields

A list of **Name**, **Email**, **Phone** and **Address**. Drag to reorder and switch **Required** on or off. Name and email are always required and cannot be switched off.

### Payments in checkout

A banner reminds you that online payments need a provider in **Settings → Payment providers** ([Payment Gateways](doc:admin/payment-gateways)). Choose one mode:

| Mode | Stored as | Amount the customer pays after requesting |
|---|---|---|
| **Charge the full amount** | `full` | The order total (minus anything already paid) |
| **Charge a down payment (%)** | `down` | The percentage you enter (default **25%**) of the total |
| **Only charge the security deposit** | `deposit` | The order's security deposit, as calculated by the server |
| **Do not show payment options** | `none` (default) | Nothing: request only, you collect payment later |

The amount is always recalculated on the server by `createPayment` from the order and this setting, so the browser cannot change it. The payment step is shown only when at least one provider is available and the amount is at least 1. See [Online Store Payments](doc:store/payments).

Two text fields go with this section (up to 500 characters each): **Terms for amounts due later** and **Security deposit explanation**.

### Terms and conditions

| Setting | Effect in the store |
|---|---|
| **Require customers to accept terms** | A checkbox must be ticked before **Request booking** works ("Please accept the terms to continue.") |
| **Checkbox label** | Default "I accept the Terms and conditions" |
| **Terms text** | Shown in a scrollable box behind a **Read terms** / **Hide terms** link |

### After checkout

- **Back to website URL**, e.g. `https://yourwebsite.com`.
- **Order confirmation message**.

:::warning Fields that are stored only
The public store applies the **payment mode** and the **terms** settings. The form-field order and required switches, the two payment text fields, the back-to-website URL and the confirmation message are saved but not yet used by the store. The checkout form always asks for name, phone and email (all required), and the address only for delivery. The success screen always shows "Booking request received" and a **Continue browsing** button.
:::

## Fulfillment

**Online store → Fulfillment** (`/online-store/fulfillment`).

| Section | Settings |
|---|---|
| **Default fulfillment method** | **Pickup** (customers collect from your location) or **Delivery** (you deliver). Pre-selected in checkout; customers can still choose the other |
| **Pickup** | **Default pickup location**, chosen from locations with Pickup on. With none you see "No pickup locations yet." and a **Manage locations** link ([Locations](doc:admin/taxes-locations#locations)) |
| **Delivery** | **Delivery countries** (starts with your General country), *Require delivery address when selecting a rental period*, **Delivery fee** and **Free delivery over** |

In the store, the checkout offers **Pickup** and **Delivery** buttons with the default pre-selected. Choosing **Delivery** shows the address fields: **Address** and **City** (required), **State / region**, **Postal code** and **Country**. The chosen method and address are saved on the order (`fulfillment`, `deliveryAddress`).

The `onlineOrder` Cloud Function applies these settings when it prices and saves the booking:

| Setting | Effect on the online booking |
|---|---|
| **Default fulfillment method** | Pre-selected in the checkout |
| **Delivery fee** | Added as a line called **Delivery** (no tax) when the customer chooses delivery |
| **Free delivery over** | No delivery fee when the products in the cart add up to at least this amount |
| **Default pickup location** | Saved as the order's `locationId`. With none set, the workspace's default location (or the first one) is used |

:::note Settings that are stored only
**Delivery countries** and *Require delivery address when selecting a rental period* are saved for your team but not checked by the store or the server.
:::

## What the customer sees

The **Request booking** dialog contains, in order:

1. The rental period.
2. The **order summary** calculated on the server by `onlineOrder`: each line with its total, then **Subtotal**, **Discount** (with the coupon code), **Tax** (or **Includes tax** when prices include tax), **Total** and **Security deposit (refundable)**. Amounts are shown only if the store shows prices. A line that is not available for the dates is marked "Not available for these dates" or "Only N available for these dates", with a **Remove** or **Use N** button.
3. **Your details**: Full name, Phone, Email. A **Sign in for faster checkout** link, or "Booking as <email>" for a signed-in customer ([Customer Accounts](doc:store/customer-accounts)).
4. **Fulfillment**: Pickup or Delivery, with address fields for delivery.
5. **Coupon code** with **Apply** / **Remove**. A valid code shows "Coupon <CODE> applied"; otherwise the reason is shown, for example "This coupon has expired" or "You have already used this coupon".
6. **Notes** ("Anything we should know?"). The note is saved on the order and added to the order's notes.
7. The terms checkbox, if required.
8. The **Total** (labelled **Total incl. tax** when tax is added on top) and the **Request booking** button. The button is disabled while the summary is loading or while any item is unavailable.

The summary is recalculated when the coupon changes, when the customer switches between pickup and delivery, and when the e-mail address belongs to an existing customer (their discount and deposit setting apply).

### Coupons in the store

The server validates the code the same way as the order editor ([Coupons](doc:admin/coupons)): active, start and end dates, usage limit, minimum spend and eligible products or collections. It also enforces **Limit to one redemption per customer** for a known customer: if the same customer already has an order with this code that is not canceled, the code is refused. A coupon set not to stack with customer discounts removes the customer's discount. Each placed booking with a coupon increases the coupon's `uses`.

After submitting, the success screen shows the order number and the payment card appears if a payment mode is set. Walk through it in [The Booking Flow](doc:store/booking-flow).

**Next:** [The Booking Flow →](doc:store/booking-flow)
