---
title: Message Templates
description: Create WhatsApp message templates with a live preview, save drafts without Meta, submit them for review, sync statuses from Meta and start from the library.
---

A **message template** is a pre-approved WhatsApp message. Meta requires one whenever you start a conversation: broadcast campaigns, drips, sequences, order notifications and any reply sent more than 24 hours after the customer's last message. OmniConnect lets you write templates with a live WhatsApp preview, submit them to Meta for review, track their status and start from a library of ready-made templates. You can write and save templates as drafts before a WhatsApp number is connected; submitting them to Meta needs a connected number.

Templates live under **Engage → Campaigns**: **Template library** (`/campaigns/templates`) and **Your templates** (`/campaigns/templates/your`). Creating, editing, importing, syncing and deleting need the **Template manager** role (or Owner/Administrator); **Broadcast managers** can open the template pages and use approved templates in campaigns.

![Message templates](/docs/omniconnect/images/platform-templates.webp "Your templates: status, category and language of every template")

## Template categories

Meta classifies every template. The category decides what the message may contain and how it is priced.

| Category | Use it for | Examples |
|---|---|---|
| **Marketing** | Promotions, offers, announcements, re-engagement | Sales, new arrivals, abandoned-cart nudges |
| **Utility** | Updates about something the customer started | Order confirmation, shipping update, appointment reminder |
| **Authentication** | One-time passcodes | Login or verification codes |

OmniConnect submits templates with *allow category change*, so Meta may move a template to the category it believes fits (for example a "utility" message that reads like a promotion becomes marketing).

## Create a template

![Template builder](/docs/omniconnect/images/platform-template-new.webp "The template builder with the live WhatsApp preview")

Click **New template** on **Your templates** (or **Write your own** in the library). The builder (`/campaigns/templates/new`) has the form on the left and a **Live preview** of the WhatsApp bubble on the right that updates as you type.

:::steps
### Basics
- **Name**: lowercase letters, numbers and underscores only (spaces become `_`), for example `order_shipped_v2`. It cannot be changed later.
- **Category**: **Marketing**, **Utility** or **Authentication**.
- **Language**: English, English (US), English (UK), Hindi, Spanish, Portuguese (BR), Arabic, French, German, Indonesian, Italian, Tamil, Telugu, Marathi or Bengali. It cannot be changed later; create another template with the same name for another language.

### Header (optional)
Choose **None**, **Text**, **Image**, **Video** or **Document**. A text header holds up to 60 characters. For media headers you attach the actual file later, when you send the campaign.

### Body
The message itself, up to 1,024 characters. The toolbar adds WhatsApp formatting (**Bold** `*text*`, **Italic** `_text_`, **Strikethrough** `~text~`) and **Add variable** inserts the next placeholder: `{{1}}`, `{{2}}`…

For every variable, fill in **Sample values for review** (for example `Ana` for `{{1}}`). Meta needs them to review the template.

### Footer (optional)
Small grey text under the body, up to 60 characters, for example *Reply STOP to unsubscribe*.

### Buttons (optional)
Up to 10 buttons:

| Button | Fields | What it does |
|---|---|---|
| **Quick reply** | Button text (25 characters) | The customer's tap comes back to your inbox as a message |
| **Website** | Button text, URL | Opens a link |
| **Call** | Button text, phone number | Calls your number |
| **Copy code** | Sample code | Copies a coupon or code (not available for Utility) |

### Write with AI (optional)
**Write with AI** in the Body card opens *Write the body with AI*. Describe the offer or update (for example *20% off all sneakers this weekend for returning customers, friendly tone*) and click **Write draft**. The draft replaces the body; edit it as you like. The button only appears when an AI provider is configured ([AI Assistant & Copywriter](doc:admin/ai-assistant)).

### Save or submit
- **Save draft** keeps the template in OmniConnect as **Draft** (*Draft saved. Submit it for review when you are ready.*). It does not contact Meta, so it works without a connected number; only the name is checked.
- **Submit for review** sends the template to Meta and it appears in **Your templates** as **Pending**. The button stays disabled until a WhatsApp number is connected.
:::

### Validation before submitting

**Submit for review** stops you with a message when:

- the name uses characters other than `a–z`, `0–9` and `_`;
- the body is empty or longer than 1,024 characters;
- the body **starts or ends with a variable** (*Meta rejects bodies that start or end with a variable.*); add a word before or after it;
- a text header is selected but empty;
- a variable has no sample value.

:::note Without a connected number
When no WhatsApp number is connected, the builder and **Your templates** show *No WhatsApp number is connected. Templates are saved as drafts until you connect one; then you can submit them to Meta for review.* with an **Open Settings › WhatsApp channel** button. Write your templates and save them as drafts, connect the number in [WhatsApp Channel](doc:admin/channel), then submit each draft from **Your templates**.
:::

## Template statuses

| Status | Meaning | Can be sent? |
|---|---|---|
| **Draft** | Saved in OmniConnect, not yet at Meta. Submit it when you are ready. | No |
| **Pending** | Waiting for Meta's review (usually minutes, sometimes up to a day) | No |
| **Approved** | Ready to use | Yes |
| **Rejected** | Meta refused it. Hover the status (or open **Preview**) to see the reason. | No |
| **Paused** | Meta paused it because of poor customer feedback | No, until Meta re-enables it |

Status changes arrive from Meta through the WhatsApp webhook and update the list on their own; owners, administrators and template managers also get a notification. **Sync from Meta** pulls every template of the connected account (including ones created in Meta's WhatsApp Manager) and refreshes their status, category and content (*Synced n templates from Meta*).

## Your templates

*Drafts and templates you've submitted to Meta. Only approved ones can be used in campaigns.*

| Control | What it does |
|---|---|
| Search | **Search templates** by name |
| Status filter | **Any status**, **Draft**, **Approved**, **Pending**, **Rejected**, **Paused** |
| Category filter | **Any category**, **Marketing**, **Utility**, **Authentication** |
| **Sync from Meta** | Refreshes the list from your WhatsApp Business Account (disabled while no number is connected) |
| **New template** | Opens the builder |

Columns: **Template**, **Category**, **Language**, **Status** and **Created**. The row menu offers:

- **Preview**: the WhatsApp bubble, plus the rejection reason if any.
- **Edit**: opens the builder with the template loaded. Name and language are locked. A draft keeps **Save draft** and **Submit for review**; a template already at Meta shows **Save and resubmit**, which sends the changes for a new review.
- **Submit for review** (drafts only, once a number is connected): sends the draft to Meta as it is (*Template submitted to Meta for review*).
- **Delete**: a submitted template *is also deleted from your WhatsApp Business account*; a draft was never sent to Meta, so it is only removed from OmniConnect.

## Template library

*Pre-written templates that follow WhatsApp's rules. Use one as-is or make it yours.* Filter by **All industries** or an industry, by category (**All**, **Marketing**, **Utility**, **Authentication**) and **Search the library**. Click a card's bubble to preview it full size.

| Button | What it does |
|---|---|
| **Use template** | Copies the template into your account and submits it to Meta straight away, then opens **Your templates**. Without a connected number it is added as a **Draft** that you submit later. |
| **Customise** | Opens the builder pre-filled with the library template so you can change the name, wording or buttons, then save a draft or submit it |

## Writing templates that get approved

:::tip Approval checklist
- Be specific: say who you are and why you are writing (*Hi {{1}}, your order {{2}} from Leaf & Co has shipped.*).
- Pick the honest category: anything promotional is **Marketing**.
- Don't start or end the body with a variable, and don't put two variables next to each other.
- Give realistic sample values.
- Avoid threatening or misleading wording, and offer an opt-out line on marketing templates.
- In a campaign, use **Check against WhatsApp policy** for an AI review of the body before you send ([Broadcast Campaigns](doc:admin/campaigns)).
:::

## Where templates are used

- [Broadcast Campaigns](doc:admin/campaigns): the message of every campaign.
- [Team Inbox](doc:admin/team-inbox): **Send a template** to reopen a conversation after the 24-hour window.
- [Drips & Sequences](doc:admin/drips-sequences): each scheduled step.
- [Order Automations](doc:admin/order-automations): order and payment notifications.

## Related

:::cards
- [Broadcast Campaigns](doc:admin/campaigns) Send an approved template to an audience.
- [AI Assistant & Copywriter](doc:admin/ai-assistant) AI copy and compliance checks.
- [WhatsApp Channel](doc:admin/channel) Connect the account templates are submitted to.
- [Team Inbox](doc:admin/team-inbox) Restart closed conversations with a template.
:::
