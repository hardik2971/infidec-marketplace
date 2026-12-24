---
title: Automation Rules
description: Create "when this happens, do that" rules that reply, route, start bots, update contacts and append rows to Google Sheets, plus the built-in welcome and away rules.
---

**Automation rules** react to what customers do. Each rule has a **When** (a trigger, optionally narrowed by conditions) and a **Then** (one action): for example *when a customer sends a message containing "price", assign the chat to the Sales team*. Rules run on the server the moment the event happens, day and night.

Rules live under **Automations → Rules** (`/automations`). Viewing and editing rules needs the **Automation manager** role (or Owner/Administrator).

![Automation rules](/docs/omniconnect/images/platform-automations.webp "Automation rules: on/off switch, trigger, action, run count and last run for every rule")

## The rules list

| Column | Meaning |
|---|---|
| **On** | Switch to turn the rule on or off instantly |
| **Rule** | The rule's name, with a **Built-in** badge for the built-in rules |
| **When** | The trigger in plain words, with its conditions underneath (for example *Message contains “price” or “quote”*) |
| **Then** | The action, with its detail (the message text, template, chatbot, sequence or sheet) |
| **Runs** | How many times the rule has fired |
| **Last run** | When it last fired, or *Never* |

Click a row to edit the rule. The row menu has **Edit**, **Duplicate** and **Delete** (not for built-in rules). A duplicate is named *Copy of …*, keeps the original's on/off state and is always an ordinary rule.

A rule whose action isn't fully set up can't be turned on: the switch answers *Finish setting up “…” first:* and says what is missing (for example *Choose a template.*).

## Built-in rules

Every workspace gets two ready-made rules, both **off** until you turn them on:

| Rule | When | Then (default reply) |
|---|---|---|
| **Welcome Message** | A customer sends a message, and it's the contact's first message, during working hours, and no keyword rule replied | Send a message: *Hi! Thanks for reaching out. An agent will be with you shortly.* |
| **Out of Office** | A customer sends a message, and it's the contact's first message, outside working hours, and no keyword rule replied | Send a message: *Thanks for your message! We're currently outside our working hours…* |

Working hours come from **Settings → Inbox & chatbot** ([Inbox Settings & Materials](doc:admin/inbox-settings)), where the welcome message setting also uses the **Welcome Message** rule. Built-in rules run after your own rules.

Opening a built-in rule shows its When and Then like any other rule, with its conditions marked by a lock. *A built-in rule: you can change its reply and turn it on or off.* The name, trigger, conditions and action type are fixed, and built-in rules cannot be deleted (*Built-in rules cannot be deleted. Turn the rule off instead.*).

## Create a rule

:::steps
### Open the editor
Click **New rule**. The *New rule* dialog opens: *When something happens, OmniConnect does the rest.*

### Name the rule
Enter a **Rule name**, for example *Reply to pricing questions*, and leave the switch **On** (or turn it off to save it paused).

### Choose the trigger (When)
Pick what starts the rule (see [Triggers](#triggers)). Attribute triggers also need the **Attribute** to watch.

### Add conditions (optional)
Under the trigger, **Add condition** narrows when the rule runs. All conditions must be true (*Only if all of these are true*). See [Conditions](#conditions).

### Choose the action (Then)
Pick the action and fill in its settings (see [Actions](#actions)). If something is missing, the dialog says what (for example *Write the message to send.*) and **Create rule** stays disabled.

### Save
Click **Create rule** (*Rule created*).
:::

## Triggers

| Trigger (When) | Fires when |
|---|---|
| **A customer sends a message** | Any inbound message arrives. Use conditions to react only to keywords, message types, first messages or working hours. |
| **A contact attribute is set for the first time** | The chosen attribute gets a value for the first time (for example a chatbot **Question** saved the customer's city) |
| **A contact attribute changes** | The chosen attribute's value changes |
| **The customer doesn't reply to an agent** | *Runs once when the customer hasn't answered an agent's message for a while. A reply cancels it.* The wait is set on the server (`CUSTOMER_UNRESPONSIVE_DELAY_SECONDS`, 10 minutes by default). |
| **A payment is received** | A Razorpay or Creem payment request is paid ([Payments](doc:admin/payments)) |

## Conditions

| Condition | Checks |
|---|---|
| **Message contains keywords** | The message against keywords you type (press <kbd>Enter</kbd> after each), matched by **Contains**, **Exact match** or **Close match (typos)** |
| **Message is of type** | text, image, video, audio, document, sticker, location or interactive |
| **It's the contact's first message** | The customer, not your team, started the conversation |
| **Time of day** | **During** or **Outside** working hours, or a specific time: between, outside, after or before |
| **Contact attribute** | An attribute that **is**, **is not**, **contains**, **doesn't contain**, **is set** or **is empty** |
| **No keyword rule replied** | *Runs only when no other keyword rule answered the message. Good for a fallback reply.* |

The message conditions apply to **A customer sends a message**; for the other triggers you can add **Contact attribute** conditions.

## Actions

| Action (Then) | Settings |
|---|---|
| **Send a message** | **Text** (personalise with `{{name}}`, `{{phone}}` or a contact attribute), or an **Image**, **Video** or **Document** from your materials |
| **Send a template** | One of your approved [message templates](doc:admin/message-templates), with a value for each variable |
| **Start a chatbot** | One of your [chatbots](doc:admin/chatbots). Phone call bots are not listed. |
| **Hand over to the AI agent** | Which [AI agent](doc:admin/ai-agents) answers: leave the default (the main agent, or the standard agent that reads all knowledge when you have no main agent) or pick one agent. Agents that are switched off can't be picked. The agent replies and hands the chat to your team when it can't help. |
| **Assign the chat** | A teammate or a team, with **Reassign chats that are already assigned** (on by default; it stops a running chatbot) |
| **Update a contact attribute** | The attribute and its new value |
| **Start a sequence** | An active [sequence](doc:admin/drips-sequences) |
| **Notify teammates** | A notification recipient list from your materials, optionally **Only while the chat is unassigned** |
| **Send a library template's text** | A template from the template library, sent as a normal message inside the 24-hour window |
| **Send a Razorpay payment request** / **Send a Creem payment request** | **Amount**, **Request type** (Payment link or QR code), **Description**, an optional **Message** and **Expires after (minutes)** ([Payments](doc:admin/payments)) |
| **Add a row to Google Sheets** | See below |

In a chat on another channel (for example Messenger or Telegram), **Send a message** replies on that same channel.

For **A payment is received**, texts can also use `{{amount}}`, `{{currency}}` and `{{payment_id}}`.

### Add a row to Google Sheets

The **Add a row to Google Sheets** action (`append-google-sheet`) appends one row to a spreadsheet every time the rule fires, for example to log every new lead or payment.

:::steps
### Connect Google
Connect your Google account under **Connectors → Integrations** ([Integrations](doc:admin/integrations)). Until then the action warns *Google isn't connected yet.* with a **Connect Google** link.

### Point at the sheet
Paste the **Spreadsheet link or ID** and the **Sheet (tab) name** (default `Sheet1`). The connected Google account needs edit access to the spreadsheet.

### Define the columns
Each column has a header and a value. The defaults are **Name** = `{{name}}` and **Phone** = `{{phone}}`; values can use contact fields and attributes, `{{message}}` and `{{date}}`. **Add column** adds more. The headers are written as the first row of an empty sheet.
:::

:::warning The 24-hour window
**Send a message** sends free text or media, which WhatsApp only delivers within 24 hours of the customer's last message. **A customer sends a message** always fires inside the window. For triggers that can fire later (attribute changes, payments, unresponsive customers), use **Send a template** instead.
:::

## Examples

### Away message outside business hours

- **When:** A customer sends a message, only if **Time of day** is *Outside working hours*
- **Then:** Send a message: *Thanks! We're closed right now and will reply first thing tomorrow.*

(Or simply turn on the built-in **Out of Office** rule.)

### Route sales questions

- **When:** A customer sends a message, only if **Message contains keywords** `price`, `quote`, `plans`
- **Then:** Assign the chat: team *Sales*

### Start a bot for first-time contacts

- **When:** A customer sends a message, only if **It's the contact's first message**
- **Then:** Start a chatbot: *Welcome Bot*

### Log paid orders to a sheet

- **When:** A payment is received
- **Then:** Add a row to Google Sheets: columns *Name* `{{name}}`, *Phone* `{{phone}}`, *Amount* `{{amount}}`, *Date* `{{date}}`

### Nudge silent customers

- **When:** The customer doesn't reply to an agent
- **Then:** Send a template: a short follow-up template

## Limits

Every time a rule fires it counts towards your plan's monthly **automation triggers** allowance (`automation_triggers_per_month`). The counter resets each calendar month. When the allowance is used up, rules stop firing until the next month or until you upgrade. See [Billing, Plans & Limits](doc:admin/billing).

Rules are processed by the queue worker, so it must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Related

:::cards
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Build the flows that rules start.
- [AI Agents](doc:admin/ai-agents) The agents a rule can hand a chat to.
- [Drips & Sequences](doc:admin/drips-sequences) Timed follow-ups after a trigger.
- [Inbox Settings & Materials](doc:admin/inbox-settings) Working hours, assignment and reusable materials.
- [Team Inbox](doc:admin/team-inbox) Where routed conversations land.
:::
