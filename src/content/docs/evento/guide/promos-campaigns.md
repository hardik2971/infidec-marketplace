---
title: Promo Codes & Campaigns
description: How Evento hosts create percentage or fixed promo codes for paid tickets, and send or schedule email and SMS campaigns to their guests, with Growth plan allowances, credits and overage.
---

Two host tools help sell and fill an event: **promo codes** for discounts and **campaigns** to message guests. Both are opened from the event's **Manage** menu. The code is in `lib/features/host_manage/promos_screen.dart` and `campaigns_screen.dart`; promo codes are priced by `computeQuote` and campaigns are sent by `sendCampaign` in `evento_backend/functions/src/events.js`.

## Promo codes

![Promos](/docs/evento/images/app-promos.webp "Promo Codes list with status, uses and expiry")

### Who and when

Any host or co-host of an event with **paid** tickets. Free tickets cannot be discounted ("Not applicable to free events."). Paid tickets themselves need the Growth plan, so in practice promo codes are a Growth feature ([Evento Plans & Credits](doc:guide/plans-credits)). Codes can be added in the wizard's **Event Tickets** step or later from Manage → **Promo Codes** (`/manage/<id>/promos`).

### Create a code

:::steps
### Open the form
**New Code** (or **Create a Promo Code** when there are none). The form is titled **Create Promo Code**.

### Fill it in
| Field | Rules |
|---|---|
| **Code** | For example `EARLY20`. At least 3 characters; saved in capitals. "This code already exists" if taken |
| **Discount type** | **Percentage (%)** or **Fixed amount ($)** |
| **Percent off** / **Amount off** | Percentage up to 100% ("Max 100%") |
| **Max uses** | A number or **Unlimited** |
| **Expiry** | A date and time, or **Never expires** (**Clear expiry** removes it) |
| **Applicable tickets** | **Applies to all tickets** or selected ticket types |

### Save
"Promo code EARLY20 created". The code is stored in `events/<id>/promoCodes/EARLY20`.
:::

### Manage codes

Each code shows a badge ("20% OFF"), the discount and tickets, "Used 2/50" (or "Used 3 · Unlimited"), the expiry and a status: **Active**, **Paused**, **Expired** or **Used up**. Its menu has **Edit**, **Copy code**, **Pause** / **Activate** and **Delete** ("Guests will no longer be able to use this code."). Editing shows how many times the code has been used.

### How a code is applied

Guests type the code in the ticket picker ([Tickets, Checkout & Refunds](doc:guide/tickets-checkout#promo-codes)). The server (`loadPromo`) refuses codes that do not exist, are paused, expired or used up. A percentage applies to the eligible tickets; a fixed amount is taken off the eligible tickets once per order; the discount never exceeds the subtotal. Each successful booking adds one to `used`. Platform fees are calculated on the discounted price.

The **Host Dashboard** lists each code's uses and the orders that used it ([Sales, Guests & Summary](doc:guide/sales-guests)). In the demo, GenAI Builders Night has `AICOLLECTIVE` ($10 off, 1/100 uses) and `BUILDERS20` (20% off, 2/50 uses).

## Campaigns

![Campaigns](/docs/evento/images/app-campaigns.webp "Campaigns with the Email and SMS tabs and the monthly usage bar")

Manage → **Email & SMS Campaigns** (`/manage/<id>/campaigns`) has **Email** and **SMS** tabs with a usage bar ("Emails this month: 15 / 25K") and the list of sent and scheduled campaigns. Tap a campaign to read it.

### Plan rules

| Host plan | Email campaigns | SMS campaigns |
|---|---|---|
| **Community** | Not available: "Email & SMS campaigns … Available on the Growth plan and above." with **Upgrade Plan** | Not available |
| **Growth** | 25,000 per month | 5,000 per month |
| **Enterprise** | 50,000 per month | 10,000 per month |
| **Revenue Partner** | Unlimited | Unlimited |

Each recipient uses one credit. Allowances reset every calendar month. Bought credits are used after the allowance ([Evento Plans & Credits](doc:guide/plans-credits#credit-packs)).

### Send a campaign

:::steps
### Start
**New Email** or **New SMS**.

### Write it
**Campaign Title**, **Subject Line** (email), the **Event**, the **Audience** (**All guests**, **Going**, **Checked-in**, **Not checked-in**) and the content. **Generate ✨** drafts the text with AI from the event details.

### Send now or schedule
Choose **Send now** or **Schedule** (pick a future date and time), then **Send Email** / **Send SMS**.

### Confirmation
"Campaign sent" (with the number of recipients) or "Campaign scheduled for …".
:::

**Behind the scenes** `sendCampaign` checks the plan, builds the recipient list from the event's RSVPs (All = going, maybe and pending), checks the monthly allowance plus bought credits, records usage on the host (`credits.emailUsed` / `credits.smsUsed`) and stores the campaign in `events/<id>/campaigns`. A scheduled campaign is sent by the `reminders` scheduled function, which runs every 15 minutes.

### When you run out

If a campaign needs more credits than are left, "<Email/SMS> limit reached: You've used all the … credits included in your plan this month." offers **Buy Bulk Credits**, **Continue at overage rate** (Growth: $0.0008 per email, $0.018 per SMS; Enterprise: $0.0006 and $0.012) or **Upgrade Plan**. Near the limit, a banner shows "You've used 80% of your monthly … allowance" with **Get more**.

### How campaigns are delivered

![Campaign email](/docs/evento/images/email-campaign.webp "A campaign on the Email channel: title, From <host> · <event>, the message and View event")

| Channel | Delivery |
|---|---|
| **Email** | A real email over SMTP in the Evento template: your title as the heading, "From <host> · <event>", your message, a **View event** button and "You’re receiving this because you registered for this event on Evento." The subject is your **Subject Line** (or "<event>: <title>"). Every recipient with an account also gets the in-app notification "<event>: <title>" |
| **SMS** | No SMS gateway is connected: the message is delivered as the in-app notification only (`delivery: 'in_app'`). Credits and overage are still counted. Add Twilio to `sendCampaign` to send real SMS |

Email recipients who turned off the **Events You Attend** email switch, and addresses at `example.com` and other reserved test domains (all demo accounts), are skipped. Guests added at the door are emailed if they have an email address. The result is stored on the campaign as `emailDelivery`, a count per status (for example `{ sent: 42, "skipped-example": 3 }`). Scheduled email campaigns are sent the same way by the `reminders` job. SMTP setup and limits (a Gmail account sends about 500 emails a day) are in [Email (SMTP) & Templates](doc:admin/email-smtp).

:::danger Known issue: Checked-in audiences
The app sends the audiences **Checked-in** and **Not checked-in** as `checkedIn` and `notCheckedIn`, but `sendCampaign` expects `checked_in` and `not_checked_in` and treats unknown values as **All guests**. Until you align the two (in `campaigns_screen.dart` or in `events.js`), those campaigns go to every guest.
:::

## Related

- [Manage Your Event](doc:guide/manage-event)
- [Evento Plans & Credits](doc:guide/plans-credits)
- [Campaigns admin](doc:admin/campaigns) and [Promo Codes admin](doc:admin/promo-codes)
