---
title: Broadcast Campaigns
description: Send one message to many contacts on WhatsApp, SMS, e-mail, Telegram, Messenger or Instagram, with fallback channels: the five-step wizard, templates and written messages, e-mail templates, scheduling, limits, reports and retrying failures.
---

A **broadcast campaign** sends one message to many contacts at once: a sale, a product launch, an event reminder or a service update. OmniConnect personalises each message with contact fields, skips people who cannot or should not receive it, sends within your channel limits and reports delivery, reads, replies and failures per recipient.

A campaign is sent on **WhatsApp** by default. When you have connected other channels (SMS, e-mail, Telegram, Messenger or Instagram, see [Channels](doc:admin/channels)), you can send on one of them instead, and add **fallback channels** that are tried in order when someone can't be reached on the first one.

Campaigns live under **Engage → Campaigns**: **All campaigns** (`/campaigns`), **Scheduled** (`/campaigns/scheduled`) and the new-campaign wizard (`/campaigns/new`). The same tab bar also opens **Meta ads** ([Meta Ads](doc:admin/meta-ads)), **Social posts** ([Social Posts](doc:admin/social-posts)), the template pages ([Message Templates](doc:admin/message-templates)) and **Email templates** ([below](#email-templates)). Creating, sending and deleting campaigns need the **Broadcast manager** role (or Owner/Administrator). How many campaigns you can send per month depends on your plan ([Billing, Plans & Limits](doc:admin/billing)).

![Campaigns](/docs/omniconnect/images/platform-campaigns.webp "The campaign list with delivery KPIs and the daily sending limit")

## Before you start

- **For WhatsApp**: a WhatsApp number is connected ([WhatsApp Channel](doc:admin/channel)) and at least one **approved** template exists ([Message Templates](doc:admin/message-templates)). Without a number, the wizard's message step shows *No WhatsApp number is connected. Campaigns need a connected number and an approved template.* with an **Open Settings › WhatsApp channel** button.
- **For other channels**: the channel is connected and switched on in **Settings → Channels** ([Channels](doc:admin/channels)).
- Your contacts are imported, tagged or grouped in a segment, and marketing recipients have opted in ([Contacts](doc:admin/contacts)).

## The campaign list

The top of **All campaigns** shows four KPI cards and the sending-limit card:

| Card | Meaning |
|---|---|
| **Messages sent** | Campaign messages sent |
| **Delivery rate** | Delivered ÷ sent |
| **Read rate** | Read ÷ sent |
| **Failed** | Messages that could not be delivered |
| **Daily sending limit** | Unique contacts reached by WhatsApp campaigns today out of your daily limit (or **Unlimited**), with a progress bar, your Meta messaging tier and quality rating (*Unique contacts you can start conversations with today.*) |

Below, the status tabs **All**, **Drafts**, **Scheduled**, **Sending** (in progress), **Completed** (status `sent`) and **Failed** filter the table, and **Search campaigns** finds a campaign by name. Columns: **Campaign** (name and template), **Status**, **Channel** (the first channel, with *+1 fallback* or *+n fallbacks*), **Audience**, **Progress** and **Created**.

The row menu (**⋮**) offers **View report**, **Send now** (drafts and scheduled campaigns; confirms *It goes to n recipients immediately.*), **Unschedule** (scheduled campaigns; *Schedule cleared, campaign moved to drafts*) and **Delete** (drafts and scheduled campaigns only).

**Export** downloads `campaigns.csv` with one row per campaign: Campaign Name, Sent At, Total Recipients, Successful, Read, Replied and Delivery Status. **New campaign** opens the wizard.

**Scheduled** shows only campaigns waiting for their send time, with a **Sends at** column.

## Create a campaign

*Five short steps from template to inbox.* The wizard shows a live preview of the message on the right throughout. **Back** and **Continue** move between steps; **Continue** stays disabled until the step is complete.

![New campaign wizard](/docs/omniconnect/images/platform-campaign-new.webp "The new campaign wizard with the audience count and live preview")

:::steps
### Basics
*Name your campaign.* Enter a **Campaign name** (*Only your team sees this.*), for example *Diwali sale, early access*. Choose the type:

- **One-time broadcast**: *One message, sent once to the whole audience.*
- **Drip**: *Enrol the audience into a timed series of messages.* Pick the **Drip series** (create drips first in [Drips & Sequences](doc:admin/drips-sequences)).

When other channels are connected, two more sections appear (see [Channels and fallbacks](#channels-and-fallbacks)):

- **Send on**: the channel tried first. Each card says who it reaches, or why it can't send (for example *Not connected* or *Switched off*).
- **If someone can't be reached**: **Add a channel to try next**, up to five, in order. Move them with the arrows or remove them with ×.
- **Move on from WhatsApp** (one-time broadcasts that start on WhatsApp and have a fallback): **Only when WhatsApp can't deliver it**, or also when the message is not delivered within **15 minutes**, **1 hour**, **4 hours** or **24 hours**. *WhatsApp reports when a message arrives. The other channels never wait.*

### Audience
*Who should get it?*

| Option | Who receives it |
|---|---|
| **A segment** | *A saved audience that updates itself.* Everyone matching the chosen segment when the campaign is sent ([Attributes & Segments](doc:admin/segments-attributes)) |
| **Contacts with tags** | Anyone carrying one of the tags you pick |
| **Hand-picked contacts** | *Choose people one by one.* Search, tick, see *n selected*; only contacts who allow campaigns are listed |
| **Everyone** | All contacts who allow campaigns |

The **Will receive this campaign** card counts the audience live: the number that will actually be messaged, *n in this audience*, and how many *opted out of campaigns*, are *blocked and will be skipped* or *have an invalid or duplicate number and will be skipped*. With several channels, it lists each channel in order with how many it reaches (the first channel) or adds (*+n* for each fallback), and how many *can't be reached on these channels right now and will be skipped*.

### Message
*Choose the message.* What you can send depends on the first channel:

- **WhatsApp**: choose **Approved template** (*Reaches everyone in the audience, at any time.*) or **Write a message** (*Only reaches people who wrote to you in the last 24 hours.*).
- **Any other channel**: *This channel has no templates: write the message.* On Messenger and Instagram it only reaches people who wrote in the last 24 hours.
- **A drip** skips this step: *A drip sends the templates set on each of its steps.*

For an **approved template**, search and pick it (*Campaigns can only use templates Meta has approved.*); the step links to **Create a template** and **Your templates** if you have none yet. Then:

- **Fill the variables**: for each `{{1}}`, `{{2}}`… type fixed text, or use **Insert contact field**: **Contact name**, **Contact phone**, **Contact first name**, **Contact email** or **Attribute: *name*** (inserted as `{{contact.name}}`, `{{contact.phone}}`, `{{contact.first_name}}`, `{{contact.email}}`, `{{contact.attributes.city}}`).
- **Header image / video / document**: when the template has a media header, paste a public `https://` link or click **Upload**.
- **Text for the other channels** (when a fallback channel follows): what SMS, e-mail and the others send instead. *Leave empty to send the template's text.*
- **Check against WhatsApp policy** (optional): an AI review of the template body that shows *Looks compliant.* or the issues found. The button appears only when an AI provider is configured ([AI Providers](doc:providers/ai)).

For a **written message**, see [Written messages](#written-messages).

When the campaign sends on an e-mail channel, an extra box asks for the **Email subject** (contact fields work here) and, for one-time broadcasts, an optional **Email template** that is sent instead of the plain text (*Plain email with the message text* is the default). With a template, leave the subject empty to use the template's subject. *Every campaign email ends with an unsubscribe link.*

### Schedule
*When should it go out?*

- **Send right away**: *Messages start leaving as soon as you launch.*
- **Schedule for later**: pick **Send at**. The time zone shown is your browser's, and it is saved with the campaign. For a written WhatsApp message the step warns that it only reaches people who wrote in the 24 hours before it goes out.

**Retry failed messages automatically** (on by default): *Temporary failures (like WhatsApp being busy or unreachable) are retried up to 4 times within 24 hours.* See [Automatic retries](#automatic-retries).

### Review
*Ready to launch* summarises **Name**, **Type**, **Audience**, **Template** (or **Message** or **Drip series**), **Channels** (in order), **Email subject** (e-mail only), **Sends** and **Auto retry**. Then:

- **Launch campaign** (or **Schedule campaign**) creates the campaign and immediately sends it or schedules it for the chosen time.
- **Save draft** creates it as a draft without sending; send or schedule it later from the list or the report.

You are then taken to the campaign report. If the campaign was created but could not be sent or scheduled (for example no channel can send), it is kept as a draft and the report opens with the reason (*Saved as a draft but not sent: …*), so you can fix the cause and use **Send now** or **Schedule** there.
:::

### Start from a drip or a segment

Links can open the wizard pre-filled:

| Link | Pre-fills |
|---|---|
| `/campaigns/new?type=drip&drip_id=<id>` | Type **Drip** with that drip series selected |
| `/campaigns/new?segment_id=<id>` | Audience **A segment** with that segment selected |

:::warning Check before you launch
A launched campaign cannot be edited or recalled; messages that left cannot be deleted from customers' phones or mailboxes. Send a test to yourself first: create a campaign to **Hand-picked contacts** with only your own contact.
:::

## Written messages

A written message is text you type for this campaign, without a template: on WhatsApp (**Write a message**) and on every other channel.

- Up to 4,096 characters. The counter shows how many you have used.
- **Insert contact field** adds `{{contact.name}}`, `{{contact.first_name}}`, `{{contact.phone}}`, `{{contact.email}}` or `{{contact.attributes.<name>}}`. Any other field is refused (*There is no contact field called …*).
- **Add wordings** inserts `{Hi|Hello|Hey}`: each person gets one of the choices, so not everyone receives the same text. The hint shows *n different versions. Each person gets one.* and **Another example** in the preview shows another version. A lone `{` or `}` is refused (*A { or } has no partner. Write wordings to choose from like {Hi|Hello}.*).
- **Attach a picture or file** (optional): an image, video or PDF, *sent with the text where the channel allows it*.

Example: `{Hi|Hello} {{contact.first_name}}, thanks for your message today. Reply YES and we'll keep your size for you.`

:::note The 24-hour window
WhatsApp, Messenger and Instagram only deliver messages that are not templates within 24 hours of the customer's last message. The audience card shows how many *wrote in the last 24 hours and can get this message now*; the others are skipped. To reach everyone on WhatsApp, use an approved template.
:::

## Channels and fallbacks

Each channel reaches different people:

| Channel | Who it reaches | Speed per campaign |
|---|---|---|
| **WhatsApp** | Template: anyone with a valid WhatsApp number. Written message: people who wrote in the last 24 hours. | Set by `CAMPAIGN_CHUNK_SIZE` (70 per second by default) |
| **SMS** (Twilio or Exotel) | *Anyone with a phone number* | 10 per second (3 per second on an Exotel number) |
| **E-mail** (a connected mailbox) | *Only people who wrote to it*, except contacts who unsubscribed from marketing e-mail | 20 per second |
| **Telegram** | *Only people who wrote to it* | 25 per second |
| **Messenger**, **Instagram** | *Only people who wrote to it*, within 24 hours of their last message | 20 per second |

The slowest channel of a campaign sets its pace.

**Fallbacks** are tried in order *when the person isn't on the channel, their 24 hours are over, or the channel refuses the message. Each person gets the message once.* On a WhatsApp first channel with **Move on from WhatsApp** set, a message that is still not delivered after that time also goes to the next channel. When WhatsApp sends a template and a fallback follows, the other channels send the **Text for the other channels** (or the template's text). A drip on another channel sends each step's template text.

The server command `campaigns:continue-fallbacks` moves undelivered messages on to the next channel every minute, so the scheduler must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

### Who is skipped

Only **eligible** contacts are messaged: the contact allows campaigns and is not blocked. Each channel then needs a way to reach them. When no channel of the campaign can, the person is recorded as **skipped** with the reason, for example:

| Reason | Meaning |
|---|---|
| *Opted out of campaigns* / *Blocked* | Consent is off or the number is blocked |
| *Invalid number* / *No phone number* | No usable number for WhatsApp or SMS |
| *Never wrote to this channel* | Telegram, e-mail, Messenger and Instagram only reach people who wrote to them |
| *Didn't write in the last 24 hours* | The 24-hour window is closed |
| *Unsubscribed from email* | The person used the unsubscribe link of a campaign e-mail ([Email Inbox](doc:admin/email-inbox#unsubscribe-from-campaign-mail)) |
| *Number belongs to another contact* | The address is linked to someone else |
| *Not delivered* / *Not delivered in time* | The channel failed, or WhatsApp did not deliver within the **Move on** time |
| *No channel could reach them* | Every channel was tried |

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

The scheduler (the `php artisan schedule:run` cron line) starts scheduled campaigns at their time (`campaigns:dispatch-scheduled`, every minute), so it must be running on the server ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Campaign details

**View report** (or clicking a campaign) opens `/campaigns/details?id=…`.

![Campaign details](/docs/omniconnect/images/platform-campaign-details.webp "A campaign report: delivery funnel, details and the recipient list")

The header shows the name, template (or drip, or *Written message*) and audience, and the status badge. Drafts and scheduled campaigns get **Schedule** / **Reschedule** and **Send now**; a scheduled campaign also gets **Unschedule**, which moves it back to drafts (*Schedule cleared, campaign moved to drafts*). When some messages failed, **Retry *n* failed** resends all failed recipients at once.

| Card | Contents |
|---|---|
| **Delivery** | Total recipients and bars for **Sent**, **Delivered**, **Read**, **Replied**, **Clicked** and **Failed**, with counts and percentages |
| **By channel** | Campaigns with fallbacks: **Sent**, **Delivered**, **Read**, **Failed** and **Skipped** per channel. *Tried in this order. n reached through a fallback channel.* |
| **Details** | **Type**, **Audience**, **Channels**, **Undelivered after** (the **Move on** time), **Language**, **Scheduled for**, **Started**, **Completed**, **Skipped** and **Link clicks** |
| **Message** | The template preview, or the written text with its length, a copy button and a preview |

### Recipients

The **Recipients** table lists contacts with **Channel** (campaigns on more than one channel), **Status**, **Sent** and **Read** times and a **Note** column. The tabs **Sent (n)** and **Not sent (n)** split recipients whose message has left from queued, skipped and failed ones; **Search recipients** finds a contact. Failed rows show the channel's error and a **Retry** button for that one contact; skipped rows show the reason; rows reached through a fallback start with *Fallback.* and the channels tried.

| Recipient status | Meaning |
|---|---|
| Queued | Waiting to be sent |
| Sent | Accepted by the channel |
| Delivered | Reached the customer |
| Read | Opened by the customer |
| Replied | The customer wrote back after receiving it |
| Failed | The channel rejected or could not deliver it |
| Skipped | Not sent (see [Who is skipped](#who-is-skipped)) |

Replies land in the [Team Inbox](doc:admin/team-inbox) like any other customer message, and on WhatsApp they open the 24-hour window for free-form answers.

### Automatic retries

When **Retry failed messages automatically** is on, OmniConnect resends messages that failed for a **temporary** reason: the channel could not be reached, was unavailable or was rate-limiting your number.

| Retry | Sent again |
|---|---|
| 1 | 15 minutes after the failure |
| 2 | 1 hour after the first retry fails |
| 3 | 4 hours after the second retry fails |
| 4 (last) | 12 hours after the third retry fails |

- **Permanent failures are not retried**: a wrong number, a contact who can't receive the message, or a template or policy error. Fix the cause, then use **Retry**.
- A broadcast is retried once it has finished sending, so its status goes back to `sending` for a moment and the counts are updated.
- In a drip campaign, the failed step is sent again and the series continues. Contacts who have opted out are not retried, nor are contacts who replied after the failure when the series stops on a reply.
- Failures older than 24 hours are left alone; **Retry** and **Retry *n* failed** still work for those.

:::note A message can occasionally arrive twice
If the connection to WhatsApp drops after it accepted a message but before it confirmed, OmniConnect records a failure and the retry sends the message again. Turn automatic retries off for campaigns where a duplicate would be a problem.
:::

For developers: `auto_retry_enabled` switches retries on, and the optional `auto_retry_until` date (API only) is the last day a retry may go out, in the campaign's time zone. The `campaigns:retry-failed` command does the work every 5 minutes ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Sending limits

WhatsApp limits how many **unique customers** a number can start conversations with per 24 hours (the messaging limit tier: 250, 1K, 10K, 100K or unlimited). The **Daily sending limit** card shows today's usage against your tier (250 when the tier is not known yet). Meta raises the tier as you send to more people while keeping a good **quality rating**; low quality (blocks and reports) can lower it. *Meta charges per delivered marketing conversation*; SMS and e-mail are billed by your SMS provider or mail server ([Third-Party Costs](doc:admin/third-party-costs)).

:::tip Protect your quality rating
Send only to opted-in contacts, keep marketing relevant and not too frequent, and make opting out easy (a footer like *Reply STOP to unsubscribe*). Watch the read rate and failed count on each report.
:::

Your plan may also cap how many campaigns you publish per month (counted over the last 30 days). When a limit is reached the API answers `PLAN_LIMIT_REACHED` and the platform shows the message; upgrade in [Billing, Plans & Limits](doc:admin/billing).

## Link click tracking

For templates with **Website** buttons, OmniConnect can replace the static URL with a branded tracking link and count clicks (bots and link previews are ignored). The campaign report shows the result as **Clicked** in the delivery funnel and **Link clicks** in the details card.

Tracking is switched on per template with the `click_tracking_enabled` flag of the template API, before the template is submitted to Meta; the template builder has no switch for it. See [REST API Conventions](doc:api/rest-api).

## Email templates

**Campaigns → Email templates** (`/campaigns/templates/email`) holds designed e-mails built from blocks, with merge tags filled in for each customer. Use them in e-mail campaigns (the **Email template** field) and in e-mail chats (**+ → Email template** in the inbox, see [Email Inbox](doc:admin/email-inbox)). The page opens for the roles that see templates (Owner, Administrator, Broadcast manager and Template manager); creating, editing, test-sending and deleting need the **Template manager** role (or Owner/Administrator).

![Email templates](/docs/omniconnect/images/platform-email-templates.webp "E-mail templates with their subject, category and number of blocks")

The list shows **Template** (name and subject), **Category**, **Blocks** and **Changed**, with **Search email templates**. The row menu has **Edit** and **Delete** (*Emails already sent keep their content.*).

:::steps
### Open the editor
Click **New email template**.

### Name it
Enter the **Template name** (unique in the workspace, for example `order_follow_up`), the **Subject** (for example *Your order, {{first_name}}*) and an optional **Category**: **Utility** or **Marketing**.

### Add blocks
**Add a block** adds one of six blocks, up to 40 per template. Move blocks with the arrows and remove them with the bin.

| Block | What you set |
|---|---|
| **Title** | A heading, for example *Hi {{first_name}}* |
| **Text** | A paragraph |
| **Picture** | **Picture link (https)**, a **Description** (*Shown when pictures are off.*) and an optional **Opens when clicked** link |
| **Button** | **Label** (for example *Track your order*) and **Link** |
| **Divider** | A line between sections |
| **Footer** | Small print, for example your business name and address |

### Use merge tags
*Merge tags (added where you last typed)*: `{{name}}`, `{{first_name}}`, `{{last_name}}`, `{{email}}`, `{{phone}}` and `{{business_name}}`. The preview on the right fills them with sample values.

### Test and save
**Test send** opens *Send a test email*: pick **Send from** (a connected mailbox), enter **Send to** and click **Send test**; merge tags use sample values. Click **Save** (*Email template saved*).
:::

To send templates you need a connected mailbox: *Connect a mailbox in Settings, Channels to send email.* ([Email Inbox](doc:admin/email-inbox)).

## Campaign simulation (developers)

For load testing on a staging server, the API has `/api/v1/campaign-simulation` (Broadcast manager or Developer role). `POST /runs` with `count` (1 to 50,000 made-up recipients) walks the real sending path, in chunks of `CAMPAIGN_CHUNK_SIZE` per second on the queue, and stops just before WhatsApp would be called: nothing is sent and nothing is saved in the workspace. `GET /` lists the last 20 runs and `GET /runs/{id}` shows one, with counts of dispatched recipients, calls that reached the sending point, invalid numbers and failures. It is refused on a production server (*Campaign simulation is disabled in production.*). There is no screen for it.

## Related

:::cards
- [Message Templates](doc:admin/message-templates) Create and get templates approved.
- [Channels](doc:admin/channels) Connect SMS, e-mail and the other channels.
- [Attributes & Segments](doc:admin/segments-attributes) Build the audience.
- [Drips & Sequences](doc:admin/drips-sequences) Timed series of messages.
- [Analytics & Reports](doc:admin/analytics) Campaign results over time.
:::
