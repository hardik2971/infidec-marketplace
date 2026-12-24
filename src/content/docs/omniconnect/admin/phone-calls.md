---
title: Phone Calls & Numbers
description: Connect Twilio or Exotel phone numbers, choose who answers them, call customers from your own phone, follow live calls, and read the call log with transcripts, recordings, voicemails and call minutes.
---

Besides [WhatsApp calls](doc:admin/calling), OmniConnect handles **ordinary phone calls** on the normal phone network. You bring the numbers from your own **Twilio** or **Exotel** account. Calls on these numbers are listed in the platform, with what was said, recordings and call minutes.

The two providers do different jobs:

| | Twilio number | Exotel number |
|---|---|---|
| **Who answers incoming calls** | A [voice bot or a voice flow](doc:admin/voice-bots) | Your team, on their own phones (Exotel rings them one after the other) |
| **Outgoing calls** | A voice bot calls: test calls and [voice campaigns](doc:admin/voice-bots#voice-campaigns) | A teammate calls a customer with **Call from your phone** (click-to-call) |
| **What is logged** | Status, length, the full written conversation, the path through a voice flow, recording and voicemail | Status, length, the teammate, and the recording |
| **End a live call from the platform** | Yes | No, hang up on the phone |

:::note Phone calls are not WhatsApp calls
WhatsApp calls run inside WhatsApp, through your WhatsApp number at Meta, and an agent talks **in the browser** with a headset. Phone calls run on the normal phone network through your Twilio or Exotel account. There is **no browser softphone** for phone calls: a voice bot talks on Twilio numbers, and a teammate talks on their own mobile or desk phone with Exotel. See [WhatsApp Calling](doc:admin/calling) for WhatsApp calls.
:::

## The Calls menu

Open **Conversations → Calls** in the sidebar. Each page has a row of tabs at the top to move between them. You see only the tabs your role allows.

| Tab | Address | What it holds | Who can open it |
|---|---|---|---|
| **WhatsApp calls** | `/calling` | WhatsApp calls in the browser. See [WhatsApp Calling](doc:admin/calling) | Owner, Administrator, Operator |
| **Phone calls** | `/calling/phone` | The log of every phone call on your Twilio and Exotel numbers | Owner, Administrator, Operator |
| **Live calls** | `/calling/live` | Phone calls going on right now | Owner, Administrator, Operator |
| **Voice bots** | `/calling/voice-bots` | AI bots that talk on the phone. See [Voice Bots & Voice Campaigns](doc:admin/voice-bots) | Owner, Administrator, Automation manager |
| **Voice campaigns** | `/calling/voice-campaigns` | A voice bot calls a list of contacts | Owner, Administrator, Broadcast manager |
| **Phone numbers** | `/calling/numbers` | Connect and set up Twilio and Exotel numbers | Owner, Administrator |

**Live calls** is a tab on these pages; it is not listed in the sidebar.

## Plan limits

Phone calls are a plan feature. Four entries of the workspace's plan control them (see [Billing, Plans & Limits](doc:admin/billing)):

| Plan entry | What it controls |
|---|---|
| **Phone calls and voice bots** | Connecting numbers, creating voice bots, test calls, click-to-call and voice campaigns |
| **Phone numbers** | How many numbers can be connected at the same time |
| **Call minutes a month** | Call minutes this calendar month. Test calls, click-to-call, new voice campaigns and resuming a paused campaign are refused once they are used up |
| **Call recordings** | Whether **Record calls on this number** can be switched on |

In the plans that ship with OmniConnect, **Starter** has no phone calls (0 numbers, 0 minutes), while **Pro**, **Enterprise** and trials include phone calls and recordings with no limit on numbers or minutes. The operator of the installation can change this in `config/plans.php`.

Every answer a voice bot speaks also counts as one **AI reply** of the plan, unless the workspace uses its own AI key. See [Voice Bots & Voice Campaigns](doc:admin/voice-bots#costs).

## Call minutes

The **Phone numbers** and **Live calls** pages show three tiles for the current month:

| Tile | Contents |
|---|---|
| **Call minutes this month** | All minutes, with *minutes left of … in your plan* when the plan has a limit, otherwise the number of calls |
| **Incoming minutes** | Minutes of calls to your numbers |
| **Outgoing minutes** | Minutes of calls from your numbers |

With more than one number, the minutes of each number are listed under the tiles. Each call counts in **whole minutes, rounded up**, the way Twilio bills them. Only calls that lasted at least one second count.

:::warning Your provider bills the calls
These minutes are only a count. Twilio or Exotel bills you for the calls, and for extras such as recordings, at their own prices. A colleague's part of a transferred call is billed by Twilio on top and is not in this count. See [Twilio & Exotel](doc:providers/twilio-exotel#costs).
:::

## Connect a number

Numbers are **not bought inside OmniConnect**. Buy or rent the number in your Twilio or Exotel account first, then connect it here. Only owners and administrators can connect, edit or disconnect numbers.

![Phone numbers](/docs/omniconnect/images/platform-phone-numbers.webp "Calls → Phone numbers: connected numbers, who answers them and the call minutes of this month")

### A Twilio number

:::steps
### Open Phone numbers
Go to **Calls → Phone numbers** and click **Connect a number → Twilio number**.

### Enter the Twilio keys
Fill in the **Account SID** (starts with `AC`) and the **Auth token**. Both are on the first page of your Twilio console and are stored encrypted.

### Enter the number
Type the **Phone number** with its country code, for example `+14155550123`, and an optional **Name** such as *Front desk*.

### Choose who answers
In **Who answers**, pick a voice bot or a voice flow (shown as *(voice flow)*). You can leave it empty and choose later.

### Recording (optional)
Switch on **Record calls on this number** if you want recordings. They stay in your Twilio account and are played in OmniConnect.

### Connect
Click **Connect**. OmniConnect checks that the number is in this Twilio account and can make calls, then points the number's incoming-call address at your server.
:::

Connecting fails with a clear message when:

- the number is not in this Twilio account;
- the number *can't make or take calls* (it has no voice capability);
- the number is already connected to another workspace (*Disconnect it there first.*).

Twilio setup details (where to find the keys, what OmniConnect changes on the number, webhook addresses) are in [Twilio & Exotel](doc:providers/twilio-exotel#twilio).

### An Exotel number

:::steps
### Open Phone numbers
Go to **Calls → Phone numbers** and click **Connect a number → Exotel number**.

### Enter the Exotel keys
Fill in the **API key**, **API token** and **Account SID** from **Settings → API settings** in the Exotel dashboard, and choose the **Region** of your Exotel account: **Singapore (api.exotel.com)** or **Mumbai (api.in.exotel.com)**.

### Enter the ExoPhone
Type the **ExoPhone** with its country code, for example `+918047112345`, and an optional **Name** such as *Sales line*.

### Choose who is rung
Add **Phone numbers to ring** and/or **Teammates to ring** (up to 10 in all). Switch on **Only during working hours** if needed, and **Record calls on this number** if you want recordings.

### Connect, then finish in Exotel
Click **Connect**. The **Set up incoming calls in Exotel** window opens with two addresses to paste into an Exotel App Bazaar flow. Follow [Exotel incoming calls](doc:providers/twilio-exotel#3-incoming-calls-app-bazaar-flow).
:::

You can open that window again at any time from the number's menu: **⋯ → Exotel setup**. Only administrators can see the addresses.

### The numbers table

| Column | Contents |
|---|---|
| **Number** | The name, a **Twilio** or **Exotel** badge, and the number |
| **Who answers** | The voice bot or voice flow (Twilio), or *Rings N phones* (Exotel). *Nobody* when nothing is set |
| **Status** | **answering** or **not answering**, plus **Recording calls** when recording is on |

A Twilio number shows **not answering** when it has no voice bot or flow, or when that bot or flow is switched off. An Exotel number shows **not answering** when it rings nobody.

### Edit or disconnect a number

Use the **⋯** menu on a row:

- **Edit**: change the name, who answers (Twilio) or who is rung (Exotel), and recording.
- **Disconnect**: removes the keys from OmniConnect. Past calls stay in the call log.

| Provider | What disconnecting does |
|---|---|
| Twilio | Bots stop answering, the number's previous incoming-call settings at Twilio are put back, and voice campaigns on this number pause. The number stays in your Twilio account |
| Exotel | Calls stop being logged. The number and its App Bazaar flow stay in your Exotel account |

## Who answers incoming calls

### On a Twilio number

When someone calls a Twilio number:

1. A caller whose contact is **blocked** is rejected.
2. If a **voice flow** answers the number and the flow is live, the flow runs: menus, questions, transfers, voicemail. See [Voice flows](doc:admin/voice-bots#voice-flows).
3. Otherwise the **voice bot** greets the caller and holds the conversation.
4. With no bot, or with the bot switched off, the caller hears *Sorry, we can not take your call right now. Please call again later. Goodbye.* and the call ends.

A number is answered by a voice bot **or** a voice flow, never both. Choosing one removes the other.

### On an Exotel number

When someone calls an Exotel number, Exotel asks OmniConnect whom to ring and rings those phones **in order**:

- the numbers in **Phone numbers to ring**;
- then each teammate in **Teammates to ring**, on the phone number in their own profile (**Settings → Profile → Phone**). Inactive members and members without a phone number are skipped.

Each phone rings for up to 30 seconds, and a call can last up to one hour. With **Only during working hours** switched on, nobody is rung outside the hours set in **Settings → Business hours**, and Exotel goes on as if nobody answered.

The teammates on the ring list (or everyone, when the list names no teammate) get an **Incoming phone call** notification: *Ana is calling Sales line*. Callers who are not yet contacts are added as contacts.

## Call from your phone (Exotel click-to-call)

With an Exotel number connected, teammates can call a customer from their own phone:

:::steps
### Add your phone number
Put your own mobile or desk number in **Settings → Profile → Phone**. Exotel rings this number first.

### Start the call
Click **Call from your phone** on **Calls → Phone calls**, the phone icon in a chat header in the [Team Inbox](doc:admin/team-inbox), or **Call** in a contact's panel.

### Choose the number
With more than one Exotel number, pick it in **Call from**. When you start from the Phone calls page, type the **Number to call**, for example `+919812345678`.

### Pick up
Click **Call**. Exotel rings your phone first. When you pick up, it calls the customer and shows your ExoPhone as the caller ID.
:::

Who can call from an Exotel number: **Owner**, **Administrator**, **Operator**, **Automation manager** and **Broadcast manager**. From a chat, only teammates who may open that chat can call. Blocked contacts cannot be called.

Messages you may see:

| Message | What to do |
|---|---|
| *Add your own phone number in your profile first…* | Add your number in **Settings → Profile** |
| *This contact has no phone number that can be called.* | The contact's number is missing or not valid |
| *This contact is blocked.* | Unblock the contact first |
| *Calling your own phone first works with Exotel numbers. Twilio numbers call through voice bots.* | Choose an Exotel number |

## The phone call log

**Calls → Phone calls** lists every call on your Twilio and Exotel numbers, newest first. It refreshes by itself while a call is going on.

![Phone calls](/docs/omniconnect/images/platform-phone.webp "Calls → Phone calls: the log of phone calls, with search, filters and export")

| Column | Contents |
|---|---|
| **Caller** | Contact name and number, an icon for incoming or outgoing, and a **Test** badge for a voice bot's test call |
| **Status** | See the table below |
| **Voice bot or teammate** | The voice bot that talked, or the teammate of an Exotel call |
| **Length** | Talk time |
| **When** | Start date and time |

Find calls with **Search by name or number**, **All calls** / **Incoming** / **Outgoing**, and the status filter. **Export** downloads the list as a CSV file (`phone-calls.csv`, at most 10,000 calls) with the same filters.

| Status | Meaning |
|---|---|
| `calling` | Ringing or being placed |
| `in_progress` | Going on |
| `completed` | Connected and finished |
| `voicemail` | An answering machine picked up (voice campaigns) |
| `no_answer` | Nobody answered |
| `busy` | The line was busy |
| `failed` | The call could not be placed or connected |

:::note Masked numbers
When phone-number masking applies to your role, numbers are shown masked here, in live calls, in exports and in voice campaign results.
:::

### Call details

Click a row to open the call. You see:

- **Direction**, **Status**, the **Voice flow**, **Voice bot** or **Teammate**, the **Voice campaign**, **Your number**, **Started**, **Length** and **How it ended**;
- an error message when the call failed;
- **Recording** and **Voicemail** players, when there is one;
- **Path through the voice flow**: each step the caller went through, the keys pressed and the words heard;
- **What was said**: the conversation between the caller and the voice bot, as a chat.

| How it ended | Meaning |
|---|---|
| *They said goodbye* | The conversation finished normally |
| *Nobody spoke any more* | The caller stayed silent twice |
| *The longest call time was reached* | The bot's **Longest call** limit |
| *Connected with a colleague* | The call was transferred to a person |
| *Nobody was free to take over* | The transfer was not answered |
| *Asked not to be called again* | The caller opted out of campaigns |
| *The bot couldn't answer* | The AI service failed or AI replies were used up, and there is no transfer number |
| *Ended from the live calls page* | A teammate ended it |
| *The voice flow went round in circles* | The voice flow passed too many steps |

Notifications such as **New voicemail** link straight to the call's details.

### Recordings and voicemails

| | Twilio | Exotel |
|---|---|---|
| **What is recorded** | The whole call, both sides, from the moment it is answered | The connected call, both sides |
| **Where it is kept** | In your Twilio account | In your Exotel account |
| **Play and download** | In call details: **Play recording**, **Download** (MP3) | Same |
| **Delete** (owners and administrators) | Deleted here and in your Twilio account | Removed from OmniConnect only; delete it in the Exotel dashboard if needed |

The audio passes through your OmniConnect server. Twilio and Exotel addresses and keys are never shown in the browser. Members who can open the call log can play recordings.

A **voicemail** is a message a caller leaves in a voice flow's **Record voicemail** step. It has its own player, download and delete buttons.

:::warning Tell callers about recordings
In many places you must tell callers that calls are recorded, for example in the voice bot's first sentence or in a **Say** step of the voice flow.
:::

## Live calls

**Calls → Live calls** shows the phone calls going on right now on all numbers, oldest first. It refreshes every 3 seconds, and the length counts up every second.

| Column | Contents |
|---|---|
| **Caller** | Contact or number, incoming or outgoing |
| **Your number** | The number's name |
| **Voice bot or teammate** | Who is on the call |
| **Status** | `calling` or `in_progress` |
| **Length** | Talk time, or *Ringing* |

Owners and administrators can **End call** on Twilio calls: the call is hung up for the caller and the bot right away. Exotel calls show *Hang up on the phone*. Calls without a report from the provider for more than 3 hours are no longer shown as live.

## Related

:::cards
- [Voice Bots & Voice Campaigns](doc:admin/voice-bots) Bots that answer and make calls, voice flows and campaigns.
- [Twilio & Exotel](doc:providers/twilio-exotel) Accounts, keys, webhooks and costs.
- [WhatsApp Calling](doc:admin/calling) Calls inside WhatsApp, answered in the browser.
- [Billing, Plans & Limits](doc:admin/billing) Phone numbers, call minutes and recordings per plan.
:::
