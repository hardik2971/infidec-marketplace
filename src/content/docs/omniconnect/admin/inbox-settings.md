---
title: Inbox Settings & Materials
description: Configure OmniConnect auto-assignment, auto-solve, the welcome message, chatbot defaults, canned responses and their automatic replies, business hours, tags, contact sources, blocked numbers and materials.
---

These settings shape how your team works in the [Team Inbox](doc:admin/team-inbox): how chats are assigned, the saved replies agents insert, when you are open, how conversations are labelled and which numbers are blocked. **Materials** are reusable building blocks (texts, media, alerts and assignment presets) used by replies, chatbots and rules.

All pages here are under **Settings** and open for the **Owner** and **Administrator** roles.

| Page | Path | Settings group |
|---|---|---|
| **Business hours** | `/settings/business-hours` | Workspace |
| **Inbox & chatbot** | `/settings/inbox` | Inbox |
| **Canned responses** | `/settings/canned-responses` | Inbox |
| **Tags** | `/settings/tags` | Inbox |
| **Materials** | `/settings/materials` | Inbox |
| **Contact sources** | `/settings/contact-sources` | Data |
| **Blocked contacts** | `/settings/blocked-contacts` | Data |

![Inbox settings](/docs/omniconnect/images/platform-settings-inbox.webp "Settings: inbox and canned responses")

## Inbox & chatbot

**Settings → Inbox & chatbot** (*How new conversations are assigned, and how the chatbot behaves.*) has three cards. Each card is saved on its own with **Save changes**.

### Team inbox

*Rules for the whole workspace.* Only owners and administrators can save them. Through the API they are `GET /api/v1/inbox-settings` and `PUT /api/v1/inbox-settings` (fields `auto_assign_mode` = `off` / `round_robin` / `least_busy`, `max_open_per_agent`, `auto_resolve_hours`, `welcome_enabled`, `welcome_message`).

| Setting | What it does |
|---|---|
| **Assign new customer messages** | **Don't assign automatically**, **Round robin: take turns** or **To the member with the fewest open chats**. See below. |
| **Max open chats per member** | Members who already hold this many open or pending chats are skipped by automatic assignment. `0` means no limit. |
| **Auto-solve after (hours of silence)** | Open and pending conversations with no message for this many hours are set to **Solved** (up to 720 hours). `0` means never. |
| **Send a welcome message** | Turns the welcome message on or off. It needs a message text. |
| **Welcome message** | Up to 1,024 characters. *Sent when a contact starts a chat during business hours and no keyword rule replied. Outside hours, the away message is sent instead.* |

**How automatic assignment works.** When a customer writes in a conversation nobody is assigned to, OmniConnect picks a member of the conversation's team (or of the default team, or of the whole workspace when the team has no members). Only active members who accepted their invitation and are under **Max open chats per member** are considered. **Round robin** gives the chat to whoever was handed one longest ago; **fewest open chats** gives it to the member with the fewest open and pending chats. Conversations a chatbot or the AI agent is handling are left to it; they hand over through their own assign steps. The new assignee gets the usual *Chat assigned to you* notification.

**Auto-solve** runs every 15 minutes (the `inbox:auto-resolve` command in the scheduler, see [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)), so a conversation is solved within 15 minutes of reaching the limit. A new customer message reopens it as usual.

**The welcome message** is the built-in **Welcome Message** automation rule: this card edits its text and turns it on or off, and the same rule appears in [Automation Rules](doc:admin/automation-rules). The away message outside business hours is set in [Business hours](#business-hours-and-away-message).

### Your inbox preferences

*Only affect you.* Each member sets these for themselves.

| Setting | What it does |
|---|---|
| **Sign my replies with my name** | *The customer sees your name in bold above each text reply.* |
| **Show customers when I'm typing** | While you type a reply, WhatsApp shows the customer a typing indicator. *Only while their 24-hour window is open.* Teammates see that you are typing either way. |

### Chatbot

*Defaults for every chatbot flow.*

| Setting | What it does |
|---|---|
| **Default chatbot** | *Starts for unassigned chats when no keyword matched another flow. It must be turned on.* **None** means no default flow. |
| **Reply when the bot doesn't understand** | When a customer's reply matches none of the offered options, the bot sends the **Didn't-understand reply** and shows the options again |
| **Give up after (misunderstood replies)** | After this many misunderstood replies (1 to 10, default 3) the chatbot ends and the conversation is left to your team |
| **Didn't-understand reply** | The fallback text, up to 1,024 characters |
| **End a bot session after (minutes idle)** | A bot session with no customer reply for this many minutes is ended (up to 1,440). `0` means sessions never time out. |
| **Warn this many minutes before ending** | How early the warning goes out (0 to 60 minutes) |
| **Warn the customer before the session ends** | Sends the **Warning message** before an idle session is ended |
| **Warning message** | The warning text, up to 1,024 characters |

See [Chatbots & Chatbot Builder](doc:admin/chatbots) for building flows.

## Canned responses

Canned responses are saved replies. *Type / followed by the shortcut in the inbox to insert one, or let it answer customers by itself.*

![Canned responses](/docs/omniconnect/images/platform-canned-responses.webp "Settings → Canned responses: saved replies with their shortcuts")

:::steps
### Create a response
Open **Settings → Canned responses** and click **New response**.

### Fill in the fields
| Field | Rules |
|---|---|
| **Title** | Required, unique in the workspace, up to 100 characters |
| **Shortcut** | Optional; letters, numbers, dashes and underscores, up to 50 characters, for example `thanks` |
| **Message** | Required, up to 4,096 characters. Fill in details with `{{name}}`, `{{first_name}}`, `{{phone}}`, `{{email}}` or `{{business_name}}`. |
| **File** | Optional. Sent with the message: an image (JPG or PNG, up to 5 MB), a video (MP4, up to 16 MB) or a document such as a PDF. |
| **Channels** | *Offered in chats on these channels only. Pick none to use it everywhere.* |
| **Active** | Paused responses are not offered and don't reply automatically |

### Use it
In a conversation, type `/thanks` in the composer (or click the lightning button) and pick the response. The variables are filled in for the contact before you send.
:::

The list shows **Title**, **Shortcut** (as `/thanks`) and **Message**, with a status filter (**Any status**, **Active**, **Paused**); edit or delete from the row menu. The inbox lists the most-used responses first.

### Automatic replies

A canned response can also answer customers by itself. Switch on **Reply automatically** (*Only when no person, chatbot, AI agent or rule is handling the chat.*) and fill in:

| Field | What it does |
|---|---|
| **Words that trigger it** | Up to 20 words or phrases, for example `opening hours`, `timings`. At least one is required. |
| **Match** | **The message contains the words**, **The whole message is the words** or **Close enough, spelling mistakes allowed** |

When a customer's text message matches, the first matching active response (oldest first) is sent, if the chat is not assigned to anyone and the AI agent is not on for it. It is the last step after chatbots and automation rules, and it counts as an automation run against the plan's monthly allowance. It works on every channel the response is kept for.

:::note 24-hour window
A canned response is a free-form message. On WhatsApp it can only be sent while the customer service window is open (24 hours after the customer's last message); outside it, send an approved [template](doc:admin/message-templates). Messenger and Instagram have the same 24-hour rule.
:::

## Business hours and away message

**Settings → Business hours** sets when your team is available. Outside these hours, customers get the away message, and the [website chat](doc:admin/website-chat) tells visitors that you're away.

![Business hours](/docs/omniconnect/images/platform-business-hours.webp "Settings → Business hours: the weekly schedule and the away message")

:::steps
### Turn it on
Switch on **Use business hours** in the **Weekly schedule** card.

### Choose the timezone
Pick the **Timezone** the hours are in. The list uses current IANA names, for example **Asia/Kolkata** for India. It starts on the workspace's saved timezone, or on your browser's timezone when none is saved yet. An older name saved earlier or sent by your browser (such as `Asia/Calcutta`) is shown as its current equivalent.

### Set the days
For each day, switch it on and set the opening and closing time (24-hour `HH:MM`), or leave it off to show **Closed**. On Monday's row, **Apply to weekdays** copies Monday's hours to Tuesday to Friday. New workspaces start with Monday to Friday, 09:00 to 18:00.

### Write the away message
In **Away message**, write what customers receive when they write outside your hours (up to 1,024 characters). It is sent once per conversation.

### Save
Click **Save business hours**.
:::

## Tags

Tags label contacts and conversations so you can filter, build segments and trigger automations.

- **New tag** asks for a **Name** (up to 255 characters) and a **Colour**.
- The list shows each tag as a coloured pill, **Used on** (how many records carry it) and **Created**.
- Edit or delete a tag from the row menu.

Tags are applied in the inbox, on contacts and by automation rules and chatbots. See [Contacts](doc:admin/contacts) and [Attributes & Segments](doc:admin/segments-attributes).

## Contact sources

**Contact sources** track where contacts came from, such as your website, a store or an event. Create one with **New source** (just a **Name**), then choose it in the **Source** field when you add or edit a contact. The source is shown in the contact's details.

OmniConnect also adds sources by itself when a new person writes on a channel: **Telegram**, **SMS**, **Messenger**, **Instagram**, **Email** and **Website chat** ([Channels](doc:admin/channels#how-chats-arrive-in-the-inbox)).

![Contact sources](/docs/omniconnect/images/platform-contact-sources.webp "Settings → Contact sources")

## Blocked contacts

Blocked numbers cannot message you and are skipped by campaigns.

- Block a number from its conversation in the inbox, or click **Block number** on this page (or on **Contacts → Blocked**) and enter the **Country code** and **WhatsApp number**. See [Contacts](doc:admin/contacts#blocking).
- **Settings → Blocked contacts** lists **Contact**, **WhatsApp number** and **Blocked** date, with **Search blocked numbers**.
- **Unblock** (and confirm) lets the number message you again.

## Materials

**Settings → Materials** stores reusable building blocks. Each tab is a separate list.

![Materials](/docs/omniconnect/images/platform-materials.webp "Settings → Materials: text, media, notification and assignment presets")

| Tab | What it holds | Fields |
|---|---|---|
| **Text** | Reusable message text for chatbots and quick replies | **Title**, **Text** |
| **Media** | Images, videos, audio and documents uploaded once and reused in replies, campaigns and chatbots | File and **Title** |
| **Notifications** | Internal alerts a chatbot or rule can send to your team | **Name**, **Notify these emails**, **Message** |
| **Attributes** | Set a contact attribute to a value from a chatbot or rule | **Name**, **Attribute**, **Value** |
| **Team assignment** | Route a conversation to a team | **Name**, **Team** |
| **Member assignment** | Route a conversation to a specific member | **Name**, **Member** |

### Upload media

:::steps
### Pick the type
In **Media**, choose **Images**, **Videos**, **Audio** or **Documents**.

### Choose a file
Click **Upload image** (or video, audio, document) and pick a file. Documents accept PDF, Word, Excel, PowerPoint, TXT and CSV.

### Name it and upload
Adjust the **Title** (it defaults to the file name) and click **Upload**. The file appears as a card; delete it with the bin icon.
:::

:::tip
WhatsApp limits media sizes per type. Keep images and documents small so they send quickly; very large videos may be rejected by WhatsApp when you send them.
:::

## Related

:::cards
- [Team Inbox](doc:admin/team-inbox) Where canned responses, tags and assignment are used.
- [Channels](doc:admin/channels) Connect the channels these settings apply to.
- [Team, Teams & Roles](doc:admin/team-roles) Create teams for team assignment.
- [Automation Rules](doc:admin/automation-rules) Use materials and tags in rules.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Use materials in chatbot steps.
:::
