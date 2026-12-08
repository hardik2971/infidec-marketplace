---
title: Chatbots & Chatbot Builder
description: Build no-code WhatsApp chatbots in the visual builder: create from a template or with AI, add steps, set keywords, test, go live and hand over to agents.
---

A **chatbot** is a visual flow that answers customers on WhatsApp by itself: it greets, asks questions, shows buttons and menus, calls your API, tags contacts and hands the chat over to a person when needed. Chatbots live under **Automations → Chatbots** (`/automations/chatbots`) and are edited in the full-screen **Chatbot builder** (`/automations/chatbots/builder?id=…`).

The Automations module opens for the **Owner**, **Administrator** and **Automation manager** roles. How many chatbots you can create, and which advanced steps you can use, depends on your plan (see [Plan limits](#plan-limits)).

![Chatbots](/docs/omniconnect/images/platform-chatbots.webp "The chatbot list: one card per chatbot with its live switch, trigger, keywords and run count")

## The chatbot list

Each chatbot is a card showing:

- **Name** and when it was last edited.
- A **Live / Off** badge and a switch to turn it on or off right from the list.
- The trigger (for example *Keyword*) and up to three of its keywords.
- How many times it has run (**runs**).

The card's **⋯** menu offers **Duplicate** and **Delete**. Click anywhere else on the card to open the builder.

The page header has three buttons:

| Button | What it does |
|---|---|
| **Import** | Upload a chatbot exported as `.json` (from the builder's export button). The chatbot is created and opened in the builder. |
| **Generate with AI** | Describe the bot in plain words and get an editable draft (see [Generate a chatbot with AI](#generate-a-chatbot-with-ai)). |
| **New chatbot** | Create a chatbot from a blank canvas or from a template. |

Chatbot names must be unique in the workspace. Importing a file whose name is already taken is refused with a suggested free name.

## Create a chatbot

:::steps
### Open the dialog
Go to **Automations → Chatbots** and click **New chatbot** (or **Build your first chatbot** on an empty list).

### Name it
Enter a **Name**, for example *Order tracking*.

### Choose how it starts
Pick an option under **Starts when**:

| Option | Meaning |
|---|---|
| **A message matches a keyword** | The bot starts when a customer's message matches one of its **Keywords**. Keywords are matched case-insensitively against the whole message. |
| **Any new conversation starts** | The bot greets every new conversation. |
| **An agent or rule starts it** | The bot never starts on its own; an [automation rule](doc:admin/automation-rules) or a team member starts it. |

For keyword bots, type each keyword and press <kbd>Enter</kbd> to add it as a chip (for example `track`, `order status`).

### Start from a template or a blank canvas
**Start from** lists the chatbot templates (see below) or **A blank canvas**.

### Open the builder
Click **Create and open builder**. The new chatbot is created **off**, so nothing reaches customers until you turn it on.
:::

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

The templates are loaded by the database seeders. See [Database, Migrations & Seeders](doc:installation/database).

### Generate a chatbot with AI

**Generate with AI** opens *Generate a chatbot with AI*. Describe what the bot should do in at least a sentence, for example:

```text
Greet the customer, ask whether they want to track an order, browse products or talk to a person.
For tracking, ask for the order number and hand over to the support team.
```

Click **Generate draft**. OmniConnect asks your AI provider for a flow, saves it as a new chatbot and opens it in the builder. The draft is **off** until you review it and turn it on.

:::note AI provider required
AI flow generation needs an AI key on the server (`ANTHROPIC_API_KEY` or `OPENAI_API_KEY`). Without one, the generator returns no steps. See [AI Providers](doc:providers/ai).
:::

## The builder

![Chatbot builder](/docs/omniconnect/images/platform-chatbot-builder.webp "The visual builder: step palette on the left, the flow canvas, and the step inspector on the right")

The builder has three areas:

- **Toolbar** (top): back arrow to the list, the chatbot name (click to rename), a warning such as *2 steps not connected*, the **Live / Off** switch, **Export as JSON** (download icon) and **Save changes** (shows **Saved** when there is nothing to save).
- **Steps palette** (left): every step type, grouped into **Send**, **Ask**, **Logic** and **Act**. Drag a step onto the canvas or click it to add it in the middle.
- **Canvas** (centre): the flow. Every flow begins at the **Start** step. Drag from a step's right-hand dot to another step's left-hand dot to connect them. Pan by dragging the background, zoom with the controls in the bottom-left corner, and use the mini-map (large screens) to jump around.
- **Inspector** (right): opens when you select one step and shows its settings, plus **Delete step**.

Keyboard shortcuts:

| Keys | Action |
|---|---|
| <kbd>Ctrl</kbd> + <kbd>S</kbd> (<kbd>Cmd</kbd> + <kbd>S</kbd> on Mac) | Save the chatbot |
| <kbd>Delete</kbd> or <kbd>Backspace</kbd> | Delete the selected step or connection |

On phones and small tablets the palette opens from **Add step** and the inspector slides up as an **Edit step** sheet.

:::tip
Each output dot can have only one connection. Connecting it to a new step replaces the old connection. Steps with several answers (buttons, list options, condition, webhook) have one dot per answer, so each answer gets its own path.
:::

## Step types

### Send

| Step | Settings | Notes |
|---|---|---|
| **Message** | **Message** text | Sends a text message. Use `{{contact.name}}` or `{{attribute.city}}` to personalise. |
| **Media** | **Type** (Image, Video, Audio, Document), **File**, **Caption** | Paste a public URL or click the upload icon to upload a file (up to 15 MB; images JPG, PNG, WEBP, GIF; videos MP4, 3GP; documents PDF, DOC(X), XLS(X), PPT(X), TXT, CSV). |
| **Template** | **Template** | Sends one of your approved [message templates](doc:admin/message-templates). Templates also work outside the 24-hour window. |

### Ask

| Step | Settings | Outputs |
|---|---|---|
| **Buttons** | **Message**, up to **3** buttons (20 characters each) | One path per button |
| **List** | **Message**, **Menu button label** (20 characters), up to **10** options (24 characters each) | One path per option |
| **Question** | **Message**, **Save the answer to** (Don't save, Contact name, Contact email or any contact attribute), **Expect** (Any text, A number, An email address, A date) | One path |

The customer's answer to a **Question** is stored on the contact, so you can use it later in templates, segments and conditions. See [Attributes & Segments](doc:admin/segments-attributes).

### Logic

| Step | Settings | Outputs |
|---|---|---|
| **Start** | None | Where every conversation enters; cannot be deleted |
| **Condition** | **Check** (The last message, Contact tags, Business hours, or an attribute), **Operator** (contains, is exactly, is not, has any value, is greater than, is less than), **Value** | **Yes** / **No** |
| **Delay** | **Seconds to wait** (1–86,400) | Gives the customer time to read before the next message |
| **End** | None | Closes the bot session |

### Act

| Step | Settings | Outputs |
|---|---|---|
| **Hand over** | **Agent** (or *Next available agent*) and **Team** (or *Any team*) | Assigns the conversation to your team |
| **Add tag** | **Tag** (pick an existing tag or type a new one) | Tags the contact |
| **Webhook** | Method (**GET**, **POST**, **PUT**, **PATCH**), URL, **JSON body** | **Success** / **Failed** |
| **AI agent** | **Extra instructions** | The AI agent answers from your knowledge and hands over when unsure |

### Test a webhook step

In a **Webhook** step, fill in the URL and body (variables like `{{contact.phone}}` are filled in at run time) and click **Send a test request**. The request is sent from the API server and the result appears as *Responded with 200* (or the status your endpoint returned). An error status from your endpoint still counts as a completed test, so you can see what went wrong.

## Save, export and go live

:::steps
### Save
Click **Save changes** (or press <kbd>Ctrl</kbd> + <kbd>S</kbd>). A toast confirms *Chatbot saved*. Unsaved changes are shown by the highlighted button.

### Check the connections
If the toolbar shows *n steps not connected*, connect or delete those steps. An unconnected step is never reached.

### Turn it on
Flip the **Live** switch in the toolbar (or on the card in the list). The toast says *Chatbot is live*. Turn it off the same way.

### Export a copy (optional)
Click the download icon to save the flow as `<name>.json`. Use **Import** on the list to bring it into another workspace, or **Duplicate** to copy it inside the same workspace. A duplicate does not take over the original's keywords, so both bots never fire on the same word.
:::

## How a chatbot runs

- **Keyword start:** when a customer sends a message, OmniConnect looks for an active chatbot whose keywords match. Exact matches win over partial ones. A typed keyword can switch to another bot even in the middle of a session, but a tap on a button or list option never does.
- **Assigned chats:** keyword bots do not start in a conversation that is already assigned to a team member, so a bot never interrupts an agent.
- **Answers:** button and list taps follow the matching path. A reply that matches no option gets the fallback message and the options again. After a few unmatched replies the bot ends.
- **Hand-over:** a **Hand over** step assigns the conversation to an agent or team. From then on your team replies in the [Team Inbox](doc:admin/team-inbox).
- **Delays** are processed by the queue worker and scheduler, so both must be running. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

:::warning The 24-hour window
WhatsApp only allows free-form messages (text, media, buttons, lists) within 24 hours of the customer's last message. Chatbots normally run inside that window because the customer just wrote to you. To reach a customer later, use a **Template** step or a [campaign](doc:admin/campaigns).
:::

## Chatbot settings

Workspace-wide chatbot defaults are under **Settings → Inbox & chatbot**, in the **Chatbot** card: whether chatbots are on, the keyword that reaches a human, how long an idle bot session lasts, the reply sent when the bot does not understand, and whether the bot pauses when a member replies. See [Inbox Settings & Materials](doc:admin/inbox-settings).

## Test a chatbot

The demo workspace has no WhatsApp number, so test on your own workspace once your channel is connected ([WhatsApp Channel](doc:admin/channel)):

:::steps
### Turn the bot on
Save the flow and switch it to **Live**.

### Message your business number
From a personal WhatsApp account, send one of the bot's keywords to your business number.

### Follow the flow
Tap the buttons, answer the questions and watch the conversation in the [Team Inbox](doc:admin/team-inbox). Answers saved by **Question** steps appear on the contact.

### Adjust and repeat
Change the flow, save, and send the keyword again.
:::

Bots set to **An agent or rule starts it** can be started from an [automation rule](doc:admin/automation-rules) with the **Start a chatbot** action. Developers can also start any bot for a given conversation with `POST /api/v1/bot/flows/{id}/trigger-conversation` (body `{"conversation_id": "…"}`).

## Plan limits

| Limit | Behaviour |
|---|---|
| Number of chatbots (`chatbots_max`) | Creating, duplicating or importing beyond the limit returns *You've reached your plan's chatbot limit* (`PLAN_LIMIT_REACHED`). |
| Steps included in the plan | Saving a flow that uses a step your plan does not include returns `PLAN_UPGRADE_REQUIRED` and names the steps. |

See [Billing, Plans & Limits](doc:admin/billing).

## Related

:::cards
- [Automation Rules](doc:admin/automation-rules) Start chatbots automatically when something happens.
- [AI Assistant & Copywriter](doc:admin/ai-assistant) The AI agent behind the AI agent step and AI drafts.
- [WhatsApp Flows](doc:admin/whatsapp-flows) Native forms inside WhatsApp.
- [Team Inbox](doc:admin/team-inbox) Where handed-over conversations land.
:::
