---
title: Account
description: Settings → Account shows the workspace summary and the number of records stored in it. Booqora has no subscription plans, trial or seat limits.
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

## No plans, trial or seat limits

Booqora does **not** include subscription plans, a trial period, seat limits or any billing of workspaces:

- Every workspace has all features from the start, with no time limit.
- There is no limit on the number of team members ([Team & Security](doc:admin/team-security)).
- Nothing in the Rental Platform, the Mobile App or the Marketing Website asks for or collects a subscription payment.

Customer payments for rentals are a separate thing: each business connects its **own** Razorpay, Stripe or PayPal account and receives the money directly ([Payment Gateways](doc:admin/payment-gateways)).

:::note Selling access to your installation
If you want to charge rental businesses for using your installation, that is a feature you would have to build yourself (for example with a subscription service and server-side checks in the Cloud Functions and Firestore rules). It is not part of this item.
:::

**Next:** [Bora Assistant →](doc:admin/assistant)
