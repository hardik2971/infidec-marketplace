---
title: AI Assistant & Copywriter
description: Use OmniConnect's AI features once a provider is configured: inbox reply suggestions, summaries, the AI agent, template copy, compliance checks and AI chatbot drafts.
---

OmniConnect has AI built into the places where your team writes and replies. Every AI feature uses one AI provider that the server administrator configures once: **Anthropic (Claude)** or any **OpenAI-compatible** provider (OpenAI, Google Gemini through its OpenAI-compatible endpoint, Groq, OpenRouter, a local Ollama and others).

| Feature | Where | Who uses it |
|---|---|---|
| [Reply suggestions](#reply-suggestions) | Team Inbox composer | Operators and everyone with the inbox |
| [Conversation summaries](#conversation-summaries) | Team Inbox details panel | Operators, team leads |
| [AI agent](#the-ai-agent) | Knowledge base, chatbots, automation rules | Automation managers, administrators |
| [Write with AI](#write-template-copy-with-ai) | Template builder | Template managers |
| [Compliance check](#compliance-check) | New campaign wizard | Broadcast managers |
| [Generate a chatbot with AI](#generate-a-chatbot) | Chatbots | Automation managers |
| [Image generation](#image-generation) | API | Developers |

## Turn AI on

AI is configured on the API server, not per user. Set the provider and key in the API's `.env` and restart the PHP and queue services:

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

### Check that AI is on

The platform reads the server's AI status when you sign in: `GET /api/v1/auth/me` (and the public `GET /api/v1/auth/config`) return `features.ai_enabled` (and `features.ai_image_enabled` for images). `GET /api/v1/ai/status` returns `configured`, `image_configured` and a flag per feature. After changing the key, reload the platform to pick up the new status.

### When no provider is configured

Everything else in OmniConnect keeps working. The AI actions are hidden, so nobody clicks a button that cannot work:

| Feature | Without an AI provider |
|---|---|
| Reply suggestion | The **Suggest a reply with AI** button is hidden |
| Conversation summary | The **AI summary** section is hidden |
| AI agent | **Try it** shows *AI isn't configured*; notes and knowledge base entries are still saved. The agent never answers customers. |
| Write with AI | The button is hidden in the template builder |
| Compliance check | **Check against WhatsApp policy** is hidden in the campaign wizard |
| Generate a chatbot | **Generate with AI** is hidden on the Chatbots page |
| Image generation | The endpoint answers *AI image generation is not configured on the server.* |

The API endpoints behave the same way: they answer with `available: false` or a `501` status instead of an error.

## Reply suggestions

In the [Team Inbox](doc:admin/team-inbox), the composer has a sparkle button, **Suggest a reply with AI**. Click it and OmniConnect drafts an answer to the customer's latest message, using the conversation so far and the AI agent's knowledge (see below). The draft is placed in the composer; read it, edit it and send it yourself. Nothing is sent automatically. With no knowledge yet, you get *Add knowledge base entries or AI agent notes so the AI can draft replies.*

![Team inbox](/docs/omniconnect/images/platform-inbox.webp "The Team Inbox: the composer's AI suggestion button and the AI summary in the details panel")

:::tip
Suggestions are only as good as the knowledge you give the agent. If suggestions are empty or generic, add knowledge base entries and **AI agent** notes first ([Knowledge Base](doc:admin/knowledge-base)).
:::

## Conversation summaries

The details panel on the right of an open conversation has an **AI summary** section. Click **Summarise this conversation** to get 3–6 short bullet points: what the customer wants, what has been done or promised, open questions and the next step. The summary is written in the language most used in the chat and is based on up to the last 150 messages.

The summary is saved with the conversation, so the next person who opens it sees it immediately. When new messages arrive, click the refresh icon (**Regenerate summary**) to update it.

## The AI agent

The **AI agent** answers customers on WhatsApp by itself, grounded in what you give it: your knowledge base entries and free-form notes. Set it up under **Knowledge base** ([Knowledge Base](doc:admin/knowledge-base)):

:::steps
### Add knowledge base entries
On the **Knowledge bases** tab, add question-and-answer entries. Every entry whose **AI** switch is on is read by the agent.

### Write the agent's notes
On the **AI agent** tab, write free-form notes in **What the AI agent knows**: about your business, opening hours, delivery, returns, prices, and things the agent must never promise. Click **Save knowledge**. The tab shows how many active entries the agent also reads.

### Try it
In **Try it**, ask what a customer might (for example *Do you ship to Canada?*) and check the answer. Refine the entries and notes until the answers are right.

### Put it to work
Start the agent from a chatbot (**AI agent** step) or from an automation rule (**Hand over to the AI agent** action). Once started, the conversation is in AI mode: the agent replies to each new text message.
:::

How the agent behaves:

- It answers only from your notes, your active knowledge base entries and the conversation, formatted for WhatsApp.
- If the customer asks for a person (for example *human*, *talk to an agent*, *customer support*), the agent switches itself off for that conversation and leaves it to your team.
- It does nothing until it has some knowledge: starting it with no notes and no active entries returns *Add knowledge base entries or AI agent notes before starting the AI agent.*
- Starting the agent for a conversation sends a short greeting based on your knowledge and turns on AI mode. It also ends any chatbot that was running in that conversation.
- Its replies count towards your plan's monthly **AI replies**; see below for what happens when they run out.

### The monthly reply limit

Your plan includes a number of AI agent replies per calendar month (1,000 in the seeded plan, `ai_replies_per_month`). **Billing** shows how many are used. When they are used up:

- The agent switches itself off in each chat where a customer writes next. That message goes to your automation rules and your team, so nobody is left waiting for the AI.
- The workspace owner gets one notification that month: *AI reply limit reached*.
- Rules and chatbots can't start the agent.

The count starts again on the first day of the next month. Chats that were handed to your team **stay with your team**; start the agent again from a rule or chatbot if you want it back.

Reply suggestions, summaries and **Try it** don't count towards this limit. A workspace whose trial or subscription has ended gets no AI agent replies until it subscribes ([Billing, Plans & Limits](doc:admin/billing)).

For developers: `POST /api/v1/ai/agent/ask` (body `{"question": "…"}`) asks the agent a test question, and `POST /api/v1/ai/agent/trigger-conversation` (body `{"conversation_id": "…"}`) starts it for a conversation. The second one returns `403 PLAN_LIMIT_REACHED` when the monthly replies are used up and `402 SUBSCRIPTION_REQUIRED` when there is no active trial or subscription.

## Write template copy with AI

In the template builder ([Message Templates](doc:admin/message-templates)), the **Body** card has **Write with AI**. Click **Write draft** after describing what you need. In *Write the body with AI*, describe the offer or update, for example:

```text
20% off all sneakers this weekend for returning customers, friendly tone
```

The copywriter writes a WhatsApp-ready body in the template's language and puts it into the body field (trimmed to the body length limit). Edit it as you like before submitting the template to Meta.

![Template builder](/docs/omniconnect/images/platform-template-new.webp "Template builder with Write with AI on the Body card and the live WhatsApp preview")

## Compliance check

In the **New campaign** wizard, once you have picked a template, click **Check against WhatsApp policy**. The AI reviews the template body against WhatsApp's messaging rules for its category and answers *Looks compliant.* or lists the issues with a suggestion. It is advice, not a Meta approval: Meta still reviews every template. See [Broadcast Campaigns](doc:admin/campaigns).

## Generate a chatbot

Under **Automations → Chatbots**, **Generate with AI** turns a plain description into a new **Draft** chatbot that you review in the builder and make live yourself. See [Chatbots & Chatbot Builder](doc:admin/chatbots#generate-a-chatbot-with-ai).

## Image generation

The API can generate an image from a text prompt (`POST /api/v1/ai/generate-image`, body `{"prompt": "…"}`), for example for campaign headers. Anthropic and most OpenAI-compatible text providers do not generate images, so this uses a separate image provider configured with:

```bash title="omniconnect-api/.env"
NVIDIA_API_KEY=your-api-key
NVIDIA_IMAGE_API_BASE=          # default https://ai.api.nvidia.com/v1/genai
NVIDIA_IMAGE_MODEL=             # default black-forest-labs/flux.1-schnell
```

Without `NVIDIA_API_KEY` the endpoint answers *AI image generation is not configured on the server.*

## Privacy and costs

- Conversation text, knowledge notes and template drafts are sent to the AI provider you configured, under your own account and key.
- You pay the provider directly for usage. See [Third-Party Service Costs](doc:admin/third-party-costs).
- AI output can be wrong. Suggestions and drafts are always editable, and the agent hands over when a customer asks for a person.

## Related

:::cards
- [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai) Configure the AI key and model.
- [Knowledge Base](doc:admin/knowledge-base) What the AI agent knows.
- [Team Inbox](doc:admin/team-inbox) Reply suggestions and summaries in daily use.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) The AI agent step and AI-drafted bots.
:::
