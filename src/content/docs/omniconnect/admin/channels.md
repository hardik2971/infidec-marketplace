---
title: Channels
description: Connect every place customers write from (WhatsApp, website chat, Telegram, SMS through Twilio or Exotel, Messenger, Instagram and e-mail) on the Settings › Channels page, and answer them all in one inbox.
---

**Settings → Channels** (`/settings/channels`) is the one page that lists every place customers can write to you. Each channel you connect sends its chats to the same [Team Inbox](doc:admin/team-inbox), where your team answers them with the same tools.

The page opens for the **Owner** and **Administrator** roles. Connecting, editing and disconnecting channels is limited to them on the API as well.

![Channels](/docs/omniconnect/images/platform-channels.webp "Settings → Channels: WhatsApp, website chat, the Facebook sign-in and the outside channels")

## The channels at a glance

| Channel | What the workspace needs | How chats arrive | Who can start a chat |
|---|---|---|---|
| **WhatsApp** | A WhatsApp Business number, connected on its own page | Meta's WhatsApp webhook | Anyone with a WhatsApp number, with an approved template |
| **Website chat** | Nothing outside OmniConnect: one line of code on your website | The chat button on your site | Only the visitor |
| **Telegram** | A Telegram bot token from @BotFather | Telegram calls OmniConnect (registered for you) | Only people who wrote to the bot |
| **SMS** | Your own Twilio or Exotel account and number | Twilio (registered for you) or Exotel (you paste an address once) | Any phone number |
| **Messenger** | A Facebook Page, through **Sign in with Facebook** | The Meta app's Page webhook | Only people who wrote to the Page |
| **Instagram** | An Instagram professional account linked to a Facebook Page | The Meta app's Instagram webhook | Only people who wrote to the account |
| **Email** | A mailbox with SMTP and IMAP access | OmniConnect reads the mailbox every 2 minutes | Any e-mail address |

The platform operator sets up the server once: the Meta app and webhook for WhatsApp, Messenger and Instagram ([Meta App & WhatsApp Cloud API](doc:providers/meta-app)). Telegram, SMS, e-mail and website chat need nothing in the server `.env`: each workspace enters its own keys in the app ([Telegram & SMS Providers](doc:providers/telegram-sms)).

## The page, from top to bottom

### WhatsApp

The first card shows your WhatsApp number and a **Connected** or **Disconnected** badge. **Set up** opens [WhatsApp Channel](doc:admin/channel), where you connect the number and edit its business profile.

While a number is connected the card also has an on/off switch. Switching WhatsApp off asks *Switch off WhatsApp?* first. While it is off, messages still arrive in the inbox, but nothing is sent on WhatsApp: replies, campaigns and chatbots stop and no automation answers until you switch it on again. The card then says *Switched off*.

### Website chat

The second card shows **Connected** when at least one website chat is switched on. **Set up** opens [Website Chat](doc:admin/website-chat).

### Sign in to Facebook

Below these two cards is the **Sign in to Facebook** card: *Needed once for Messenger, Instagram, ads and social posts.* Click **Sign in with Facebook**, allow the permissions Meta asks for and tick the Pages you want to use. The card then says *Signed in to Facebook as (name)* and shows when you must sign in again. **Sign in again** renews the sign-in or adds Pages; **Disconnect** removes it (*Ads and social posts stop working here. Connected Messenger and Instagram chats keep working.*).

The button is greyed out until the platform operator has set `META_APP_ID` and `META_APP_SECRET` on the server. The same sign-in is used by [Integrations](doc:admin/integrations) for ads and social posts, so a workspace signs in only once.

### The outside channels

Then come one card each for **Telegram**, **SMS**, **Messenger**, **Instagram** and **Email**. Each card has **Connect** (or **Connect another** once one is connected) and lists the connected accounts. You can connect more than one of each, for example two Telegram bots or a support and a sales mailbox.

Each connected row shows:

- The name you gave it, its handle (`@bot_name`, the phone number, the Page name or the e-mail address) and **Exotel** for an Exotel number.
- *Last message (time ago)*, *No messages yet* or, for e-mail, *Mailbox checked (time ago)*.
- An error in red when the channel reported a problem, for example a token that stopped working.
- A link button that opens the bot or Page (Telegram and Messenger).
- An on/off switch and a **⋮** menu with **Edit**, **Check for new email** (mailboxes only) and **Disconnect**.

## Connect a channel

:::steps
### Pick the channel
On **Settings → Channels**, click **Connect** on the channel's card.

### Enter what it needs
Each channel asks for different details. See the sections below.

### Name it (optional)
**Name in this workspace** helps when you connect more than one. Only your team sees it.

### Connect
Click **Connect**. OmniConnect checks the details with the service before saving, so a wrong token or number is refused straight away with a message you can act on. The toast says *Channel connected. New messages arrive in the inbox.*
:::

One account can be connected to only one workspace at a time: *This account is already connected to another workspace. Disconnect it there first.*

### Telegram

The dialog explains the steps:

1. Open Telegram and write to **@BotFather**.
2. Send `/newbot` and choose a name. Or send `/token` for a bot you already have.
3. Paste the token it gives you into **Bot token** (it looks like `123456789:AA…`).

OmniConnect registers its webhook with Telegram for you. Customers find your bot by its `t.me` link or its `@username` and must write first. Messages in Telegram groups the bot is added to are ignored, so only private chats reach the inbox.

### SMS

Choose the **Provider**: *The company your SMS number is with.*

| Provider | Fields |
|---|---|
| **Twilio** | **Account SID** (starts with `AC`), **Auth token** and **Phone number** with the country code, for example `+14155550123` |
| **Exotel** | **API key**, **API token**, **Account SID**, **Region** (Singapore `api.exotel.com` or Mumbai `api.in.exotel.com`), **ExoPhone**, plus the optional India DLT fields **DLT entity ID**, **Sender ID** and **DLT template ID** |

For a Twilio number, OmniConnect sets the number's incoming-message address in Twilio for you. For Exotel, the dialog shows one more step after connecting: copy the **Address for incoming SMS** into an SMS app in the Exotel dashboard. See [Telegram & SMS Providers](doc:providers/telegram-sms) for both.

You pay the provider for every SMS. OmniConnect does not resell SMS.

### Messenger and Instagram

Sign in to Facebook on the same page first; until then the cards say *Sign in with Facebook above first.* Then click **Connect**:

- **Messenger**: choose the **Facebook Page**. *None of your Facebook Pages was allowed* means you did not tick the Page in Meta's sign-in. Sign in again and tick it.
- **Instagram**: choose the **Instagram account**. Only Pages with a linked Instagram professional account are offered. Link one in the settings of the Page on Facebook, then sign in again.

OmniConnect links the Page to the Meta app so its messages reach the inbox. When you connect Messenger and Instagram on the same Page and disconnect one, the Page stays linked for the other.

These two cards are greyed out until the platform operator has set `META_APP_ID` and `META_APP_SECRET`. Trying anyway returns *Facebook is not set up on the server yet.*

### Email

**Connect** opens *Connect a mailbox*. See [Email Inbox](doc:admin/email-inbox).

## Plans and channel limits

The workspace's plan decides which kinds of channel can be connected and how many. With the default plans:

| Plan | Channel types | Connected channels |
|---|---|---|
| **Starter** | WhatsApp, Website chat, Telegram | 2 |
| **Pro** and **Enterprise** | All | No limit |

The number counts the rows on this page (Telegram bots, SMS numbers, Pages, Instagram accounts and mailboxes). The WhatsApp number and website chats do not count. When the limit is reached: *You've reached your plan's limit of (n) connected channels. Disconnect one or upgrade.* Reconnecting an account that is already connected does not use a new slot. The platform operator can change the plans in `config/plans.php`; see [Billing, Plans & Limits](doc:admin/billing).

## Edit, switch off or disconnect

### Edit

**Edit** in the row's **⋮** menu changes the **Name in this workspace** and lets you replace the keys: *Replace the keys only if they changed. They are checked and the webhook is registered again.* Empty fields keep the saved value. Saved keys are shown with all but the last four characters hidden.

- Telegram: **New bot token**. It must belong to the same bot: *This token belongs to a different bot. Connect that bot as a new channel instead.*
- Twilio SMS: **Account SID** and **New auth token**. The number itself can't change; connect another number as a new channel.
- Exotel SMS: **New API key**, **New API token**, **Account SID**, **Region** and the DLT fields. The dialog also shows the address for incoming SMS again.
- Telegram and Twilio show the **Webhook URL** for checking (*We register this address for you.*).
- Messenger and Instagram have no keys here: sign in to Facebook again to renew them.
- Mailboxes open their own dialog ([Email Inbox](doc:admin/email-inbox#edit-a-mailbox)).

### Switch off

The row's switch turns a channel off without losing anything. While a channel is off, *messages still arrive, but nothing is sent and no automation answers.* A switched-off mailbox is not read at all; mail waiting on the server comes in when you switch it on again.

### Disconnect

**Disconnect** asks *Disconnect (name)?*: *New messages stop arriving and you can't answer here. The chats stay in the inbox.* OmniConnect tells the service to stop sending (it removes the Telegram webhook, clears the Twilio number's address, unlinks the Page) and deletes the saved keys. If the service can't be reached, for example because the account was closed, the channel is still removed here.

## How chats arrive in the inbox

Every channel works the same way in the [Team Inbox](doc:admin/team-inbox):

- The first message from a new person creates a **contact** and a **conversation** on that channel. The contact's **source** is the channel name (Telegram, SMS, Messenger, Instagram, Email or Website chat). Writing on these channels never opts a contact in to WhatsApp marketing.
- An SMS joins the contact who already has that phone number. An e-mail joins the contact who already has that address.
- One person has one conversation per channel. A customer who writes on WhatsApp and Telegram has two conversations on the same contact.
- Chatbots, automation rules, the AI agent, canned auto-replies and auto-assignment work on every channel. Buttons become numbered choices where the channel has no buttons (SMS, e-mail): the customer answers with the number or the option's text.
- Files the customer sends are saved and shown in the chat. Files you send must be reachable on a public `https` address, because the service fetches them itself.

![Omnichannel inbox](/docs/omniconnect/images/platform-inbox-omnichannel.webp "The team inbox with chats from several channels and the channel tabs")

### What differs between channels

| Channel | Reply window | Longest text in one message | Files you send |
|---|---|---|---|
| WhatsApp | 24 hours after the customer's last message; then an approved template | See [Team Inbox](doc:admin/team-inbox#replying) | Images, video, audio, documents |
| Messenger | 24 hours after the customer's last message; no templates | 2,000 characters | Images, video, audio, files |
| Instagram | 24 hours after the customer's last message; no templates | 1,000 characters | Images, video, audio; documents are sent as a link |
| Telegram | None | 4,096 characters | Images, video, audio, voice, stickers, documents |
| SMS | None | 1,500 characters | Twilio: a picture to US and Canada numbers, a link elsewhere. Exotel: a link |
| Email | None | Long e-mails | Attachments |
| Website chat | None | 4,000 characters (visitor) | Images, video, audio, documents |

Longer texts are split into several messages. WhatsApp templates, WhatsApp Flows forms and WhatsApp catalog cards work only on WhatsApp: *WhatsApp templates, forms and product cards can't be shown in this chat. They only work on WhatsApp.* When a Messenger or Instagram window has closed, the composer says *The 24-hour reply window has closed. (Channel) lets you answer again when the customer writes.*

### Who can work on which channel

By default every member who can open the inbox sees every channel. An owner or administrator can limit a member to some channels in **Settings → Members**, with the **Channels** field: *Chats this member can open and answer. Leave empty for every channel.* Owners and administrators always see every channel. See [Team, Teams & Roles](doc:admin/team-roles).

### Starting a chat on another channel

**New chat** in the inbox has a **Channel** selector when more than one channel is connected. An SMS number can reach any phone number and a mailbox any e-mail address. Telegram, Messenger and Instagram *can only reach people who wrote to this account before.* See [Team Inbox](doc:admin/team-inbox#start-a-new-chat).

Campaigns can also send on Telegram, SMS, Messenger, Instagram and e-mail. See [Broadcast Campaigns](doc:admin/campaigns).

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| *Telegram doesn't accept this bot token.* | The token was revoked or mistyped. Copy it again from @BotFather (`/token`). |
| *The number +1… is not in this Twilio account.* | The number belongs to another Twilio account or subaccount. Use that account's SID and auth token. |
| *The number … can't send SMS.* | The Twilio number has no SMS capability. Pick a number that has it. |
| *The number … is not an ExoPhone of this Exotel account.* | Enter the ExoPhone exactly as shown in **ExoPhones** in the Exotel dashboard. |
| Exotel SMS go out but replies never arrive | The Passthru address is not set on the ExoPhone's SMS app, or incoming SMS is not switched on for the number. See [Telegram & SMS Providers](doc:providers/telegram-sms#sms-with-exotel). |
| Messenger or Instagram card is greyed out | Sign in to Facebook first, or the server has no `META_APP_ID` and `META_APP_SECRET`. |
| Messenger or Instagram messages don't arrive | The Meta app's Page or Instagram webhook is not set up, or the app is not Live. See [WhatsApp Webhook](doc:providers/whatsapp-webhook#messenger-and-instagram-webhook). |
| *This file can't be sent: the channel needs a public https link to it.* | Your API's storage address is not public `https` (for example on localhost). Use a public HTTPS domain. |
| Nothing arrives on any outside channel | The queue worker is stopped. Incoming events are processed on the queue. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime). |

## Related

:::cards
- [WhatsApp Channel](doc:admin/channel) Connect the WhatsApp number and edit its profile.
- [Website Chat](doc:admin/website-chat) Put a chat button on your website.
- [Email Inbox](doc:admin/email-inbox) Answer customers' e-mails in the inbox.
- [Telegram & SMS Providers](doc:providers/telegram-sms) Bot tokens, Twilio and Exotel keys.
:::
