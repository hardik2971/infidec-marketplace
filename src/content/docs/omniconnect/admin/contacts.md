---
title: Contacts
description: Manage your WhatsApp contacts: search and filter, add and edit, tags, custom attributes, campaign consent, sources, blocking, deleting and starting a chat.
---

**Contacts** (`/contacts`, sidebar **Engage → Contacts**) is the address book of your workspace: everyone you can talk to on WhatsApp. Contacts are created automatically when a customer messages you, when you import a file, from integrations (for example Shopify or the public API), or by hand.

The Contacts module opens for the **Owner**, **Administrator** and **Contact manager** roles. Contact managers can add, edit, delete, import and export; operators can also create and edit contacts through the inbox. The number of contacts you can store depends on your plan ([Billing, Plans & Limits](doc:admin/billing)).

![Contacts list](/docs/omniconnect/images/platform-contacts.webp "The contacts list with search, tag and consent filters, and bulk selection")

The tabs under the page title switch between **All contacts**, **Segments**, **Attributes**, **Import** and **Blocked**.

## The contact list

| Column | Contents |
|---|---|
| **Name** | Avatar, name and e-mail. Sortable. |
| **WhatsApp number** | The full number with country code |
| **Tags** | Up to three tags, then **+n** |
| **Source** | Where the contact came from |
| **Campaigns** | **Subscribed** or **Opted out** |
| **Added** | How long ago the contact was created. Sortable. |

### Search and filters

- **Search name, number or email** finds contacts as you type.
- **All tags** narrows the list to one tag.
- **Any consent** / **Can receive campaigns** / **Opted out** filters by campaign consent.

Click a row to open the contact. The URL then carries the contact (`/contacts?id=…`), so you can share a link to it.

## Add a contact

:::steps
### Open the form
Click **Add contact** in the page header. The **Add a contact** form opens.

### Fill in the details

| Field | Notes |
|---|---|
| **Name** | Required |
| **Country code** | Required, digits only without `+` (for example `91`, `44`, `1`) |
| **WhatsApp number** | Required, the number without the country code |
| **Email** | Optional |
| **Source** | Optional; choose from your contact sources |
| **Tags** | Type a tag and press <kbd>Enter</kbd>; existing tags are suggested |
| **Can receive campaigns** | On by default. *Turn off if this person opted out of marketing.* |

### Save
Click **Add contact**. The number is checked and stored in international format; a number that already exists in the workspace is refused. The tags, source and campaign consent are saved with the contact.

### Add attributes
Custom fields are set on the contact itself: click the new row to open it, then in **Attributes** pick an **Attribute**, type a **Value** and click **Add attribute** (the **+** button). See [Attributes](#attributes).
:::

:::tip Faster ways to add contacts
Import a spreadsheet ([Import & Export Contacts](doc:admin/contact-import)), connect [Shopify or Google Sheets](doc:admin/integrations), or let them arrive on their own: every new person who messages your WhatsApp number becomes a contact.
:::

## Contact details

The contact sheet shows the avatar, name and number, and badges for **Can receive campaigns** or **Opted out of campaigns** and **Blocked**. Below:

- **Email**, **Source**, **Added** date and **Tags**.
- **Attributes**: the contact's custom fields.

Buttons at the top:

| Button | What it does |
|---|---|
| **Message** | Opens (or creates) the contact's conversation in the [Team Inbox](doc:admin/team-inbox). If the customer has not written in the last 24 hours, start with a template. |
| **Edit** | Opens the same form as **Add contact** to change any field |
| Delete (bin) | *Delete name? Their conversation history stays in the inbox.* |

### Attributes

Attributes are custom fields such as `city`, `plan` or `birthday`. In the **Attributes** section, pick an **Attribute** from the list, type a **Value** and click **Add attribute**. Remove one with its ×. A contact can hold up to 50 attributes. Create the list of attribute names first in [Attributes & Segments](doc:admin/segments-attributes); they can then be used in segments, chatbots and as campaign variables.

## Tags

Tags are free labels on a contact, such as `vip`, `wholesale` or `expo-2026`. Add them in the contact form, during import, from the inbox, or automatically with chatbots and [automation rules](doc:admin/automation-rules). Use them to filter the list, build [segments](doc:admin/segments-attributes) and target [campaigns](doc:admin/campaigns). A contact can have up to 50 tags.

The full tag list, with colour and usage count, is managed in **Settings → Tags**.

## Campaign consent (opt-in)

The **Can receive campaigns** switch records whether the person agreed to receive marketing messages.

| State | Effect |
|---|---|
| **Subscribed** (on) | The contact can be included in broadcast campaigns |
| **Opted out** (off) | The contact is skipped by campaigns and excluded from the **Everyone** audience. Replies in the inbox still work. |

Consent changes when you edit the contact, when an integration or the public API sets it, or when a flow uses the chatbot engine's `subscribe` / `unsubscribe` actions (for example a bot generated with AI that opts people out when they reply "STOP"). Customers who ask to stop should be switched to **Opted out** straight away.

:::warning WhatsApp policy
Meta requires opt-in before you send marketing messages. Keep consent accurate; repeated blocks and reports from customers lower your number's quality rating and messaging limits.
:::

## Contact sources

The **Source** records where a contact came from: imported contacts get **Import** (or the source column of the file), Shopify contacts get **shopify**, and you can create your own (website, store, event…) in **Settings → Contact sources** (*Track where contacts come from, like your website, a store or an event.*). Sources can be used in segments.

## Blocking

A blocked number cannot message you and is skipped by campaigns; the contact shows the **Blocked** badge. When a WhatsApp number is connected, the number is blocked on WhatsApp too.

The **Blocked** tab (`/contacts/blocked`, also under **Settings → Blocked contacts**) lists every blocked number with **Contact**, **WhatsApp number** and the **Blocked** date, and a **Search blocked numbers** box.

:::steps
### Open the form
On the **Blocked** tab, click **Block number**.

### Enter the number
Fill in **Country code** and **WhatsApp number** (or type the full number with `+`). **Name** is optional and is used when the number is not a contact yet.

### Block
Click **Block number**. The number appears in the list.
:::

You can also block a contact from their conversation in the inbox (**⋮ → Block contact**).

To unblock, click **Unblock** on the number's row and confirm (*They'll be able to message you again.*), or use **⋮ → Unblock contact** in the conversation.

## Delete contacts

- **One contact**: open it and click the bin icon.
- **Several contacts**: tick the rows (the header checkbox selects the page), then click **Delete** in the selection bar and confirm *Delete n contacts?* Up to 5,000 contacts can be deleted in one go.

Deleting removes the contact record; their conversation history stays in the inbox.

:::danger
Deleting contacts cannot be undone. Export them first if you may need the data later.
:::

## Export

**Export** in the toolbar downloads a CSV (`contacts-YYYY-MM-DD.csv`) of the selected contacts, or of the current tag and search filter when nothing is selected. See [Import & Export Contacts](doc:admin/contact-import#export-contacts).

## Related

:::cards
- [Import & Export Contacts](doc:admin/contact-import) Bring in a CSV and download your list.
- [Attributes & Segments](doc:admin/segments-attributes) Custom fields and saved audiences.
- [Broadcast Campaigns](doc:admin/campaigns) Message your contacts at scale.
- [Team Inbox](doc:admin/team-inbox) Talk to a contact.
:::
