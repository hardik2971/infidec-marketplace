---
title: Team Inbox
description: Work every conversation as a team in one inbox (WhatsApp, website chat, Telegram, SMS, Messenger, Instagram and e-mail): new chats, folders, channel tabs, statuses, assignment, tags, notes, replies, templates, AI help, reply windows and calls.
---

The **Team inbox** (`/inbox`) is one shared inbox for your whole team. Messages from every connected channel land here in real time: WhatsApp, website chat, Telegram, SMS, Messenger, Instagram and e-mail ([Channels](doc:admin/channels)). Teammates see replies, notes, status changes and assignments the moment they happen. It is where operators spend their day.

The inbox opens for the **Owner**, **Administrator** and **Operator** roles. The sidebar item shows a badge with the number of unread conversations. A member can be limited to some channels; they then see only those chats ([Channels](doc:admin/channels#who-can-work-on-which-channel)).

![Team inbox](/docs/omniconnect/images/platform-inbox.webp "The team inbox: conversation list, open chat and contact details panel")

![Omnichannel inbox](/docs/omniconnect/images/platform-inbox-omnichannel.webp "Chats from several channels in one list, with the channel tabs")

## Layout

The inbox has three columns:

| Column | Contents |
|---|---|
| **Conversation list** (left) | Folders, search, status filter and one row per conversation |
| **Chat** (middle) | The selected conversation: header actions, messages and the composer |
| **Details panel** (right) | Contact, assignment, tags, AI summary, internal notes and conversation facts. Toggle it with the panel icon in the chat header. |

On a phone the list and the chat take the full screen in turn (use the back arrow to return to the list) and the details panel opens as a **Contact details** sheet. The URL carries the open conversation (`/inbox?c=<id>`), so you can share or bookmark a chat. Notifications about a conversation (in the bell, the [notification centre](doc:admin/notifications) and push notifications) use the same link and open the chat directly.

## The conversation list

The top of the list has the **Inbox** title, the **New chat** button ([Start a new chat](#start-a-new-chat)) and the **Unread only** switch.

### Folders and filters

| Control | What it does |
|---|---|
| **All** | Every conversation in the selected status |
| **Mine** | Conversations assigned to you |
| **Unassigned** | Conversations nobody owns yet |
| **Unread only** | Show only conversations with unread customer messages |
| **Name or number** search | Matches the contact's name or phone number (try the last digits) |
| Assignee filter | On **All** only: **Anyone** or one member |
| Status filter | **Any status**, **Open** (selected by default), **Pending**, **Solved** or **Blocked** |
| Channel tabs | **All channels** and one tab per channel you may work on, with the number of unread chats. Shown once there is more than one channel. |

Each folder tab shows a live count. The list loads 25 conversations at a time and loads more as you scroll.

### What a row shows

- The contact's avatar, name (or number) and the time of the last message.
- A small channel icon for chats that are not on WhatsApp.
- A bot badge on the avatar while a **chatbot** is handling the conversation.
- A pin icon for **pinned** conversations and a star for **favourites**.
- The last message preview (*You:* for your own replies; media show as *Photo*, *Voice message*, *Document*, *Template message* and so on).
- A green counter with the number of unread messages.
- The assignee's name and up to two tags.

## Start a new chat

On WhatsApp, a business can open a conversation only with an approved template. **New chat** walks you through it, and also starts chats on your other channels ([below](#on-another-channel)).

:::steps
### Open the dialog
Click **New chat** at the top of the conversation list. *Choose who to message. You'll pick an approved template next, since WhatsApp requires one to start a conversation.*

### Pick who to message
On **Existing contact**, search by name, number or e-mail and click **Template** on the contact's row. Blocked contacts are greyed out. To message someone who is not a contact yet, switch to **New number**, enter the **Country code** and **WhatsApp number** (or the full number with `+`), optionally a **Name** for the new contact, and click **Choose template**.

### Send the template
*Send a template* lists your approved templates. Pick one, fill in its variables, check the preview and click **Send and start chat**. The conversation opens with the template as its first message (*Template sent, chat started*).
:::

**Open chat** on a contact's row opens (or creates) their conversation without sending anything. Use it when the contact wrote to you in the last 24 hours, so you can reply with free text. When no WhatsApp number is connected, the dialog shows a notice linking to **Settings → WhatsApp channel** and the template buttons are disabled.

### On another channel

When more than one channel is connected, the dialog starts with a **Channel** selector listing WhatsApp and every connected account you may work on (for example *SMS: Support line*).

| Channel | Who you can reach | First message |
|---|---|---|
| WhatsApp | Any contact or number | An approved template |
| SMS | Any contact with a phone number, or a new number | Free text |
| Email | Any contact with an e-mail address, or a typed address | Free text, with an optional subject |
| Telegram, Messenger, Instagram | *Only people who wrote to this account before* | Free text (Messenger and Instagram: within 24 hours of their last message) |

A switched-off channel can't start chats: *Turn it on in Settings, Channels.* A member without access to any channel sees *No channels to start a chat on.*

## Conversation statuses

| Status | Meaning |
|---|---|
| **Open** | Needs attention. New conversations start here. |
| **Pending** | Waiting on something (for example the customer's answer or an internal check). A customer message moves it back to Open. |
| **Solved** | Done. A new customer message reopens it automatically. |
| **Blocked** | The contact is blocked; you cannot send and they cannot reach you. |

Change the status from the status menu in the chat header (**Open**, **Pending**, **Solved**), with the tick button (**Mark solved**), or from the **⋮** menu (**Mark solved** / **Reopen conversation**). Every change is written into the thread as a small activity line, for example who solved it and when.

## Working a conversation

:::steps
### Pick a conversation
Click a row. The chat opens at the newest message and the conversation is marked read for you. Scroll up to load earlier messages (40 at a time).

### Take ownership
Choose yourself in **Assignment** in the details panel. Sending a manual reply also assigns the conversation to you and pauses the chatbot for it.

### Reply
Type in the composer and press <kbd>Enter</kbd> to send (<kbd>Shift</kbd> + <kbd>Enter</kbd> adds a new line). Attach files, insert a canned response or a template as described below.

### Close the loop
Set the status to **Solved** when you are done, or **Pending** if you are waiting for something.
:::

## Assignment

The **Assignment** section of the details panel has two selectors:

- **Assign to agent**: **Unassigned** or any active member of the workspace.
- **Assign to team**: **No team** or one of your teams (create teams in [Team, Teams & Roles](doc:admin/team-roles)).

The new owner (or every member of the team) gets a notification (*Chat assigned to you* / *Chat assigned to your team*), and an activity line records the change in the thread. When a member is removed from the workspace or loses inbox access, their conversations are handed back to the chatbot.

Automatic assignment of new conversations (off, round robin or fewest open chats), the maximum open chats per member and auto-solve after hours of silence are set in [Inbox Settings & Materials](doc:admin/inbox-settings).

### Chatbot hand-over

The robot button in the chat header shows whether a chatbot is replying. Click it to **Hand over to chatbot**, or, while the bot is active, to pause it (*Chatbot is replying. Click to pause it.*). See [Chatbots & Chatbot Builder](doc:admin/chatbots).

## Conversation menu

The **⋮** (**More actions**) menu in the chat header:

| Action | What it does |
|---|---|
| **Mark solved** / **Reopen conversation** | Changes the status |
| **Add to favourites** / **Remove from favourites** | Stars the conversation |
| **Pin conversation** / **Unpin conversation** | Pins it in the list |
| **Mark as unread** | Puts the unread marker back so you or a teammate come back to it |
| **Call on WhatsApp** | Starts a browser voice call (see [Calls](#calls-from-a-conversation)). WhatsApp chats only. |
| **Download transcript** | Downloads a `.txt` transcript of the conversation, with times in the workspace time zone |
| **Block contact** / **Unblock contact** | Blocks or unblocks the number |

:::warning Blocking
A blocked contact cannot message you, cannot be messaged from the inbox and is skipped by campaigns. The list of blocked numbers, with **Block number** and **Unblock**, is on **Contacts → Blocked** and in **Settings → Blocked contacts** ([Contacts](doc:admin/contacts#blocking)).
:::

## Tags and internal notes

- **Tags**: type a tag and press <kbd>Enter</kbd>; existing tags are suggested. Remove a tag with its ×. Tags show on the conversation row and can drive [automation rules](doc:admin/automation-rules). Manage the tag list in **Settings → Tags**.
- **Internal notes**: type in *Only your team sees notes* and click **Add note**. Notes are never sent to the customer. Each note shows its author and time; hover a note to delete it.

## Replying

The composer offers:

| Button | What it does |
|---|---|
| Smiley | Opens a quick emoji picker |
| Paperclip (**Attach a file**) | Uploads and sends an image, video, audio file or document (PDF, Word, Excel, CSV, TXT) |
| **+** menu | **Template** (WhatsApp only), **Product**, **WhatsApp catalog** (WhatsApp only), **Discount code** and **Form** (WhatsApp Flows, WhatsApp only). E-mail chats also get **Email template** and **New subject** ([Email Inbox](doc:admin/email-inbox#answer-an-e-mail)). |
| Lightning (**Canned responses**) | Opens the list of saved replies for this channel |
| Magic wand (**Change the tone with AI**) | Shown once you have typed something: rewrites your draft **More professional**, **Friendlier**, **Shorter** or **More understanding**. Only when AI is set up. |
| Sparkles (**Suggest a reply with AI**) | Drafts a reply into the composer. Shown only when AI is set up. |
| **Send** | Sends the text |

The composer adapts to the chat's channel: WhatsApp-only items are hidden on other channels, and texts longer than a channel allows are split ([Channels](doc:admin/channels#what-differs-between-channels)).

On WhatsApp, these size limits apply to attachments:

| Type | Maximum | Formats |
|---|---|---|
| Image | 5 MB | JPEG, PNG |
| Video | 16 MB | MP4, 3GPP |
| Audio | 16 MB | AAC, AMR, MP3, MP4 audio, OGG/Opus, M4A |
| Document | 100 MB | Any |

### Replying to a specific message

Hover a message and click **Reply**. A *Replying to:* bar appears above the composer (× cancels it) and your message is sent as a quoted reply in WhatsApp.

### Canned responses

Type `/` at the start of the composer to search your saved replies by title or shortcut (for example `/thanks`), or click the lightning button. Click one to insert its text, then edit and send. Only responses kept for this chat's channel (and those for every channel) are offered; a response with a file attaches it too. Canned responses are created in **Settings → Canned responses**; they can use `{{name}}`, `{{first_name}}`, `{{phone}}`, `{{email}}` and `{{business_name}}`. See [Inbox Settings & Materials](doc:admin/inbox-settings#canned-responses).

### Templates

**Send a template** opens *Send a template* with your **approved** templates only. Search, pick one, fill each **Variable {{1}}**, **{{2}}**… and check the live preview, then click **Send template**. See [Message Templates](doc:admin/message-templates).

### AI reply suggestions

Click the sparkles button and OmniConnect drafts a reply from the conversation (and your [knowledge base](doc:admin/knowledge-base) when one is set up). The draft goes into the composer; nothing is sent until you press **Send**. AI features need an AI provider configured on the API ([AI Providers](doc:providers/ai)) and count against your plan's AI allowance. When no provider is configured, the sparkles button and the **AI summary** section are hidden.

## The 24-hour customer service window

:::warning WhatsApp rule
You can send free-form messages (text, media, quoted replies) only within **24 hours of the customer's last message**. After that, WhatsApp accepts only an **approved template**. Each new customer message reopens the window for another 24 hours.
:::

When the window is closed, the composer is replaced by *The 24-hour reply window has closed. Send an approved template to restart the conversation.* and a **Send template** button. The **Conversation** section of the details panel shows **Reply window: Open** or **Closed** and when the customer last wrote. A brand-new conversation that you start from a contact (**Message** on the contact) or with **New chat** has no open window, so it also starts with a template.

### Other channels

Messenger and Instagram have the same 24-hour rule but no templates: once the window has closed, the composer says *The 24-hour reply window has closed. (Channel) lets you answer again when the customer writes.* Website chat, Telegram, SMS and e-mail have no reply window; you can answer at any time.

## Message statuses and retries

Your outgoing messages show the delivery status the channel reports in the bottom-right corner of the bubble (WhatsApp shown here; e-mail and some channels report fewer steps):

| Icon | Status |
|---|---|
| Clock | **Queued**: waiting to go out |
| One grey tick | **Sent** to WhatsApp |
| Two grey ticks | **Delivered** to the customer's phone |
| Two blue ticks | **Read** by the customer |
| Red alert | **Failed** |

A failed message is outlined in red with the reason and a **Retry** link (for example *The 24-hour customer service window is closed…. Retry*). Retrying resends the same text, media or template; only failed outgoing messages can be retried. Statuses update live as WhatsApp reports them.

Messages sent by a chatbot carry a bot label with the bot's name; messages from teammates show the sender's name above the bubble.

### Reactions and pins

- When a customer reacts to a message with an emoji, the reaction appears on the bubble.
- To react yourself, hover a message, point at the smiley (**React to message**) and pick 👍 ❤️ 😂 😮 😢 or 🙏. The reaction is sent to the customer on WhatsApp and shows on the bubble. Click your emoji again to remove it, or pick another to change it. Failed messages can't be reacted to.
- Hover a message and click the pin icon to pin it for 7 days; pinned messages show a **Pinned** label. Click again to unpin. Activity lines cannot be pinned.

## Realtime and typing

The inbox is live over websockets (Laravel Reverb): new messages, status ticks, reactions, assignments, tags and status changes appear for everyone without refreshing.

While you type a reply, your teammates who have the same conversation open see *Name is typing a reply…* in the header and a typing bubble at the bottom of the thread. If you switch on **Show customers when I'm typing** in your inbox preferences ([Inbox Settings & Materials](doc:admin/inbox-settings#your-inbox-preferences)), the customer also sees WhatsApp's typing indicator, but only while their 24-hour window is open. WhatsApp does not tell businesses when a customer is typing. If the realtime connection is down, the inbox still works; refresh to see the latest state. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## AI summary

When AI is set up, the details panel has an **AI summary** section. **Summarise this conversation** asks the AI for a short summary of the chat so far. Once a summary exists, the refresh button regenerates it after new messages. If it fails you see *Couldn't summarise right now.*

## Calls from a conversation

**Call on WhatsApp** in the **⋮** menu starts a WhatsApp voice call in the browser to this contact. If the customer has not allowed calls yet, OmniConnect sends them a call-permission request instead, which WhatsApp only delivers inside the 24-hour window. See [WhatsApp Calling](doc:admin/calling).

## Contact details panel

The top of the panel shows the contact's name, number, conversation status and source, plus **Open contact** to edit the full contact record. Below the assignment come:

- **AI replies** (when AI is set up): switch it on to let the AI agent answer new messages in this chat, and choose which AI agent. *The AI agent answers this customer. It stops when someone on your team replies.* See [AI Assistant](doc:admin/ai-assistant).
- **Open deals** and **Orders**: the contact's open pipeline deals, orders and abandoned carts, when there are any.
- **Tags**, **AI summary** and **Internal notes**.

The bottom **Conversation** section shows when it **Started**, the **Last customer message**, the **Channel** and the **Reply window** state. Website chats show **Last on your site** and the **Page** the visitor was on instead of the reply window.

When phone-number masking is switched on for the workspace (the business's `phone_masking_enabled` flag on the API), roles other than owner and administrator get masked numbers in transcripts and contact exports, unless the exception for the team inbox (`phone_masking_except_team_inbox`) is also on.

## Keyboard shortcuts

| Keys | Action |
|---|---|
| <kbd>Enter</kbd> | Send the message |
| <kbd>Shift</kbd> + <kbd>Enter</kbd> | New line |
| <kbd>/</kbd> at the start of the composer | Search canned responses |
| <kbd>Ctrl</kbd> + <kbd>K</kbd> (<kbd>⌘</kbd> + <kbd>K</kbd> on Mac) | Command palette: jump to any page |

## Related

:::cards
- [Channels](doc:admin/channels) Connect every channel that feeds the inbox.
- [Inbox Settings & Materials](doc:admin/inbox-settings) Auto-assignment, canned responses, business hours and quick materials.
- [Message Templates](doc:admin/message-templates) Templates for re-opening conversations and campaigns.
- [WhatsApp Calling](doc:admin/calling) Voice calls in the browser.
- [Notifications](doc:admin/notifications) Alerts for assignments, new messages and calls.
:::
