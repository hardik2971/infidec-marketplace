---
title: Chatbots & Chatbot Builder
description: Build no-code chatbots in the visual builder: start from a template or AI, choose what starts them, add and connect steps, try them in a dry run, publish changes, follow the run history and hand over to agents.
---

A **chatbot** is a visual flow that answers customers by itself: it greets, asks questions, shows reply buttons and choices, searches your products, creates deals, calls your API, tags contacts, collects payments and hands the chat over to a person when needed. Chatbots live under **Automations → Chatbots** (`/automations/chatbots`) and are edited in the full-screen **Chatbot builder** (`/automations/chatbots/builder?id=…`).

The same builder also makes **voice flows**, which answer phone calls with spoken steps and keypad menus. They are described in [Voice Bots & Voice Campaigns](doc:admin/voice-bots#voice-flows); this page covers chat chatbots.

The Automations module opens for the **Owner**, **Administrator** and **Automation manager** roles. How many chatbots you can create, and which steps you can use, depends on your plan (see [Plan limits](#plan-limits)).

![Chatbots](/docs/omniconnect/images/platform-chatbots.webp "The chatbot list: one card per chatbot with its Live/Draft switch, keywords and run counts")

## Draft, Live and unpublished changes

Every chatbot is either **Draft** or **Live**:

- **Draft**: saved but never runs. Every new chatbot starts as a draft, whether you create it blank, from a template, by importing a file or with AI.
- **Live**: runs for customers. A chatbot can only go live when its flow is complete: at least one step is connected to **Start**, every step is reachable from Start, every step has its required settings, and every rule of a **Condition** step is connected.

If you try to make an incomplete chatbot live, OmniConnect refuses and lists what to fix, for example *Connect a step to Start.* or *The “Ask email” step needs the question text.* (the API answers `422` with code `CHATBOT_NOT_READY` and the list of `problems`).

**Editing a live chatbot is safe.** Your changes are saved as a draft next to the published version: *This is an unpublished draft. Customers still get the published version.* Click **Publish** when you are ready (*Published. New messages use this version.*), or **Discard changes** to go back to the version customers use now. The list marks such chatbots with **Unpublished changes**.

## The chatbot list

*Visual flows that answer, qualify and route customers around the clock.* Each chatbot is a card showing:

- **Name**, number of steps and when it was last edited.
- A **Live** / **Draft** badge, and a switch to make it live or switch it to draft right from the list. If the flow is incomplete, the switch stays off and a message lists the first problems (*… can't go live yet. … Open the builder to fix it.*).
- **Unpublished changes** when a live chatbot has a saved draft, and what starts it when that is not a keyword (for example **The first message of a new customer**).
- Its description and up to three start keywords.
- How many runs **started** and **finished** (hover for how many *went past the first step*).

Above the cards, **Search chatbots**, **Any status** (Live or Draft) and **Any trigger** filter the list; long lists are split into pages.

The card's **⋯** menu offers **Run history** (see [Run history](#run-history)), **Duplicate** and **Delete** (*Conversations running this chatbot go back to the inbox.*). Click anywhere else on the card to open the builder.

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

### Name it and choose what it answers
Enter a **Name**, for example *Order tracking bot*. **Answers** is **Chats** for a chatbot; **Phone calls (voice flow)** makes a voice flow instead.

### Set the start keywords (optional)
Type each **Start keyword** and press <kbd>Enter</kbd> to add it as a chip (for example `track`, `order status`). When the chatbot is live, a customer message matching one of them starts it. Choose how they **Match**: **The whole message is the keyword** or **The message contains the keyword**. Leave the keywords empty to start it only from a rule or an agent.

### Start from a template or a blank canvas
**Start from** lists **Blank canvas** and the chatbot templates (see below). Picking a template shows how many ready-made steps it adds.

### Open the builder
Click **Create and open builder** (*Chatbot created as a draft*).
:::

You can change the trigger, keywords, match mode and description later in the builder's **Chatbot settings** (gear icon).

### What starts a chatbot

In **Chatbot settings**, **Start with** picks the trigger:

| Start with | When it starts |
|---|---|
| **A keyword** | *A customer message matching one of the keywords below starts it.* |
| **The first message of a new customer** | *Starts once, when someone writes to you for the first time.* |
| **Any message** | *Starts when nobody on your team handles the chat, at most once a day per customer.* |
| **An abandoned cart** | *Starts when a connected store reports a cart left behind.* The first step must be a template; `{{recovery_url}}`, `{{order_total}}` and `{{customer_name}}` are filled in. See [Abandoned Carts & Cart Recovery](doc:admin/abandoned-carts#use-a-chatbot-instead-of-the-template). |
| **Only when started by hand** | *Runs from a rule, another chatbot or a teammate.* |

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
The **Generate with AI** and **Change with AI** buttons appear only when an AI provider is configured on the server. See [AI Providers](doc:providers/ai).
:::

## The builder

![Chatbot builder](/docs/omniconnect/images/platform-chatbot-builder.webp "The visual builder: step palette on the left, the flow canvas, and the step inspector on the right")

The builder has four areas:

- **Toolbar** (top): back arrow to the list, the chatbot name (click to rename), a **n to fix** warning when the flow is incomplete, **Change with AI**, **Dry run**, the **Live / Draft** switch, **Chatbot settings** (gear icon), **Export as JSON** (download icon), the save button and, for a live chatbot, **Publish**.
- **Steps palette** (left): every step type, grouped into **Send**, **Ask**, **Logic**, **Act** and **Integrations**. *Click a step to add it after the selected one, or drag it onto the canvas.*
- **Canvas** (centre): the flow. Every flow begins at the **Start** step. Drag from a step's right-hand dot to another step's left-hand dot to connect them. Pan by dragging the background, zoom with the controls in the bottom-left corner, and use the mini-map (large screens) to jump around. **Undo**, **Redo** and **Arrange steps** (tidies the layout) sit on the canvas. Steps that still need settings have an amber border and a warning icon.
- **Inspector** (right): opens when you select one step and shows its settings, an optional **Step name** (shown on the canvas only), plus **Delete step**.

When you click a step in the palette, it is placed to the right of the selected step (or of the last step that still has a free output), moved down if that spot is taken so it never overlaps another step, and connected automatically to the first free output. A step dragged onto the canvas lands where you drop it and is not connected.

Keyboard shortcuts:

| Keys | Action |
|---|---|
| <kbd>Ctrl</kbd> + <kbd>S</kbd> (<kbd>Cmd</kbd> + <kbd>S</kbd> on Mac) | Save the chatbot |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> | Undo |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> | Redo |
| <kbd>Delete</kbd> or <kbd>Backspace</kbd> | Delete the selected step or connection |

On phones and small tablets the palette opens from **Add step** and the inspector slides up as an **Edit step** sheet.

### Change with AI

**Change with AI** opens *Change this chatbot with AI*: *Say what should change. You see the result on the canvas and can undo it; nothing is saved yet.* Type the change in **What to change** (for example *After the customer picks Support, ask for the order number and mark the chat pending.*) or pick a suggestion such as *Add an option to talk to a person*. Review the canvas, then save, or use **Undo**.

:::tip One path per answer
Each output dot can have only one connection; connecting it to a new step replaces the old connection. Steps with several answers have one dot per answer: each reply button or choice gets its own path, plus **Any other option**; each Condition rule gets a path plus **Else**; webhook status codes, payment results and other outcomes each get their own. Removing a button or rule also removes its connection.
:::

## Step types

The palette has 26 chat step types plus **Start**. Use `{{variable}}` in texts for saved answers and contact attributes, for example `{{name}}` or `{{phone}}`.

### Send

| Step | Settings | Outputs |
|---|---|---|
| **Message** | **Message** text, optional **Media** (images, videos and documents up to 15 MB, with **Send the text as the media caption**) and up to 3 **Reply buttons** (20 characters each) | One path per button plus **Any other option**, or one path |
| **Template** | One of your approved [message templates](doc:admin/message-templates). Templates also work outside the 24-hour window. | One path |
| **Catalog** | A **Product set** from your WhatsApp catalog, with a header and message | One path |
| **Products** | Up to 30 **Products** from your WhatsApp catalog | One path |
| **Search products** | **Search for** the customer's last message or a saved answer, **Show at most** (1 to 10, default 5), **Text above the products** and an optional **Save the found names as** variable. *Searches the products on your Products page. They are sent as product cards when all of them are in your WhatsApp catalog, otherwise as a list.* | **Products found**, **Nothing found** |

Catalog and Products need a catalog connected in Commerce settings ([Catalog & Storefront](doc:admin/catalog-storefront)).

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
| **Condition** | **Rules**, checked top to bottom (*the first match wins*). Each rule checks **An answer or attribute** (a variable, an operator: is, is not, contains, is greater than, is less than, and a value) or **A tag on the contact or chat** (has the tag, doesn't have the tag). | One path per rule, plus **Else** |
| **Delay** | **Wait**, in seconds, minutes or hours (up to 3 hours) | One path |
| **Wait for a reply** | **Wait at most** a number of minutes or hours (up to 24 hours) and an optional **Save the reply as** variable | **Replied**, **No reply in time** |
| **End chatbot** | An optional **Closing message**, for example *Thank you, {{name}}. Have a good day!* | None: the chatbot stops here |
| **Start another chatbot** | **Chatbot to start**: this chatbot ends and the chosen one starts from its first step | None |

### Act

| Step | Settings | Outputs |
|---|---|---|
| **Assign agent** | **Assign to** a teammate, or **Unassign (keep the bot in charge)** | One path |
| **Assign team** | **Team**, and **Within the team**: the least busy member (round robin) or leave it with the team | One path |
| **Chat status** | **Set the chat to** Open, Pending or Solved | One path |
| **Add tags** | **Tags** (new tags are created automatically) | One path |
| **Update attribute** | **Updates**: save a value to a **Contact attribute** or a **Flow variable** | One path |
| **Create deal** | **Pipeline** (default: your default pipeline), **Stage** (default: the first stage), **Deal name** (default `{{name}}`) and **Value** (a number or a saved answer such as `{{budget}}`). See [Sales Pipelines & Deals](doc:admin/pipelines). | **Deal created**, **Couldn't create it** |
| **Subscribe** / **Unsubscribe** | Opt the contact in to, or out of, campaigns. Nothing else to set up. | One path |
| **AI agent** | Which [AI agent](doc:admin/ai-agents) answers (the main agent by default). *The chatbot ends here and the AI agent answers from your knowledge base. It hands the chat to your team when the customer asks for a person.* | None |
| **Notify a number** | Alert a **WhatsApp number** with a text message or a template; an optional fallback template is used when the number hasn't messaged you in the last 24 hours | One path |

### Integrations

| Step | Settings | Outputs |
|---|---|---|
| **Webhook** | Method, URL, **Headers**, **Query parameters**, **JSON body**, **Save from the response** (variable name and JSON path), **Branch on status codes** | One path, or one per status code plus **Any other result** |
| **Google Sheet** | **Spreadsheet** (link or id), **Sheet (tab)**, **Label** and **Columns** (name and value) | One path. Each run appends one row; column names become the header row of an empty sheet. |

The Google Sheet step needs Google connected under **Connectors → Integrations**, with edit access to the spreadsheet; until then the step warns *Google isn't connected yet, so no rows will be added.*

### Test a webhook step

In a **Webhook** step, fill in the URL and body and click **Send a test request**. The request is sent from the API server and the result shows the status code, the time taken, the response body and the values your **Save from the response** paths picked up. An error status from your endpoint still counts as a completed test, so you can see what went wrong.

## Try it with a dry run

**Dry run** in the toolbar opens a test chat next to the canvas: *Answer as a customer would. Nothing is sent, saved or paid.*

- **Act as** (optional) picks a contact, so the run *uses this contact's name, attributes and tags*.
- Write the first message to begin, then answer as the customer: tap the buttons and choices, or type in **Reply as the customer**.
- Where the flow depends on something outside the chat (a payment, a webhook, a reply that never comes), the panel asks *What happens next?* so you can pick the outcome.
- The steps the run passed through are highlighted on the canvas, and **Saved answers (n)** shows the variables collected so far.
- The run ends with *The chatbot ends here.* or *The AI agent takes over here.*

The dry run uses the flow on the canvas, so you can test changes before you save or publish them.

## Save, publish and go live

:::steps
### Save
Click **Save changes** (or press <kbd>Ctrl</kbd> + <kbd>S</kbd>). You can save an unfinished flow at any time: the toast says *Chatbot saved*, or *Chatbot saved as a draft. Fix the highlighted steps before going live.* On a live chatbot the button reads **Save draft** (*Draft saved. Customers see it once you publish.*).

### Fix the problems
If the toolbar shows **n to fix**, click it to open *Before this chatbot can go live:* with the list of problems. Connect or delete loose steps and fill in the highlighted ones until the list is empty.

### Make it live
Flip the **Draft** switch in the toolbar to **Live** (or use the switch on the card in the list). Unsaved changes are saved first, and the toast says *Chatbot is live*. If something is still missing, the switch stays on Draft and the problem list opens. Switch it off the same way (*Chatbot switched off*).

### Publish later changes
On a live chatbot, edit and **Save draft** as often as you like, then click **Publish**. **Discard changes** throws the draft away (*Discard the unpublished changes? The builder goes back to the version customers use now.*).

### Export a copy (optional)
Click the download icon to save the flow as `<name>.json`. Use **Import** on the list to bring it into another workspace as a draft, or **Duplicate** to copy it inside the same workspace. A duplicate does not take over the original's keywords, so both bots never fire on the same word.
:::

## How a chatbot runs

- **Keyword start:** when a customer sends a message, OmniConnect looks for a live chatbot whose keywords match. Exact matches win over **contains** matches. A typed keyword can switch to another bot even in the middle of a session, but a tap on a button or choice never does.
- **Other triggers:** a chatbot set to start on the first message, any message or an abandoned cart starts on that event (see [What starts a chatbot](#what-starts-a-chatbot)).
- **Default chatbot:** a live chatbot chosen as **Default chatbot** in the inbox settings starts for unassigned chats when no keyword matched.
- **Assigned chats:** keyword and default bots do not start in a conversation that is already assigned to a team member, so a bot never interrupts an agent.
- **Answers:** button and choice taps follow their own path, or **Any other option** when that option has no path. A reply that matches no option gets the didn't-understand reply and the options again; after a few unmatched replies the bot ends.
- **Hand-over:** an **Assign agent** or **Assign team** step hands the conversation to your team, who reply in the [Team Inbox](doc:admin/team-inbox).
- **Delays, waits and payments** are processed by the queue worker and scheduler (`bot:process-delays` every 15 seconds, `bot:process-timers` every minute), so both must be running. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

:::warning The 24-hour window
WhatsApp only allows free-form messages (text, media, buttons, choices) within 24 hours of the customer's last message. Chatbots normally run inside that window because the customer just wrote to you. To reach a customer later, use a **Template** step or a [campaign](doc:admin/campaigns).
:::

## Run history

**Run history** in a card's menu lists *each time a customer started this chatbot*, 10 per page, with **Contact** (links to the chat), **Result**, **Steps**, **Length** and **Started**. **Any result** filters by how the run ended:

| Result | Meaning |
|---|---|
| **Running** | The run is still going |
| **Finished** | The flow reached its end |
| **Passed to a person** | A step handed the chat to your team |
| **No reply** | The customer stopped answering and the session expired |
| **Error** | A step failed |
| **Another chatbot started** | Another chatbot took over the chat |

## Chatbot settings

Workspace-wide chatbot defaults are under **Settings → Inbox & chatbot**, in the **Chatbot** card: the **Default chatbot**, the reply when the bot doesn't understand and after how many misunderstood replies it gives up, how long an idle bot session lasts, and a warning to the customer before the session ends. See [Inbox Settings & Materials](doc:admin/inbox-settings).

## Test on a real chat

After a dry run, test on your own workspace once your channel is connected ([WhatsApp Channel](doc:admin/channel)):

:::steps
### Make the bot live
Save the flow, fix anything on the problem list and switch it to **Live**.

### Message your business number
From a personal WhatsApp account, send one of the bot's keywords to your business number.

### Follow the flow
Tap the buttons, answer the questions and watch the conversation in the [Team Inbox](doc:admin/team-inbox). Answers saved by **Question** steps appear on the contact.

### Adjust and repeat
Change the flow, save and publish, and send the keyword again.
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
- [AI Agents](doc:admin/ai-agents) The agents behind the AI agent step.
- [Voice Bots & Voice Campaigns](doc:admin/voice-bots) Voice flows for phone calls.
- [WhatsApp Flows](doc:admin/whatsapp-flows) Native forms inside WhatsApp.
- [Team Inbox](doc:admin/team-inbox) Where handed-over conversations land.
:::
