---
title: Automation Rules
description: Create "when this happens, do that" rules that greet, route, tag and follow up with WhatsApp customers automatically, including the built-in welcome and away rules.
---

**Automation rules** react to what customers do. Each rule has a **When** (the trigger) and a **Then** (one or more actions): for example *when a new contact messages for the first time, send a welcome message and add the tag `lead`*. Rules run on the server the moment the event happens, day and night.

Rules live under **Automations → Rules** (`/automations`). The Automations module opens for the **Owner**, **Administrator** and **Automation manager** roles.

![Automation rules](/docs/omniconnect/images/platform-automations.webp "Automation rules: on/off switch, trigger, actions, run count and last run for every rule")

## The rules list

| Column | Meaning |
|---|---|
| **On** | Switch to turn the rule on or off instantly |
| **Rule** | The rule's name |
| **When** | The trigger in plain words |
| **Then** | Up to three of the rule's actions |
| **Runs** | How many times the rule has fired |
| **Last run** | When it last fired, or *Never* |

Click a row to edit the rule. The row menu has **Edit**, **Duplicate** and **Delete**. A duplicate is named *Copy of …* and keeps the original's on/off state.

## Built-in rules

Every workspace gets two ready-made rules, both **off** until you turn them on:

| Rule | Fires when | Default reply |
|---|---|---|
| **Welcome Message** | A contact starts a chat **inside** your working hours and no keyword rule replied | *Hi! Thanks for reaching out. An agent will be with you shortly.* |
| **Out of Office** | A contact starts a chat **outside** your working hours and no keyword rule replied | *Thanks for your message! We're currently outside our working hours…* |

Working hours come from **Settings → Inbox & chatbot** ([Inbox Settings & Materials](doc:admin/inbox-settings)). Built-in rules run after your own rules. You can change their reply and switch them on or off, but you cannot rename or delete them (*Built-in rules cannot be deleted. Turn the rule off instead.*).

## Create a rule

:::steps
### Open the editor
Click **New rule**. The *New rule* dialog opens: *When something happens, OmniConnect does the rest.*

### Name the rule
Enter a **Rule name**, for example *Welcome new customers*.

### Choose the trigger (When)
Pick what starts the rule (see [Triggers](#triggers)). Some triggers need one more value: keywords for **A message contains a keyword**, and **Minutes without a reply** for **An agent hasn't replied in time** (default 15).

### Add actions (Then)
The first action is **Send a message**. Change it with the action dropdown and fill in its value. Click **Add action** to add more; they run in order, top to bottom. Remove one with its **×**.

### Save
Click **Create rule**. New rules are created **on**. Use the **On** switch in the list to pause a rule without deleting it.
:::

## Triggers

| Trigger (When) | Fires when |
|---|---|
| **A customer sends any message** | Any inbound message arrives |
| **A message contains a keyword** | The message contains one of the keywords you typed (press <kbd>Enter</kbd> after each) |
| **A new contact messages for the first time** | A number that has never written before starts a chat |
| **A conversation is reopened** | A solved conversation is opened again |
| **A message arrives outside business hours** | A message arrives outside your working hours |
| **A tag is added to a contact** | A tag is added to the contact |
| **A WhatsApp order is placed** | A customer places an order from your WhatsApp catalog |
| **An agent hasn't replied in time** | No team member has replied within the minutes you set |

### Attribute and payment triggers

The rule engine also fires on contact data and payments:

| Engine trigger | Fires when |
|---|---|
| `attribute-added` | A contact attribute gets a value for the first time (for example a chatbot **Question** saved the customer's city) |
| `attribute-changed` | A contact attribute's value changes |
| `customer-is-unresponsive` | The customer has not answered for a set time |
| `payment-received` | A payment request is paid ([Payments](doc:admin/payments)) |

Attribute triggers are tied to one attribute key. Combined with a chatbot that saves answers to attributes, they let you react to what a customer told the bot, for example tag every contact whose `plan_interest` is set.

## Actions

| Action (Then) | Value |
|---|---|
| **Send a message** | The text to send, for example *Thanks for reaching out! We'll reply shortly.* |
| **Send a template** | One of your approved [message templates](doc:admin/message-templates) |
| **Assign to an agent** | A team member, or **Next available agent (round robin)** |
| **Assign to a team** | One of your teams ([Team, Teams & Roles](doc:admin/team-roles)) |
| **Add a tag** | One of your tags |
| **Start a chatbot** | One of your [chatbots](doc:admin/chatbots) |
| **Change conversation status** | **Open**, **Pending** or **Solved** |

Behind these, the engine supports further actions that other parts of the platform use: update a contact attribute, start a [sequence](doc:admin/drips-sequences), start the [AI agent](doc:admin/ai-assistant), send an internal notification, send your catalog, and send a Razorpay or Creem payment request.

:::warning The 24-hour window
**Send a message** sends free text, which WhatsApp only delivers within 24 hours of the customer's last message. Triggers that fire on an inbound message are always inside the window. For triggers that can fire later, use **Send a template** instead.
:::

## Conditions

Under the hood a rule can also carry conditions that must all be true before it fires. The engine understands these condition types:

| Condition | Checks |
|---|---|
| Incoming message | The message text (contains, equals and similar) |
| No keyword match | No keyword rule already replied to this message |
| Message type | Text, image, document and other message types |
| Contact initiates chat | The customer, not your team, started the conversation |
| Timestamp | Inside or outside working hours, or before/after a specific time |
| Contact | Fields of the contact |
| Contact attribute | The value of a contact attribute |

The built-in rules use *Contact initiates chat*, *Timestamp (working hours)* and *No keyword match*. These conditions are shown read-only.

## Examples

### Away message outside business hours

- **When:** A message arrives outside business hours
- **Then:** Send a message: *Thanks! We're closed right now and will reply first thing tomorrow.*

(Or simply turn on the built-in **Out of Office** rule.)

### Route sales questions

- **When:** A message contains a keyword: `price`, `quote`, `plans`
- **Then:** Assign to a team: *Sales* → Add a tag: `sales-lead`

### Start a bot for first-time contacts

- **When:** A new contact messages for the first time
- **Then:** Start a chatbot: *Welcome Bot*

### Escalate slow replies

- **When:** An agent hasn't replied in time, **Minutes without a reply** `30`
- **Then:** Assign to an agent: *Next available agent (round robin)*

## Limits

Every time a rule fires it counts towards your plan's monthly **automation triggers** allowance (`automation_triggers_per_month`). The counter resets each calendar month. When the allowance is used up, rules stop firing until the next month or until you upgrade. See [Billing, Plans & Limits](doc:admin/billing).

Rules are processed by the queue worker, so it must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Related

:::cards
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Build the flows that rules start.
- [Drips & Sequences](doc:admin/drips-sequences) Timed follow-ups after a trigger.
- [Inbox Settings & Materials](doc:admin/inbox-settings) Working hours, assignment and reusable materials.
- [Team Inbox](doc:admin/team-inbox) Where routed conversations land.
:::
