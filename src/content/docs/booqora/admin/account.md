---
title: Account
description: Settings → Account shows the workspace summary and the number of records stored in it. Plans, trials and limits are on Settings → Plan & billing when the platform owner has switched subscription plans on.
---

**Settings → Account** (`/settings/account`, file `account_settings.dart`) shows a summary of the workspace and how many records it holds.

![Account](/docs/booqora/images/platform-settings-account.webp "Workspace card and record counts")

## Workspace card

| Shown | Source |
|---|---|
| Workspace name | `workspaces/{wid}.name` |
| Store address | `/s/{slug}` of the Online Store |
| Created | `createdAt` of the workspace |
| Your role | Owner, Admin or Member |

## Records

The **Records** card counts the **Orders**, **Products** and **Customers** stored in the workspace, with a **Refresh** button.

## Plans and limits

Subscription plans are **optional** and off in the package. While they are off, every workspace has all features with no time limit and no limit on products or team members.

When the platform owner switches them on, a **Plan & billing** section appears in Settings (`/settings/billing`) with the current plan, usage, the plans and checkout. Limits are enforced on the server. See [Subscription Plans](doc:admin/subscription-plans).

Customer payments for rentals are a separate thing: each business connects its **own** Razorpay, Stripe or PayPal account and receives the money directly ([Payment Gateways](doc:admin/payment-gateways)).

**Next:** [Bora Assistant →](doc:admin/assistant)
