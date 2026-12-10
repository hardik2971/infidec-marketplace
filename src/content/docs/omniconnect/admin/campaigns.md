---
title: Broadcast Campaigns
description: Send approved WhatsApp templates to segments, tags or chosen contacts: the five-step wizard, variables and media, scheduling, limits, reports and retrying failures.
---

A **broadcast campaign** sends one approved WhatsApp template to many contacts at once: a sale, a product launch, an event reminder or a service update. OmniConnect personalises each message with contact fields, skips people who cannot or should not receive it, sends within your WhatsApp limits and reports delivery, reads, replies and failures per recipient.

Campaigns live under **Engage → Campaigns**: **All campaigns** (`/campaigns`), **Scheduled** (`/campaigns/scheduled`) and the new-campaign wizard (`/campaigns/new`). Creating, sending and deleting campaigns need the **Broadcast manager** role (or Owner/Administrator). How many campaigns you can send per month depends on your plan ([Billing, Plans & Limits](doc:admin/billing)).

![Campaigns](/docs/omniconnect/images/platform-campaigns.webp "The campaign list with delivery KPIs and the daily sending limit")

## Before you start

- A WhatsApp number is connected ([WhatsApp Channel](doc:admin/channel)). Without it, the wizard's message step shows *No WhatsApp number is connected. Campaigns need a connected number and an approved template.* with an **Open Settings › WhatsApp channel** button, and sending stops with *WhatsApp is not connected for this business.*
- At least one **approved** template exists ([Message Templates](doc:admin/message-templates)).
- Your contacts are imported, tagged or grouped in a segment, and marketing recipients have opted in ([Contacts](doc:admin/contacts)).

## The campaign list

The top of **All campaigns** shows four KPI cards and the sending-limit card:

| Card | Meaning |
|---|---|
| **Messages sent** | Campaign messages sent |
| **Delivery rate** | Delivered ÷ sent |
| **Read rate** | Read ÷ sent |
| **Failed** | Messages WhatsApp could not deliver |
| **Daily sending limit** | Unique contacts reached by campaigns today out of your daily limit (or **Unlimited**), with a progress bar, your Meta messaging tier and quality rating (*Unique contacts you can start conversations with today.*) |

Below, the status tabs **All**, **Drafts**, **Scheduled**, **Sending** (in progress), **Completed** (status `sent`) and **Failed** filter the table, and **Search campaigns** finds a campaign by name. Columns: **Campaign** (name and template), **Status**, **Audience**, **Progress** and **Created**.

The row menu (**⋮**) offers **View report**, **Send now** (drafts and scheduled campaigns; confirms *It goes to n recipients immediately.*), **Unschedule** (scheduled campaigns; *Schedule cleared, campaign moved to drafts*) and **Delete** (drafts and scheduled campaigns only).

**Export** downloads `campaigns.csv` with one row per campaign: Campaign Name, Sent At, Total Recipients, Successful, Read, Replied and Delivery Status. **New campaign** opens the wizard.

**Scheduled** shows only campaigns waiting for their send time, with a **Sends at** column.

## Create a campaign

*Five short steps from template to inbox.* The wizard shows a live WhatsApp preview of the message on the right throughout. **Back** and **Continue** move between steps; **Continue** stays disabled until the step is complete.

![New campaign wizard](/docs/omniconnect/images/platform-campaign-new.webp "The new campaign wizard with the audience count and live preview")

:::steps
### Basics
*Name your campaign.* Enter a **Campaign name** (*Only your team sees this.*), for example *Diwali sale, early access*. Choose the type:

- **One-time broadcast**: *One template, sent once to the whole audience.*
- **Drip**: *Enrol the audience into a timed series of messages.* Pick the **Drip series** (create drips first in [Drips & Sequences](doc:admin/drips-sequences)).

### Audience
*Who should get it?*

| Option | Who receives it |
|---|---|
| **A segment** | *A saved audience that updates itself.* Everyone matching the chosen segment when the campaign is sent ([Attributes & Segments](doc:admin/segments-attributes)) |
| **Contacts with tags** | Anyone carrying one of the tags you pick |
| **Hand-picked contacts** | A contact list you build one by one (search, tick, see *n selected*); only contacts who allow campaigns are listed |
| **Everyone** | All contacts who allow campaigns |

The **Will receive this campaign** card counts the audience live: the number that will actually be messaged, *n in this audience*, and how many *opted out of campaigns*, are *blocked and will be skipped* or *have an invalid or duplicate number and will be skipped*.

### Message
*Choose the message.* *Campaigns can only use templates Meta has approved.* Search and pick a template; the preview shows it. If you have none yet, the step links to **Create a template** and **Your templates**. A drip campaign skips this step: each drip step sends its own message.

- **Fill the variables**: for each `{{1}}`, `{{2}}`… type fixed text, or use **Insert contact field** to personalise: **Contact name**, **Contact phone**, **Contact first name**, **Contact email** or **Attribute: *name*** (inserted as `{{contact.name}}`, `{{contact.phone}}`, `{{contact.first_name}}`, `{{contact.email}}`, `{{contact.attributes.city}}`). Each recipient gets their own value.
- **Header image / video / document**: when the template has a media header, paste a public `https://` link or click **Upload** to attach the file every recipient sees above the message.
- **Check against WhatsApp policy** (optional): an AI review of the template body. The result shows *Looks compliant.* or the issues found. The button appears only when an AI provider is configured ([AI Providers](doc:providers/ai)).

### Schedule
*When should it go out?*

- **Send right away**: *Messages start leaving as soon as you launch.*
- **Schedule for later**: pick **Send at**. The time zone shown is your browser's, and it is saved with the campaign.

**Retry failed messages automatically** (on by default): *Temporary failures (like WhatsApp being busy or unreachable) are retried up to 4 times within 24 hours.* See [Automatic retries](#automatic-retries).

### Review
*Ready to launch* summarises **Name**, **Type**, **Audience**, **Template** (or **Drip series**), **Sends** and **Auto retry**. Then:

- **Launch campaign** (or **Schedule campaign**) creates the campaign and immediately sends it or schedules it for the chosen time.
- **Save draft** creates it as a draft without sending; send or schedule it later from the list or the report.

You are then taken to the campaign report. If the campaign was created but could not be sent or scheduled (for example no number is connected), it is kept as a draft and the report opens with the reason (*Saved as a draft but not sent: …*), so you can fix the cause and use **Send now** or **Schedule** there.
:::

### Start from a drip or a segment

Links can open the wizard pre-filled:

| Link | Pre-fills |
|---|---|
| `/campaigns/new?type=drip&drip_id=<id>` | Type **Drip** with that drip series selected |
| `/campaigns/new?segment_id=<id>` | Audience **A segment** with that segment selected |

:::warning Check before you launch
A launched campaign cannot be edited or recalled; messages that left cannot be deleted from customers' phones. Send a test to yourself first: create a campaign to **Hand-picked contacts** with only your own number.
:::

### Who is skipped

Only **eligible** contacts are messaged: the contact allows campaigns, is not blocked and has a valid WhatsApp number. Contacts who opted out, are blocked or have an unusable number are left out of the audience (the count card shows them). A contact who becomes blocked or whose number turns out to be unusable by the time their message is sent is recorded as **skipped**.

If nobody in the audience is eligible, launching fails with *No eligible contacts found for this campaign audience.*

## Campaign statuses

| Status | Meaning |
|---|---|
| `draft` | Saved, not sent. Can be edited, scheduled, sent or deleted. |
| `scheduled` | Waiting for its send time. Can be sent now, rescheduled, unscheduled (back to draft) or deleted. |
| `sending` | Messages are going out |
| `sent` | Every recipient was processed |
| `paused` | Sending is on hold |
| `cancelled` | Stopped for good |
| `failed` | The campaign could not be sent |

The scheduler (the `php artisan schedule:run` cron line) starts scheduled campaigns at their time, so it must be running on the server ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Campaign details

**View report** (or clicking a campaign) opens `/campaigns/details?id=…`.

![Campaign details](/docs/omniconnect/images/platform-campaign-details.webp "A campaign report: delivery funnel, details and the recipient list")

The header shows the name, template (or drip) and audience, and the status badge. Drafts and scheduled campaigns get **Schedule** / **Reschedule** and **Send now**; a scheduled campaign also gets **Unschedule**, which moves it back to drafts (*Schedule cleared, campaign moved to drafts*). When some messages failed, **Retry *n* failed** resends all failed recipients at once.

| Card | Contents |
|---|---|
| **Delivery** | Total recipients and bars for **Sent**, **Delivered**, **Read**, **Replied**, **Clicked** and **Failed**, with counts and percentages |
| **Details** | **Type**, **Audience**, **Language**, **Scheduled for**, **Started**, **Completed**, **Skipped** and **Link clicks** |

### Recipients

The **Recipients** table lists contacts with **Status**, **Sent** and **Read** times and a **Note** column. The tabs **Sent (n)** and **Not sent (n)** split recipients whose message has left from queued, skipped and failed ones; **Search recipients** finds a contact. Failed rows show WhatsApp's error and a **Retry** button for that one contact; skipped rows show the reason.

| Recipient status | Meaning |
|---|---|
| Queued | Waiting to be sent |
| Sent | Accepted by WhatsApp |
| Delivered | Reached the customer's phone |
| Read | Opened by the customer |
| Replied | The customer wrote back after receiving it |
| Failed | WhatsApp rejected or could not deliver it |
| Skipped | Not sent (for example the number became blocked or is unusable) |

Replies land in the [Team Inbox](doc:admin/team-inbox) like any other customer message, and open the 24-hour window for free-form answers.

### Automatic retries

When **Retry failed messages automatically** is on, OmniConnect resends messages that failed for a **temporary** reason: WhatsApp could not be reached, was unavailable or was rate-limiting your number.

| Retry | Sent again |
|---|---|
| 1 | 15 minutes after the failure |
| 2 | 1 hour after the first retry fails |
| 3 | 4 hours after the second retry fails |
| 4 (last) | 12 hours after the third retry fails |

- **Permanent failures are not retried**: a wrong number, a contact who can't receive the message, or a template or policy error. Fix the cause, then use **Retry**.
- A broadcast is retried once it has finished sending, so its status goes back to `sending` for a moment and the counts are updated.
- In a drip campaign, the failed step is sent again and the series continues. Contacts who have opted out are not retried, nor are contacts who replied after the failure when the series stops on a reply.
- Your WhatsApp number must be connected. Failures older than 24 hours are left alone; **Retry** and **Retry *n* failed** still work for those.

:::note A message can occasionally arrive twice
If the connection to WhatsApp drops after it accepted a message but before it confirmed, OmniConnect records a failure and the retry sends the message again. Turn automatic retries off for campaigns where a duplicate would be a problem.
:::

For developers: `auto_retry_enabled` switches retries on, and the optional `auto_retry_until` date (API only) is the last day a retry may go out, in the campaign's time zone. The `campaigns:retry-failed` command does the work every 5 minutes ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Sending limits

WhatsApp limits how many **unique customers** a number can start conversations with per 24 hours (the messaging limit tier: 250, 1K, 10K, 100K or unlimited). The **Daily sending limit** card shows today's usage against your tier (250 when the tier is not known yet). Meta raises the tier as you send to more people while keeping a good **quality rating**; low quality (blocks and reports) can lower it.

:::tip Protect your quality rating
Send only to opted-in contacts, keep marketing relevant and not too frequent, and make opting out easy (a footer like *Reply STOP to unsubscribe*). Watch the read rate and failed count on each report.
:::

Your plan may also cap how many campaigns you publish per month (counted over the last 30 days). When a limit is reached the API answers `PLAN_LIMIT_REACHED` and the platform shows the message; upgrade in [Billing, Plans & Limits](doc:admin/billing).

## Link click tracking

For templates with **Website** buttons, OmniConnect can replace the static URL with a branded tracking link and count clicks (bots and link previews are ignored). The campaign report shows the result as **Clicked** in the delivery funnel and **Link clicks** in the details card.

Tracking is switched on per template with the `click_tracking_enabled` flag of the template API, before the template is submitted to Meta; the template builder has no switch for it. See [REST API Conventions](doc:api/rest-api).

## Related

:::cards
- [Message Templates](doc:admin/message-templates) Create and get templates approved.
- [Attributes & Segments](doc:admin/segments-attributes) Build the audience.
- [Drips & Sequences](doc:admin/drips-sequences) Timed series of messages.
- [Analytics & Reports](doc:admin/analytics) Campaign results over time.
:::
