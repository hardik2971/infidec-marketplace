---
title: WhatsApp Flows
description: Create, sync and publish WhatsApp Flows, Meta's native in-chat forms for sign-ups, bookings, surveys and delivery addresses, and use them in checkout and chatbots.
---

**WhatsApp Flows** are Meta's native forms that open inside WhatsApp: a customer taps a button and fills in screens with text fields, choices, dates and opt-ins without leaving the chat. Use them for sign-ups, appointment bookings, lead capture, surveys and the delivery address at checkout.

Flows live under **Automations → WhatsApp Flows** (`/automations/whatsapp-flows`). Everyone with the Automations module can view them; creating, editing, publishing, syncing and deleting is allowed for the **Owner**, **Administrator**, **Automation manager** and **Template manager**.

![WhatsApp Flows](/docs/omniconnect/images/platform-whatsapp-flows.webp "WhatsApp Flows: each flow with its categories, status and creation date")

## Before you start

- Connect your WhatsApp Business Account first ([WhatsApp Channel](doc:admin/channel)). Flows are created and published on Meta through your account; without it, publishing fails with a clear message and the flow stays a draft.
- **Publishing** flows needs the plan's `whatsapp_flows` feature. Building and saving drafts works on every plan. On a plan without it, publishing returns *Publishing WhatsApp Flows requires an upgrade to Pro or Enterprise.* See [Billing, Plans & Limits](doc:admin/billing).

## The flows list

| Column | Meaning |
|---|---|
| **Flow** | The flow's name (unique in the workspace) |
| **Categories** | Meta categories, for example *Lead generation* or *Appointment booking* |
| **Status** | `DRAFT`, `PUBLISHED` or `DEPRECATED` |
| **Created** | When the flow was created |

The row menu offers **Edit JSON**, **Publish** (drafts only), **Open preview** (when Meta provides a preview link), **Edit** (name and categories) and **Delete**.

### Statuses

| Status | Meaning |
|---|---|
| `DRAFT` | Saved, editable, not yet sendable |
| `PUBLISHED` | Live on WhatsApp and sendable to customers. Can no longer be edited. |
| `DEPRECATED` | Retired on Meta's side. Set by **Sync from Meta**; cannot be sent or edited. |

## Sync flows from Meta

If you build flows in Meta's Flow Builder (WhatsApp Manager), bring them in with **Sync from Meta**. The toast reports *Synced n flows from Meta*. Meta is the source of truth:

- Flows already linked get their name and status refreshed.
- A Meta flow with the same name as an unlinked local draft is linked to it.
- Flows that exist only on Meta are imported, with their screens where possible.
- Local flows whose Meta flow has been removed go back to drafts.

Sync is limited to 10 runs a minute.

## Create a flow

:::steps
### Add it
Click **New flow**. Enter a **Name** (for example *Book a table*) and pick one or more **Categories**: Sign up, Sign in, Appointment booking, Lead generation, Contact us, Customer support, Survey or Other. Save. The flow is created as a `DRAFT`.

### Write the screens
Click the row (or **Edit JSON**) to open the *Flow JSON* editor. Paste or write the flow in Meta's **Flow JSON** format: screens, components and routing. A new flow starts from:

```json title="Flow JSON"
{
  "version": "6.0",
  "screens": []
}
```

Click **Save JSON** (*Flow JSON saved*). Invalid JSON is caught before saving and shown as *Invalid JSON: …*. The flow needs at least one screen. For published and deprecated flows the editor is read-only and **Save JSON** is disabled.

### Preview
Use **Open preview** to try the flow in Meta's web preview, when Meta provides a link for it.

### Publish
Choose **Publish** in the row menu and confirm (*Published flows can be sent to customers but can no longer be edited.*). OmniConnect saves the flow, creates or updates it on Meta and publishes it. If Meta rejects the flow, the error is shown and the flow stays an editable draft.
:::

:::warning Published flows are locked
Meta does not allow edits to a published flow. To change one, clone it in Meta's Flow Builder, edit the copy, publish it and **Sync from Meta**.
:::

### Screens built through the API

Besides raw Flow JSON, the API accepts a simple screen builder format (`screens[]` with a `title`, `button_label` and `fields[]`) and generates the Flow JSON for you. Supported field types:

| Field type | Collects |
|---|---|
| `short-answer` | A single line of text |
| `paragraph` | Multi-line text |
| `single-choice` | One option from a list |
| `multi-choice` | Several options from a list |
| `date` | A date |
| `opt-in` | A consent checkbox |
| `large-heading`, `small-text` | Display text only (no answer) |

The Flow JSON version used for generated flows is set by `META_FLOW_JSON_VERSION` in the API's `.env` (default `7.3`).

## Using flows

### Checkout address form

Commerce checkout uses a WhatsApp Flow to collect the delivery address inside the chat. Under **Commerce → Checkout**, the **Address form** card creates and publishes it for you with one click (**Create address form**; the flow is named *Delivery address*). See [Orders & Checkout](doc:admin/orders-checkout#address-form).

### Chatbots

In the chatbot builder, the **WhatsApp Flow** step (in the **Ask** group) sends a published flow and continues the conversation when the customer submits it:

:::steps
### Add the step
Add a **WhatsApp Flow** step and choose a published flow in **WhatsApp Flow** (*Only published Flows can be sent.*). Write the message, an optional **Header** and **Footer**, and the **Button label** (default *Open*, up to 20 characters).

### Add a fallback (optional)
Turn on **Send a fallback message if the Flow can't be sent** and write the **Fallback message**.

### Use the answers
When the customer submits the form, each field is saved as a chatbot variable under its field name (and again prefixed with the flow's name, for example `book_a_table_date`), plus `<flow name>_flow_content` with all answers together. Use them in later steps as `{{variable}}`, in **Condition** rules, or save them on the contact with an **Update attribute** step.
:::

See [Chatbots & Chatbot Builder](doc:admin/chatbots).

## Delete a flow

**Delete** removes the flow from Meta first and then from OmniConnect, so it does not come back on the next sync. If Meta refuses (for example the channel is disconnected), the deletion stops with *Couldn't remove the flow from WhatsApp: …*.

## Related

:::cards
- [Orders & Checkout](doc:admin/orders-checkout) The address form flow in checkout.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Send flows from a chatbot.
- [Message Templates](doc:admin/message-templates) Templates for messages outside the 24-hour window.
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) The Meta setup flows rely on.
:::
