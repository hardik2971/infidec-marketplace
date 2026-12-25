---
title: Billing, Plans & Credits
description: How VoxPilot credits work (1 credit ≈ 1 call minute), plan limits, changing plans, buying credit packs with Stripe, PayPal, Razorpay or the sandbox gateway, invoices and the credit ledger.
---

**Billing & Credits** (`/app/billing`, under **Configure**) shows your plan, credit balance, usage, invoices and the full credit ledger. Viewing needs `billing.view`; changing the plan and buying credits needs `billing.manage` (Owner and Billing Manager by default; Admins can view billing but not change it).

![Billing & Credits](/docs/voxpilot/images/platform-billing.webp "Billing & Credits: current plan, available and reserved credits, how credits work, plan usage and provider costs (billed separately)")

## How credits work

VoxPilot charges workspaces in **platform credits**. The sidebar shows the balance with the reminder **1 credit ≈ 1 call minute**. The default prices (set by the Super Admin in **Platform Settings**) are:

| Item | Default |
|---|---|
| Call time | **1 credit per started billable minute** |
| Phone number rental | **50 credits per number per month** (first month charged at purchase) |
| Reservation | At least **2 minutes** are reserved before each call starts |

The **How credits work** card on the page always shows the values your platform actually uses.

For each call, credits are first **reserved** so that a campaign cannot dial more than you can pay for. When the call ends, the used minutes are **consumed** and the rest of the reservation is **released**. If the balance is too low, new calls do not start and running campaigns pause automatically until you add credits.

:::note Credits are not provider charges
Twilio, Plivo, ElevenLabs and OpenAI bill their own accounts directly. The **Provider costs (billed separately)** card shows estimated provider costs for this month so you can reconcile them. Credits are what the platform charges your workspace.
:::

## Balance cards

| Card | Meaning |
|---|---|
| **Available credits** | Credits you can spend now. Turns amber below the low-balance threshold |
| **Reserved for live calls** | Held for calls in progress; released or settled when they end |
| **Consumed this month** | Credits used this calendar month, with the lifetime total |

When the balance drops below the **Low-credit alert threshold** ([Settings → Workspace](doc:admin/settings#workspace)), a **Credits are running low** banner appears, you get a notification and the `usage.threshold_reached` webhook event fires. A **Payment past due** banner appears when a subscription payment failed.

## Plans

**Current plan** shows the plan name, price, included credits per period, the renewal date (or **Ends on** after cancelling), the gateway and, during a trial, **Trial ends**. **Plan usage** compares your usage with the plan limits for AI agents, campaigns, contacts, phone numbers and team members.

The demo seed creates four plans. The Super Admin can change them in [Plans & Credit Packages](doc:superadmin/plans-packages).

| Plan | Price / month | Included credits | Agents | Contacts | Concurrent calls | Numbers | Team |
|---|---|---|---|---|---|---|---|
| Starter | Free | 100 | 2 | 500 | 2 | 1 | 2 |
| Growth | $49 | 1,000 | 10 | 10,000 | 10 | 5 | 10 |
| Scale | $199 | 5,000 | Unlimited | Unlimited | 50 | 25 | 50 |
| Enterprise | $499 | 15,000 | Unlimited | Unlimited | 200 | 100 | Unlimited |

New sign-ups start on the default plan (Starter) with trial credits.

### Change plan

:::steps
### Pick the billing period
Choose **Monthly** or **Annual · save ~17%**.

### Pick the gateway
Select the payment gateway. Stripe renews the plan automatically. **Razorpay (prepaid)** and **PayPal (prepaid)** charge once for one month or one year and do not renew on their own; see [Prepaid plans](#prepaid-plans).

### Upgrade or downgrade
Click **Upgrade**, **Downgrade** or **Switch to free** on a plan. For a paid plan you are sent to the gateway's checkout.

### Return to VoxPilot
After payment you come back to Billing, which shows **Confirming your payment…** until the gateway's verified webhook marks it paid. The plan changes only then.
:::

**Cancel subscription** keeps the plan active until the end of the current period, then moves the workspace to the free plan. Unused plan credits stay in your balance.

### Prepaid plans

A plan bought through Razorpay or PayPal is **prepaid**:

- The **Current plan** card shows **Paid until** and a **Renew** button instead of *Renews on* and *Cancel subscription*.
- **Renew** pays for another month or year. Renewing early adds the new period after the current end, so no days are lost, and the plan's credits are added again.
- You get a reminder in the app and by e-mail **7 days** and **1 day** before the end.
- If you do not renew, the workspace moves to the free plan when the paid period ends, and you get a notification. Buy the plan again any time to get its limits back.
- Buying a **different** plan starts a new paid period from the day of payment.

### Plan changes and team seats

Plan limits are enforced by the API. For team seats this means:

- **You cannot switch to a plan with fewer seats than your active members.** Choosing it shows, for example, *The Starter plan allows 2 team members and this workspace has 3 active. Remove or deactivate 1 member on the Team page first.* Deactivate or remove members on [Team](doc:admin/team-roles#seats), then change the plan.
- **Plan changes you did not choose** (the subscription was cancelled or not renewed, or the platform administrator changed your plan) never lock anyone out. Everyone keeps access, you get a notification *Your team is over its seat limit*, and you cannot invite or reactivate members until the workspace is within the plan or you upgrade.

## Credit packs

**Buy credit packs** sells one-time top-ups. Packs can use any configured gateway that can charge the pack's currency. Each pack shows the credits, any bonus and the price per credit. **Bonus credits expire after 90 days.**

| Pack (demo seed) | Credits | Bonus | Price |
|---|---|---|---|
| Boost | 500 | none | $25 |
| Pro Pack | 2,000 | +100 | $90 |
| Business Pack | 10,000 | +1,000 | $400 |
| Enterprise Pack | 50,000 | +7,500 | $1,800 |

After payment the toast reads **Payment confirmed — N credits added**.

## Payment gateways

The platform administrator configures the gateways in [Payment Gateways](doc:superadmin/payment-gateways). Only gateways that are configured **and** can charge the plan's or pack's currency are offered.

| Gateway | Plans (subscriptions) | Credit packs | Currencies |
|---|---|---|---|
| Stripe | Yes | Yes | Any |
| PayPal | No | Yes | USD, EUR, GBP, CAD, AUD, MXN, BRL, JPY |
| Razorpay | No | Yes | INR, USD |
| Sandbox (test mode) | Yes | Yes | Any |

The **sandbox** gateway is a built-in test checkout with no real money (test card `4242 4242 4242 4242`). It is on by default outside production and controlled by `SANDBOX_PAYMENTS`. Never enable it on a live platform with real customers.

If no gateway is configured, the page says so; if none supports subscriptions, plans cannot be changed but credit packs can still be bought.

## Invoices & payments

Every payment is listed with its invoice number, date, description, gateway, credits granted, amount and status. Click **View** to open the invoice and **Print / Save PDF** to print it or save it as a PDF. Card details are processed by the gateway and never stored by VoxPilot.

## Credit ledger

The **Credit ledger** is an append-only record of every credit movement. Filter it by type:

| Type | Meaning |
|---|---|
| `grant` | Plan, trial and bonus credits, and credits added by the platform administrator |
| `purchase` | Credits bought with a credit pack |
| `reserve` | Credits held when a call starts |
| `consume` | Credits used by a call or a phone number rental |
| `release` | Unused reservation returned after a call |
| `refund` | Credits reversed because the payment that granted them was refunded or reversed |
| `expire` | Bonus credits that expired |
| `adjustment` | Credits removed manually by the platform administrator |

Each row shows the date, type, description (with the expiry date for bonus credits), the credit change and the **Balance after**.

## Related

- [Plans & Credit Packages (Super Admin)](doc:superadmin/plans-packages)
- [Payment Gateways (Super Admin)](doc:superadmin/payment-gateways)
- [Third-Party Service Costs](doc:admin/third-party-costs)
- [Phone Numbers](doc:admin/phone-numbers)
