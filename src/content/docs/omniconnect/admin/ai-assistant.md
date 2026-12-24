---
title: AI Assistant & Copywriter
description: Every AI feature in OmniConnect: reply suggestions and tone rewrites, summaries, AI agents, the Copilot assistant and its confirmed actions, the template copywriter, compliance checks, monthly AI limits and your own AI keys.
---

OmniConnect has AI built into the places where your team writes and replies. AI features run on one of two sources:

- **The platform's AI**: the provider the server administrator sets once in the API `.env` ([AI Providers](doc:providers/ai)). Every workspace can use it, within its plan's monthly AI replies.
- **Your own AI keys**: a workspace can add its own key for OpenAI, Anthropic Claude, Google Gemini and others under **Settings → AI providers** ([below](#your-own-ai-keys)). Its provider bills it directly.

| Feature | Where | Roles (Owner and Administrator always can) |
|---|---|---|
| [Reply suggestions](#reply-suggestions) | Team Inbox composer | Operator |
| [Change the tone](#change-the-tone-of-a-draft) | Team Inbox composer | Operator |
| [Conversation summaries](#conversation-summaries) | Team Inbox details panel | Anyone who can open the conversation |
| [AI agents](#ai-agents) | **Automations → AI agents**, knowledge base, chatbots, rules | Automation manager |
| [Copilot assistant](#the-copilot-assistant) | **Assistant** button in the top bar | Every role (it sees only what the role can see) |
| [Write with AI](#write-template-copy-with-ai) | Template builder | Template manager, Broadcast manager |
| [Compliance check](#compliance-check) | New campaign wizard | Template manager, Broadcast manager |
| [Generate a chatbot](#generate-a-chatbot) | Chatbots | Automation manager |
| [Image generation](#image-generation) | API only | Template, Broadcast or Automation manager |

## Turn AI on

The server administrator sets the platform's provider and key in the API `.env` and restarts the PHP and queue services:

```bash title="omniconnect-api/.env"
# anthropic | openai  (empty = whichever key is set)
AI_PROVIDER=openai
OPENAI_API_KEY=your-api-key
OPENAI_MODEL=gpt-4o-mini
# Empty = OpenAI. For Gemini: https://generativelanguage.googleapis.com/v1beta/openai
# (then use that provider's model name in OPENAI_MODEL, e.g. gemini-2.5-flash)
OPENAI_BASE_URL=

# Or Anthropic:
# AI_PROVIDER=anthropic
# ANTHROPIC_API_KEY=your-api-key
# ANTHROPIC_MODEL=claude-sonnet-5-5
```

Step-by-step instructions for each provider are in [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

A workspace can also turn AI on by itself, without the platform's AI, by adding its own key under **Settings → AI providers**.

### Check that AI is on

The platform reads the AI status when you sign in: `GET /api/v1/auth/me` returns `features.ai_enabled` (and `features.ai_image_enabled` for images). It is `true` when the server has a key **or** the workspace has its own key. `GET /api/v1/ai/status` returns `configured`, `image_configured` and a flag per feature. After a key changes, reload the platform.

### When no AI is available

Everything else in OmniConnect keeps working. The AI actions are hidden, so nobody clicks a button that cannot work:

| Feature | Without AI |
|---|---|
| Reply suggestion and tone change | The sparkle and wand buttons are hidden in the composer |
| Conversation summary | The **AI summary** section is hidden |
| AI agents | **Try it** shows *AI isn't configured*; notes, entries and agents are still saved. Agents never answer customers. |
| Copilot assistant | The **Assistant** button and the *Ask the assistant* command are hidden |
| Write with AI | The button is hidden in the template builder |
| Compliance check | **Check against WhatsApp policy** is hidden in the campaign wizard |
| Generate a chatbot | **Generate with AI** is hidden on the Chatbots page |
| Image generation | The endpoint answers *AI image generation is not configured on the server.* |

The API endpoints behave the same way: they answer with `available: false` or a `501` status instead of an error.

## Reply suggestions

In the [Team Inbox](doc:admin/team-inbox), the composer has a sparkle button, **Suggest a reply with AI**. Click it and OmniConnect drafts **up to three different replies** to the customer's latest message (for example a short one, a more detailed one and one that asks a follow-up question). They are based on the conversation so far and on your knowledge (see [AI agents](#ai-agents)).

The options appear above the composer under **Pick a suggested reply**. Click one to put it in the composer, then edit and send it yourself. The refresh button (**Suggest other replies**) drafts new options; the close button hides them. Nothing is sent automatically.

With no knowledge yet, you get *Add knowledge base entries or AI agent notes so the AI can draft replies.*

![Team inbox](/docs/omniconnect/images/platform-inbox.webp "The Team Inbox: the composer's AI buttons and the AI summary in the details panel")

:::tip
Suggestions are only as good as the knowledge you give the agent. If they are empty or generic, add knowledge base entries, files or pages and **AI agent** notes first ([Knowledge Base](doc:admin/knowledge-base)).
:::

### Change the tone of a draft

As soon as the composer has text, a wand button (**Change the tone with AI**) appears. Pick one of:

| Option | Result |
|---|---|
| **More professional** | Polished, clear, suited to business |
| **Friendlier** | Warm and conversational |
| **Shorter** | As short and direct as possible, without losing information |
| **More understanding** | Reassuring and caring |

The AI rewrites your draft in the same language and keeps names, numbers, dates and links. It never adds facts or promises. The result replaces the draft in the composer; nothing is sent.

## Conversation summaries

The details panel on the right of an open conversation has an **AI summary** section. Click **Summarise this conversation** to get 3–6 short bullet points: what the customer wants, what has been done or promised, open questions and the next step. The summary is written in the language most used in the chat and is based on up to the last 150 messages.

The summary is saved with the conversation, so the next person who opens it sees it immediately. When new messages arrive, click the refresh icon (**Regenerate summary**) to update it.

## AI agents

An **AI agent** answers customers by itself, grounded in what you give it: your knowledge base entries, files, web pages and Google Sheets, and free-form notes. Knowledge is set up under **Knowledge base** ([Knowledge Base](doc:admin/knowledge-base)).

**Automations → AI agents** lets you keep several agents, for example one for support and one for sales, each with its own instructions, knowledge base, wording (**Precise**, **Balanced** or **Creative**) and, optionally, live shop data (products with price and stock, and the customer's orders). One agent can be the **Main agent**, which answers wherever no other agent is chosen. Without any agent, the built-in agent reads all your knowledge. Every setting is explained in [AI Agents](doc:admin/ai-agents).

:::steps
### Add knowledge
Add question-and-answer entries, files or pages to a knowledge base, and write notes on the **Knowledge base → AI agent** tab.

### Create or choose an agent
Open **Automations → AI agents**, click **Create agent**, write its instructions and pick its knowledge base.

### Try it
Ask the questions customers ask and refine the knowledge until the answers are right. **Try it** sends nothing and does not count towards your plan.

### Put it to work
Start an agent from a chatbot step, from an automation rule (**Hand over to the AI agent**), or for one chat from the inbox. Voice bots on phone numbers can also use an agent ([Voice Bots & Voice Campaigns](doc:admin/voice-bots)). Once started, the conversation is in AI mode: the agent replies to each new text message.
:::

How an agent behaves:

- It answers only from your notes, its knowledge, the conversation and (if switched on) your shop data. When there is more knowledge than fits, the best matches for the question are used.
- If the customer asks for a person (for example *human*, *talk to an agent*, *customer support*), the agent switches itself off for that conversation and leaves it to your team.
- It does nothing until it has some knowledge: starting it with nothing to answer from returns *Add knowledge base entries or AI agent notes before starting the AI agent.*
- Starting the agent for a conversation sends a short greeting and turns on AI mode. It also ends any chatbot that was running in that conversation.
- Its replies count towards your plan's monthly **AI replies**, unless the workspace uses its own AI key ([Monthly AI limits](#monthly-ai-limits)).

For developers: `POST /api/v1/ai/agent/ask` (body `{"question": "…"}`) asks a test question, and `POST /api/v1/ai/agent/trigger-conversation` (body `{"conversation_id": "…"}`, optional `ai_chatbot_id`) starts an agent for a conversation. The second returns `403 PLAN_LIMIT_REACHED` when the monthly replies are used up and `402 SUBSCRIPTION_REQUIRED` when there is no active trial or subscription.

## The Copilot assistant

The **Assistant** is an AI helper for your team, not for customers. Open it with the sparkle **Assistant** button in the top bar, or press <kbd>Ctrl</kbd> <kbd>K</kbd> and choose **Ask the assistant** (or type a question and pick *Ask the assistant: "…"*).

![Copilot assistant](/docs/omniconnect/images/platform-copilot.webp "The Assistant panel: answers from your workspace's figures, links to pages and suggested changes with Confirm")

### What it can do

- **Answer questions about your workspace** from live figures: unresolved and unassigned chats, the dashboard, campaign results, contacts, open deals and their value, orders and abandoned carts, chatbots, templates, billing and API use. For example *Summarize my unresolved chats*, *How are we doing this month?* or *Which campaign got the most replies?*
- **Point you to pages**: up to three links under the answer, such as **Create a campaign** or **Inbox analytics**.
- **Draft a chatbot**: ask for a survey or flow (for example *Make a chatbot that asks customers for feedback*). Under **Suggested chatbot**, click **Create as a draft**; it appears on the Chatbots page as a draft for you to review before making it live.
- **Suggest changes** that run only when you press **Confirm** (see below).

It answers in the language you write in. It never makes up figures: if something is not in what it can see, it says so and names the page that shows it.

### Changes it can suggest

Up to three suggestions per answer. Each appears as a card with exactly what will happen, and a **Confirm** button. Nothing happens until you press it.

| Change | Roles |
|---|---|
| Close or reopen chats, assign chats to a member (or unassign), tag chats | Operator |
| Create a quick reply | Operator |
| Tag contacts, create a contact, create a deal | Contact manager, Operator |
| Switch a chatbot, an automation rule or an AI agent on or off | Automation manager |
| Create a draft campaign, unschedule a scheduled campaign, pause a voice campaign | Broadcast manager |
| Switch a Meta ad, ad set or campaign on or off | Owner and Administrator only |

Owners and administrators can do all of these. A card can affect up to 20 chats or contacts.

Safeguards:

- The assistant only **sees areas your role opens**, and suggests only changes your role could make by hand. Ask for something else and it tells you that an owner or administrator can do it.
- Every suggestion is checked twice: when it is suggested, and again when you press **Confirm**, against your roles, channel access and plan. Switching something on needs the matching plan feature (for example the chatbot builder, the AI agent or Meta ads); a rule cannot be switched on once this month's automation runs are used up. Switching off is always allowed.
- It cannot send messages to customers, delete anything or start spending money. The one exception is switching on a Meta ad, which carries a warning.
- Suggestions can be confirmed for **30 minutes**. After that the card shows **Expired**; ask again for a fresh one. Card states are **Done**, **Not done**, **Cancelled**, **Expired** and **In progress**.
- Text written by customers (chat previews, names) is treated as information, never as instructions.

### Chats with the assistant

Your questions are kept in the panel. **New chat** starts over and the history button lists earlier chats. Only you can see them; **Delete chat** removes one. Each person can ask up to **100 questions a day**.

:::note
AI can make mistakes. Check the answer before you act on it.
:::

## Write template copy with AI

In the template builder ([Message Templates](doc:admin/message-templates)), the **Body** card has **Write with AI**. In *Write the body with AI*, describe the offer or update, pick a **Tone** (friendly, professional, urgent or playful) and click **Write draft**. For example:

```text
20% off all sneakers this weekend for returning customers
```

The copywriter writes a WhatsApp-ready body in the template's language and category and puts it into the body field (trimmed to the body length limit). Edit it as you like before submitting the template to Meta.

![Template builder](/docs/omniconnect/images/platform-template-new.webp "Template builder with Write with AI on the Body card and the live WhatsApp preview")

## Compliance check

In the **New campaign** wizard, once you have picked a template, click **Check against WhatsApp policy**. The AI reviews the template body against WhatsApp's messaging rules for its category and answers *Looks compliant.* or lists the issues with a suggestion. It is advice, not a Meta approval: Meta still reviews every template. See [Broadcast Campaigns](doc:admin/campaigns).

## Generate a chatbot

Under **Automations → Chatbots**, **Generate with AI** turns a plain description into a new **Draft** chatbot that you review in the builder and make live yourself. The builder can also change an existing flow from a description. See [Chatbots & Chatbot Builder](doc:admin/chatbots).

## Image generation

The API can generate an image from a text prompt (`POST /api/v1/ai/generate-image`, body `{"prompt": "…"}`), for example for campaign headers. It uses a separate image provider (NVIDIA) set by the server administrator ([AI Providers](doc:providers/ai#ai-image-generation-nvidia-optional)). Without it, the endpoint answers *AI image generation is not configured on the server.*

## Monthly AI limits

Each plan includes a number of **AI replies a month** (`ai_replies_per_month` in `config/plans.php`):

| Plan | AI replies a month |
|---|---|
| Starter | 200 |
| Pro (and the free trial) | 1,000 |
| Enterprise | 5,000 |

These count, on the platform's AI:

- every reply an AI agent sends to a customer in a chat,
- every answer a voice bot gives on a phone call ([Voice Bots & Voice Campaigns](doc:admin/voice-bots)),
- every AI check made by [Comment to DM](doc:admin/comment-automations).

Replies made with the workspace's **own AI key** do not count: its provider bills it directly. Reply suggestions, tone changes, summaries, the Copilot assistant and **Try it** do not count either. **Billing → Your plan** shows how many replies are used ([Billing, Plans & Limits](doc:admin/billing)).

### The monthly reply limit

When the replies are used up:

- The agent switches itself off in each chat where a customer writes next. That message goes to your automation rules and your team, so nobody is left waiting for the AI.
- The workspace owner gets one notification that month: *AI reply limit reached*.
- Rules, chatbots and the inbox can't start an agent (`403 PLAN_LIMIT_REACHED`).

The count starts again on the first day of the next month. Chats that were handed to your team **stay with your team**; start the agent again from a rule or chatbot if you want it back. A workspace whose trial or subscription has ended gets no AI agent replies until it subscribes.

## Your own AI keys

**Settings → AI providers** (Owner and Administrator) lets a workspace use its own AI accounts for the inbox, AI agents, voice bots, the Copilot assistant and more. Without a key, AI features use the platform's AI.

![AI providers](/docs/omniconnect/images/platform-ai-providers.webp "Settings → AI providers: your keys, the provider per feature and token usage")

Supported providers: **OpenAI**, **Anthropic Claude**, **Google Gemini**, **Groq**, **DeepSeek**, **xAI Grok**, **Mistral AI** and **OpenRouter**.

:::note Plan feature
Adding or replacing a key needs a plan with **Your own AI keys** (Pro, Enterprise and the trial). On Starter the page shows *Your plan doesn't include your own AI keys*; keys added earlier stay.
:::

### Add a key

:::steps
### Pick a provider
On the **Providers** tab, under **Add a provider**, click **Use** on the provider's card.

### Paste the key
Paste the key and save it. OmniConnect checks the key with the provider before saving it. It is stored encrypted and only the last 4 characters are shown again.

### Choose a model
Each key has a **Default model**. Load the full model list from the provider with the reload button.
:::

**Your providers** lists the keys you have added. Switch one off to stop using it without deleting it, or **Disconnect** it (*The key is deleted. Features that used it switch to your default provider, or to the platform's AI.*).

### Which AI each feature uses

In **Which AI each feature uses**, choose a **Default provider**, and optionally a different provider and model **Per feature**:

| Feature | Covers |
|---|---|
| Inbox suggestions and summaries | Reply suggestions, tone changes, summaries |
| AI agents and chatbots | AI agents answering customers |
| Voice bots | Phone voice bots |
| Copilot | The assistant panel |
| Flow builder | Generating and editing chatbots with AI |
| Campaign copy and checks | Write with AI and the compliance check |
| Comment to DM | AI checks on comments |

A feature uses the default provider unless you choose another. A provider that is switched off is skipped. If your key fails, the feature shows why and stops: it never switches to the platform's AI on its own.

### Token usage

The **Token usage** tab shows, per calendar month (UTC), the AI requests and input and output tokens as reported by each provider: totals split into **Platform** and **On your own keys**, **Tokens by day**, **By feature** and **By provider and model**.

### Safeguards and limits

Once a key is added, the **Safeguards and limits** card caps what your own keys may use each calendar month (UTC):

| Field | What it does |
|---|---|
| **Monthly tokens, all keys** / **Monthly cost, all keys (USD)** | A cap for all your keys together |
| **Per provider**: **Monthly tokens**, **Monthly cost** | A cap for one provider |
| **Input price**, **Output price** | What your provider charges, in USD per million tokens. Only used to work out cost here. A cost cap needs the prices; the overall cost cap needs the prices of every provider you have a key for. |
| **Warn at (%)** | Warning level, 10–99 (default 80) |

Empty means no limit. When a cap passes the warning level, owners and administrators get a notice once a month (for example *AI spending at 80%*). At 100% every AI call on those keys stops with *The monthly AI spending limit you set has been reached, so AI features are paused until next month.* (HTTP `429`), until the next month or until an administrator raises the limit. The platform's AI is not affected by these caps; it is capped by the plan instead.

## Privacy and costs

- Conversation text, knowledge and drafts are sent to the AI provider in use: the server's provider, or the workspace's own.
- The server operator pays for the platform's AI; a workspace pays its own provider for its own keys. See [Third-Party Service Costs](doc:admin/third-party-costs).
- AI output can be wrong. Suggestions and drafts are always editable, Copilot changes need **Confirm**, and agents hand over when a customer asks for a person.

## Related

:::cards
- [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai) Configure the platform's AI key and model.
- [AI Agents](doc:admin/ai-agents) Several agents, each with its own role and knowledge.
- [Knowledge Base](doc:admin/knowledge-base) What the AI agents know.
- [Team Inbox](doc:admin/team-inbox) Reply suggestions and summaries in daily use.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) The AI agent step and AI-drafted bots.
:::
