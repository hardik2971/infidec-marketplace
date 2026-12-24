---
title: Sales Pipelines & Deals
description: Follow every deal from first chat to payment: pipelines and stages, the board and table views, deal owners, values, won and lost deals, the forecast and stale deals.
---

A **pipeline** is the path a sale takes, split into **stages** such as *Discovery*, *Proposal* and *Contract signed*. Each sale is a **deal**: a title, a value, a contact, an owner and a stage. You move deals from stage to stage until they are won or lost, and OmniConnect shows what is open, what is likely to close and what was won.

Pipelines live under **Engage → Pipelines** (`/pipelines`). *Follow every deal from first chat to payment.*

![Pipelines](/docs/omniconnect/images/platform-pipelines.webp "The pipeline board with deal cards, stage totals and the forecast cards")

## Who can use it

| Role | What they can do |
|---|---|
| **Owner**, **Administrator**, **Contact manager** | Everything: create, rename and delete pipelines, edit stages, and work with deals |
| **Operator** | Open the pipelines and add, edit, move and delete deals. Cannot change pipelines or stages. |
| **Automation manager** | No access to the page, but can pick a pipeline and stage in the chatbot **Create deal** step |

## Your first pipeline

The first time someone opens **Pipelines**, OmniConnect creates a **Sales pipeline** for the workspace. It is the default pipeline and starts with these stages:

| Stage | Chance of winning | Type |
|---|---|---|
| New inbound leads | 20% | Open |
| Discovery and qualified | 40% | Open |
| Solution demo and trial | 60% | Open |
| Proposal and legal review | 80% | Open |
| Contract signed | 100% | Won |
| Closed lost | 0% | Lost |

Every new pipeline starts with the same stages. Rename, add, reorder and delete them to match how you sell.

### Deal currency

Deal values are shown in the workspace's **Deal currency**, set in **Settings → Workspace** (*Business name, timezone and deal currency.*). The choices are INR (the default), USD, EUR, GBP, AED, AUD, BRL, CAD, SAR, SGD and ZAR. *Changing it doesn't convert existing deal values.*

## The pipeline page

The **Pipeline** menu in the page header switches between pipelines; the default one opens first. The address carries the pipeline (`/pipelines?id=…`), so you can share a link to it.

### Figures

Four cards sum up the pipeline:

| Card | Meaning |
|---|---|
| **Open deals** | The total value of open deals, with how many there are and their average value |
| **Weighted forecast** | *Value times chance of winning*: each open deal's value multiplied by its stage's chance of winning, added up |
| **Won** | The total value of won deals, and how many |
| **Win rate** | Won deals ÷ (won + lost deals). Shows **—** with *No closed deals yet* until a deal is closed. |

### Search and filters

- **Search deals or contacts** finds deals by title or by the contact's name.
- **Any status** / **Open** / **Won** / **Lost**.
- **Any priority** / **High** / **Medium** / **Low**.
- **Any owner** / **Unassigned** / a team member.

The filters apply to both views. The figure cards always show the whole pipeline.

### Board view

**Board** shows one column per stage, in the stage order. Each column header shows the stage name, the number of deals, their total value and, for open stages, the chance of winning (*n% likely*).

A deal card shows the title, the value, the contact and the owner, and these badges when they apply:

| Badge | Meaning |
|---|---|
| **High** | The deal has high priority |
| **Stale** | Nothing happened on the open deal for longer than its stage allows (see [Stale deals](#stale-deals)) |
| Close date | The expected close date. It turns red when the date has passed and the deal is still open. |

To move a deal, **drag the card** to another column, or to another place in the same column. You can also open the card's **⋯** menu and choose **Move to *stage***; the deal is then placed at the top of that column.

A column shows up to 100 cards. When a stage has more deals, the column says *Showing 100 of n. Use the table view to see all.* The count and total in the header always cover every deal.

### Table view

**Table** lists the deals of the pipeline with **Deal** (title and contact), **Stage**, **Value**, **Status**, **Owner** and **Expected close**. Sort by deal, value or expected close date. Click a row to open the deal.

## Add a deal

:::steps
### Open the form
Click **New deal**, or the **+** at the top of a board column to add the deal to that stage.

### Fill in the details

| Field | Notes |
|---|---|
| **Title** | Required, up to 255 characters, for example *Annual subscription for Asha Stores* |
| **Contact** | Optional. Search and pick a contact. |
| **Value** | The amount in the deal currency. Empty means 0. |
| **Stage** | Defaults to the first open stage, or the column you clicked |
| **Owner** | **Unassigned** or an active member of the workspace |
| **Priority** | **Low**, **Medium** (default) or **High** |
| **Expected close date** | Optional |
| **Description** | Optional notes, up to 5,000 characters |

### Save
Click **Create deal**. The deal appears in its stage.
:::

Click a deal to open **Edit deal**. The top of the form shows when it was added and how long it has been in its stage. Change any field and click **Save**, or click **Delete** and confirm to remove the deal.

### Deals from other places

- **Contact page**: the **Deals** tab of a contact (`/contacts/details?id=…`) lists their deals and has a **New deal** button. The contact is filled in for you.
- **Team Inbox**: the details panel of a chat shows the contact's **Open deals** (up to five) with stage and value.
- **Chatbots**: the **Create deal** step (*Add the customer to a sales pipeline*) adds a deal for the customer in the chat. Choose the **Pipeline** (or *Your default pipeline*), the **Stage** (or *The first stage*), a **Deal name** and a **Value**. Both can use saved answers, for example `Wedding order, {{name}}` or `{{budget}}`. The chat's assigned agent becomes the owner. The step continues on its **created** branch, or on **error** when the deal could not be made. See [Chatbots](doc:admin/chatbots).
- **AI copilot**: the copilot can propose a deal for you to confirm. See [AI Assistant & Copywriter](doc:admin/ai-assistant).

Deleting a contact keeps their deals.

## Win or lose a deal

A deal's status always matches its stage:

- Move a deal into the **won** stage and it becomes **Won**. Move it into the **lost** stage and it becomes **Lost**. The closing time is recorded.
- Move a won or lost deal back into an open stage and it is **Open** again.

Every pipeline has exactly one won stage and one lost stage. They can be renamed and recoloured, but not deleted.

## Edit the stages

Click **Stages** on the pipeline page to open **Pipeline settings** (*Stages are shown on the board in this order.*).

- **Pipeline name**: change it and click **Rename**. Names are unique in the workspace.
- **Reorder**: use the up and down arrows on a stage.
- **Edit a stage**: click its name. Change **Name** and **Colour**. Open stages also have **Chance of winning (%)** (0 to 100, *Used for the weighted forecast.*) and **Flag as stale after (days)** (1 to 365, *Leave empty to never flag deals.*). Click **Save stage**.
- **Add a stage**: type a **New stage name** and click **Add stage**. New stages are open stages and are placed before the won and lost stages.
- **Delete a stage**: open it, choose **Move its deals to…** (another open stage) when it still has deals, then click **Delete**. A pipeline must keep at least one open stage.

### Stale deals

When a stage has **Flag as stale after (days)** set, an open deal in it gets the **Stale** badge when nothing has happened on it for that many days. Creating, editing or moving a deal counts as activity. Won and lost deals are never stale.

## More pipelines

Use separate pipelines for different kinds of sales, for example *New business* and *Renewals*.

- **New pipeline**: click **New pipeline**, enter a **Pipeline name** and click **Create**. *It starts with a standard set of stages you can change.*
- **Make default**: in **Pipeline settings**, click **Make default**. The default pipeline opens first and is used by chatbots that do not name a pipeline.
- **Delete pipeline**: in **Pipeline settings**, click **Delete pipeline**. *Only an empty pipeline can be deleted*, and the default pipeline cannot be deleted. Move or delete its deals, or make another pipeline the default first.

:::tip Keep the forecast honest
Set each stage's chance of winning to how often deals in that stage really close. Then the **Weighted forecast** is a fair guess of what the open deals are worth.
:::

## Related

:::cards
- [Contacts](doc:admin/contacts) The people your deals belong to.
- [Leads](doc:admin/leads) People who came from your Meta ads.
- [Calendar & Bookings](doc:admin/calendar-bookings) Book demos and meetings with customers.
- [Chatbots](doc:admin/chatbots) Create deals from a conversation.
:::
