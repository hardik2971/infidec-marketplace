---
title: Inbox Settings & Materials
description: Configure OmniConnect inbox behaviour, canned responses, business hours with an away message, tags, contact sources, blocked contacts and reusable materials.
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

**Settings → Inbox & chatbot** has two cards, each saved with **Save changes**.

**Team inbox** (applies to every member):

| Setting | What it does |
|---|---|
| **Assign new conversations** | **Manually**, **Round robin across online members** or **To the least busy member** |
| **Max open chats per member** | Cap on open chats per member; `0` means no limit |
| **Auto-solve after (hours of silence)** | Solve a conversation after this many hours without messages |
| **Reopen solved chats when the customer replies** | Switch |
| **Sign replies with the member's name** | Adds the member's name to replies |
| **Operators can see unassigned chats** | Switch |
| **Welcome message for first-time contacts** | Text sent to a new contact |

**Chatbot** (defaults for every chatbot flow):

| Setting | What it does |
|---|---|
| **Chatbots are on** | Master switch for chatbots |
| **Keyword to reach a human** | For example `agent` |
| **End a bot session after (minutes idle)** | Bot session timeout |
| **Reply when the bot doesn't understand** | The fallback message |
| **Pause the bot when a member replies** | Hands the chat to the member |

See [Chatbots & Chatbot Builder](doc:admin/chatbots) for building flows.

## Canned responses

Canned responses are saved replies. In the inbox composer, type `/` followed by the shortcut to insert one.

:::steps
### Create a response
Open **Settings → Canned responses** and click **New response**.

### Fill in the fields
| Field | Rules |
|---|---|
| **Title** | Required, unique in the workspace, up to 100 characters |
| **Shortcut** | Optional; letters, numbers, dashes and underscores, for example `thanks` |
| **Message** | Required, up to 4,096 characters. Use `{{name}}` to insert the contact's name. |

### Use it
In a conversation, type `/thanks` in the composer and pick the response.
:::

The list shows **Title**, **Shortcut** (as `/thanks`) and **Message**; edit or delete from the row menu.

:::note 24-hour window
A canned response is a free-form message, so it can only be sent while the customer service window is open (24 hours after the customer's last message). Outside it, send an approved [template](doc:admin/message-templates).
:::

## Business hours and away message

**Settings → Business hours** sets when your team is available. Outside these hours, customers get the away message.

:::steps
### Turn it on
Switch on **Use business hours** in the **Weekly schedule** card.

### Choose the timezone
Pick the **Timezone** the hours are in.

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

## Blocked contacts

Blocked numbers cannot message you and are skipped by campaigns.

- Block a number from its conversation in the inbox.
- **Settings → Blocked contacts** lists **Contact**, **WhatsApp number** and **Blocked** date, with **Search blocked numbers**.
- **Unblock** (and confirm) lets the number message you again.

## Materials

**Settings → Materials** stores reusable building blocks. Each tab is a separate list.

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
- [Team, Teams & Roles](doc:admin/team-roles) Create teams for team assignment.
- [Automation Rules](doc:admin/automation-rules) Use materials and tags in rules.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Use materials in chatbot steps.
:::
