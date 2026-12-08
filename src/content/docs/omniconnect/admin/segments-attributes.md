---
title: Attributes & Segments
description: Create custom contact attributes (text, number, date, dropdown, yes/no) and build self-updating segments with rules, preview them and target them in campaigns.
---

**Attributes** are your own contact fields, such as city, plan, birthday or customer number. **Segments** are saved audiences defined by rules ("has tag *vip* and city is *Pune*") that update themselves as contacts change. Together they let you send the right campaign to the right people without maintaining lists by hand.

Both live under **Engage → Contacts**: **Attributes** (`/contacts/attributes`) and **Segments** (`/contacts/segments`). Creating and editing attributes needs the **Contact manager** role (or Owner/Administrator); segments can be created and edited by **Contact managers** and **Broadcast managers**.

## Contact attributes

![Contact attributes](/docs/omniconnect/images/platform-attributes.webp "Contact attributes: custom fields with their type and dropdown options")

*Custom fields such as city, plan or birthday. Use them in segments and as template variables.*

### Attribute types

| Type | Use it for |
|---|---|
| **Text** | Free text: city, customer ID, preferred language |
| **Number** | Counts and amounts: orders placed, loyalty points |
| **Date** | Dates: birthday, renewal date |
| **Dropdown** | One value from a fixed list: plan = Basic / Pro / Enterprise |
| **Boolean** | Yes/no flags: newsletter, has app |

### Create an attribute

:::steps
### Open the form
On **Attributes**, click **New attribute**.

### Fill in the fields
**Name** (for example `city`), **Type**, and for dropdowns the **Dropdown options** (type each option and press <kbd>Enter</kbd>; *Only used when the type is Dropdown.*).

### Save
The attribute appears in the table with its **Type** and **Options**, and is available on every contact.
:::

**Add several** creates many at once: type names separated by <kbd>Enter</kbd> or commas (`city, plan, birthday`) and click **Add *n* attributes**. They are created as text fields; up to 50 per batch. Names cannot contain `.`, `$`, `"` or `\`.

Edit or delete an attribute from its row menu (**Edit**, **Delete**).

### Where attributes are used

- On each contact's **Attributes** section ([Contacts](doc:admin/contacts#attributes)).
- As import targets: any CSV column can become an attribute ([Import & Export Contacts](doc:admin/contact-import)).
- In segment rules (below).
- As campaign template variables: **Insert contact field → Attribute: *name*** ([Broadcast Campaigns](doc:admin/campaigns)).
- In chatbots, which can save customer answers into attributes ([Chatbots & Chatbot Builder](doc:admin/chatbots)).

## Segments

![Segments](/docs/omniconnect/images/platform-segments.webp "Segments: saved audiences with their live contact count")

*Saved audiences for campaigns, built from tags, attributes and activity.* The list shows each **Segment** with its description, the current number of **Contacts** and when it was **Created**. Click a row (or **View contacts** in its menu) to see who is in it; **Edit rules** changes the definition.

### Create a segment

:::steps
### Open the builder
Click **New segment**. *Segments update themselves: anyone who matches the rules is included.*

### Name it
Enter a **Name** (for example *VIP customers*) and an optional **Description**.

### Choose all or any
**Include contacts that match** **all rules** (every rule must be true) or **any rule** (at least one).

### Add rules
Each rule is *field → operator → value*. **Add rule** adds another; × removes one.

### Preview
Click **Preview** to see how many contacts match right now (*n contacts match*).

### Save
Click **Create segment** (or **Save segment** when editing).
:::

### Rule fields and operators

| Field | Operators | Value |
|---|---|---|
| **Tag** | **has tag**, **doesn't have tag** | Choose a tag |
| **Source** | **is**, **is not**, **contains**, **has any value** | Text |
| **Campaign consent** | **is** | **Subscribed** or **Opted out** |
| **Date added** | **after**, **before** | A date |
| **Last message** | **after**, **before** | A date (the contact's latest WhatsApp message) |
| Any attribute (by name) | **is**, **is not**, **contains**, **has any value** | Text |

Examples:

| Goal | Rules |
|---|---|
| Subscribed VIPs | Match **all**: Tag **has tag** `vip`; Campaign consent **is** Subscribed |
| Quiet customers | Match **all**: Last message **before** a date 60 days ago; Tag **doesn't have tag** `churned` |
| Two cities | Match **any**: city **is** `Pune`; city **is** `Mumbai` |

A rule with an empty value matches nobody, which keeps a half-finished segment from reaching everyone.

### Viewing and adjusting members

The segment sheet lists its contacts (up to 100 at a time) with name and number. Hover a contact and click the bin to **remove** them from the segment: they stay excluded even if they still match the rules. Contacts who start matching later appear automatically (*Contacts appear here as soon as they meet the rules.*).

## Using segments in campaigns

In the [campaign wizard](doc:admin/campaigns), choose **A segment** on the **Audience** step and pick it from the list. The **Will receive this campaign** card counts the segment's members at that moment and deducts contacts with invalid numbers and those who opted out. Because segments are dynamic, the audience is resolved when the campaign is sent, so new matching contacts are included.

:::tip Keep consent in the rule
Add **Campaign consent is Subscribed** to marketing segments. Campaigns skip opted-out contacts anyway, but the segment's count then matches what you can actually send.
:::

## Related

:::cards
- [Contacts](doc:admin/contacts) Set attributes and tags on individual contacts.
- [Import & Export Contacts](doc:admin/contact-import) Load attributes from a spreadsheet.
- [Broadcast Campaigns](doc:admin/campaigns) Send to a segment.
- [Automation Rules](doc:admin/automation-rules) Tag contacts automatically so segments stay accurate.
:::
