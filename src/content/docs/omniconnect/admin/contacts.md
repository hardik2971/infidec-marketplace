---
title: Contacts
description: Manage your contacts: search and filter, add and edit, company and lifecycle stage, tags, attributes, campaign and e-mail consent, the contact page with notes and activity, sources, blocking, deleting and starting a chat.
---

**Contacts** (`/contacts`, sidebar **Engage → Contacts**) is the address book of your workspace: everyone you can talk to. Contacts are created automatically when a customer writes to you on any connected channel, when you import a file, from integrations (for example Shopify or the public API), from Meta lead forms ([Leads](doc:admin/leads)), or by hand.

The Contacts module opens for the **Owner**, **Administrator** and **Contact manager** roles. Contact managers can add, edit, delete, import and export. Operators can create and edit contacts, add notes and open the contact page from the inbox, but cannot delete, import or export. The number of contacts you can store depends on your plan ([Billing, Plans & Limits](doc:admin/billing)).

![Contacts list](/docs/omniconnect/images/platform-contacts.webp "The contacts list with search, tag, stage and consent filters, and bulk selection")

The tabs under the page title switch between **All contacts**, **Ad leads** ([Leads](doc:admin/leads)), **Segments**, **Attributes**, **Import** and **Blocked**.

## The contact list

| Column | Contents |
|---|---|
| **Name** | Avatar, name, and the company and e-mail underneath. Sortable. |
| **WhatsApp number** | The full number with country code |
| **Stage** | The lifecycle stage: **Lead**, **Opportunity** or **Customer** |
| **Tags** | Up to three tags, then **+n** |
| **Source** | Where the contact came from |
| **Campaigns** | **Subscribed** or **Opted out** |
| **Added** | How long ago the contact was created. Sortable. |

### Search and filters

- **Search name, number or email** finds contacts as you type.
- **All tags** narrows the list to one tag.
- **Any stage** narrows the list to one lifecycle stage.
- **Any consent** / **Can receive campaigns** / **Opted out** filters by campaign consent.

Click a row to open the contact in a side panel. The URL then carries the contact (`/contacts?id=…`), so you can share a link to it. **Open full page** in the panel opens the [contact page](#the-contact-page).

:::note Hidden phone numbers
When phone masking is switched on for the workspace, roles other than Owner and Administrator see masked numbers in the list, the contact panel and exports, and cannot change a contact's number.
:::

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
| **Company** | Optional, up to 255 characters |
| **Stage** | **Lead**, **Opportunity** or **Customer**. A new contact starts as **Lead**. |
| **Source** | Optional; choose from your contact sources |
| **Tags** | Type a tag and press <kbd>Enter</kbd>; existing tags are suggested |
| **Can receive campaigns** | On by default. *Turn off if this person opted out of marketing.* |
| **Unsubscribed from marketing email** | Off by default. *Set by the unsubscribe link in campaign mail. Campaigns skip email for them and use their next channel.* |

### Save
Click **Add contact**. The number is checked and stored in international format; a number that already exists in the workspace is refused. The tags, source and consent are saved with the contact.

### Add attributes
Custom fields are set on the contact itself: click the new row to open it, then in **Attributes** pick an **Attribute**, type a **Value** and click **Add attribute** (the **+** button). See [Attributes](#attributes).
:::

:::tip Faster ways to add contacts
Import a spreadsheet ([Import & Export Contacts](doc:admin/contact-import)), connect [Shopify or Google Sheets](doc:admin/integrations), collect leads from Meta ads or your website ([Leads](doc:admin/leads)), or let them arrive on their own: every new person who writes to one of your channels becomes a contact.
:::

## The contact panel

Clicking a row opens a side panel with the avatar, name and number, **Open full page**, and badges for **Can receive campaigns** or **Opted out of campaigns**, the lifecycle stage, **Unsubscribed from email**, **Muted** and **Blocked**. Below: **Company**, **Email**, **Source**, **Added**, **Tags** and the contact's **Attributes**.

| Button | What it does |
|---|---|
| **Message** | Opens (or creates) the contact's conversation in the [Team Inbox](doc:admin/team-inbox). If the customer has not written in the last 24 hours, start with a template. |
| **Call** | Calls the contact through your phone number (shown when you can make phone calls and the contact has a number and is not blocked). See [Phone Calls & Numbers](doc:admin/phone-calls). |
| **Edit** | Opens the same form as **Add contact** to change any field |
| Delete (bin) | *Delete name? Their chats, notes and appointments are deleted too. Deals are kept.* |

### Change a contact's number

When you change the number of a contact who already has WhatsApp or SMS chats, OmniConnect asks first (**Change this contact's number?**): new WhatsApp messages go to the new number, earlier messages stay in the same chat, and messages from the old number will start a new contact. Click **Change number** to go ahead. A number that already belongs to another contact is refused; edit or delete that contact first.

## The contact page

**Open full page** (or a link to `/contacts/details?id=…`) shows everything about one person. Operators reach it from the inbox too.

The header shows the name, number and company, with **Message**, **Edit**, **Mute** / **Unmute** (*Stop alerts for this contact's messages*) and, for contact managers, the delete button.

The **Details** card on the left has:

- **Stage**: change the lifecycle stage right here: **Lead**, **Opportunity** or **Customer**.
- **Company**, **Email**, **Source**, **Added** and **Tags**.
- **Messages**: the consent badges (**Can receive campaigns** or **Opted out of campaigns**, **Unsubscribed from email**, **Muted**, **Blocked**). When the contact has an e-mail address, **Stop marketing email** or **Send marketing email again** switches campaign e-mail off or on.

The **Attributes** card lists the contact's custom fields.

On the right, three tabs:

| Tab | Contents |
|---|---|
| **Activity** | A timeline, newest first: notes, deals created, appointments booked, campaigns sent, orders placed and chat events (chat started, assigned, marked resolved…). **Show older activity** loads more. |
| **Deals** | The contact's deals with stage, owner and value. **New deal** adds one in the default pipeline ([Sales Pipelines & Deals](doc:admin/pipelines)). |
| **Appointments** | Booked appointments with date, time, staff member and status. **New appointment** books one ([Calendar & Bookings](doc:admin/calendar-bookings)). |

### Notes

At the top of **Activity**, type in *Add a note. Only your team sees it.* and click **Add note** (up to 5,000 characters). The note shows who wrote it and when. Hover a note and click the bin to delete it.

Chat events only come from chats you may open: a teammate limited to some channels does not see events from the others.

## Lifecycle stage

The **Stage** says where a person is in your sales process:

| Stage | Typical meaning |
|---|---|
| **Lead** | Showed interest, for example filled in a form |
| **Opportunity** | You are talking about a sale |
| **Customer** | Has bought |

Every contact has a stage: new contacts (added by hand, imported or arriving on a channel) start as **Lead**. Change it in the contact form or on the contact page. Filter the list by it with **Any stage**. Deals in [pipelines](doc:admin/pipelines) are separate: one contact can have several deals.

## Attributes

Attributes are custom fields such as `city`, `plan` or `birthday`. In the **Attributes** section of the contact panel, pick an **Attribute** from the list, type a **Value** and click **Add attribute**. Remove one with its ×. A contact can hold up to 50 attributes. Create the list of attribute names first in [Attributes & Segments](doc:admin/segments-attributes); they can then be used in segments, chatbots and as campaign variables.

## Tags

Tags are free labels on a contact, such as `vip`, `wholesale` or `expo-2026`. Add them in the contact form, during import, from the inbox, or automatically with chatbots and [automation rules](doc:admin/automation-rules). Use them to filter the list, build [segments](doc:admin/segments-attributes) and target [campaigns](doc:admin/campaigns). A contact can have up to 50 tags.

The full tag list, with colour and usage count, is managed in **Settings → Tags**.

## Campaign consent (opt-in)

The **Can receive campaigns** switch records whether the person agreed to receive marketing messages.

| State | Effect |
|---|---|
| **Subscribed** (on) | The contact can be included in campaigns |
| **Opted out** (off) | The contact is skipped by campaigns on every channel and excluded from the **Everyone** audience. Replies in the inbox still work. |

Consent changes when you edit the contact, when an integration or the public API sets it, or when a flow uses the chatbot engine's `subscribe` / `unsubscribe` actions (for example a bot that opts people out when they reply "STOP"). Customers who ask to stop should be switched to **Opted out** straight away.

### Marketing e-mail

**Unsubscribed from email** is separate and covers campaign e-mail only. It is set when the person clicks the unsubscribe link in a campaign e-mail ([Email Inbox](doc:admin/email-inbox#unsubscribe-from-campaign-mail)). Campaigns then skip the e-mail channel for that person and try their next channel; WhatsApp, SMS and the other channels are not affected. Change it with the switch in the contact form or **Stop marketing email** / **Send marketing email again** on the contact page.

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

Deleting a contact also deletes their chats, notes and appointments. Their deals are kept in the pipeline.

:::danger
Deleting contacts cannot be undone. Export them first if you may need the data later.
:::

## Export

**Export** in the toolbar downloads a CSV (`contacts-YYYY-MM-DD.csv`) of the selected contacts, or of the current tag and search filter when nothing is selected. See [Import & Export Contacts](doc:admin/contact-import#export-contacts).

## Related

:::cards
- [Import & Export Contacts](doc:admin/contact-import) Bring in a CSV and download your list.
- [Leads](doc:admin/leads) Leads from Meta ads and your website.
- [Attributes & Segments](doc:admin/segments-attributes) Custom fields and saved audiences.
- [Sales Pipelines & Deals](doc:admin/pipelines) Follow contacts through a sale.
- [Broadcast Campaigns](doc:admin/campaigns) Message your contacts at scale.
- [Team Inbox](doc:admin/team-inbox) Talk to a contact.
:::
