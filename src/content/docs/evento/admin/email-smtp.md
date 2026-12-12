---
title: Email (SMTP) & Templates
description: How Evento sends welcome, ticket, receipt, donation, refund and campaign emails over SMTP from Cloud Functions, how to configure Gmail or another provider, and how to test and troubleshoot delivery.
---

Evento sends its emails from **Cloud Functions** over **SMTP** with nodemailer (`evento_backend/functions/src/mail.js`). Seven branded templates in the Dusk style cover sign-up, tickets, receipts, plan reminders, donations, refunds and host campaigns. The SMTP login is kept in **Secret Manager**, and every attempt is written to the `mailLog` collection. Sending never blocks a booking, a payment or a refund: if email fails, the purchase still succeeds and the failure is logged.

![Booking email](/docs/evento/images/email-booking.webp "Booking confirmation with a ticket card per seat and the receipt")
![Receipt email](/docs/evento/images/email-receipt.webp "Plan receipt")
![Refund email](/docs/evento/images/email-refund.webp "Refund on its way")

## SMTP settings

| Name | Where | Purpose | Default |
|---|---|---|---|
| `MAIL_USERNAME` | Secret Manager | SMTP login | none |
| `MAIL_PASSWORD` | Secret Manager | SMTP password or app password (spaces are removed) | none |
| `MAIL_HOST` | `functions/.env` | SMTP server | `smtp.gmail.com` in `.env.example` |
| `MAIL_PORT` | `functions/.env` | Port | `587` |
| `MAIL_SCHEME` | `functions/.env` | `smtp`, `tls` or `starttls` = STARTTLS; `ssl` or `smtps` = TLS from the start. Port `465` always uses TLS from the start | `smtp` |
| `MAIL_FROM_ADDRESS` | `functions/.env` | The From address | `MAIL_USERNAME` |
| `MAIL_FROM_NAME` | `functions/.env` | The From name | `Evento` |
| `MAIL_LOGO_URL` | `functions/.env` | Logo in the email header | `APP_URL` + `/icons/Icon-192.png` |
| `MAIL_BLOCK_DOMAINS` | `functions/.env` | Comma-separated domains never emailed | `example.com, example.org, example.net, .test, .invalid, .example, .localhost` |
| `TEST_EMAIL_TO` | `functions/.env` | Sends **every** email to this one inbox (testing only) | not set |

Email is off until `MAIL_HOST`, `MAIL_USERNAME` and `MAIL_PASSWORD` are all set. Until then each message is logged with status `not-configured`.

:::steps
### Store the login

```bash title="Terminal"
cd evento_backend
printf '%s' 'noreply@yourdomain.com' | firebase functions:secrets:set MAIL_USERNAME --data-file=- --project your-project-id
printf '%s' 'your-app-password' | firebase functions:secrets:set MAIL_PASSWORD --data-file=- --project your-project-id
```

In PowerShell, write the value to a file and pass `--data-file=file.txt`, then delete the file ([Payment Gateways](doc:admin/payment-gateways) shows both forms).

### Set the server

```bash title="functions/.env"
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SCHEME=smtp
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME=Evento
```

### Redeploy the functions that send email
`bootstrapUser`, `bookEvent`, `setRsvp`, `donate`, `purchasePlan`, `buyCredits`, `subscribeHostPlan`, `cancelBooking`, `cancelEvent`, `sendCampaign`, `reminders`, `verifyPayment`, `paymentWebhook`, `adminRefundOrder` and `adminUpdateEvent`. A function can only read the secrets it declares, so `firebase deploy --only functions` is the simplest way.
:::

## Gmail and Google Workspace

Gmail rejects your normal password over SMTP. Use an **app password**:

:::steps
### Turn on 2-Step Verification
In your Google Account, open **Security** and turn on **2-Step Verification**.

### Create an app password
Open **Security → App passwords** (search for "App passwords" if the entry is hidden), give it a name such as *Evento*, and copy the 16-character password.

### Store it
Store the Gmail address as `MAIL_USERNAME` and the app password as `MAIL_PASSWORD`. Spaces in the app password don't matter; the code removes them.

### Use the matching From address
Keep `MAIL_FROM_ADDRESS` equal to the Gmail address, or to an alias added under Gmail **Settings → Accounts → Send mail as**. Otherwise Gmail replaces the From address with the account's own.
:::

Settings: `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587`, `MAIL_SCHEME=smtp` (or port `465` with `MAIL_SCHEME=ssl`).

:::warning Sending limits
A personal Gmail account can send about **500 messages a day**; Google Workspace allows more (about 2,000 a day per user). One campaign to a large event can use that up. For production, use a transactional email service.
:::

## Other providers

Any SMTP service works. Use the host, port and login from the provider's dashboard:

| Provider | `MAIL_HOST` | Port / scheme | Login |
|---|---|---|---|
| Google Workspace | `smtp.gmail.com` | 587 / `smtp` | Workspace user + app password |
| Microsoft 365 | `smtp.office365.com` | 587 / `smtp` | Mailbox + password (SMTP AUTH must be enabled for it) |
| Amazon SES | `email-smtp.<region>.amazonaws.com` | 587 / `smtp` | SES SMTP credentials |
| SendGrid | `smtp.sendgrid.net` | 587 / `smtp` | `apikey` + your API key |
| Mailgun | `smtp.mailgun.org` | 587 / `smtp` | SMTP credentials of your domain |
| Brevo | `smtp-relay.brevo.com` | 587 / `smtp` | SMTP login + SMTP key |

Check the current values in your provider's documentation. With a transactional service, verify your sending domain (SPF and DKIM records) so messages don't land in spam.

## Templates

All templates share one layout: a dark header with the logo and "Evento", a lilac bar, a title, the content, a button, and a footer with *"You can manage email notifications in the app under Settings › Notifications."* Each message has an HTML and a plain-text version.

| Template | When it is sent | Respects the user's email switch |
|---|---|---|
| **Welcome** (*Welcome to Evento 🎉*) | First sign-in, when `bootstrapUser` creates the profile | Yes, **General** |
| **Booking** (*Your tickets: …* / *RSVP confirmed: …*) | A paid booking (`bookEvent`, or `verifyPayment` after a gateway payment) or a free RSVP (`setRsvp`). One card per ticket with a QR code (`evento:ticket:<id>`, attached inline) and a link to the ticket; paid orders include the receipt | Free RSVPs follow **Events You Attend**; paid tickets are always sent |
| **Receipt** (*Receipt EV-…: …*) | Evento plan, credit pack or paid host-plan subscription. Headings such as *Welcome to Growth*, *Credits added*, *You're subscribed to …* | Always sent |
| **Plan notice** (*Your Growth plan ends on …*) | From the `reminders` job: 3 days before a prepaid plan or paid host-plan subscription ends, and when it has ended. Includes a button to renew | Always sent |
| **Donation** (*Thank you for supporting …*) | A donation on a fundraiser | Always sent |
| **Refund** (*Refund for order EV-…*) | A paid order refunded by the attendee, the host, an event cancellation or an admin | Always sent |
| **Campaign** | A host's campaign on the **Email** channel, sent now or by the `reminders` job when scheduled | Yes, **Events You Attend** |

![Welcome email](/docs/evento/images/email-welcome.webp "Welcome")
![Donation email](/docs/evento/images/email-donation.webp "Donation receipt")
![Campaign email](/docs/evento/images/email-campaign.webp "Host campaign")

The **Payment** line shows how the order was paid, for example *VISA •••• 4242 via Stripe (test mode)*, *Test mode (no real charge)* for a Demo card order, or the charged amount in INR for Razorpay with an FX rate.

Not sent by Evento:

- Approval requests: a held booking gets no booking email, and approval in `reviewRsvp` sends an in-app notification only.
- Guests added at the door by the host, and refunds for them.
- Email verification and password reset: Firebase Authentication sends those (**Authentication → Templates** in the Firebase console).
- Event reminders and Network Sync reminders: in-app only.

To change wording or colours, edit the `T` object (`welcome`, `booking`, `receipt`, `planNotice`, `donation`, `refund`, `campaign`) and `layout()` in `mail.js`. The footer link text `evento-infidec.web.app` is hard-coded in `layout()`; change it to your domain. Then redeploy.

## Who is skipped

| Rule | Status logged |
|---|---|
| Address at a blocked domain (`example.com` and the other defaults, or `MAIL_BLOCK_DOMAINS`). All demo and seed accounts use `example.com`, so they are never emailed | `skipped-example` |
| The recipient turned off email for that category (`notificationPrefs.items.<category>.email === false`) | `skipped-prefs` |
| No valid address on the profile | `no-address` |
| SMTP not configured | `not-configured` |

## Test with TEST_EMAIL_TO

Set `TEST_EMAIL_TO=you@yourdomain.com` in `functions/.env` and redeploy. Every email then goes to that inbox, including mail for `example.com` accounts, with the subject tagged `[TEST → original@address]`, and the status is `sent-test-override`. Remove it before going live, or real users will get nothing.

`tools/mail_test.js` sends one of each template (welcome, booking, receipt, plan notice, donation, refund, campaign) straight from `mail.js` to the sender's own inbox:

```bash title="Terminal"
node tools/mail_test.js          # sends six emails to MAIL_FROM_ADDRESS
node tools/mail_test.js --dry    # renders only: writes docs/qa/payments/mail_*.html
```

It reads `MAIL_HOST`, `MAIL_PORT`, `MAIL_SCHEME`, `MAIL_USERNAME`, `MAIL_PASSWORD` and `MAIL_FROM_ADDRESS` from `secret/.env` (git-ignored, create it yourself and never commit it) and your service-account key in `secret/`. Change the `evento-infidec` project ID in the script to yours. See [Test & Maintenance Tools](doc:api/tools).

## Delivery log

Every attempt adds a document to **`mailLog`**:

| Field | Value |
|---|---|
| `template` | `welcome`, `booking`, `receipt_plan`, `receipt_credits`, `receipt_subscription`, `plan_notice`, `donation`, `refund`, `campaign` |
| `to` | Masked address, for example `le***@gmail.com` |
| `uid` | Recipient's user ID, when known |
| `status` | `sent`, `sent-test-override`, `skipped-example`, `skipped-prefs`, `no-address`, `not-configured` or `failed` |
| `error` | The SMTP error for `failed` |
| `ref` | The related document, for example `orders/<id>` |
| `at` | Time |

The status is also written on the order: `emailStatus` for the booking, receipt or donation email, and `refundEmailStatus` for the refund email. A campaign stores a tally in `emailDelivery` (for example `{ sent: 40, "skipped-example": 3 }`). `mailLog` has no Firestore rule, so only the server and the Firebase console can read it. View it in **Firebase console → Firestore → mailLog**, sorted by `at`.

## Limits

- Messages are sent one by one over a pooled connection (2 connections, 100 messages each). A campaign goes out inside `sendCampaign` (5-minute timeout) or the `reminders` job, so very large audiences can hit the timeout or your provider's limit.
- Campaign emails count against the host's email allowance and credits ([Promos & Campaigns](doc:guide/promos-campaigns)). Your SMTP provider's own daily limit applies on top.
- SMS campaigns are still delivered in-app only.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Nothing arrives and `mailLog` shows `skipped-example` | The account uses `example.com`. Test with a real address or `TEST_EMAIL_TO` |
| `not-configured` | One of `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD` is empty in the deployed function. Set it and redeploy that function |
| `failed`, error `Invalid login` / `535` | Wrong username or password; with Gmail, use an app password |
| `failed`, error about TLS or `wrong version number` | Port and scheme don't match: use 587 with `smtp`, or 465 with `ssl` |
| `failed`, connection timeout | The host or port is wrong, or the provider blocks the connection |
| `skipped-prefs` | The user switched off email for that category in **Settings → Notifications** |
| Email lands in spam | Send from your own domain with SPF and DKIM, and keep `MAIL_FROM_ADDRESS` on that domain |
| Gmail stops sending mid-day | Daily sending limit reached; it resets after 24 hours. Move to Workspace or a transactional provider |
| No `mailLog` entries at all | The function did not run or was deployed before `mail.js` existed. Redeploy and check the function logs for `mail failed` |

Related: [Payment Gateways](doc:admin/payment-gateways), [Secrets & Environment](doc:installation/environment-configuration), [Notifications](doc:guide/notifications).

**Next:** [Sign-in & Navigation →](doc:admin/sign-in-navigation)
