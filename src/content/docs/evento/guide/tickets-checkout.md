---
title: Tickets, Checkout & Refunds
description: How attendees pick tickets, apply promo codes, pay with Stripe, PayPal or Razorpay on a hosted page, get the QR ticket and email, and cancel with a refund.
---

This page covers paid tickets from the ticket picker to the door, plus cancellations and refunds. Free RSVPs are in [Event Details & RSVP](doc:guide/event-details-rsvp). The code is in `lib/features/events/screens/` (`ticket_picker_screen.dart`, `checkout_screen.dart`, `ticket_screens.dart`), the payment screens are in `lib/features/payments/`, and the server side is `bookEvent`, `quoteOrder`, `validatePromo` and `cancelBooking` in `evento_backend/functions/src/events.js` plus `createPayment` and `verifyPayment` in `payments.js`. The sequence is drawn in [Booking & Payment Flow](doc:api/payment-flow).

![Booking flow](/docs/evento/images/evento-booking-flow.webp "createPayment, hosted page, verifyPayment, ticket and refund")

## 1. Pick tickets

**RSVP Now from $X** opens "SELECT TICKETS" (`/event/<id>/tickets`). Each ticket type shows its name, price, description and a quantity stepper, plus any of these labels:

| Label | Meaning |
|---|---|
| **Early Bird**, **VIP**, **Sponsor** | The ticket kind chosen by the host |
| "N tickets left" | Remaining stock |
| "Max N per order" | Per-order limit (default 10) |
| "Starts in 2d" / **Sale Ended** / **Sold Out** | The sales window |
| **Subscribers only** | Only plan subscribers can buy it |
| "Access: Day 1, Day 2" | Days covered on multi-day events |

### Promo codes

Type a code in **Enter Promo Code** and tap **Apply**. A valid code shows "CODE applied · 20% off" (or "$10.00 off") with a remove button. Invalid codes show the server's reason: "That promo code isn't valid for this event.", "That promo code is no longer active.", "That promo code has expired." or "That promo code has reached its usage limit." Codes are not case-sensitive and can be limited to certain ticket types.

The button at the bottom reads **Continue - $total**. If the event has a required questionnaire, the picker warns "A short questionnaire is required to complete RSVP." and opens it first.

## 2. How the price is calculated

The total is always calculated on the server (`quoteOrder`, the same `computeQuote` that `bookEvent` and `createPayment` use), so the app cannot change it:

| Line | Rule |
|---|---|
| Subtotal | Ticket price × quantity (0 for "Free for Subscribers" tickets when you have an active subscription) |
| **Promo discount** | Percentage or fixed amount on the eligible tickets, never more than the subtotal |
| **Platform Fees** | Per paid ticket: 10% of the discounted price + $0.99 on **Explorer**, 8% + $0.99 on **Evento Member**, 6% + $0.99 on **Founder Pass** |
| **Donation** | Optional, on fundraiser events |
| **Total** | Subtotal − discount + fees + donation, in USD |

Example from the demo data: a $45 General ticket bought by an Evento Member is $45.00 + $4.59 platform fee = **$49.59**. The host keeps the full ticket price; fees are paid by the attendee.

## 3. Checkout

![Checkout](/docs/evento/images/app-checkout.webp "Order summary, guest information, payment and donation")

**Checkout** (`/event/<id>/checkout`) contains:

1. **YOUR BOOKING**: event, date and location, with **Edit tickets**.
2. **Your Details**, taken from your profile ("Details come from your profile. Update them in Edit Profile.").
3. **Guest Information** when you buy more than one ticket: "Ticket #1 is yours. Add the names of the other ticket holders." (**Guest #2**, **Guest #3** …, or **Your +1**). Names are optional; empty ones become "<your name> +1".
4. **Payment**: the payment method picker (below).
5. **Add a donation** on fundraiser events: **No thanks**, **$5**, **$10** or **$25**.
6. The summary: Subtotal, Promo discount, Subscriber Perk, Platform Fees, Donation, **Total**.

### Choose a payment method

![Payment methods](/docs/evento/images/app-pay-methods.webp "Card (Stripe), PayPal and Demo card tiles with the test-card hint")

The **Payment** card lists one tile per gateway the server offers. The app asks the server (`paymentConfig`) when it opens, so a gateway you have not configured never appears.

| Tile | Gateway | Shown when |
|---|---|---|
| **Card** with a **Stripe** badge, "Visa, Mastercard, Amex · Apple Pay · Google Pay" | Stripe Checkout | `STRIPE_SECRET_KEY` is set on the server |
| **PayPal**, "Pay with your PayPal account" | PayPal | The PayPal client ID and secret are set |
| **UPI** with a **Razorpay** badge, "UPI, cards, netbanking via Razorpay" | Razorpay Payment Links | The Razorpay keys are set **and** it can charge the order. Razorpay charges INR by default and Evento prices are in USD, so the tile is hidden unless the server sets `PAYMENTS_FX_USD_INR` (the subtitle then adds "charged in INR") or `RAZORPAY_CURRENCY=USD` |
| **Demo card**, "Simulated test checkout — nothing is charged" | None (simulated) | Only while the server runs `PAYMENTS_MODE=test`. Selecting it shows the saved test cards and Apple Pay tiles of the original test checkout |

While a gateway uses test keys the picker shows "Test mode: use card 4242 4242 4242 4242, any future date and any CVC. No real money moves." Under the picker, the **Secure checkout** note reads "Test mode — sandbox payment, no real money moves". Setting up the gateways is covered in [Payment Gateways](doc:admin/payment-gateways).

### Pay on the gateway's page

:::steps
### Continue to pay
With a gateway selected the button reads **Continue to pay $X**. (With **Demo card** it reads **Pay $X and Confirm**, and **Confirm RSVP** when the total is $0.) The app calls `createPayment` with your cart. The server prices the order again, runs the same checks as a booking (event open, waiver accepted, required answers, stock), saves a `payments/<id>` record and returns the address of the gateway's hosted page.

### Pay on the hosted page
![Stripe Checkout](/docs/evento/images/app-stripe-checkout.webp "Stripe Checkout in Sandbox mode with the event and total")

- **Web**: the same browser tab moves to Stripe Checkout, PayPal or the Razorpay page, which shows the event name, the number of tickets and the total.
- **Android and iOS**: the page opens in the phone's browser and the app shows **Waiting for payment…** with the amount, **I’ve paid — check status**, **Reopen payment page** and **Cancel payment**. When you switch back to the app it checks the payment by itself.

Card details are typed on the gateway's page, never in Evento.

### Come back to Evento
After paying, the gateway sends the browser to `<your app>/?evpay=<payment id>`, which the app opens as the **Payment** screen (`/pay/return`). It shows "Confirming your payment…" ("This only takes a moment. Please don’t close this page.") while `verifyPayment` asks the gateway whether the money arrived and checks that the amount and currency match. Only then does the server book the order, exactly once, through the same code as a normal booking.

### Booking confirmed
![Payment success](/docs/evento/images/app-pay-success.webp "Payment Success: amount paid, payment method and order number")

**Payment Success** shows **Booking Confirmed!** "Your payment went through and your ticket is ready. We’ve emailed your receipt." with **Paid**, **Payment method** (for example "VISA •••• 4242 via Stripe") and **Order** (`EV-XXXXXX`), then **View Ticket** and **Back to event**. You get a "You're going!" notification, the host gets "… is going to …" with the amount, and you earn 10 networking points.
:::

**Behind the scenes** the order (`orders/<id>`, `status: 'paid'`) is written with `testMode: false` and a `payment` block (gateway, transaction ID, card brand and last 4 digits). The tickets (`tickets/<id>`), RSVP, sold counts, revenue and promo use are updated in the same transaction. A gateway webhook (`paymentWebhook`) runs the same check as a safety net, so the order is still created if you close the browser right after paying. Details: [Booking & Payment Flow](doc:api/payment-flow).

### Other outcomes

| Title on the Payment screen | When | What happened |
|---|---|---|
| **Payment cancelled** | You left the gateway page without paying, or tapped **Cancel payment** | "No money was taken. You can try again whenever you’re ready." |
| **Payment failed** | The gateway declined the payment | No order was created |
| **We couldn’t complete this purchase** | You paid, but the booking was no longer possible (sold out, price changed, event cancelled) | "Your payment of $X has been refunded to your original payment method." The refund is automatic |
| **We couldn’t confirm your payment yet** | The gateway could not be reached | Tap **Check again**. Nothing is lost: the next check or the webhook finishes the order |

### Double-tap protection

A payment books once, however often the return screen, the app or the webhook checks it. With the Demo card each checkout carries a `checkoutId`, so submitting twice returns the first order. Buying the exact same tickets again within 2 minutes is refused: "You just booked these tickets — they're in My Tickets…"

### Confirmation email

![Booking email](/docs/evento/images/email-booking.webp "Booking confirmation email: ticket card, receipt and payment line")

After a booking Evento emails **"Your tickets: <event>"**: date and place, one card per ticket with its QR code and **Open ticket ›**, the receipt (tickets, service fees, total, order number, payment method) and **View my tickets**. Paid bookings are always emailed; free RSVPs follow your **Events You Attend** email switch in Settings → Notifications. Addresses at `example.com` (all demo accounts) are skipped. See [Email (SMTP) & Templates](doc:admin/email-smtp).

:::note Approval-required events
Events where the host approves each guest do not use the gateways yet. The request screen shows the simulated Card / Apple Pay picker, and the order is **held** until the host decides ([Co-Host Roles & Requests](doc:guide/roles-requests)). When the server runs `PAYMENTS_MODE=live`, paid tickets on approval-required events cannot be booked until a manual-capture flow (authorise now, charge on approval) is added.
:::

## 4. The ticket pass

![Ticket](/docs/evento/images/app-ticket.webp "Ticket pass with the QR code")

**View Ticket** opens "Your Ticket" (`/ticket/<id>`):

- Status chip: **Valid**, **Checked in**, **Pending approval** or **Cancelled**.
- "ADMIT ONE", the ticket type and price, **When** and **Where**.
- The QR code with "Show this code at the door". It encodes `evento:ticket:<ticketId>` and is what the host scans ([Check-in & QR Scanning](doc:guide/check-in)). Held tickets show "QR available once the host approves".
- With several tickets in one order, arrows move between them ("2 of 3 tickets"); each guest ticket shows the holder's name.
- **Add to Calendar**, **Share**, **Contact Host** and **View event**.

## 5. My Tickets

**My Tickets** (`/tickets`, also reachable from the Profile tab) has **Upcoming** and **Past** tabs, grouped by month. Empty states: "No upcoming tickets" and "No past events yet", with **Browse events**.

## 6. Cancel and refund

![Cancel booking](/docs/evento/images/app-cancel-booking.webp "Cancel your booking? with Cancel Booking and Keep")

From the event page tap **Change**, then **Cancel my booking**.

| You hold | What you see | What the server does |
|---|---|---|
| One order | "Cancel your booking?" → **Cancel Booking** | `cancelBooking` refunds the order, cancels its tickets, releases the seats, lowers the counters and removes the networking points |
| Several orders | "Which order?" with one row per order and **Cancel all N orders** | Picking one row calls `cancelBooking` with that `orderId`: only that order is refunded ("Your other tickets stay valid.") |

**Where the money goes.** An order paid through Stripe, PayPal or Razorpay is refunded in full **at the gateway, to the original payment method**, before anything changes in Evento. If the gateway refuses, nothing is cancelled and the app shows "The refund couldn’t be processed by <gateway> right now. Nothing was cancelled — please try again." Demo card orders are only marked refunded.

![Refunded order](/docs/evento/images/app-refund-receipt.webp "Order Details after the refund: Refunded to your original payment method via Stripe")

After a full cancel the page goes back to **RSVP Now from $X**. **Payment History** shows the order as **Refunded** (or **Refund pending** while the gateway is still processing it), and its Order Details read "Refunded to your original payment method via Stripe." You also receive the email **"Refund for order EV-…"** ("Your refund is on its way"; card refunds usually appear within 5–10 business days).

The backend also lets a host remove a guest (`cancelBooking` with a `userId`), which refunds the guest and sends "Your booking for … was cancelled by the host", but the app has no button for it in this version. If the host cancels the whole event, every paid order is refunded the same way.

:::note Refund policy
Refunds are automatic and full in this version: there is no refund window or partial refund. If you need a policy (for example no refunds within 48 hours), add the check to `cancelBookingCore` in `events.js`. Admins can also refund any order from the admin panel ([Orders](doc:admin/orders)), which refunds at the gateway too.
:::

## Tips

- Saved cards in **Settings → Payment** are used only by the **Demo card** test checkout. Gateway payments are entered on the gateway's own page ([Settings, Payments & Privacy](doc:guide/settings)).
- Every purchase, refund and donation is listed in **Settings → Payment History**.
- Testing: use the card `4242 4242 4242 4242` on Stripe's test page, or a PayPal sandbox buyer account.

## Related

- [Event Details & RSVP](doc:guide/event-details-rsvp)
- [Promo Codes & Campaigns](doc:guide/promos-campaigns)
- [Evento Plans & Credits](doc:guide/plans-credits)
- [Payments](doc:app/payments)
- [Payment Gateways](doc:admin/payment-gateways)
