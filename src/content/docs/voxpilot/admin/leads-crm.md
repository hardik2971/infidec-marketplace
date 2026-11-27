---
title: Leads & CRM Pipeline
description: The lead pipeline kept current by every AI call: the six lead stages, hot, warm and cold temperature, the 0-100 lead score, automatic stage moves and drag-and-drop editing.
---

**Leads & CRM** (**Engage → Leads & CRM**, `/app/leads`) is your sales pipeline. Every contact is a lead, and every analysed AI call updates its stage, score and temperature automatically. Viewing needs `leads.view`; moving cards needs `leads.manage`.

The page has three tabs: **Pipeline**, **Appointments** and **Tasks**. Appointments and tasks are covered in [Appointments & Tasks](doc:admin/appointments).

![Leads & CRM](/docs/voxpilot/images/platform-leads.webp "The pipeline: KPI cards, temperature filter and one column per lead stage")

## KPI cards

| Card | Meaning |
|---|---|
| **Hot leads** | Contacts with temperature *hot*, and their share of all leads |
| **Warm leads** | Contacts with temperature *warm* |
| **Cold leads** | Contacts with temperature *cold* |
| **Average lead score** | 0–100, from AI call analysis |

## Lead stages

| Stage | Meaning |
|---|---|
| **New** | Not contacted yet. New contacts start here. |
| **Contacted** | At least one answered call |
| **Qualified** | The AI judged the lead qualified, or the call ended *Qualified* |
| **Appointment** | An appointment is booked |
| **Converted** | A customer. Set this yourself; calls never move a lead out of Converted. |
| **Lost** | Not interested, or asked not to be called |

### How calls move leads

After every answered call, post-call processing picks a target stage from the outcome and only ever moves a lead **forward** (New → Contacted → Qualified → Appointment → Converted):

| Call result | Target stage |
|---|---|
| Disposition **Appointment booked** | Appointment |
| Lead qualified, or disposition **Qualified** | Qualified |
| Disposition **Not interested** or **Do not call** | Lost, but only if the lead is still New or Contacted |
| Any other answered call | Contacted |

A **Converted** lead stays Converted. Qualified and Appointment leads are not demoted to Lost by a later "not interested" call. Unanswered calls do not change the stage.

You can also change stages by hand:

- drag a card to another column on the **Pipeline** tab;
- use the **Lead stage** menu on the contact page;
- use **Set stage** on selected contacts in [Contacts](doc:admin/contacts);
- let a [form](doc:admin/forms) (**Move lead to stage**) or a flow **Update lead stage** tool do it.

Every manual stage change emits a `contact.updated` event for [webhooks and workflows](doc:admin/integrations) and is written to the audit log.

## Lead score and temperature

The AI analyses each answered call (except voicemail) and writes a **lead score** from 0 to 100. The agent's thresholds on **Tools & Qualification** turn the score into a temperature:

| Temperature | Rule (defaults) |
|---|---|
| **Hot** | Score ≥ hot threshold (75) |
| **Warm** | Score ≥ warm threshold (45) |
| **Cold** | Below the warm threshold |

A call counts as **qualified** when its disposition is *Qualified* or *Appointment booked*, or its score reaches the hot threshold. Qualified calls emit the `lead.qualified` event. The contact keeps the score and temperature of its latest analysed call. With an OpenAI key the analysis uses the agent's language model; without one, VoxPilot's offline heuristics score the call.

Set the criteria the agent should learn (for example "their monthly electric bill") and the thresholds per agent. See [AI Agents](doc:admin/ai-agents#tools-qualification).

## The pipeline board

Each column shows its stage and count. Cards show the name, company or phone, the temperature badge, a score bar, up to two tags and when the lead was last called. Click a card to open the contact. Filter the board with **All**, **Hot**, **Warm** or **Cold**.

:::tip Work the hot column first
Filter by **Hot**, open each card and check the latest call's AI summary and **Next** action in [Calls](doc:admin/calls) before you follow up.
:::

## Related

- [Appointments & Tasks](doc:admin/appointments)
- [Calls, Transcripts & Recordings](doc:admin/calls)
- [Analytics & Reports](doc:admin/analytics)
