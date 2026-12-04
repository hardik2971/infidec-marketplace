---
title: Contacts & Import
description: Manage the people your agents call: add contacts, import a CSV with column mapping and validation, record consent, maintain the do-not-call list, bulk-edit and export.
---

**Contacts** (**Engage → Contacts**, `/app/contacts`) holds every lead and customer your agents can call, with consent, do-not-call status and lead scores. Viewing needs `contacts.view`; adding, importing and editing needs `contacts.manage`; **Export** needs `contacts.export`.

![Contacts](/docs/voxpilot/images/platform-contacts.webp "Contacts and Do-not-call list tabs, Export, Import CSV, Add contact, filters and the list with tags, stage, score and consent")

The page has two tabs: **Contacts** and **Do-not-call list**. The header has **Export**, **Import CSV** and **Add contact**.

## The contact list

- **Search** by name, phone, email or company.
- **Filters**: tag, stage, consent, temperature, **Active** or **Archived**, and sort by **Newest**, **Name**, **Lead score** or **Last called**. **Clear** resets them.
- **Columns**: Contact, Phone (a red icon marks numbers on the do-not-call list), Tags, Stage, Score, Consent and Last called.
- **Bulk actions** on selected rows: **Add tag**, **Set stage**, **Set consent**, and archive or **Restore**. Consent changes are audited; only mark consent as granted when you hold evidence for every selected contact.

## Adding a contact

**Add contact** opens a form: **First name**, **Last name**, **Phone** (required, with the country code), **Email**, **Company**, **Tags** (comma separated), **Timezone** (blank = workspace timezone), **Lead stage**, the **Consent** block (**Status**, **Source**, **Purpose**, **Evidence reference**) and **Notes**. Phone numbers are normalised to E.164, and a warning appears if the number already exists.

## Consent statuses

| Status | Meaning | Called by campaigns? |
|---|---|---|
| `granted` | You hold consent (record the source and evidence) | Yes |
| `unknown` | No consent recorded. Unknown consent is never treated as consent. | No, while the workspace requires consent |
| `denied` | The contact said no | Never |
| `revoked` | Consent withdrawn, for example "do not call" during a call | Never |

Whether `unknown` contacts can be called depends on **Require consent** in [Compliance & Do-Not-Call](doc:admin/compliance), which is on by default.

## Importing a CSV

**Import CSV** opens the import wizard at `/app/contacts/import`. It has four steps: **Upload**, **Map columns**, **Validate** and **Import**.

![Contact import](/docs/voxpilot/images/platform-contact-import.webp "The CSV import wizard")

:::steps
### Upload
Drop a `.csv` file (under 15 MB) or click to browse.

### Map columns
VoxPilot guesses the mapping from your headers. Check each field (table below); only **Phone** is required. Under **Custom fields**, keep extra columns (for example monthly bill or roof type) as custom fields your agents and workflows can use.

### Set import options
**Default country** (used to parse numbers without a country code), **Default consent** (only choose granted if you hold evidence), **Consent source**, **Existing contacts** (**Skip duplicates** or **Update existing contacts**, matched by normalised phone number) and **Add tags to every row**.

### Validate
**Validate n rows** runs a dry run. Tiles show **Valid rows**, **New contacts**, **Duplicates** (or **Will update**), **Invalid**, **On DNC list** and **Consent unknown**, plus a preview of how rows will be saved and a list of issues by row.

### Import
**Import n contacts** commits. **Adjust mapping** goes back. When it finishes, **View contacts** opens the list.
:::

| Field | Header names recognised automatically |
|---|---|
| **Phone** (required) | phone, mobile, cell, tel, telephone, phone number, number, whatsapp |
| **First name** / **Last name** | first name, given name, fname / last name, surname, family name, lname |
| **Full name** | name, full name, contact name |
| **Email** | email, e-mail, email address |
| **Company** | company, organisation, organization, business, account |
| **Tags** | tag, tags, label, segment |
| **Timezone** | timezone, time zone, tz |
| **Country (ISO code)** | country, country code |
| **Consent (yes/no)** | consent, opt in, opted in, permission, marketing consent |

The consent column accepts `yes`, `y`, `true`, `granted`, `opted_in` or `opt-in` (→ granted), `no`, `n`, `false` or `denied` (→ denied) and `revoked`. Anything else uses the default consent.

| Issue | What happens |
|---|---|
| Malformed phone number | Row rejected (**Invalid**) |
| Duplicate phone within the file | Second row rejected |
| Already exists in contacts | Skipped, or updated if you chose **Update existing contacts** |
| On the do-not-call list | Imported but never dialled |

**Recent imports** keeps a report of every import (file, date, rows, created, updated, invalid, consent unknown) for auditing.

:::warning Consent is your responsibility
Mark consent as granted only when you can prove it. Campaigns skip unknown-consent contacts while consent is required, and the AI and recording disclosures still play on every call.
:::

## The do-not-call list

The **Do-not-call list** tab lists suppressed numbers with **Reason**, **Source** and **Added** date. Numbers here are never dialled by any campaign, even if they are re-imported, and WhatsApp messaging to them is blocked.

| Source | How the number got here |
|---|---|
| `call_outcome` | The caller asked not to be contacted (disposition **Do not call**), or a flow used **Add to do-not-call** |
| `manual` | Added by a team member |
| `api` | Flagged as do-not-call in an API contact import |
| `workflow` | Added by a workflow action ([Integrations, Webhooks & Workflows](doc:admin/integrations)) |

**Add to do-not-call list** takes a **Phone number** and **Reason**. Matching contacts are marked consent revoked and removed from pending campaign queues.

## Contact detail

Click a contact to open `/app/contacts/:id`: contact details, tags (add or remove inline), custom fields and notes; **Consent & compliance** (source, purpose, evidence, recorded time, DNC status and **Add to do-not-call list**); **Call history**; **Appointments**; **Tasks** (with a **New follow-up task** dialog); **Campaigns**; and a WhatsApp card. The header lets you change the **Lead stage**, **Edit**, archive or **Restore**.

![Contact detail](/docs/voxpilot/images/platform-contact-detail.webp "A contact with consent, call history, appointments and tasks")

## Related

- [Leads & CRM Pipeline](doc:admin/leads-crm)
- [Campaigns](doc:admin/campaigns)
- [REST API & API Keys](doc:api/rest-api) (create and import contacts by API)
