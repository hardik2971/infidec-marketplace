---
title: Knowledge Base
description: Organise answers in knowledge bases with questions and answers, files (Word, PDF, CSV and more), web pages and Google Sheets that feed the AI agents, test which knowledge a question finds, and write the agent's notes.
---

The **Knowledge base** (`/knowledge-base`) is where you keep the answers your team and your AI agents draw on when customers ask about shipping, pricing, policies or anything else. It has two tabs:

| Tab | What it holds |
|---|---|
| **Knowledge bases** | Libraries of knowledge. Each one has **Questions and answers**, **Files and pages** and a **Test search**. |
| **AI agent** | Free-form notes the AI agents read alongside your knowledge bases, plus a **Try it** chat to test them |

The page opens for the roles with the Automations module: **Owner**, **Administrator** and **Automation manager**. Adding and changing knowledge bases, entries and sources is allowed for the Owner, Administrator, **Operator** and **Automation manager**.

![Knowledge base](/docs/omniconnect/images/platform-knowledge-base.webp "Knowledge base: the list of knowledge bases on the left and the selected base's questions, files and pages")

:::note Plan feature and limit
Creating and editing knowledge needs the plan's **knowledge base** feature. On a plan without it, reading still works but changes are refused with `PLAN_UPGRADE_REQUIRED`. The number of knowledge bases is limited per plan (`knowledge_bases_max`: 1 on Starter, unlimited on Pro and Enterprise); creating one more returns `PLAN_LIMIT_REACHED`. See [Billing, Plans & Limits](doc:admin/billing).
:::

## Knowledge bases

You can keep several knowledge bases, for example *Shipping & returns*, *Product FAQ* and *Store policies*. Each AI agent can read one of them or all of them ([AI Agents](doc:admin/ai-agents)). The list on the left shows each base with its number of entries; click one to open it. The **⋯** menu on a base offers **Rename** and **Delete** (*All of its entries and files are deleted too.*).

### Create a knowledge base

:::steps
### Add the base
On the **Knowledge bases** tab, click **New knowledge base** (above the list, or in the *Create your first knowledge base* card when you have none).

### Name it
Enter a **Name** and an optional **Description**, then click **Create**. The new base opens on the right.

### Add knowledge
Add **Questions and answers** (below), or files, pages and sheets under **Files and pages**.
:::

## Questions and answers

The **Questions and answers** tab holds entries, optionally grouped by category.

To add a category, type a name in the **New category** box above the entries and click **+**. Categories appear as chips; click a chip to filter the entries, or **All entries** to see everything. Category names are unique within a base. Removing a category keeps its entries; they become uncategorised.

Click **New entry** and fill in the form, then click **Add entry**:

| Field | What it does |
|---|---|
| **Question** | What a customer asks, for example *How long does delivery take?* (up to 255 characters) |
| **Answer** | The answer your team should give (up to 20,000 characters) |
| **Category** | Optional; leave as *No category* |
| **The AI agent uses this answer** | On by default. Turn it off to keep the entry for your team only. |

The entries table shows an **AI** switch, **Question**, **Answer** and **Category**, with a search box (*Search questions and answers*) and pagination. Flip an entry's **AI** switch to include or skip it (*The AI agent will use this entry* / *The AI agent will skip this entry*); skipped entries are shown greyed out. Click an entry to edit it, or use the bin icon to delete it.

### Entries from conversations

Good answers often already exist in your chats. The API can turn messages from a conversation into entries in one call: `POST /api/v1/knowledge-bases/{id}/entries/from-messages` with a `conversation_id` and, optionally, the `message_ids` to copy (up to 100) and a `category_id`. Without `message_ids`, the last 50 messages are used. Each message becomes one entry (text messages keep their text; media messages keep a link to the file), and the same message is never added twice.

## Files and pages

The **Files and pages** tab adds knowledge you already have elsewhere: a price list, a policy, a page of your website. The AI agents answer from its text.

| Source | What to give | Notes |
|---|---|---|
| **File** | A Word (`.docx`), text (`.txt`), Markdown (`.md`), CSV, JSON or PDF file, up to 10 MB | PDFs must contain text: scanned pages can't be read, and password-protected PDFs are refused |
| **Web page** | The **Page address** (`https://…`) | One page per source. Add each page you need. |
| **Google Sheet** | The **Spreadsheet link** and an optional **Sheet name** (empty = the first sheet) | The first row must hold the column names. Connect Google under **Connectors → Integrations** first ([Integrations](doc:admin/integrations#google-sheets)). |

:::steps
### Add a source
On **Files and pages**, click **Add a source** and choose **File**, **Web page** or **Google Sheet**.

### Fill in the details
Choose or drop the file, or paste the address. **Name** is optional (empty: the file name or page title).

### Wait for it to be read
The source shows **Reading…**, then **Ready** with its number of text pieces. If it could not be read, it shows **It could not be read** with the reason (for example *This PDF has no text. Scanned pages can't be read.*).
:::

A source's text is read **once**. When the original changes, click **Read again** (*Its text is read once. Read it again whenever the original changes.*). If a new read fails, the text from the last good read stays in use. Click a source to see **The text the AI agents read**.

Each source has a switch: turn it off and the AI agents stop using its text without deleting it. A knowledge base can hold up to **100 sources**.

## Test search

The **Test search** tab shows which knowledge a question finds. Type a **Question to look up** (for example *How long does a refund take?*), choose the **Number of matches** and run it. The best matching entries and text pieces are listed, best first, or *Nothing here matches that question.*

:::tip
The search matches **words, not meaning**. If an answer is missing, add the words your customers actually use to the entry or the source.
:::

## The AI agent tab

This tab holds the AI agents' shared notes and lets you test them. The agents answer customers by themselves and draft **Suggest a reply with AI** answers in the inbox ([AI Assistant & Copywriter](doc:admin/ai-assistant)). Above the notes, the tab says how many active knowledge base entries the agent also reads.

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
Click **Save**. The notes are shared by the whole workspace and read by every AI agent.

### Test
In **Try it**, type a question a customer might ask (for example *Do you ship to Canada?*) and send it. The answer appears as an *AI agent* bubble, and follow-up questions keep the context. Improve the knowledge and ask again until the answers are right.

### Clear (if needed)
**Clear** deletes the notes after confirmation (*Clear the AI agent's knowledge?*). Your knowledge bases are not affected.
:::

### How the AI uses this knowledge

- Before every reply the agent reads your **AI agent** notes and searches its knowledge base (or all of them) for the entries and text pieces that share the most words with the customer's question. Rare words count more than common ones, and a match in a question or title counts more. With no match, the newest knowledge is used.
- Only entries with the **AI** switch on and sources that are switched on are used. When there is more knowledge than fits, the best matches win.
- With no notes and no active knowledge, the agent has nothing to answer from: it does not reply to customers and cannot be started.
- It hands the chat back to your team when the customer asks for a person, or when your plan's monthly AI replies are used up ([Monthly AI limits](doc:admin/ai-assistant#monthly-ai-limits)).
- **Suggest a reply with AI** in the inbox uses the same knowledge, so better knowledge means better suggestions.
- The agents need AI: a provider on the server or the workspace's own key. Without either, **Try it** shows *AI isn't configured* and the other AI actions are hidden; your notes and knowledge are still saved. See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

## Tips

- Write answers the way you would say them in a chat: short, specific and with numbers (prices, days, cut-off times).
- Turn off the **AI** switch for internal-only entries (escalation steps, staff notes) so the agents never quote them to customers.
- Put limits in the AI notes explicitly (*never promise same-day delivery*, *never quote prices for custom orders*).
- Use **Test search** with your customers' real wording to find gaps.
- Review the knowledge whenever prices or policies change, and click **Read again** on files and pages. Old facts produce wrong answers.

## Related

:::cards
- [AI Assistant & Copywriter](doc:admin/ai-assistant) AI agents and every other AI feature.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Hand a chat to an AI agent from a bot.
- [Integrations](doc:admin/integrations) Connect Google for Google Sheet sources.
- [Team Inbox](doc:admin/team-inbox) Reply suggestions in daily use.
:::
