---
title: AI Agents
description: Create AI agents that answer customers from your knowledge, each with its own role: instructions, knowledge base, shop data, the main agent, where agents answer, hand-off to your team, testing and history.
---

An **AI agent** is an assistant that answers customers in the chat by itself, from what you taught it: your knowledge base, its own instructions and, if you like, your live shop data. You can have several agents, each with its own role, for example one for support and one for sales, and choose which one answers in a rule, a chatbot step, a comment follow-up or a single chat.

AI agents live under **Automations → AI agents** (`/automations/ai-agents`). The page opens for the **Owner**, **Administrator** and **Automation manager** roles.

![AI agents](/docs/omniconnect/images/platform-ai-agents.webp "The AI agents list with knowledge, usage and the active switch")

:::note What this page does not cover
The AI copywriter, the inbox copilot, reply suggestions and the knowledge base itself are described in [AI Assistant & Copywriter](doc:admin/ai-assistant) and [Knowledge Base](doc:admin/knowledge-base).
:::

## Before you start

- An AI provider is connected ([AI Providers](doc:providers/ai)). Until then the page says *AI isn't set up on this server yet. You can prepare agents now; they start answering once an administrator connects an AI provider.*
- The [knowledge base](doc:admin/knowledge-base) has entries, or the agent has notes to answer from. *The agent only answers from what you give it.*
- Replies count towards your plan's monthly AI replies, unless the workspace uses its own AI key ([Billing, Plans & Limits](doc:admin/billing)).

## Create an agent

:::steps
### Open the form
Click **New AI agent**.

### Name and knowledge
Enter a **Name** (unique in the workspace), for example *Shop assistant*. Choose a **Knowledge base**, or keep **All knowledge bases**. The **Description** is for your team only.

### Write the instructions
**Instructions** tell the agent how to behave and what to ask, up to 8,000 characters. Start from a ready role and adjust it: **Customer support**, **Shop assistant**, **Lead qualifier**, **Appointments** or **Questions and policies**. Picking a role replaces your own text, after a confirmation.

### Choose the wording
The **Wording** slider goes from **Precise** (keeps to the same wording) through **Balanced** to **Creative** (varies it more). Some AI models ignore this.

### Switches
- **Use live shop data**: the agent sees matching products with price and stock, and the orders of the customer it is talking to.
- **Main agent**: answers wherever no other agent is chosen. Only one agent can be the main agent.
- **Active**: when off, the agent stops answering and its chats go to your team.

### Save
Click **Create agent**.
:::

## The agent list

| Column | Contents |
|---|---|
| **Agent** | Name, the **Main agent** badge and the description |
| **Knowledge** | The knowledge base (or *All knowledge bases*) and *shop data* when switched on |
| **Used in** | How many rules, chatbots and phone agents pick it; *Wherever no agent is chosen* for the main agent, or *Not in use* |
| **Replies** | How many replies it sent |
| **Last active** | When it last answered |
| **Active** | The on/off switch |

Search by name and filter by **Active** or **Off**. The row menu offers **Try it**, **History**, **Edit** and **Delete**.

Deleting an agent tells you what changes: rules and chatbots that used it use the main agent instead, its open chats go back to your team, and its history is deleted too.

## Where agents answer

| Place | How |
|---|---|
| [Automation rules](doc:admin/automation-rules) | The action **Hand over to the AI agent**, with an agent picker |
| [Chatbots](doc:admin/chatbots) | The **AI agent** step: the chatbot ends and the agent takes over |
| [Comment to DM](doc:admin/comment-automations) | **When they answer** → **Hand over to an AI agent** |
| [Team Inbox](doc:admin/team-inbox) | The **AI replies** switch in a conversation's details panel, with an agent picker |
| Voice bots (**Calls → Voice bots**) | A voice bot can take its knowledge from an agent (**Knowledge from**) |

Every picker offers the main agent first (**Main agent (name)**). When no agent exists or none is the main agent, the standard agent answers and reads all knowledge.

### When the agent stops

While the agent owns a chat, it answers every new text message. It stops and the chat goes to your team when:

- the customer asks for a person, for example by writing *human*, *real person*, *talk to someone*, *customer support* or *agent*;
- someone on your team replies in the chat, or the chat is assigned to a teammate;
- the agent is switched off or deleted;
- the plan's AI replies for the month are used up (the owner is notified once that month).

A rule that hands over to the agent does nothing when AI is not set up, there is no knowledge or no replies are left, so a chat is never left with an agent that can't answer.

## Try an agent

**Try it** opens a test chat: *Ask what a customer might. Nothing is sent, and it doesn't count towards your plan.* Suggested questions come from the knowledge base and, with shop data on, your products. Each answer shows the closest knowledge it used.

## History

**History** shows what customers asked and how the agent answered, kept for 90 days. Search questions and answers, and filter by result:

| Result | Meaning |
|---|---|
| **Replied** | The agent answered |
| **Passed to your team** | The customer asked for a person |
| **Plan limit reached** | No AI replies were left |
| **Nothing to answer from** | There was no knowledge to answer from |
| **Failed** | The AI provider gave no answer |

Click a row to see the full answer, the closest knowledge, the model, the time it took and the tokens used. The contact name opens the chat.

## Related

:::cards
- [AI Assistant & Copywriter](doc:admin/ai-assistant) Copywriter, copilot and reply suggestions.
- [Knowledge Base](doc:admin/knowledge-base) What the agents answer from.
- [AI Providers](doc:providers/ai) Connect the AI that powers the agents.
- [Automation Rules](doc:admin/automation-rules) Hand chats to an agent automatically.
:::
