---
title: Business Verification (KYC)
description: Verify your business once to buy phone numbers in regulated countries: fill in the five-step form, upload documents, submit for review and track the status and regulatory bundles.
---

Regulators in many countries require a verified business identity (KYC, "know your customer") before phone numbers can be assigned to you. **Business Verification** (`/app/verification`, under **Configure**) is where a workspace submits that identity for review by the platform's compliance team (the Super Admin).

![Business verification](/docs/voxpilot/images/platform-verification.webp "Business verification: status, submitted details, required countries and regulatory bundles")

| Who | Can |
|---|---|
| Members with `numbers.view` | See the status and submitted details |
| Members with `compliance.manage` (Owner, Admin) | Edit, upload documents and submit |

The menu item appears only while the **KYC** plugin is switched on in **Super Admin → Plugins** ([Plugins](doc:superadmin/plugins)).

## When you need it

The **Where verification is required** card lists the countries whose numbers need an approved verification. The default list is Germany, France, Italy, Spain, the Netherlands, Belgium, Austria, Australia, the United Kingdom, Ireland, India, Brazil, Mexico, Japan, Singapore and South Africa. The Super Admin can change it in [KYC Review](doc:superadmin/kyc).

United States and Canada numbers do not require business verification. If you try to buy a number in a listed country without approval, [Phone Numbers](doc:admin/phone-numbers) shows **Business verification required**.

## Statuses

| Status | Label | Meaning |
|---|---|---|
| `none` | **Not started** | Nothing submitted yet |
| `draft` | **Draft** | Details saved; not submitted |
| `submitted` | **Submitted** | Waiting for review. Reviews usually complete within 1–2 business days |
| `in_review` | **In review** | The compliance team is reviewing it; details are locked |
| `approved` | **Verified** | Approved. You can buy numbers in regulated countries |
| `rejected` | **Changes requested** | The reviewer's notes explain what to fix; update and re-submit |

Every status change fires the `kyc.updated` event, which you can send to a webhook ([Integrations, Webhooks & Workflows](doc:admin/integrations)).

## Submit your verification

The form has five steps: **Business**, **Address**, **Contact**, **Documents** and **Review**. Your progress is saved as a draft (**Save draft**), so you can finish later.

:::steps
### Business
Enter the **Legal business name**, **Business type** (Sole proprietor, Partnership, Limited company (LLC / Ltd / GmbH), Corporation, Non-profit or Government entity), the **Registration number** (company / trade register number), an optional **Tax ID** (VAT, EIN, GST or equivalent) and **Website**. Use the details exactly as they appear on your official documents.

### Address
Enter the registered address: **Address line 1**, optional line 2, **City**, **State / region**, **Postal code** and **Country**.

### Contact
Enter the **Full name** of an authorised representative of the business, their **Email** and, optionally, **Phone**.

### Documents
Choose a **Document type** and a **File**, then upload. You need at least one document before you can submit.

### Review
Check the summary. If something is missing, the **A few things are missing** callout lists each field with a link to its step. When everything is complete, **Ready to submit** appears; click **Submit for review**.
:::

### Documents

| Document type | Example |
|---|---|
| Business registration certificate | Certificate of incorporation or trade register extract |
| Proof of address (utility bill, lease) | A recent bill or lease in the business name |
| Tax registration certificate | VAT / GST registration |
| Authorised representative's ID | Passport or national ID of the contact |
| Other supporting document | Anything else the reviewer asks for |

Files can be PDF, PNG or JPG, up to **10 MB** each and **10 documents** per submission. Documents are stored encrypted and are only visible to your workspace admins and the platform's compliance team. Links to view a document expire after a few minutes.

## After submission

- While the status is **Submitted**, **Changes requested** or **Verified**, you can click **Update details** to reopen the submission as a draft. While it is **In review** it cannot be reopened.
- If you reopen a **Verified** submission, your existing verification stays valid while you edit. The new details are reviewed before they replace the approved ones.
- If changes are requested, read the reviewer's notes in the red callout, fix the details or upload a new document, and submit again.

## Regulatory bundles

For Twilio numbers, the compliance team can create **regulatory bundles** (carrier registrations) from your approved verification. They are listed on the page with their status and number type. Bundles are created after approval, when you request numbers in a regulated country; new numbers in that country are then bought with the bundle attached. Bundles created without Twilio credentials are marked **Sandbox**.

:::note
Verification is a regulatory gate for buying numbers. It does not replace the calling rules in [Compliance & Do-Not-Call](doc:admin/compliance), which apply to every call.
:::

## On the mobile app

Owners and admins can also complete verification in the mobile app (**More → Verification**): fill in the details, add documents with **Take a photo**, **Choose from photos** or **Choose a file**, and **Submit for review**. A verified workspace can be re-opened with **Update my details**. See [App Features Tour](doc:app/features-tour#business-verification-kyc).

## Related

- [Phone Numbers](doc:admin/phone-numbers)
- [KYC Review (Super Admin)](doc:superadmin/kyc)
- [Compliance & Do-Not-Call](doc:admin/compliance)
