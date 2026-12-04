---
title: AI Agents
description: Create, configure, test and publish voice agents: the three agent types, call direction, templates, prompt and behaviour, tools, lead qualification, versions and import/export.
---

An **AI agent** is the voice that makes and answers your calls. It combines a script or prompt, a voice, your knowledge base, tools such as booking and transfer, and the qualification rules that score each lead. Agents live under **Build → AI Agents** (`/app/agents`). Viewing needs `agents.view`; creating and editing needs `agents.manage` (Owner, Admin and Agent Builder roles).

![AI Agents](/docs/voxpilot/images/platform-agents.webp "Agent cards with type, status, version, direction, voice and call stats")

## Agent types

Every agent has one of three types. You pick it when you create the agent and can change it later on the **Overview** tab.

| Type | Label in the app | What it is for |
|---|---|---|
| `prompt` | **Conversational** | Free-form AI conversation driven by a prompt, the knowledge base and tools. Best for qualification, sales and support calls. |
| `flow` | **Flow** | A deterministic conversation built node by node in the visual [Flow Builder](doc:admin/flow-builder): messages, questions, conditions, bookings, API calls and transfers. |
| `incoming` | **Incoming** | An inbound receptionist that answers your numbers, routes callers to departments by what they say and captures forms. See [Incoming (Inbound) Agents](doc:admin/incoming-agents). |

## Call direction

| Direction | Label | Used by |
|---|---|---|
| `outbound` | **Outbound** | [Campaigns](doc:admin/campaigns) and test calls |
| `inbound` | **Inbound** | Phone numbers that the agent answers |
| `both` | **Inbound & outbound** | Either |

The campaign wizard only lists agents that are not inbound-only. A phone number's **Inbound AI agent** list only shows agents set to **Inbound** or **Inbound & outbound**.

## Agent statuses

| Status | Meaning |
|---|---|
| `draft` | Never published. It can be tested in the console but not used by campaigns or numbers. |
| `published` | A live version exists. The card shows a green dot and the live version number (**v1**, **v2** and so on). |
| `paused` | Published but switched off (the Flow Builder's **Inactive**). It takes no calls, chats or campaigns. |
| `archived` | Removed from use. New campaigns cannot pick it; call history is kept. |

An amber **Unpublished changes** badge means you saved edits that are not live yet. The list filters are **Active**, **Published**, **Drafts** and **Archived**, plus a type filter.

## Creating an agent

:::steps
### Click New agent
The **Create an AI agent** dialog opens.

### Choose the type
Pick **Conversational**, **Flow** or **Incoming**. The template list below changes with the type.

### Pick a template or a blank start
Conversational templates: **Lead Qualification**, **Appointment Setter**, **AI Receptionist**, **Customer Survey** and **Renewal Reminder**. Flow agents get the seven flow templates; Incoming agents get **Front desk (Incoming)**. Or choose **Blank agent**, **Blank flow** or **Blank front desk**.

### Name it and create
The name is internal ("Callers won't hear this"). **Create agent** opens the editor.
:::

![Create an AI agent: Conversational](/docs/voxpilot/images/platform-agent-create.webp "Create an AI agent: the Conversational type with Blank agent and the five templates")
![Create an AI agent: Flow](/docs/voxpilot/images/platform-agent-create-flow.webp "The Flow type lists Blank flow and the flow templates")

Each card's menu offers **Edit agent**, **Duplicate** and **Archive**. **Export** in the editor downloads the agent as `<name>.voxpilot-agent.json`; **Import** (top right of the list) loads such a JSON file (up to 2 MB) as a new draft. Exports strip workspace IDs and list linked knowledge sources, forms and the SIP trunk by name, so you can move an agent between workspaces or installations.

## The agent editor

The editor (`/app/agents/:id`) has tabs on the left and the **Test console** plus an **Estimated cost per minute** panel on the right.

![Agent editor](/docs/voxpilot/images/platform-agent-editor.webp "The agent editor: Overview tab, Export, Save draft, Publish and the Test console with suggested questions")

| Tab | Shown for | Contents |
|---|---|---|
| **Overview** | All | Name, description, language, timezone, call direction, agent type and the one-line **Objective** |
| **Flow builder** | Flow | The canvas (see [Flow Builder](doc:admin/flow-builder)) |
| **Routing** | Incoming | Front desk settings and routes |
| **Prompt & Behavior** (**Behavior** for flows) | All | Script and conversation behaviour (below) |
| **Voice** | All | Voice, voice model and tuning |
| **Knowledge** | All | Switch on the ready knowledge sources this agent may use |
| **Tools & Qualification** | Conversational, Incoming | Tools, qualification criteria and thresholds, data extraction fields |
| **Call settings** | All | Turn-taking, languages, voice engine, background sound, telephony route, forms and booking rules. See [Agent Voice & Call Settings](doc:admin/agent-call-settings). |
| **Executions** | Flow, Incoming | The execution log of every conversation |
| **Versions** | All | Published versions with **Restore** |

### Prompt & Behavior

- **Conversation script**: **Greeting** (the first thing said; the AI and recording disclosures from Compliance are appended automatically), **System prompt**, **Closing message**, **Tone** (Professional, Friendly, Empathetic, Energetic, Calm), **Language model** (GPT-4o mini, GPT-4o or GPT-4.1 mini) and **Creativity (temperature)** from 0 to 1.5. Template variables: `{{first_name}}`, `{{last_name}}`, `{{company}}`, `{{agent_name}}`, `{{contact_company}}`.
- **Conversation behavior**: **Allow interruptions** (barge-in), **Human escalation** with an E.164 **Escalation number**, **Silence timeout** (2–60 s, default 8), **Max call duration** (30–3600 s, default 300), **Fallback response**, **Refusal message** and **Voicemail message** (left on an answering machine; leave empty to hang up silently).

Platform safety rules always take priority over your prompt. With no OpenAI key, the tab shows **Offline reasoning engine active** and the agent answers from your knowledge base.

### Tools & Qualification

| Tool | What it lets the agent do |
|---|---|
| **Book appointment** | Check availability, book conflict-free appointments, reschedule or cancel (uses the booking rules on Call settings) |
| **CRM lookup** | Read the contact record and recent history |
| **Transfer to human** | Hand the caller to a person |
| **Webhook action** | Send structured call data to a webhook |
| **Schedule callback** | Create a callback task |

**Lead qualification** lists up to 10 criteria and two sliders: **Hot lead threshold** (default 75) and **Warm lead threshold** (default 45). Each analysed call gets a score from 0 to 100; scores at or above the hot threshold are *hot*, at or above the warm threshold *warm*, and the rest *cold*. **Data extraction** defines up to 15 fields (`key`, label, what to extract) that appear in call insights, webhooks and exports.

## Testing and publishing

- The **Test console** runs the same runtime, safety rules and knowledge retrieval as a live call. Save first: it tests the saved draft. **Test call** (managers only) dials a real number with the draft; without a telephony provider the simulator runs the whole call instead. Credits are reserved and settled like a normal call.
- **Save draft** keeps your changes. **Publish** opens **Publish agent** with optional release notes and creates an immutable version. New campaigns use the latest published version; running campaigns keep the version pinned at launch.

Publishing is blocked until the problems listed under **Fix these before publishing** are fixed, for example: add a greeting and a system prompt or objective, select a voice, enter the ElevenLabs agent ID for the ConvAI engine, choose a SIP trunk for the SIP route, or fix flow and routing errors.

:::note Versions
**Versions** lists every publish with date, author and voice. **Restore** copies an older version into your draft; publish again to make it live.
:::

## Related

- [Agent Voice & Call Settings](doc:admin/agent-call-settings)
- [Knowledge Base](doc:admin/knowledge-base)
- [Voice Library](doc:admin/voice-library)
- [Voice Engines Compared](doc:providers/voice-engines)
