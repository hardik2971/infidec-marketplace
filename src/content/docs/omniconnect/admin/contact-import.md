---
title: Import & Export Contacts
description: Import contacts from a CSV or Excel (.xlsx) file: match columns, set a default country code and tags, review repeats and bad rows, then export as CSV.
---

The importer (`/contacts/import`, **Contacts → Import**) turns a CSV or Excel file into contacts in four steps: **Upload**, **Match columns**, **Review** and **Done**. It checks every number before anything is saved, so you see invalid and repeated rows first. Export works the other way and downloads your contacts as a CSV.

Importing and exporting need the **Owner**, **Administrator** or **Contact manager** role.

![Contact import](/docs/omniconnect/images/platform-contact-import.webp "The import wizard: upload a CSV or Excel file, match columns, review and import")

## Prepare your file

The importer reads **CSV** files (`.csv`, or `.txt` with comma-separated values) and **Excel workbooks** (`.xlsx`). From a workbook it reads the first worksheet; formulas are read as their last calculated value. Older `.xls` workbooks are not accepted: save them as `.xlsx` or CSV first. From Google Sheets, use **File → Download** and pick `.xlsx` or CSV.

- The **first row must be the header** (column names). Every row below is one contact.
- You need **one column with the phone number**. Everything else is optional.
- Include the country code (`+44 20 7946 0958`, `447946...`). Numbers without one get the **default country code** you choose in step 2.
- Tags in one cell can be separated by commas, semicolons or `|` (`vip; wholesale`).
- Any other column (city, plan, birthday…) can be imported as a contact **attribute**.

```csv title="contacts.csv"
Name,Phone,Email,Tags,City
Ana Silva,+5511987654321,ana@example.com,vip;newsletter,São Paulo
Rahul Mehta,9876543210,,wholesale,Pune
```

:::note Size limit
One file can hold up to **10,000 rows**. A bigger file is refused on upload (*That file has n rows. Import up to 10,000 rows at a time; split the file and import each part.*), so split larger lists into several files. The number of contacts you can store in total depends on your plan; an import that would go over the limit is refused with a plan-limit message ([Billing, Plans & Limits](doc:admin/billing)).
:::

## Import step by step

:::steps
### Upload
Drag the file onto *Drop your CSV or Excel (.xlsx) file here, or click to choose*, or click the area to pick it. Empty rows are ignored. A file with no rows below the header is refused (*That file has no rows below the header.*), and so is any other file type (*Upload a .csv or .xlsx file. Older .xls workbooks: save them as .xlsx or CSV first.*).

### Match columns
The table lists each **Column in file** with a **Sample** value from the first row. For each column choose **Import as**:

| Option | Stored as |
|---|---|
| **Name** | Contact name (if empty, the number is used as the name) |
| **WhatsApp number** | The phone number. Exactly one column must use this. |
| **Email** | E-mail address |
| **Tags** | Tags (split on `,` `;` `\|`) |
| **Source** | Contact source; new source names are created automatically |
| **Attribute: *column*** | A custom attribute named after the column |
| **Don't import** | The column is ignored |

OmniConnect guesses a match from the header: columns with *phone*, *mobile*, *whatsapp*, *number* or *contact* become **WhatsApp number**, *mail* becomes **Email**, *name* → **Name**, *tag* or *label* → **Tags**, *source* → **Source**, and anything else an attribute.

Then set:

- **Default country code** (*For numbers without +*), for example `91`, `44` or `1`.
- **Tag everyone in this import**: tags added to every contact in the file, for example `expo-2026`.
- **Update contacts that already exist (matched by number)**: on by default. When on, existing contacts get the new name, e-mail, consent and attributes from the file (attributes are merged). When off, existing contacts are left as they are; they only receive the import tags.

Click **Check *n* rows**. If no column is set to WhatsApp number you see *Match one column to WhatsApp number.*

### Review
Four cards summarise the check:

| Card | Meaning |
|---|---|
| **New contacts** | Valid rows whose number is not a contact yet. Each one creates a contact. |
| **Already in your contacts** | Valid rows whose number is already a contact. The card reads *(will be updated)* or *(left as they are)*, following the **Update contacts that already exist** switch. |
| **Repeated rows in this file (skipped)** | Rows whose number repeats an earlier row in the same file; only the first one is used |
| **Can't be imported** | Rows with an invalid phone number or an invalid e-mail |

**Rows that will be skipped** lists the problem rows with the reason, for example *Row 14: Invalid phone number "12345".* or *Row 20: Duplicate of row 3.* (up to 50 are shown). Fix the file and upload it again, or continue: skipped rows are simply left out.

**Back to matching** returns to step 2. Click **Import contacts** to save.

### Done
*Import finished* shows how many contacts were **added**, **updated** and **skipped**. Choose **View contacts** or **Import another file**.
:::

### What else happens on import

- Contacts without a **Source** column get the source **Import**.
- Imported contacts are marked **Can receive campaigns** and start at the **Lead** stage ([Contacts](doc:admin/contacts#lifecycle-stage)).
- Tags that do not exist yet are created.
- Each new contact fires the *contact created* event: [outgoing webhooks](doc:admin/webhooks) subscribed to it are called and, when HubSpot is connected, the contact is synced there ([Integrations](doc:admin/integrations)).

:::warning Consent
Only import people who agreed to hear from you on WhatsApp. If some of them opted out of marketing, set them to **Opted out** after the import (or import them separately and switch consent off) so campaigns skip them.
:::

## Invalid numbers and duplicates

| Problem | Why it happens | Fix |
|---|---|---|
| *Invalid phone number* | Too short or long, letters in the number, or a local number with the wrong default country code | Add the country code in the file or set the right **Default country code** |
| *Duplicate of row n* | The same number appears twice in the file (formatting differences such as spaces or `+` don't matter) | Remove the extra row, or keep it; only the first is imported |
| *Invalid email* | The e-mail cell is not a valid address | Fix or clear the cell |
| Existing contact not changed | **Update contacts that already exist** was off | Run the import again with the switch on |

## Export contacts

:::steps
### Choose what to export
On **All contacts**, either tick the contacts you want, or leave nothing selected and set the **tag** filter and **search** to narrow the list.

### Export
Click **Export**. A file named `contacts-YYYY-MM-DD.csv` downloads.
:::

The CSV is UTF-8 (with a byte-order mark so Excel opens accented names correctly) and has these columns, followed by one column per attribute:

| Column | Contents |
|---|---|
| Name | Contact name |
| Country Code | Country calling code |
| Phone | National number |
| WhatsApp Number | Full international number |
| Email | E-mail |
| Company | Company name |
| Lifecycle Stage | `lead`, `opportunity` or `customer` |
| Source | Contact source |
| Tags | Tags |
| Allow Campaign | Campaign consent |
| Blocked | Whether the number is blocked |
| Created At | When the contact was created |

When phone-number masking is enabled for the workspace, roles other than owner and administrator get masked numbers in the export.

## Related

:::cards
- [Contacts](doc:admin/contacts) Edit, tag and manage contacts after the import.
- [Attributes & Segments](doc:admin/segments-attributes) Use imported columns in segments.
- [Broadcast Campaigns](doc:admin/campaigns) Send your first campaign to the imported list.
- [Integrations (HubSpot, Google Sheets)](doc:admin/integrations) Keep contacts in sync automatically.
:::
