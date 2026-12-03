---
title: The Booking Flow
description: What a customer sees in the Online Store, from choosing rental dates and adding products to the cart to sending a booking request, how the onlineOrder function prices and checks the booking on the server, and what Booqora does with it afterwards.
---

This page follows a customer through the Online Store at `/s/<workspace-slug>` and then shows what lands in the Rental Platform. The code is in `lib/features/storefront/` (`storefront_page.dart`, `storefront_cart.dart`, `storefront_data.dart`, `storefront_account.dart`). The booking itself is priced and saved by the `onlineOrder` Cloud Function ([Cloud Functions Reference](doc:api/cloud-functions)).

## 1. The store home

![Store home](/docs/booqora/images/store-home.webp "Header with logo, search and cart; hero with the date pickers; collection chips and the product grid")

- **Header**: your logo (or a monogram of the name), the store name, a **Search products** box, a **Sign in** button (or the customer's initial with **My orders** and **Sign out** once signed in, see [Customer Accounts](doc:store/customer-accounts)) and the **Cart** button with a count.
- **Announcement bar**, if you set one.
- **Hero**: the hero title (default "Rent from <name>") and subtitle in your brand colour, with two date-and-time pickers: **Rent from** and **Rent until**.
- **Collections**: chips to filter products by collection, next to the item count.
- **Product cards**: image, name, short excerpt and the price for the chosen period.
- **Footer**: contact details, © year and name, and "Powered by Booqora".

The browser tab shows the SEO title ([SEO & Sharing](doc:store/seo)). The default period is tomorrow 09:00 to the day after at 09:00.

### Rules for the rental period

| Situation | What the store does |
|---|---|
| Pickup date before today | Cannot be picked |
| Pickup time already passed | Moved to the next quarter hour, with the notice "Pickup can't be in the past — moved to …" |
| Return date before the pickup day | Cannot be picked |
| Return not after the pickup | The change is refused with "The return must be after the pickup (…)." |
| The page stayed open and the pickup time passed | "The pickup time has passed. Please choose a new pickup time." Checkout is blocked until a new time is chosen |

The server checks the same rules again: a pickup more than 5 minutes in the past or a return that is not after the pickup is rejected.

## 2. Prices

The prices on the product cards, the product page and in the cart are worked out in the browser with the same engine as the back office (`Pricing.unitPrice` in `lib/data/pricing.dart`), based on each product's pricing method and the chosen period. The final booking is priced again on the server at checkout (section 5).

| Product setup | Label |
|---|---|
| Flat price per hour, day, week or month | e.g. `₹500 / day`, multiplied by the number of periods |
| Fixed price, sale item or service | One price |
| Pricing structure | `From ₹…` |
| Charging off | `Free` |
| Store has **Show prices** off | "Price on request" |

See [Pricing & Deposits](doc:admin/pricing).

## 3. The product page

Clicking a product opens `/s/<slug>/p/<product-slug>`. The product's slug (set on its **Online store** tab) is used when it has one, otherwise the product ID. Links that use the product ID keep working.

![Product page](/docs/booqora/images/store-product.webp "Images, price for the period, deposit, quantity and Add to cart")

- Images, name and price for the selected period.
- "Refundable security deposit ₹…" when the product has a deposit and prices are shown.
- A quantity stepper and **Add to cart · ₹…**.
- **Description** and, if cross-sell is on, the recommended products ([Website & Branding](doc:store/website#cross-sell)).
- **All products** to go back.

After **Add to cart**, the store either shows "<product> added to cart" with a **View cart** link, or opens the cart straight away, depending on the *After "Add to cart"* preference.

## 4. The cart

The cart slides in from the right:

- The **Rental period**.
- Each product with image, name, "₹… each", a quantity stepper, the line total and a delete button.
- **Subtotal**, **Security deposit** (if any) and "Tax, discounts and coupons are shown at checkout". In a quote-only store: "Pricing will be confirmed with your booking."
- The **Checkout** button.

The cart and dates are saved in the browser's `localStorage` (key `booqora_cart_<slug>`), so they survive a page reload. Saved dates in the past are ignored.

## 5. Checkout and the server quote

**Checkout** opens the **Request booking** dialog ([Checkout & Fulfillment](doc:store/checkout)). As soon as it opens, the store asks the `onlineOrder` Cloud Function for a **quote** (`mode: 'quote'`). The server reads the products, tax profiles, coupons, the customer and the current orders and downtime, and returns:

- each line with its unit price, total and tax rate;
- the **Subtotal**, **Discount** (customer discount plus coupon), **Tax**, **Total** and **Security deposit (refundable)**;
- any items that are **not available** for the chosen dates.

The quote is refreshed when the customer applies or removes a coupon, switches between pickup and delivery (a delivery fee may apply), or types an e-mail address that belongs to an existing customer (their own discount and deposit setting then apply).

:::steps
### The customer fills in the form
Name, phone and e-mail (filled in automatically for a signed-in customer), pickup or delivery, an optional **Coupon code**, **Notes** and the terms checkbox if required.

### Unavailable items block the booking
A line that cannot be supplied shows "Not available for these dates" with a **Remove** button, or "Only N available for these dates" with a **Use N** button. **Request booking** stays disabled until every line is available.

### The booking is placed on the server
**Request booking** first starts an anonymous Firebase session if nobody is signed in on the store's main Firebase app (it is used later to pay). It then calls `onlineOrder` with `mode: 'place'`. The function prices the cart again, checks availability again and, in one transaction, assigns the next **order number**, saves the customer (or creates one), saves the order and counts the coupon use. If someone else booked the last units in the meantime, the customer sees "Some items were just booked by someone else. Please review your cart." and the quote is refreshed.

### The success screen
"Booking request received" with the **Order #** badge, "Thanks <first name>! We'll confirm by email at <email>.", the period, the method, the items, the subtotal, discount, tax, total, the refundable security deposit and the customer's note, and **Continue browsing**. The cart is emptied.

### Payment is offered
If the checkout has a payment mode and a provider is available, a **Pay now** card appears under the summary ([Online Store Payments](doc:store/payments)). Customers can also pay later.
:::

### What the server saves

| Where | What |
|---|---|
| `orders/<id>` | `number` (next value of `counters.order`), `source: 'online'`, `status: 'draft'`, `paymentStatus`, `customerId`, name, e-mail and phone, `fulfillment`, `deliveryAddress`, `locationId` (the pickup location from **Online store → Fulfillment**, otherwise the default location), `startsAt` / `stopsAt`, the priced `lines` (with `taxRate`), `discountPercent`, `couponCode`, `couponDiscount`, `subtotal`, `discountTotal`, `taxTotal`, `total`, `deposit`, `paid: 0`, `due`, `itemCount`, `note` and the tag `online` |
| `customers/<id>` | A new customer (next `counters.customer`, source `online`, tag `online`) when the e-mail is not known yet, or `orderCount` and `latestOrderAt` updated on the existing one. A delivery address is saved as the new customer's address |
| `coupons/<id>` | `uses` increased by one |
| `notes` | "Customer note: …" on the order, when the customer left a note |
| `activity` | "Order #N (online store)" and, for a new customer, "<name> (online store)" |

### How availability is checked

The server uses the same rules as the platform ([Availability](doc:admin/availability)): stock quantity minus the units on overlapping **reserved** and **started** orders (with the product's buffers) and on scheduled or started downtime. Services are never checked, and products with **Allow shortage** on are never blocked.

:::warning Drafts do not hold stock
An online booking is saved as a **draft**, and drafts do not reserve units. Two customers who book the last unit before your team reserves either booking will both get through. The **Reserve** check in the platform catches this ([Orders](doc:admin/orders)).
:::

## 6. Emails

The new order triggers the `onOnlineOrder` Cloud Function:

| To | Subject | Sent when |
|---|---|---|
| Customer | "We received your booking request — <store>" | The order has a valid customer email and **Online order confirmation** is on in Settings → Emails |
| Store | "New online booking from <customer>" | Settings → General has a valid email |

Both show the order number, the items, the rental period in your time zone, the discount (with the coupon code), the tax, the total, the security deposit and the customer's note, when there are any. See [Email & SMTP](doc:admin/email-smtp).

## 7. In the Rental Platform

The booking shows in **Orders** as a **draft** with its order number, source *Online store*, the tag `online`, the server-calculated totals and a link to the customer. The customer's note is also in the order's **Notes**. Open it, adjust anything you need, then **Reserve** it; the availability check runs again at that point. Follow the workflow in [Orders](doc:admin/orders).

**Next:** [Customer Accounts →](doc:store/customer-accounts)
