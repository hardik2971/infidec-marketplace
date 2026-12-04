---
title: KYC Review
description: Review business verification submissions, approve or request changes, choose which countries require KYC and create Twilio regulatory bundles so workspaces can buy regulated numbers.
---

Many countries only allow a business to buy local phone numbers after it proves its identity. VoxPilot handles this with **Business Verification (KYC)**: a workspace submits company details and documents, and you review them in **KYC Review** (`/admin/kyc`). Once approved you can create carrier **regulatory bundles** with Twilio.

KYC Review is for **Super Admins only**. The menu item is visible to Support staff, but the API refuses them access to the queue and the documents.

![KYC Review](/docs/voxpilot/images/admin-kyc.webp "The KYC queue with status tabs, required countries and submissions waiting for review")

## How verification works end to end

:::steps
### The workspace submits
In the workspace app, **Business Verification** (`/app/verification`) collects the business name, registration number, address, contact and up to 10 documents (PDF, PNG or JPG, 10 MB each). See [Business Verification (KYC)](doc:admin/verification-kyc). Owners and admins can also submit from the mobile app (**More → Verification**), where documents are often phone photos (JPG) taken with **Take a photo**; check that they are legible before approving ([App Features Tour](doc:app/features-tour#business-verification-kyc)).

### You are notified
Every Super Admin gets a bell notification "Business verification submitted: <workspace>" linking to the submission.

### You review
Open the submission, check the details and documents, then **Approve**, **Request changes** or **Mark in review**.

### The workspace can buy numbers
With status **Verified**, the workspace can buy numbers in the required countries. If you created a regulatory bundle, it is attached to Twilio number purchases in that country automatically.
:::

## Statuses

| Status | Label | Meaning |
|---|---|---|
| `none` | Not started / Unverified | No submission yet |
| `draft` | Draft | The workspace is still editing. You cannot review it yet |
| `submitted` | Submitted | Waiting for you |
| `in_review` | In review | You marked it as being checked |
| `approved` | Verified | Approved. The workspace shows a Verified badge |
| `rejected` | Changes requested | You asked for changes. The workspace edits and re-submits |

The queue has tabs **Submitted**, **In review**, **Changes requested**, **Verified**, **Drafts** and **All**, each with a count. Submitted and in-review items sort to the top. Search by tenant or business name, slug or registration number.

## Required countries

The **Required countries** card lists the two-letter ISO codes where a workspace must be verified before buying numbers. The default list is DE, FR, IT, ES, NL, BE, AT, AU, GB, IE, IN, BR, MX, JP, SG and ZA. **US and CA never require it.** Add or remove codes and save. The change is audited as `kyc.settings_updated`.

When an unverified workspace tries to buy a number in a listed country, the purchase is refused with "Phone numbers in <country> require a verified business identity… Complete Business Verification under Settings → Business Verification first."

## Review a submission

Click a row to open the detail panel: tenant status, tenant verification, workspace country, submission and review dates, the business details and the **Documents** list. Opening a submission is itself audited (`kyc.viewed`).

| Decision | Button | What happens |
|---|---|---|
| Approve | **Approve** | Status `approved`. Notification and e-mail "Business verification approved" to the workspace owners and the submission contact |
| Request changes | **Request changes** | Needs **Notes to tenant** of at least 5 characters. Status `rejected`. Notification and e-mail "Business verification needs changes" with your notes |
| Mark in review | **Mark in review** | Status `in_review`. Bell notification "Business verification in review" only, no e-mail |

Notes are shown to the tenant, so write them as instructions, for example "The proof of address must be dated within the last 3 months." Each decision is audited as `kyc.approved`, `kyc.rejected` or `kyc.marked_in_review`.

## Twilio regulatory bundles

A **regulatory bundle** is Twilio's package of business identity, address and documents that a regulator approves before numbers can be issued in a country. You can create one per country and number type straight from the submission.

:::steps
### Approve the submission first
Bundles can be created when the submission is **Verified** or **In review**. Otherwise you get "Approve the verification (or mark it in review) before creating regulatory bundles".

### Enter the country and number type
**Country** (for example `DE`) and **Number type**: Local, Mobile, National or Toll Free.

### Click Create bundle
VoxPilot looks up Twilio's business regulation for that country and type, creates the end user, address and supporting documents (using the business registration document), assigns them to a new bundle and submits it with status `pending-review`.

### Refresh the status
Click the refresh icon on the bundle to fetch the latest status from Twilio. Status changes are audited (`kyc.bundle_status_changed`).
:::

Bundles with status `twilio-approved` or `provisionally-approved` are attached automatically when the workspace buys a matching Twilio number in that country.

The Twilio account used is the workspace's own Twilio account if it has one, otherwise the platform account from [Providers & API Keys](doc:superadmin/providers), otherwise `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` from `.env`.

:::note Sandbox mode
Without Twilio credentials the panel shows **Sandbox mode** and "Twilio is not configured, so bundles are simulated (Sandbox) and are not submitted to a carrier." Sandbox bundles are approved immediately and labelled **Sandbox**, which is useful for demos only.
:::

:::tip Switching KYC off
The whole feature can be disabled with the **Business Verification (KYC)** plugin in [Plugins](doc:superadmin/plugins). Existing data is kept.
:::

## Related

- [Business Verification (KYC)](doc:admin/verification-kyc)
- [Phone Numbers & SIP Trunks](doc:superadmin/numbers-sip)
- [Twilio](doc:providers/twilio)
