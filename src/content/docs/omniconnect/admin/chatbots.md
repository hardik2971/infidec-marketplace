---
title: Chatbots & Chatbot Builder
description: Build no-code WhatsApp chatbots in the visual builder: start from a template or AI as a draft, add and connect steps, fix problems, go live and hand over to agents.
---

A **chatbot** is a visual flow that answers customers on WhatsApp by itself: it greets, asks questions, shows reply buttons and choices, calls your API, tags contacts, collects payments and hands the chat over to a person when needed. Chatbots live under **Automations → Chatbots** (`/automations/chatbots`) and are edited in the full-screen **Chatbot builder** (`/automations/chatbots/builder?id=…`).

The Automations module opens for the **Owner**, **Administrator** and **Automation manager** roles. How many chatbots you can create, and which steps you can use, depends on your plan (see [Plan limits](#plan-limits)).

![Chatbots](/docs/omniconnect/images/platform-chatbots.webp "The chatbot list: one card per chatbot with its Live/Draft switch, keywords and run counts")

## Draft and Live

Every chatbot is either **Draft** or **Live**:

- **Draft**: saved but never runs. Every new chatbot starts as a draft, whether you create it blank, from a template, by importing a file or with AI.
- **Live**: runs for customers. A chatbot can only go live when its flow is complete: at least one step is connected to **Start**, every step is reachable from Start, every step has its required settings, and every rule of a **Condition** step is connected.

If you try to make an incomplete chatbot live, OmniConnect refuses and lists what to fix, for example *Connect a step to Start.* or *The “Ask email” step needs the question text.* (the API answers `422` with code `CHATBOT_NOT_READY` and the list of `problems`). A live chatbot can still be edited and switched back to draft at any time.

## The chatbot list

Each chatbot is a card showing:

- **Name**, number of steps and when it was last edited.
- A **Live** / **Draft** badge, and a switch to make it live or switch it to draft right from the list. If the flow is incomplete, the switch stays off and a message lists the first problems (*… can't go live yet. … Open the builder to fix it.*).
- Its description and up to three start keywords.
- How many times it **started** and **finished**.

The card's **⋯** menu offers **Duplicate** and **Delete** (*Conversations running this chatbot go back to the inbox.*). Click anywhere else on the card to open the builder.

The page header has three buttons:

| Button | What it does |
|---|---|
| **Import** | Upload a chatbot exported as `.json` (from the builder's export button). It is created as a draft and opened in the builder (*Chatbot imported as a draft*). |
| **Generate with AI** | Describe the bot in plain words and get an editable draft (see [Generate a chatbot with AI](#generate-a-chatbot-with-ai)). Shown only when an AI provider is configured. |
| **New chatbot** | Create a chatbot from a blank canvas or from a template. |

Chatbot names must be unique in the workspace. When an imported, template or AI chatbot's name is already taken, a numbered name is used instead, for example *FAQ Bot (2)*.

## Create a chatbot

:::steps
### Open the dialog
Go to **Automations → Chatbots** and click **New chatbot** (or **Build your first chatbot** on an empty list). *It starts as a draft. Make it live from the builder once the flow is ready.*

### Name it
Enter a **Name**, for example *Order tracking bot*.

### Set the start keywords (optional)
Type each **Start keyword** and press <kbd>Enter</kbd> to add it as a chip (for example `track`, `order status`). When the chatbot is live, a customer message matching one of them starts it. Choose how they **Match**: **The whole message is the keyword** or **The message contains the keyword**. Leave the keywords empty to start the bot only from a rule, an agent or the default-chatbot setting.

### Start from a template or a blank canvas
**Start from** lists **Blank canvas** and the chatbot templates (see below). Picking a template shows how many ready-made steps it adds.

### Open the builder
Click **Create and open builder** (*Chatbot created as a draft*).
:::

You can change the keywords, the match mode and the description later in the builder's **Chatbot settings** (gear icon).

### Chatbot templates

The template library ships with ready-made flows you can start from and adapt:

| Template | What it does |
|---|---|
| **Lead Qualification Bot** | Asks qualifying questions, segments by intent and routes hot leads |
| **Appointment Booking Bot** | Lets customers book appointments on WhatsApp, with confirmation |
| **Event Registration Bot** | Collects registrations for workshops, webinars and events |
| **FAQ Bot** | Answers the most common questions around the clock |
| **Feedback Bot** | Collects post-service or post-purchase feedback |
| **Upselling Bot** | Recommends products or upgrades |
| **Welcome Bot** | Greets new contacts and shares your catalogue |
| **OOO Bot** | Acknowledges messages outside working hours and sets expectations |
| **AI Number Collection Bot** | Uses an AI conversation to collect and verify customer numbers |
| **Collect Payment on WhatsApp** | Asks for the amount and sends a payment QR inside the chat |
| **Creem Payment (QR then link)** | Sends a Creem QR, waits for payment and offers a checkout link if it expires |

A template is imported as a new draft chatbot with all its steps. The templates are loaded by the database seeders; see [Database, Migrations & Seeders](doc:installation/database).

### Generate a chatbot with AI

**Generate with AI** opens *Generate a chatbot with AI*. Describe what the bot should do (at least a sentence), for example:

```text
Greet the customer, ask whether they want to track an order, browse products or talk to a person.
For tracking, ask for the order number and mark the chat pending for the support team.
```

Click **Generate draft**. OmniConnect asks your AI provider for a flow, lays the steps out on the canvas, saves it as a new **draft** chatbot and opens it in the builder (*Draft chatbot generated. Review it before making it live.*).

:::note AI provider required
The **Generate with AI** button appears only when an AI provider is configured on the server. See [AI Providers](doc:providers/ai).
:::

## The builder

![Chatbot builder](/docs/omniconnect/images/platform-chatbot-builder.webp "The visual builder: step palette on the left, the flow canvas, and the step inspector on the right")

The builder has four areas:

- **Toolbar** (top): back arrow to the list, the chatbot name (click to rename), a **n to fix** warning when the flow is incomplete, the **Live / Draft** switch, **Chatbot settings** (gear icon), **Export as JSON** (download icon) and **Save changes** (shows **Saved** when there is nothing to save).
- **Steps palette** (left): every step type, grouped into **Send**, **Ask**, **Logic**, **Act** and **Integrations**. *Click a step to add it after the selected one, or drag it onto the canvas.*
- **Canvas** (centre): the flow. Every flow begins at the **Start** step. Drag from a step's right-hand dot to another step's left-hand dot to connect them. Pan by dragging the background, zoom with the controls in the bottom-left corner, and use the mini-map (large screens) to jump around. Steps that still need settings have an amber border and a warning icon.
- **Inspector** (right): opens when you select one step and shows its settings, an optional **Step name** (shown on the canvas only), plus **Delete step**.

When you click a step in the palette, it is placed to the right of the selected step (or of the last step that still has a free output), moved down if that spot is taken so it never overlaps another step, and connected automatically to the first free output. A step dragged onto the canvas lands where you drop it and is not connected.

Keyboard shortcuts:

| Keys | Action |
|---|---|
| <kbd>Ctrl</kbd> + <kbd>S</kbd> (<kbd>Cmd</kbd> + <kbd>S</kbd> on Mac) | Save the chatbot |
| <kbd>Delete</kbd> or <kbd>Backspace</kbd> | Delete the selected step or connection |

On phones and small tablets the palette opens from **Add step** and the inspector slides up as an **Edit step** sheet.

:::tip One path per answer
Each output dot can have only one connection; connecting it to a new step replaces the old connection. Steps with several answers have one dot per answer: each reply button or choice gets its own path, plus **Any other option**; each Condition rule gets a path plus **Else**; webhook status codes and payment results each get their own. Removing a button or rule also removes its connection.
:::

## Step types

The palette has 22 step types. Use `{{variable}}` in texts for saved answers and contact attributes, for example `{{name}}` or `{{phone}}`.

### Send

| Step | Settings |
|---|---|
| **Message** | **Message** text, optional **Media** (images, videos and documents up to 15 MB, with **Send the text as the media caption**) and up to 3 **Reply buttons** (20 characters each). Each button gets its own path. |
| **Template** | One of your approved [message templates](doc:admin/message-templates). Templates also work outside the 24-hour window. |
| **Catalog** | A **Product set** from your WhatsApp catalog, with a header and message |
| **Products** | Up to 30 **Products** from your WhatsApp catalog |

Catalog and Products need a catalog connected in Commerce settings.

### Ask

| Step | Settings | Outputs |
|---|---|---|
| **Question** | **Question** text, **Expect** (Any text, A number, A phone number, An email address, A date (offers the next days), One of a list of choices), **Save the answer as** | One path; with **One of a list of choices**, up to 10 **Choices**, each with its own path plus **Any other option** |
| **WhatsApp Flow** | A published **WhatsApp Flow**, header, footer, **Button label**, optional fallback message | The answers are saved as variables ([WhatsApp Flows](doc:admin/whatsapp-flows)) |
| **Collect payment** | **Amount** (fixed, or from a saved answer), **Send as** (Payment link or UPI QR code), **Description**, **Expires after (minutes)** | **Paid**, **Expired or not paid**, **Couldn't send** |
| **Collect payment (Creem)** | The same, as a Creem checkout | **Paid**, **Expired or not paid**, **Couldn't send** |

The answer to a **Question** is also saved on the contact as an attribute, so you can use it later in templates, segments and conditions. See [Attributes & Segments](doc:admin/segments-attributes). A payment step waits for the customer and continues down **Paid** or **Expired or not paid**.

### Logic

| Step | Settings | Outputs |
|---|---|---|
| **Start** | None | Where every conversation enters; cannot be deleted |
| **Condition** | **Rules**: a variable, an operator (is, is not, contains, is greater than, is less than) and a value. *Checked top to bottom; the first match wins.* | One path per rule, plus **Else** |
| **Delay** | **Wait**, in seconds, minutes or hours (up to 3 hours) | One path |
| **Start another chatbot** | **Chatbot to start**: this chatbot ends and the chosen one starts from its first step | None |

### Act

| Step | Settings |
|---|---|
| **Assign agent** | **Assign to** a teammate, or **Unassign (keep the bot in charge)** |
| **Assign team** | **Team**, and **Within the team**: the least busy member (round robin) or leave it with the team |
| **Chat status** | **Set the chat to** Open, Pending or Solved |
| **Add tags** | **Tags** (new tags are created automatically) |
| **Update attribute** | **Updates**: save a value to a **Contact attribute** or a **Flow variable** |
| **Subscribe** / **Unsubscribe** | Opt the contact in to, or out of, campaigns. Nothing else to set up. |
| **AI agent** | The chatbot ends and the AI agent answers from your knowledge base, handing over to your team when unsure ([AI Assistant & Copywriter](doc:admin/ai-assistant)) |
| **Notify a number** | Alert a **WhatsApp number** with a text message or a template; an optional fallback template is used when the number hasn't messaged you in the last 24 hours |

### Integrations

| Step | Settings | Outputs |
|---|---|---|
| **Webhook** | Method, URL, **Headers**, **Query parameters**, **JSON body**, **Save from the response** (variable name and JSON path), **Branch on status codes** | One path, or one per status code plus **Any other result** |
| **Google Sheet** | **Spreadsheet** (link or id), **Sheet (tab)**, **Label** and **Columns** (name and value) | One path. Each run appends one row; column names become the header row of an empty sheet. |

The Google Sheet step needs Google connected under **Connectors → Integrations**, with edit access to the spreadsheet; until then the step warns *Google isn't connected yet, so no rows will be added.*

### Test a webhook step

In a **Webhook** step, fill in the URL and body and click **Send a test request**. The request is sent from the API server and the result shows the status code, the time taken, the response body and the values your **Save from the response** paths picked up. An error status from your endpoint still counts as a completed test, so you can see what went wrong.

## Save, export and go live

:::steps
### Save
Click **Save changes** (or press <kbd>Ctrl</kbd> + <kbd>S</kbd>). You can save an unfinished flow at any time: the toast says *Chatbot saved*, or *Chatbot saved as a draft. Fix the highlighted steps before going live.*

### Fix the problems
If the toolbar shows **n to fix**, click it to open *Before this chatbot can go live:* with the list of problems. Connect or delete loose steps and fill in the highlighted ones until the list is empty.

### Make it live
Flip the **Draft** switch in the toolbar to **Live** (or use the switch on the card in the list). Unsaved changes are saved first, and the toast says *Chatbot is live*. If something is still missing, the switch stays on Draft and the problem list opens. Switch it back to draft the same way (*Chatbot switched to draft*).

### Export a copy (optional)
Click the download icon to save the flow as `<name>.json`. Use **Import** on the list to bring it into another workspace as a draft, or **Duplicate** to copy it inside the same workspace. A duplicate does not take over the original's keywords, so both bots never fire on the same word.
:::

## How a chatbot runs

- **Keyword start:** when a customer sends a message, OmniConnect looks for a live chatbot whose keywords match. Exact matches win over **contains** matches. A typed keyword can switch to another bot even in the middle of a session, but a tap on a button or choice never does.
- **Default chatbot:** a live chatbot chosen as **Default chatbot** in the chatbot settings starts for unassigned chats when no keyword matched.
- **Assigned chats:** keyword and default bots do not start in a conversation that is already assigned to a team member, so a bot never interrupts an agent.
- **Answers:** button and choice taps follow their own path, or **Any other option** when that option has no path. A reply that matches no option gets the didn't-understand reply and the options again; after a few unmatched replies the bot ends.
- **Hand-over:** an **Assign agent** or **Assign team** step hands the conversation to your team, who reply in the [Team Inbox](doc:admin/team-inbox).
- **Delays and payments** are processed by the queue worker and scheduler, so both must be running. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

:::warning The 24-hour window
WhatsApp only allows free-form messages (text, media, buttons, choices) within 24 hours of the customer's last message. Chatbots normally run inside that window because the customer just wrote to you. To reach a customer later, use a **Template** step or a [campaign](doc:admin/campaigns).
:::

## Chatbot settings

Workspace-wide chatbot defaults are under **Settings → Inbox & chatbot**, in the **Chatbot** card: the **Default chatbot**, the reply when the bot doesn't understand and after how many misunderstood replies it gives up, how long an idle bot session lasts, and a warning to the customer before the session ends. See [Inbox Settings & Materials](doc:admin/inbox-settings).

## Test a chatbot

The demo workspace has no WhatsApp number, so test on your own workspace once your channel is connected ([WhatsApp Channel](doc:admin/channel)):

:::steps
### Make the bot live
Save the flow, fix anything on the problem list and switch it to **Live**.

### Message your business number
From a personal WhatsApp account, send one of the bot's keywords to your business number.

### Follow the flow
Tap the buttons, answer the questions and watch the conversation in the [Team Inbox](doc:admin/team-inbox). Answers saved by **Question** steps appear on the contact.

### Adjust and repeat
Change the flow, save, and send the keyword again.
:::

Bots without keywords can be started from an [automation rule](doc:admin/automation-rules) with the **Start a chatbot** action. Developers can also start any bot for a given conversation with `POST /api/v1/bot/flows/{id}/trigger-conversation` (body `{"conversation_id": "…"}`). Creating a chatbot through the API (`POST /api/v1/bot/flows`) always creates a draft.

## Plan limits

| Limit | Behaviour |
|---|---|
| Number of chatbots (`chatbots_max`) | Creating, duplicating or importing beyond the limit returns *You've reached your plan's chatbot limit* (`PLAN_LIMIT_REACHED`). |
| Steps included in the plan | Saving or importing a flow that uses a step your plan does not include returns `PLAN_UPGRADE_REQUIRED` and names the steps. |

See [Billing, Plans & Limits](doc:admin/billing).

## Related

:::cards
- [Automation Rules](doc:admin/automation-rules) Start chatbots automatically when something happens.
- [AI Assistant & Copywriter](doc:admin/ai-assistant) The AI agent behind the AI agent step and AI drafts.
- [WhatsApp Flows](doc:admin/whatsapp-flows) Native forms inside WhatsApp.
- [Team Inbox](doc:admin/team-inbox) Where handed-over conversations land.
:::
