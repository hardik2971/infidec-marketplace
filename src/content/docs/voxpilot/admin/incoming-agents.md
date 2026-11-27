---
title: Incoming (Inbound) Agents
description: Set up an AI receptionist that answers your phone numbers, routes callers to Sales, Support or Billing by keyword, takes messages, fills forms and handles after-hours calls.
---

An **Incoming** agent is a front-desk receptionist. It answers your phone numbers, asks why the caller is calling, and routes them to the right department by what they say. Anything that does not match a route is answered from your [knowledge base](doc:admin/knowledge-base). Incoming agents are one of the three [agent types](doc:admin/ai-agents#agent-types); their direction defaults to **Inbound**.

![Incoming agent](/docs/voxpilot/images/platform-incoming-agent.webp "An Incoming agent: the Routing tab shows the number of routes, and the test console answers as the front desk")

:::note Any inbound-capable agent can answer a number
A phone number can be answered by any agent whose direction is **Inbound** or **Inbound & outbound**, including Conversational and Flow agents. Use the Incoming type when you want department routing without building a flow.
:::

## Create a front desk

:::steps
### Create the agent
In **AI Agents** click **New agent**, choose **Incoming** and pick **Front desk (Incoming)** (Sales and Support transfer, Billing takes a message) or **Blank front desk**.

### Set up the Routing tab
Write the **Menu prompt** and add your routes (below).

### Add a greeting and knowledge
On **Prompt & Behavior** set the greeting and system prompt. On **Knowledge**, switch on the sources it should answer from.

### Choose a voice
Pick a voice on the **Voice** tab. Publishing fails without one.

### Publish and test
Use the **Test console** (try "I want a quote" or "I have a billing question"), then **Publish**.

### Assign it to a number
Open **Phone Numbers**, click **Configure** on a number and choose the agent under **Inbound AI agent**. Callers are answered by the agent's published version.
:::

## Routing tab: Front desk

| Setting | What it does |
|---|---|
| **Menu prompt** | Said right after the greeting, for example "Are you calling about sales, support or billing?" |
| **Transfer only in business hours** | Transfers only happen Mon–Fri 9:00–17:00 in the agent's timezone |
| **After-hours message** | Shown when the switch above is on, for example "Our office is closed right now." |
| **Take a message when unavailable** | Instead of ending the call when a transfer can't happen, the agent takes a message (on by default) |

## Routes

Click **Add route** (up to 20). New routes are named Sales, Support and Billing in turn, then *Department n*.

| Field | Notes |
|---|---|
| **Department** | The route name, for example Sales |
| **Action** | What happens when the route matches (table below) |
| **Keywords** | Comma-separated words or phrases, up to 20, for example `quote, pricing, buy` |
| **Transfer number** | For **Transfer the call**, in E.164 format |
| **Form** | For **Fill a form**, one of your active [forms](doc:admin/forms) |
| **Message** / **What the agent says (optional)** | The text spoken for the route |

| Action | Behaviour |
|---|---|
| **Transfer the call** | Dials the number. If it is unavailable, the agent can take a message. |
| **Take a message** | Records the caller's message and creates a callback task in [Appointments & Tasks](doc:admin/appointments). |
| **Fill a form** | Asks each field of the form, then submits it. |
| **Share information** | Says the message and keeps helping. |

Keywords are matched against what the caller says. With an OpenAI key the agent also routes by intent, so callers who use none of your keywords can still reach the right department.

## Publish checks

**Publish** is blocked until:

- there is at least one route, or a system prompt or objective;
- every route has at least one keyword;
- each **Transfer the call** route has a valid phone number (6–15 digits), unless **Take a message when unavailable** is on;
- each **Fill a form** route has a form;
- a voice is selected.

## Phone number settings that affect inbound calls

On **Phone Numbers → Configure** you can also set **Business hours** for the number. Outside these hours callers hear the **After-hours / fallback message** instead of the agent. The same message plays when no agent is assigned. See [Phone Numbers](doc:admin/phone-numbers).

## After the call

Every inbound call appears in [Calls](doc:admin/calls) with its transcript, AI insights and recording (if enabled). The **Executions** tab of the agent shows each conversation's path and captured answers.

## Related

- [AI Agents](doc:admin/ai-agents)
- [Flow Builder](doc:admin/flow-builder) (the **Receptionist routing flow** template is a flow-based alternative)
- [Provider Webhooks](doc:installation/provider-webhooks) (needed for real inbound calls)
