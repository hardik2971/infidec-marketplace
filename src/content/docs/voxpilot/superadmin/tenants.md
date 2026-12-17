---
title: Tenants (Workspaces)
description: Find any customer workspace, read its plan, credits and ledger, suspend or reactivate it, change its plan, grant or remove credits and open a read-only support session.
---

A **tenant** is one customer workspace, such as the demo "Brightline Solar". Everything a customer owns (agents, campaigns, contacts, calls, numbers, credits) belongs to exactly one tenant. **Tenants** (`/admin/tenants`) lists them all, and each row opens the tenant detail page.

![Tenants list](/docs/voxpilot/images/admin-tenants.webp "Every workspace with its owner, plan, status, credits, members and calls in the last 30 days")

## The tenants list

Search by **name or slug**, filter by **status** and **plan**, and page through 25 workspaces at a time.

| Column | Shows |
|---|---|
| Workspace | Name, slug, industry and a KYC badge (Verified, KYC submitted, KYC in review or KYC rejected) |
| Owner | Name and e-mail of the workspace owner |
| Plan | Current plan name |
| Status | The tenant status (see below) |
| Credits | Available credits. Fewer than 100 is highlighted in amber |
| Members, Calls 30d, Created | Team size, calls in the last 30 days, creation date |

## Tenant statuses

| Status | Meaning | Effect in the workspace |
|---|---|---|
| `trial` | New workspace on a trial plan | Works normally |
| `active` | Paying or free customer in good standing | Works normally |
| `past_due` | A payment failed | Works, with a banner: "Update billing to keep calling." |
| `suspended` | Stopped by you | API calls are refused with "This workspace is suspended. Contact support or review billing." Only billing, the current-workspace endpoint and notifications stay open |
| `closed` | Account closed | Same block as suspended. When the last member deleted their account, the detail page shows **Will be erased on …**: after 30 days the maintenance job erases the workspace with all its data and files, and its phone numbers return to the pool. Set the status back to **Active** before then to keep it; that cancels the erase. |

![Tenant detail](/docs/voxpilot/images/admin-tenant-detail.webp "Tenant detail with KPIs, plan and subscription, members, credit ledger and payments")

## The tenant detail page

`/admin/tenants/:id` shows the workspace slug, industry, country, time zone and creation date, a status badge and a KYC badge.

- **KPIs**: available credits (with reserved and consumed), calls and billable minutes, contacts and campaigns, agents and phone numbers.
- **Plan & subscription**: current plan, monthly price, trial end date and the last five subscriptions with provider, interval, period and status.
- **Members**: name, e-mail, role (built-in or custom role name), status and last login.
- **Credit ledger**: the latest 25 entries of the append-only ledger, with type, description, amount and running balance.
- **Payments**: the latest ten payments with invoice number or provider, amount and status.

The detail page shows metadata only. Call content needs a support session.

## Suspend, reactivate or change the plan

:::steps
### Open the tenant
Click the row in **Tenants**.

### Click Status & plan
Super Admins only. The dialog is titled **Change status & plan**.

### Pick the new status and/or plan
Choosing **Suspended** shows: "Suspending pauses running campaigns and blocks workspace access except billing."

### Enter a reason
At least 3 characters. It is recorded in the audit log and shown to the tenant.

### Save changes
The workspace gets a notification "Workspace status changed to …" with your reason.
:::

When a tenant is suspended, every **running** campaign is paused with the reason "Workspace suspended by platform". Reactivating does not restart them: the customer resumes campaigns themselves.

:::warning Plan changes do not bill
Changing the plan here only moves the workspace to that plan and its limits. It does not charge the customer, create a subscription or grant the plan's included credits. Use [Adjust credits](#adjust-credits) if you also want to give credits.
:::

## Adjust credits

Use **Adjust credits** for goodwill credits, manual top-ups after an offline payment or corrections.

| Field | Notes |
|---|---|
| Direction | **Add credits (grant)** or **Remove credits (adjustment)** |
| Amount | Whole number, not zero |
| Expires in (days) | Only for grants. Optional, 1–3650. Leave empty for no expiry |
| Reason | Required, at least 3 characters. Stored as "Admin adjustment: <reason>" |

Each click of **Apply adjustment** writes one immutable ledger entry (`grant` or `adjustment`), records `admin.credits_adjusted` in the audit log and notifies the workspace ("500 credits added" or "500 credits removed") with a link to its billing page. Each request carries an idempotency key, so a double click cannot apply it twice.

:::note Negative balances
A removal is allowed to take the balance below zero. The workspace then cannot place calls until it buys credits. See [Billing, Plans & Credits](doc:admin/billing-credits) for how customers see the ledger.
:::

## Support sessions (instead of impersonation)

VoxPilot has **no "log in as customer" impersonation**. Instead, any platform admin (Super Admin or Support) can open a **time-bound, read-only support session** to see a workspace the way its users do.

:::steps
### Click Support session
On the tenant detail page.

### Give a reason
At least 10 characters, for example a ticket reference.

### Choose a duration
15, 30 or 60 minutes.

### Start read-only session
You are taken to `/app` with an amber bar: "Read-only support session for <workspace> · expires … · all access is audited". Click **End session** to leave.
:::

During the session you have view permissions plus transcripts only. Every write request is refused with "Support sessions are read-only", recordings stay locked, and the tenant receives a notification "Platform support accessed your workspace" with the duration and reason. Start and end are audited (`admin.support_session_started`, `admin.support_session_ended`). All sessions are listed under **Platform Settings → Support sessions**.

## Related

- [Users](doc:superadmin/users)
- [Plans & Credit Packages](doc:superadmin/plans-packages)
- [Usage, Job Queue & Audit Log](doc:superadmin/usage-queue-audit)
- [Business Verification (KYC)](doc:admin/verification-kyc)
