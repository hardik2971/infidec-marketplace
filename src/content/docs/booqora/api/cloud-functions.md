---
title: Cloud Functions Reference
description: Reference for Booqora's nine Cloud Functions (paymentConfig, paymentAccount, createPayment, verifyPayment, sendEmail, onlineOrder, storeAccount, onOrderStatus, onOnlineOrder), with inputs, outputs, secrets and behaviour.
---

All functions live in one file, `platform/functions/index.js`, written as ES modules for **Cloud Functions v2** on **Node.js 22**.

```js title="Global options"
setGlobalOptions({ region: 'asia-south1', maxInstances: 10, memory: '256MiB' });
```

| Function | Type | Auth | Secrets |
|---|---|---|---|
| `paymentConfig` | Callable (`onCall`) | None needed | – (reads the workspace's own keys) |
| `paymentAccount` | Callable | Signed in, **not anonymous**, workspace **owner or admin** | – (writes the workspace's own keys) |
| `createPayment` | Callable | Signed in (anonymous allowed) | – (uses the workspace's own keys) |
| `verifyPayment` | Callable | None needed; checks the session and the provider | Mail |
| `sendEmail` | Callable | Signed in, **not anonymous**, workspace member | Mail |
| `onlineOrder` | Callable | None needed; a signed-in store customer books under their account | – |
| `storeAccount` | Callable | Signed in with e-mail, **not anonymous** (a store customer account) | – |
| `onOrderStatus` | Firestore `onDocumentUpdated` on `workspaces/{wid}/orders/{oid}` | – | – |
| `onOnlineOrder` | Firestore `onDocumentCreated` on `workspaces/{wid}/orders/{oid}` | – | Mail |

The only Secret Manager secrets are the *mail* secrets `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` ([Secrets & Environment](doc:installation/environment-configuration)). There are **no platform-wide payment keys**: each workspace's own Razorpay, Stripe and PayPal keys are stored server-only in `paymentAccounts/{workspaceId}` (saved by `paymentAccount`, below) and every payment function loads the keys of the workspace it is working for.

Clients call the payment and e-mail functions through `Payments` in `lib/data/payments.dart` with `FirebaseFunctions.instanceFor(region: 'asia-south1')` and a 60-second timeout. The Online Store calls `onlineOrder` and `storeAccount` through the separate `booqora-store` Firebase app in `lib/features/storefront/storefront_account.dart`, with the same region and timeout. Errors are thrown as `HttpsError` with a readable message, which the apps show as-is.

## `paymentConfig`

Tells a client which payment providers a store can use right now. Public, so the Online Store can call it.

| Input | Type | Notes |
|---|---|---|
| `workspaceId` | string | Either this… |
| `slug` | string | …or the store slug, resolved through `publicStores/{slug}` |

**Returns**

```json
{
  "workspaceId": "abc123",
  "currency": "INR",
  "checkout": { "paymentMode": "full", "downPaymentPercent": 25 },
  "providers": {
    "razorpay": { "configured": true, "enabled": true, "available": true, "mode": "test", "currency": "INR", "keyId": "rzp_test_…", "reason": null },
    "stripe":   { "configured": true, "enabled": true, "available": true, "mode": "test", "currency": "INR", "reason": null },
    "paypal":   { "configured": false, "enabled": true, "available": false, "mode": "test", "currency": "INR", "reason": "PayPal is not connected. Add this store's own PayPal keys in Settings → Payment providers." }
  }
}
```

A provider is **available** when the workspace has connected its own account (`configured`), it is not switched off in *Settings → Payment providers* (`enabled`) and the provider can charge the store currency. `mode` is `live` for `rzp_live…` / `sk_live…` / `rk_live…` keys or a PayPal account saved as **Live**, otherwise `test`. `reason` explains why a provider is unavailable.

## `paymentAccount`

Lets the **owner or an admin** of a workspace connect the workspace's **own** Razorpay, Stripe and PayPal accounts. Customer payments are then created with these keys, so the money goes directly to that business.

| Input | Type | Notes |
|---|---|---|
| `workspaceId` | string | Required; the caller must be an `owner` or `admin` member |
| `action` | string | `status` (default), `save` or `remove` |
| `provider` | string | `razorpay`, `stripe` or `paypal` (for `save` / `remove`) |
| `keys` | map | `save` only. Razorpay: `keyId` (`rzp_test_…` / `rzp_live_…`), `keySecret`. Stripe: `secretKey` (`sk_…` or `rk_…`). PayPal: `clientId`, `clientSecret`, `env` (`sandbox` or `live`) |

`save` validates the format, then **tests the keys with the provider** (Razorpay: `GET /v1/orders?count=1`; Stripe: `GET /v1/balance`; PayPal: an OAuth token request). Rejected keys return `invalid-argument` and nothing is stored. Accepted keys are merged into `paymentAccounts/{workspaceId}`, a collection the Firestore rules close to all clients. `remove` deletes the provider's keys. Both write an `activity` entry.

**Returns** masked details only; secrets are never sent back:

```json
{
  "accounts": {
    "razorpay": { "connected": true, "mode": "test", "hint": "rzp_test_AbC123", "env": null },
    "stripe":   { "connected": true, "mode": "test", "hint": "sk_test_…9xYz", "env": null },
    "paypal":   { "connected": false, "mode": "test", "hint": null, "env": null }
  }
}
```

## `createPayment`

Starts a payment for one order and stores a `paymentSessions` document.

| Input | Type | Notes |
|---|---|---|
| `workspaceId`, `orderId` | string | Required |
| `provider` | string | `razorpay`, `stripe` or `paypal` |
| `purpose` | string | `checkout` (Online Store rules), `balance` (default, the amount due) or `custom` (staff only) |
| `amount` | number | Only for `custom`; capped at the amount due |
| `returnUrl` | string | Required for Stripe and PayPal; must start with an origin in `ALLOWED_RETURN` |

**How the amount is chosen**

| Purpose | Amount |
|---|---|
| `checkout` | From `settings.checkout.paymentMode`: `full` = amount due; `down` = `downPaymentPercent` % of the total (default 25), capped at the amount due; `deposit` = order deposit minus deposit already paid; `none` = nothing |
| `balance` | `total − paid` |
| `custom` | The requested amount, only if the caller is a workspace member |

The amount must be at least **1** in the store currency, otherwise *"Nothing to pay on this order"*.

**Returns**

| Provider | Response |
|---|---|
| Razorpay | `sessionId`, `keyId`, `providerOrderId`, `amount`, `amountMinor`, `currency`, `name`, `description`, `prefill` (`name`, `email`, `contact`), `brandColor`, `mode`; the client opens Razorpay Checkout with these |
| Stripe | `sessionId`, `url` (Stripe Checkout page), `amount`, `currency`, `mode` |
| PayPal | `sessionId`, `url` (PayPal approval link), `amount`, `currency`, `mode` |

Stripe and PayPal return to `returnUrl?provider=…&w=<workspaceId>&s=<sessionId>`, plus `&cs={CHECKOUT_SESSION_ID}` for Stripe or `&cancelled=1` when the customer cancels. PayPal adds its own `token`.

## `verifyPayment`

Confirms a payment with the provider and records it. Safe to call more than once.

| Input | Type | Notes |
|---|---|---|
| `workspaceId`, `sessionId` | string | Required |
| `razorpay` | object | `{ paymentId, signature }` from Razorpay Checkout |
| `stripeSessionId` | string | The `cs` query parameter; must match the session |
| `paypalToken` | string | The `token` query parameter; must match the session |

**Verification**

- **Razorpay:** HMAC-SHA256 of `<razorpayOrderId>|<paymentId>` with the key secret, compared in constant time with the signature.
- **Stripe:** retrieves the Checkout Session and requires `payment_status = paid`.
- **PayPal:** captures the order (or reads it if already captured) and requires `COMPLETED`.

On success it runs one Firestore **transaction** that: writes `payments/{provider}_{transactionId}` (`method: online`), updates the order's `paid`, `due`, `paymentStatus` (and `depositPaid` for a deposit), marks the session `paid`, and adds an `activity` entry. It then e-mails a receipt to the customer if the order has an e-mail address.

**Returns** `{ ok, amount, currency, provider, orderId, storeName, slug, mode, transactionId }`, or `{ ok: true, already: true, … }` if the session was already paid, or `{ ok: false, status, message }` if the provider says the payment is not complete.

## `sendEmail`

Sends an e-mail from a workspace over SMTP.

| Input | Type | Notes |
|---|---|---|
| `workspaceId` | string | Caller must be a member |
| `to` | string or list | Comma-separated or array; 1–20 valid addresses |
| `subject`, `body` | string | Required; trimmed to 300 and 20,000 characters |
| `context`, `entityId` | string | Optional, stored in the log (`orders`, `invoices`…) |
| `cc` | list | Optional extra addresses |

The message is sent as plain text plus a branded HTML version (logo, brand colour, footer). *From* is `"<fromName>" <MAIL_FROM_ADDRESS>`; *Reply-To* is `settings.emails.replyTo` or the company e-mail; `settings.emails.ccAll` is copied on every message. Every attempt is written to `emailLog` with `status: sent` or `failed`. Returns `{ ok: true, id }`.

## `onlineOrder`

Prices and places an Online Store booking on the server. The browser cannot create orders directly ([Security Rules](doc:api/security-rules#orders)), so every online booking goes through this function. Pricing mirrors `lib/data/pricing.dart`, so the store and the order editor agree.

| Input | Type | Notes |
|---|---|---|
| `slug` | string | The store slug, resolved through `publicStores/{slug}` |
| `mode` | string | `quote` (price only, no order is saved) or `place` (save the booking) |
| `start`, `end` | string | ISO dates of the pickup and return |
| `lines` | list | `{ productId, qty }`; 1–100 lines, each quantity up to 1,000. Duplicate products are merged |
| `couponCode` | string | Optional; upper-cased on the server |
| `customer` | object | `{ name, email, phone }`. For a quote only `email` is used, to find an existing customer |
| `fulfillment` | string | `pickup` (default) or `delivery` |
| `address` | object | Delivery address: `line1`, `city`, `state`, `zip`, `country` |
| `note` | string | Customer note, up to 2,000 characters |

**How the booking is priced**

| Step | Rule |
|---|---|
| Products | Each product must exist, have **Show in store** on and not be archived |
| Line price | Unit price for the period from the product's pricing method or pricing structure, times the quantity |
| Delivery | With `delivery`, a **Delivery** line with `settings.fulfillment.deliveryFee` is added, unless the products total at least `freeDeliveryThreshold` |
| Customer | The signed-in store customer, otherwise an existing customer with the same e-mail. Their `discountPercent` and deposit setting apply |
| Coupon | Checked for active state, dates, usage limit, minimum spend, eligible products or collections and, for a known customer, **one per customer** (a non-canceled order with the same code) |
| Discount | Customer discount % of the subtotal plus the coupon discount, capped at the subtotal. A coupon with `stackWithCustomerDiscount: false` removes the customer discount |
| Tax | Per line from the product's tax profile (`taxable: false` means no tax), applied after the discount. With `settings.taxes.pricesIncludeTax`, tax is taken out of the price instead of added |
| Deposit | The customer's deposit mode if set, otherwise `settings.pricing.depositMode`: product deposits, a percentage of the total, a fixed amount or none |
| Availability | For each rental and sale product: stock minus overlapping **reserved** and **started** orders (with buffers and early pickups) and scheduled or started downtime. Services and products with `allowShortage` are not checked |

**Returns** (both modes)

```json
{
  "lines": [{ "productId": "p1", "kind": "product", "name": "Camera", "qty": 1, "unitPrice": 1500, "total": 1500, "taxRate": 18 }],
  "problems": [{ "productId": "p2", "name": "Tripod", "requested": 2, "available": 1 }],
  "couponCode": "WELCOME10",
  "couponMessage": null,
  "totals": { "subtotal": 1500, "discountPercent": 0, "couponDiscount": 150, "discountTotal": 150, "taxTotal": 243, "total": 1593, "deposit": 5000, "itemCount": 1, "pricesIncludeTax": false }
}
```

In a quote, an invalid coupon is not an error: `couponCode` is empty and `couponMessage` says why. `place` also returns `orderId`, `workspaceId` and `number`.

**Placing** (`mode: 'place'`) needs a name and a valid e-mail (taken from the store account if left empty), no `problems` and a valid coupon if one was given. In one Firestore **transaction** it:

1. takes the next `counters.order` as the order `number`;
2. creates a customer (next `counters.customer`, `source: online`, tag `online`, the delivery address, and `authUid` if the caller is signed in with the same e-mail), or updates `orderCount` and `latestOrderAt` on the existing one;
3. writes the order with `source: online`, `status: draft`, `paid: 0`, the priced lines and totals, `locationId` (the fulfillment pickup location, otherwise the default location) and the tag `online`;
4. increases the coupon's `uses`, adds the note to `notes` as "Customer note: …" and logs `activity`.

**Errors**

| Code | Message |
|---|---|
| `invalid-argument` | "The return date must be after the pickup date", "The pickup time has already passed. Please choose a new time." (more than 5 minutes in the past), "Your cart is empty", "Too many items", "Please enter your name", "Please enter a valid email address" |
| `failed-precondition` | "This store is not taking bookings right now" (`settings.store.enabled` is `false`), "An item in your cart is no longer available. Please refresh the store.", "Some items are no longer available for these dates" (with `details.problems`), the coupon message |
| `not-found` | "Store not found" |

## `storeAccount`

Links a store customer's login to their customer record and returns their profile and orders. See [Customer Accounts](doc:store/customer-accounts).

The caller must be signed in with an e-mail address and not anonymously, otherwise *"Please sign in to your account"* (`unauthenticated`). The customer is found by `authUid`; if there is none and the caller's e-mail is **verified**, the first customer with the same e-mail and no `authUid` is linked to the login.

| Input | Type | Notes |
|---|---|---|
| `slug` | string | Required; the store |
| `action` | string | `me`, `register`, `orders` or `update` |
| `name`, `phone`, `marketing` | string, string, bool | For `register` (new customer) and `update` |
| `address` | object | For `update`: `line1`, `city`, `state`, `zip`, `country`. Replaces the addresses with one main address |

| Action | What it does |
|---|---|
| `me` | Returns the linked customer, if any |
| `register` | If no customer is linked: when a customer with this e-mail already exists, returns `needsVerification: true` and links nothing; otherwise creates a customer (next `counters.customer`, `authUid`, `source: online`, tags `online` and `account`) |
| `orders` | Adds `orders`: the customer's orders, newest first, without canceled orders that never got a number |
| `update` | Updates the name, phone and address. Fails with *"Your account is not linked to this store yet"* if no customer is linked |

**Returns** `{ customer, emailVerified, needsVerification, storeName, orders? }`. `customer` holds only `number`, `name`, `email`, `phone` and the main `address`. Each order holds `id`, `number`, `status`, `paymentStatus`, `startsAt`, `stopsAt`, `createdAt`, `fulfillment`, `lines` (`name`, `qty`, `total`), `subtotal`, `discountTotal`, `couponCode`, `taxTotal`, `total`, `paid`, `due`, `deposit` and `note`.

## `onOrderStatus`

Runs when any order is updated and does nothing unless `status` changed. It works the same for changes made in the Rental Platform, the Mobile App and bulk actions.

**Pickup and return times**

| Status change | Field written |
|---|---|
| To `started` (not from `returned`) | `pickedUpAt` = now |
| To `returned` | `returnedAt` = now |
| From `started` back to `reserved` or `draft` (undo pick up) | `pickedUpAt` is deleted |

The calendar and the availability check use `pickedUpAt`, so an order picked up early counts from the real pickup time ([Availability](doc:admin/availability)).

**Stock of sales items**

For products with `type: 'sale'` only:

| Status change | Stock |
|---|---|
| To `started` (not from `returned` or `archived`) | `quantity` of each sold product decreases by the line quantity |
| From `started` to `reserved`, `draft` or `canceled` | `quantity` increases again (restocked) |
| From `started` to `returned` or `archived` | No change: the sale stands |

Each stock change adds an `activity` entry: "<order>: sold items removed from stock" or "sold items returned to stock". Rental products and services are never changed.

## `onOnlineOrder`

Runs when any order is created. It does nothing unless `source == 'online'`. Then it:

1. E-mails the customer *"We received your booking request — {store}"* with the order number, lines, rental period (in the workspace time zone), discount and coupon code, tax, total, security deposit and note, unless `settings.emails.sysOrderConfirmation` is `false`.
2. E-mails the store's `settings.general.email` *"New online booking from {customer}"* with the customer's contact details and the same summary.

E-mail failures are logged as warnings and never block the booking.

## Configuration

| Variable (`functions/.env`) | Default | Used by |
|---|---|---|
| `EXTRA_RETURN_ORIGINS` | empty | Extra Stripe/PayPal return origins (custom domain) |
| `MAIL_HOST`, `MAIL_PORT` | `smtp.gmail.com`, `587` | SMTP transport |

`ALLOWED_RETURN`, a constant in `index.js`, lists the origins allowed as Stripe/PayPal return URLs. Update it for your domains ([Custom Domains & SSL](doc:installation/domains#3-allow-the-domain-as-a-payment-return-url)).

**Next:** [Payment Flow →](doc:api/payment-flow)
