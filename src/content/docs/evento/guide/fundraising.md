---
title: Fundraising & Donations
description: How Evento hosts turn an event into a fundraiser with a goal and a story, and how attendees donate from the event page, the fundraiser page or at checkout through Stripe, PayPal or Razorpay.
---

A fundraiser adds a goal, a story and a **Donate Now** button to an event. Hosts can raise money for themselves, for someone else or for a charity, and attendees can give without buying a ticket. The host side is in `lib/features/host_create/settings_step.dart`, the attendee side in `lib/features/events/screens/fundraising_screen.dart` and `widgets/event_sheets.dart`, and donations are recorded by the `donate` and `bookEvent` Cloud Functions.

## Set up a fundraiser (host)

Any host can add a fundraiser; there is no plan restriction.

:::steps
### Turn it on
In the wizard's **Event Settings**, under **Extras**, switch on **Make this a fundraising event** ("A percentage of the ticket sales will be donated.") and tap **Setup →**.

### Fill in Setup Fundraising
| Field | Notes |
|---|---|
| **Who are you raising funds for?** | **Myself**, **Others** or **Charity** (Non-profit) |
| **Name of the non-profit** | For Charity; shown as "Funds go to …" |
| **Campaign Photo** | **Browse files**, JPG or PNG |
| **Campaign Title** | Required |
| **How much of the ticket sales will be donated?** | **25%**, **50%**, **75%**, **90%** or a custom percentage (1–100) |
| **Target Amount** | The goal in dollars, required |
| **Event Category** | |
| **Write The Story** | Why you are raising money, required |

### Save
**Save** returns to the settings with a summary ("50% of the ticket sales will be donated…", "Goal $10,000") and **Edit**. Publish the event as usual.
:::

The settings are stored on the event as `fundraising` (enabled, beneficiary, percent, goal, title, story, photo), with `raised` and `donors` counters.

## What attendees see

![Fundraiser](/docs/evento/images/app-fundraiser.webp "Fundraising Campaign page with the goal, amount raised and Donate Now")

- On the event page: a **Fundraiser** chip and a card "This event is raising funds for <charity>." with the goal, amount raised, **Read the Story** and **Donate Now**.
- **Read the Story** opens **Fundraising Campaign** (`/event/<id>/fundraiser`): the photo, "$310 raised · $10,000 Goal", "4 donors · 3% of goal" (or "Be the first to donate"), "You donated $25. Thank you!" if you gave, **Donate Now**, **Share**, the **Organizer** and **THE STORY**.

## Donate

:::steps
### Open the donation sheet
**Donate Now** (guests are asked to sign in: "Sign in to donate to this fundraiser.").

### Choose an amount
**$5**, **$10**, **$25** or **$50**, or a **Custom amount** (at least $1: "Enter an amount of at least $1").

### Pay
The sheet shows the same payment tiles as ticket checkout: **Card** (Stripe), **PayPal**, **UPI** (Razorpay, only when it can charge USD) and, while the server runs `PAYMENTS_MODE=test`, **Demo card** (saved test card or Apple Pay). Tap **Confirm $X Donation**. With a gateway the app calls `createPayment` (`purpose: 'donation'`) and opens the gateway's hosted page; on a phone it shows **Waiting for payment…** until you come back ([Tickets, Checkout & Refunds](doc:guide/tickets-checkout)).

### Confirmation
After a gateway payment the **Payment** screen shows **Thank you!** "Your donation was received. We’ve emailed your receipt." with the amount, payment method and order number. With the Demo card the sheet shows **Donation Confirmed!** "Thank you for your contribution." with the amount, date and payment method.
:::

![Donation email](/docs/evento/images/email-donation.webp "Thank-you email with the donation receipt")

Every donation is followed by the email **"Thank you for supporting <charity>"**: the amount, the charity and event, the order number, the payment method and how the donor is listed, with **View the fundraiser**. It is a receipt, so it is always sent, except to `example.com` demo addresses ([Email (SMTP) & Templates](doc:admin/email-smtp)).

**Behind the scenes** donations accept $1 to $100,000 for events with an active fundraiser. A gateway donation is created by `verifyPayment` once the gateway confirms the money (order `testMode: false` with a `payment` block); a Demo card donation goes through `donate` (`testMode: true`, refused when the server runs `PAYMENTS_MODE=live`). Both create an order with `kind: 'donation'`, add a record to `events/<id>/donations`, increases `fundraising.raised` and `fundraising.donors`, and notifies the host ("<name> donated $25.00"). The donation appears in the donor's **Payment History** as **Donation**.

### Donating at checkout

On fundraiser events the ticket checkout has an optional **Add a donation** block: **No thanks**, **$5**, **$10** or **$25**. The amount is added to the order total and counted in `raised` once the order is paid ([Tickets, Checkout & Refunds](doc:guide/tickets-checkout#3-checkout)). The success sheet then adds "This event is raising funds for … Thank you for your contribution!"

## Track and refund

- The fundraiser page always shows the live `raised`, goal and donor count. The `eventAnalytics` function also returns a `donations` total for the event, which you can surface on the host dashboard.
- Admins can refund a donation order from the admin panel ([Orders](doc:admin/orders)); a gateway donation is refunded to the donor at the gateway, the donor gets the refund email, and the refund lowers `raised` and `donors` again.

:::warning What is and isn't automated
- **The percentage of ticket sales is informational.** It is shown on the event, but `raised` only grows from donations (the **Donate Now** sheet and checkout donations). Ticket revenue is not split automatically. Add that logic in `bookEvent` if you need it.
- **Where the money goes:** donations are collected into your platform's Stripe, PayPal or Razorpay account. Host payouts are still in test mode (no Stripe Connect), so pass funds on to the charity yourself, and check the rules for charitable collection in your country ([Payments](doc:app/payments)).
- **Test keys:** with `sk_test_…` keys or a PayPal sandbox app no real money moves. Switch to live keys as described in [Payment Gateways](doc:admin/payment-gateways).
:::

## Tips

- Demo: AI Startup Pitch Night Miami (host Marcus Johnson) has a fundraiser with $310 raised of a $10,000 goal from 4 donors; Leo donated $25.
- The server can also store an optional message and an anonymous flag per donation; the current donation sheet does not ask for them.

## Related

- [Create an Event](doc:guide/create-event#step-3-event-settings)
- [Event Details & RSVP](doc:guide/event-details-rsvp)
- [Settings, Payments & Privacy](doc:guide/settings)
