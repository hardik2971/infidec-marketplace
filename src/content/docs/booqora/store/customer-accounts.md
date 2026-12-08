---
title: Customer Accounts
description: Online Store customer accounts at /s/<slug>/account — sign up, sign in, password reset, e-mail verification, profile and My orders — how they link to customer records through the storeAccount Cloud Function, and what to enable in Firebase.
---

Customers of your Online Store can create an account to book faster and see all their bookings. Accounts are optional: guests can still book without one. The page is part of the store, at:

```text
https://<your-platform-domain>/s/<workspace-slug>/account
```

The code is in `lib/features/storefront/storefront_account.dart`. The server side is the `storeAccount` Cloud Function ([Cloud Functions Reference](doc:api/cloud-functions)).

## Before you start

Store accounts use **Firebase Authentication with e-mail and password**. In the Firebase console, **Authentication → Sign-in method**, make sure these providers are enabled ([Create the Firebase Project](doc:installation/firebase-project)):

| Provider | Why |
|---|---|
| **Email/Password** | Customer sign-up, sign-in, password reset and e-mail verification (and staff sign-in) |
| **Anonymous** | Still used at checkout: the store starts an anonymous session on the platform's default Firebase app so the booking can be paid for. This happens for guests and for signed-in store customers, whose login lives on a separate app (see below) |

The `storeAccount` and `onlineOrder` functions must be deployed ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)). There is nothing to switch on in the platform: every store shows the **Sign in** button.

:::note The Customer accounts preference
**Online store → Preferences → Customer accounts** (*Enable customer accounts*, *Optional* / *Required*) is saved with the workspace but not read by the store in this version. Accounts are always available and always optional.
:::

## What the customer sees

### Sign in and sign up

The store header has a **Sign in** button. It opens the account page with a **Sign in** form (Email, Password, **Forgot password?**) and a **Create an account** link. The checkout dialog also offers **Sign in for faster checkout**.

**Create your account** asks for **Full name**, **Email**, **Phone** (optional), **Password** (at least 6 characters) and a **Send me offers and news** tick box, which is saved as the customer's `marketing` flag.

| Error | Message |
|---|---|
| Wrong e-mail or password | "Incorrect email or password." |
| E-mail already registered | "An account with this email already exists. Sign in instead." |
| Password too short | "Choose a password with at least 6 characters." |
| Too many attempts | "Too many attempts. Please wait a moment and try again." |

**Forgot password?** sends Firebase's password-reset e-mail to the address in the Email field and shows "If an account exists for <email>, we've sent a link to reset the password."

### E-mail verification

A verification e-mail is sent when the account is created. Until the address is verified, the account page shows **Please verify your email address** with **I've verified** (re-checks the status) and **Resend email**.

The verification and password-reset e-mails are sent by Firebase Authentication, not by your SMTP settings. Change their sender name and text under **Authentication → Templates** in the Firebase console.

### The account page

Once signed in, the page shows "Hi <first name>", the e-mail address and **Sign out**, then:

- **My details**: Name, Email, Phone and Address, with **Edit** to change the name, phone, address, city and postal code. The e-mail address cannot be changed here.
- **My orders**: every booking linked to this customer, newest first, with **Refresh**. Each card shows "Order #N", the rental period, the status, the total and either "… due" or "Paid". Tap a card to see the lines, subtotal, discount, tax, total, paid amount, refundable security deposit, pickup or delivery and the customer's note.

| Order status | Shown as |
|---|---|
| `draft` | Requested |
| `reserved` | Confirmed |
| `started` | Picked up |
| `returned` | Returned |
| `archived` | Completed |
| `canceled` | Cancelled |

When signed in, the header shows the customer's initial with a menu: the e-mail, **My orders** and **Sign out**.

### Booking while signed in

The checkout fills in the name, e-mail, phone and address from the account and shows "Booking as <email>". The booking is saved on the customer's own record, so their discount and deposit settings apply and the order appears under **My orders** straight away.

## How accounts link to customers

A store account is a Firebase Auth user. It is linked to a customer record in `workspaces/{wid}/customers` through the field **`authUid`**. One login can be a customer of several stores on the same installation; each store has its own customer record.

When a signed-in customer opens the account page, the store calls `storeAccount` with `action: 'register'`:

| Situation | Result |
|---|---|
| A customer with this `authUid` exists | That record is used |
| E-mail verified, and a customer with the same e-mail has no `authUid` yet | That record is linked (`authUid` is set), with all its earlier bookings |
| E-mail **not** verified, and a customer with the same e-mail exists | Nothing is linked. The page shows "Verify your email to see your bookings" |
| E-mail not known in this store | A new customer is created (next customer number, source `online`, tags `online` and `account`) |

:::tip Why verification matters
Earlier bookings are linked only after the e-mail address is verified. Without that rule, anyone could sign up with someone else's e-mail and see their orders. The function returns only the signed-in customer's own orders and a limited set of fields (number, status, dates, lines, totals, paid and due, deposit, fulfillment and note).
:::

A guest booking also links up later: if a guest books with an e-mail address and then creates an account with the same address, the bookings appear under **My orders** once the address is verified.

## Separate customer and staff sessions

Store customers sign in on a **separate Firebase app instance** named `booqora-store`, created with the same Firebase options as the platform. Its sign-in state is stored apart from the staff session, so:

- a staff member who is signed in to the Rental Platform can open their own store and book or sign in as a customer in the same browser;
- signing out of the store does not sign the staff member out, and the other way round;
- a store customer never gets access to your workspace: they are not a member, so the security rules give them no access to workspace data. Everything they see comes through `storeAccount`.

The `onlineOrder` call is made through the same `booqora-store` app, so a signed-in customer books under their account. The anonymous session used for payments lives on the platform's default app.

:::note Changing the functions region
`storefront_account.dart` calls the functions with `FirebaseFunctions.instanceFor(app: …, region: 'asia-south1')`. If you deploy the functions to another region, change it here too ([Create the Firebase Project](doc:installation/firebase-project)).
:::

## In the Rental Platform

Store customers are normal customers in **Customers** ([Customers](doc:admin/customers)). Customers created from an account have the tags `online` and `account`; customers created by a guest booking have the tag `online`. You can edit them, give them a discount or a deposit rule, and those settings apply to their next online booking.

**Next:** [Online Store Payments →](doc:store/payments)
