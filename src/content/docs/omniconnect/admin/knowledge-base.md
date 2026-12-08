---
title: Knowledge Base
description: Organise your answers in knowledge bases with categories and entries, and write the AI agent's knowledge so it can answer customers accurately on WhatsApp.
---

The **Knowledge base** (`/knowledge-base`) is where you keep the answers your team and your AI agent draw on when customers ask about shipping, pricing, policies or anything else. It has two tabs:

| Tab | What it holds |
|---|---|
| **Knowledge bases** | Structured libraries of question-and-answer entries, grouped by category |
| **AI agent** | Free-form notes the AI agent reads before every reply, plus a **Try it** chat to test it |

The page opens for the roles with the Automations module: **Owner**, **Administrator** and **Automation manager**. Adding and changing knowledge bases and entries is allowed for the Owner, Administrator, **Operator** and **Automation manager**.

![Knowledge base](/docs/omniconnect/images/platform-knowledge-base.webp "Knowledge base: the list of knowledge bases on the left and the selected base's categories and entries")

:::note Plan feature
Creating and editing knowledge bases needs the plan's **knowledge base** feature. On a plan without it, reading still works but changes are refused with `PLAN_UPGRADE_REQUIRED`. See [Billing, Plans & Limits](doc:admin/billing).
:::

## Knowledge bases

You can keep several knowledge bases, for example *Shipping & returns*, *Product FAQ* and *Store policies*. The list on the left shows each base with its number of entries; click one to open it. The **⋯** menu on a base offers **Rename** and **Delete** (*All of its entries are deleted too.*).

### Create a knowledge base

:::steps
### Add the base
On the **Knowledge bases** tab, click **New knowledge base** (above the list, or in the *Create your first knowledge base* card when you have none).

### Name it
Enter a **Name** and an optional description, then click **Create**. The new base opens on the right.

### Add categories (optional)
Type a name in the **New category** box above the entries and click **+**. Categories appear as chips; click a chip to filter the entries, or **All entries** to see everything. Category names are unique within a base.

### Add entries
Click **New entry** and fill in the form below. Click **Add entry**.
:::

### Entries

| Field | What it does |
|---|---|
| **Question** | What a customer asks, for example *How long does delivery take?* (up to 255 characters) |
| **Answer** | The answer your team should give (up to 20,000 characters) |
| **Category** | Optional; leave as *No category* |

The entries table shows **Question** and **Answer**, with a search box (*Search questions and answers*) and pagination. Click an entry to edit it, or use the bin icon to delete it.

Removing a category keeps its entries; they simply become uncategorised.

### Entries from conversations

Good answers often already exist in your chats. The API can turn messages from a conversation into entries in one call: `POST /api/v1/knowledge-bases/{id}/entries/from-messages` with a `conversation_id` and, optionally, the `message_ids` to copy (up to 100) and a `category_id`. Without `message_ids`, the last 50 messages are used. Each message becomes one entry (text messages keep their text; media messages keep a link to the file), and the same message is never added twice.

## The AI agent tab

This tab controls what the **AI agent** knows. The agent is the AI that can answer customers on WhatsApp by itself and that drafts **Suggest a reply** answers in the inbox ([AI Assistant & Copywriter](doc:admin/ai-assistant)).

:::steps
### Write the knowledge
In **What the AI agent knows**, write plain notes. A useful structure:

```text
About us: …
Opening hours: …
Delivery: areas, times and costs …
Returns: …
Payment methods: …
Things the agent must never promise: …
```

The character count is shown under the editor.

### Save
Click **Save knowledge**. The knowledge is shared by the whole workspace.

### Test
In **Try it**, type a question a customer might ask (for example *Do you ship to Canada?*) and press the send button. The answer appears as an *AI agent* bubble. Improve the notes and ask again until the answers are right.

### Clear (if needed)
**Clear** deletes the knowledge after confirmation. Without knowledge, the agent does not reply to customers and cannot be started.
:::

### How the AI uses this knowledge

- Before every reply the agent reads the whole **AI agent** knowledge document together with the recent conversation, and answers only from that.
- It replies in WhatsApp formatting and hands the chat back to your team when the customer asks for a person.
- **Suggest a reply** in the inbox uses the same knowledge, so better notes mean better suggestions.
- The agent needs an AI provider key on the server. Without one, **Try it** returns no answer. See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

:::tip Keep both in step
The AI agent answers from the notes on the **AI agent** tab. When you add an important answer to a knowledge base, add the key facts to the AI agent notes too, so the agent and your team give the same answer.
:::

## Tips

- Write answers the way you would say them in a chat: short, specific and with numbers (prices, days, cut-off times).
- Put limits in the AI notes explicitly (*never promise same-day delivery*, *never quote prices for custom orders*).
- Review the knowledge whenever prices or policies change. Old facts produce wrong answers.

## Related

:::cards
- [AI Assistant & Copywriter](doc:admin/ai-assistant) Every AI feature and how to turn it on.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Hand a chat to the AI agent from a bot.
- [Team Inbox](doc:admin/team-inbox) Reply suggestions in daily use.
:::
