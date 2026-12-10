---
title: Knowledge Base
description: Organise answers in knowledge bases with categories and entries that feed the AI agent, switch entries on or off for the AI, and write and test the agent's notes.
---

The **Knowledge base** (`/knowledge-base`) is where you keep the answers your team and your AI agent draw on when customers ask about shipping, pricing, policies or anything else. It has two tabs:

| Tab | What it holds |
|---|---|
| **Knowledge bases** | Structured libraries of question-and-answer entries, grouped by category. Every active entry is read by the AI agent. |
| **AI agent** | Free-form notes the AI agent reads alongside your entries, plus a **Try it** chat to test it |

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
| **The AI agent uses this answer** | On by default. Turn it off to keep the entry for your team only. |

The entries table shows an **AI** switch, **Question**, **Answer** and **Category**, with a search box (*Search questions and answers*) and pagination. Flip an entry's **AI** switch to include or skip it (*The AI agent will use this entry* / *The AI agent will skip this entry*); skipped entries are shown greyed out. Click an entry to edit it, or use the bin icon to delete it.

Removing a category keeps its entries; they simply become uncategorised.

### Entries from conversations

Good answers often already exist in your chats. The API can turn messages from a conversation into entries in one call: `POST /api/v1/knowledge-bases/{id}/entries/from-messages` with a `conversation_id` and, optionally, the `message_ids` to copy (up to 100) and a `category_id`. Without `message_ids`, the last 50 messages are used. Each message becomes one entry (text messages keep their text; media messages keep a link to the file), and the same message is never added twice.

## The AI agent tab

This tab holds the **AI agent**'s own notes and lets you test it. The agent is the AI that can answer customers on WhatsApp by itself and that drafts **Suggest a reply with AI** answers in the inbox ([AI Assistant & Copywriter](doc:admin/ai-assistant)). Above the notes, the tab says how many active knowledge base entries the agent also reads (*The agent also reads n active knowledge base entries.*).

:::steps
### Write the notes
In **What the AI agent knows**, write plain notes for anything that doesn't fit a question and answer. A useful structure:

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
In **Try it**, type a question a customer might ask (for example *Do you ship to Canada?*) and press the send button. The answer appears as an *AI agent* bubble, and follow-up questions keep the context. Improve the entries or notes and ask again until the answers are right.

### Clear (if needed)
**Clear** deletes the notes after confirmation. Your knowledge base entries are not affected.
:::

### How the AI uses this knowledge

- Before every reply the agent reads your **AI agent** notes and the active entries from all your knowledge bases (newest first, each tagged with its knowledge base and category), together with the recent conversation, and answers only from that.
- Only entries with the **AI** switch on are used. Very long answers are shortened and, with many entries, the most recently updated ones are used first.
- With no notes and no active entries, the agent has nothing to answer from: it does not reply to customers and cannot be started.
- It replies in WhatsApp formatting and hands the chat back to your team when the customer asks for a person, or when your plan's monthly AI replies are used up ([the monthly reply limit](doc:admin/ai-assistant#the-monthly-reply-limit)).
- **Suggest a reply with AI** in the inbox uses the same knowledge, so better entries mean better suggestions.
- The agent needs an AI provider on the server. Without one, **Try it** shows *AI isn't configured* and the other AI actions are hidden; your notes and entries are still saved. See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

## Tips

- Write answers the way you would say them in a chat: short, specific and with numbers (prices, days, cut-off times).
- Turn off the **AI** switch for internal-only entries (escalation steps, staff notes) so the agent never quotes them to customers.
- Put limits in the AI notes explicitly (*never promise same-day delivery*, *never quote prices for custom orders*).
- Review the knowledge whenever prices or policies change. Old facts produce wrong answers.

## Related

:::cards
- [AI Assistant & Copywriter](doc:admin/ai-assistant) Every AI feature and how to turn it on.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Hand a chat to the AI agent from a bot.
- [Team Inbox](doc:admin/team-inbox) Reply suggestions in daily use.
:::
