---
title: Demo Instructions
description: Live demo links and demo logins for the Booqora Rental Platform, Online Store, Marketing Website and Android app, and a suggested 15-minute tour.
---

Use the live demo to explore Booqora before installing it, or to check how a feature is meant to behave. The demo runs the same code that ships in the package.

## Live demo links

| What | URL | Login |
|---|---|---|
| **Rental Platform** | [https://booqora-platform.web.app/login](https://booqora-platform.web.app/login) | `demo@booqora.io` / `Demo@12345`. Click **Use** under the sign-in form to fill it in |
| **Online Store customer account** | [https://booqora-platform.web.app/s/booqora-demo/account](https://booqora-platform.web.app/s/booqora-demo/account) | `customer@booqora.io` / `Demo@12345` |
| **Online Store** | [https://booqora-platform.web.app/s/booqora-demo](https://booqora-platform.web.app/s/booqora-demo) | No login needed to browse and book |
| **Marketing Website** | [https://booqora-infidec.web.app](https://booqora-infidec.web.app) | – |
| **Android app** | [Google Play](https://play.google.com/store/apps/details?id=io.booqora.booqora_mobile) | Sign in with the Rental Platform demo account |

:::warning The demo is shared
Every visitor uses the same demo workspace and accounts, so products, orders and settings may have been changed by someone else. Resets of the demo data are **not guaranteed**. Do not enter real customer data; online payments run in **test mode** only. Your own installation uses **your** Firebase project, every business in it connects **its own** payment accounts, and it never connects to the demo.
:::

## What the demo will not do

- **Online payments** use test or sandbox keys, so no real money moves. To try a card payment, open an order, click **Collect online payment**, choose **Stripe** and pay with the test card `4242 4242 4242 4242` (any future date, any CVC).
- **PayPal** sandbox is connected too, but PayPal does not support INR (the demo store's currency), so it is correctly shown as unavailable. Connecting, updating and disconnecting payment accounts is shown in *Settings → Payment providers* ([Payment Gateways](doc:admin/payment-gateways)).
- **Payment providers** in the demo are connected with the demo business's own **test** keys, so no real money is charged. In your installation every business connects its own Razorpay, Stripe or PayPal account ([Payment Gateways](doc:admin/payment-gateways)).

## Suggested tour (15 minutes)

1. **Sign in.** Open the Rental Platform, click **Use** under the sign-in form and sign in.
2. **Dashboard.** Look at *Revenue this month*, *Active rentals*, *Going out* and *Coming back*, then open the **Setup Guide** from the sidebar.
3. **Inventory → New product.** Create a rental product, for example *Mirrorless Camera Body*, priced **per day** with a quantity of 3. Tick *show in store*.
4. **Customers → New customer.** Add a customer with an e-mail address.
5. **New order.** Pick the customer, choose pickup and return dates, add the camera and the demo coupon **WELCOME10** (10% off all products). Watch the price, tax and deposit update, then click **Reserve**.
6. **Calendar.** The order appears on its pickup and return dates.
7. **The order again.** Click **Pick up** (the status becomes *started*), add a cash payment, then click **Return**.
8. **Create invoice.** From the order, create an invoice, open it under **Documents** and use **Print** or **Send**.
9. **Online store.** Open the demo store in a private window. Choose dates, add a product to the cart, apply the coupon **WELCOME10** and place a booking. Sign in with the customer demo account to see **My orders**.
10. **Orders.** The online booking arrives with source *online*. Reserve it.
11. **Ask Bora.** Ask "What is due back today?" and follow the links in the answer.
12. **Reports → Performance.** See the orders you just created in the charts.

![Order editor](/docs/booqora/images/platform-order.webp "An order: dates, lines, totals, payments and the Reserve / Pick up / Return actions")

![Online store](/docs/booqora/images/store-home.webp "The customer-facing Online Store")

## The Android app demo

Install **Booqora – Rental Management** from [Google Play](https://play.google.com/store/apps/details?id=io.booqora.booqora_mobile) and sign in with the Rental Platform demo account (`demo@booqora.io` / `Demo@12345`) to see the same workspace on your phone. See [App Features Tour](doc:app/features-tour).

## Run your own public demo

The **Demo account** card under the sign-in forms is how the live demo above fills in its logins. The same card ships in your package, **switched off**. You can switch it on if you want to run a public demo of your own installation, for example for your sales team or your customers.

The settings are in `lib/widgets/demo_login.dart`, once in each app:

| File | Card shown on |
|---|---|
| `platform/lib/widgets/demo_login.dart` | The Rental Platform sign-in (`/login`) and the Online Store customer sign-in (`/s/<slug>/account`) |
| `mobile_app/lib/widgets/demo_login.dart` | The Mobile App sign-in |

```dart title="platform/lib/widgets/demo_login.dart"
class DemoAccounts {
  static const enabled = false;

  /// Staff login for the platform and the mobile app (workspace "Booqora Demo").
  static const staffEmail = 'demo@example.com';
  static const staffPassword = 'Demo@12345';

  /// Store customer login, shown on the demo store's account page only.
  static const customerEmail = 'customer@example.com';
  static const customerPassword = 'Demo@12345';
  static const demoStores = <String>{};
}
```

| Setting | Meaning |
|---|---|
| `enabled` | `false` hides every demo card. `true` shows them |
| `staffEmail`, `staffPassword` | The staff login shown under the Rental Platform and Mobile App sign-in forms |
| `customerEmail`, `customerPassword` | The store customer login shown as **Demo customer** on the Online Store sign-in |
| `demoStores` | The store slugs where the **Demo customer** card appears, for example `{'my-demo-store'}`. Other stores never show it |

:::steps
### Create a dedicated demo workspace
Sign up on your platform with a new e-mail address that you use only for the demo, and create a workspace for it (for example "My Demo"). Add sample products, customers and orders. Never use your real business workspace.

### Create the demo store customer
Open the demo store at `/s/<demo-slug>/account`, click **Create an account** and register the customer login. Verify its e-mail address if you want earlier bookings with that address to show under **My orders**.

### Fill in `demo_login.dart`
Set `enabled = true`, the staff and customer e-mails and passwords, and add the demo store's slug to `demoStores`. Make the same staff changes in `mobile_app/lib/widgets/demo_login.dart` if you publish the Mobile App with the card.

### Rebuild and deploy
Rebuild and deploy the platform ([Build & Deploy to Hosting](doc:installation/hosting)) and, if needed, build a new Mobile App release ([Release Build & Keystore](doc:app/deployment)).
:::

:::danger Use demo-only accounts and passwords
The demo credentials are compiled into the app and shown to every visitor, so anyone can read them and sign in. Use a dedicated demo workspace with sample data only, and passwords you use nowhere else. Never put a real staff or customer login, or the owner of a real workspace, in `demo_login.dart`. Visitors share the demo account and can change or delete its data, and they can see what other visitors entered.
:::

:::warning Connect only test keys to the demo workspace
Payment keys belong to each workspace: every business connects its own accounts in **Settings → Payment providers**, and the keys are stored server-only for that workspace. Connect only **test mode** or sandbox keys to the demo workspace, never the **live** keys of a real business, because every visitor can use the demo.
:::

To switch the cards off again, set `enabled = false` and redeploy.

## Questions

- E-mail: [contact@infidec.com](mailto:contact@infidec.com)
- [Support](doc:support) · [FAQs](doc:faqs)

**Next:** [Third-Party Service Costs →](doc:admin/third-party-costs)
