---
title: Settings, Payments & Privacy
description: Every screen under Evento Settings: account and sign-in details, password, saved cards and host payouts, payment history, notifications, permissions, app icon, support, plans and deleting an account.
---

Settings (`/settings`) is opened with the gear icon on the Profile tab. It is only available to signed-in users. The code is in `lib/features/settings/`.

![Settings](/docs/evento/images/app-settings.webp "Settings with account, payment, preferences, resources and subscriptions")

## The Settings menu

| Section | Items |
|---|---|
| Top | **Edit Profile** and **My QR code** shortcuts |
| **Account** | **Account Settings**, **Change Password** |
| **Payment** | **Payment**, **Payment History** |
| **Preferences** | **Notifications**, **Permissions**, **App Icon Appearance** |
| **Resources** | **Contact Support**, **Invite a Friend** (shares "Join me on Evento — events and real connections in your city." with your web link) |
| **Subscriptions** | **My Subscription Plans** (as a host), **My Subscriptions** (as a subscriber), **Evento Plan** |
| **About the App** | **App Version**, **Build Version**, **Terms & Conditions**, **Privacy Policy** |
| Bottom | **Sign Out** ("Sign out? You can sign back in at any time.") |

## Account Settings

**Account Settings** (`/settings/account`): "Manage how you sign in and who can find you."

| Item | How it changes |
|---|---|
| **Email** | **Update Your Email**: confirm your password, enter the new e-mail, **Send Verification Link**. The change happens when you tap the link; then **I've Verified My Email**. You may be asked to sign in again with the new address |
| **Phone** | **Update Your Phone**: enter the number with country code, **Send Code**, then type the 6-digit code and **Verify** |
| **Username** | **Update Your Username**: "Up to 12 characters: letters, numbers and underscores", with a live availability check |
| **Danger zone** | **Delete Account** (see below) |

After an e-mail or phone change the app calls `updateContact` so the profile matches Firebase Authentication.

:::note Username rules differ
Onboarding accepts 3–20 lowercase letters, numbers, dots and underscores, while Account Settings allows 3–12 letters, numbers and underscores. Align the two validators (`profile_setup_screen.dart` and `account_settings_screen.dart`) if you need one rule.
:::

## Change Password

**Change Password**: **Current password** (with **Forgot?**, which e-mails a reset link), **New password** and **Confirm new password**, then **Update Password**. Rules: at least 8 characters with letters and numbers, different from the current one. Accounts that sign in with a phone or a social provider see "No password on this account".

## Payment

![Payment history](/docs/evento/images/app-payment-history.webp "Payment History grouped by date")

**Payment** (`/settings/payments`):

- **SAVED CARDS**: each card with brand, "•••• 4242", expiry and **Default**; **Set as Default** and remove ("Remove card?"). **Add New Card** opens the card form ("Test mode — only the card brand, last 4 digits and expiry are saved."). Cards live in `users/<uid>/cards`. Saved cards are used only by the **Demo card** simulated checkout (available while the server runs `PAYMENTS_MODE=test`). Real payments are typed on the Stripe, PayPal or Razorpay page, and Evento never stores those card numbers.
- **Payouts** (for hosts): "Get paid for your events: Connect a bank account to receive ticket sales and subscription revenue." **Set Up Payouts** calls `connectPayouts`; the card then shows **Payouts connected** and **Manage Payouts**. Paid tickets cannot be published until payouts are connected.

:::warning Payouts are still in test mode
Checkout takes real (test-key) payments through the gateways, but host payouts do not: `connectPayouts` marks the account as connected instantly (`payouts.mode: 'test'`), with or without Stripe keys, and no bank account is collected. Ticket money settles in your platform's gateway account. Add Stripe Connect onboarding and transfers before you pay hosts automatically ([Payments](doc:app/payments)).
:::

**Payment History** (`/settings/payment-history`) lists every order of the user, grouped by date ("Earlier" for older ones):

| Type | Status chips |
|---|---|
| **Tickets**, **Evento plan**, **Credits**, **Subscription**, **Donation** | **Paid**, **Refunded**, **Refund pending**, **Cancelled**, **Pending**, **Free** / **Free RSVP** |

Refunded orders show the amount as a negative blue figure.

![Order details](/docs/evento/images/app-payment-receipt.webp "Order Details: Paid with VISA •••• 4242 via Stripe")
![Refunded order](/docs/evento/images/app-refund-receipt.webp "A refunded gateway order: Refunded to your original payment method via Stripe")

Tap an order for **Order Details**: date, order number, lines, Subtotal, Discount (with the promo code), Fees, Total and how it was paid:

| Line | When |
|---|---|
| "Paid with VISA •••• 4242 via Stripe" (or "PayPal", "UPI via Razorpay") | Gateway payment; the card brand and last 4 digits come from the gateway |
| "Charged INR 4165.56" | The gateway charged another currency than the USD price (Razorpay with an FX rate) |
| "Paid with Test mode (no real charge)" | Demo card order |
| "Refunded to your original payment method via Stripe." | Gateway refund succeeded |
| "Refund processing with Stripe. It can take 5–10 business days to appear." | Gateway refund pending |
| "The refund failed at Stripe. Our support team will contact you." | Gateway refund failed |

Then **View Event** and **Need help with this order?** (opens support with the order number). **Export CSV** downloads Date, Order, Description, Type, Status, Subtotal, Discount, Fees and Total.

## Notifications

Settings → **Notifications**: the **Allow notifications** switch and Push / Email / SMS switches for each category. See [Notifications](doc:guide/notifications#notification-settings) for what is and isn't delivered in this version.

## Permissions

**Permissions** explains how Evento uses **Camera** (tickets, QR cards, photos), **Location** (nearby events and people), **Notifications** and **Contact Sync**, each with **Don't Allow**, **Ask Every Time** or **Allow Always**, and **Save**. The operating system or browser still asks the first time a feature is used; to change a decision later, use the browser's site settings or the phone's Settings → Evento.

## App Icon Appearance

Pick one of 16 icon styles (Classic, Midnight, Navy, Cream, Gold, Ink, Ocean, Sky, Forest, Mint, Ruby, Blush, Violet, Lavender, Sunset, Mono) and **Save Icon**. The choice is saved to the account. The screen says the icon is applied in the mobile apps, but this version has no alternate-icon code or assets in the iOS and Android projects, so the home-screen icon does not change yet. Add an alternate-icon plugin and the icon sets if you want the feature ([Change App Logo](doc:app/change-app-logo)).

## Contact Support

**Contact Support** shows "How can we help?", **Frequently asked questions** (tickets, refunds, plans, payouts, connections, deleting an account) and **SEND US A MESSAGE**: pick a topic (Tickets & refunds, Payments & plans, Hosting events, Account & sign-in, Report a problem, Something else), describe the issue (10+ characters) and tap **Send Message**. The app opens the device's e-mail app with the message, your account ID, e-mail and app version, addressed to the support address.

:::tip Set your own support address and links
The support e-mail, terms and privacy URLs come from `lib/core/config/app_config.dart` (`supportEmail`, `termsUrl`, `privacyUrl`, `webUrl`). The package points them at the author's demo domain; change them to yours before release ([Change App Name](doc:app/change-app-name)).
:::

## Evento Plan and subscriptions

- **Evento Plan** shows your attendee and host plans with their end dates, **Renew**, **Change Plan** and cancel buttons ([Evento Plans & Credits](doc:guide/plans-credits#change-or-cancel-a-plan)).
- **My Subscription Plans** and **My Subscriptions** cover host-sold plans ([Host Plans](doc:guide/host-plans)).

## Delete Account

:::steps
### Start
Account Settings → **Delete Account**. "Deleting your account is permanent. Your tickets, connections and messages will be removed."

### Tell us why
Choose a reason (I'm not attending events anymore, I didn't find the right people, Too many notifications, Privacy concerns, I have another account, Other) and, for Other, describe it.

### Confirm
Enter your **Password** and tap **Delete Account**, then **Delete Forever** in "Delete your account?". **Keep My Account** cancels.
:::

`deleteAccount` records the reason in `deletedAccounts`, frees the username, removes the user from everyone's connections, deletes `users/<uid>` with all its sub-collections (cards, notifications, feed, saved events …) and deletes the Firebase Authentication user. The app shows "Your Account Has Been Deleted."

:::note What deletion keeps
Orders, tickets, posts, comments and chat messages the user created stay in their own collections (for hosts' records and conversation history), and active host-plan subscriptions are not cancelled by `deleteAccount`. Extend the function if your privacy policy requires a full erasure.
:::

## Related

- [Your Profile, QR & Insights](doc:guide/profile)
- [Notifications](doc:guide/notifications)
- [Tickets, Checkout & Refunds](doc:guide/tickets-checkout)
