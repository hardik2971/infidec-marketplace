---
title: Voice Bots & Voice Campaigns
description: Build AI voice bots that answer and make phone calls on Twilio numbers, design voice flows with keypad menus, transfers and voicemail, and run voice campaigns that call a list of contacts.
---

A **voice bot** is an AI assistant that talks on the phone. It answers calls to your Twilio numbers, and it makes calls for **voice campaigns**. It hears the caller through speech recognition, writes an answer with your AI provider and speaks it with a natural voice. Every call is written out in the [phone call log](doc:admin/phone-calls#the-phone-call-log).

A **voice flow** is the step-by-step alternative: a phone menu built on a canvas, with *press 1 for sales*, questions, transfers, business hours and voicemail. A voice flow can hand the call to a voice bot.

:::note Twilio numbers only
Voice bots, voice flows and voice campaigns work only with **Twilio** numbers. Exotel numbers ring your team's phones instead; see [Phone Calls & Numbers](doc:admin/phone-calls). Voice bots never take **WhatsApp** calls: those are answered by agents in the browser ([WhatsApp Calling](doc:admin/calling)).
:::

| Page | Address | Who can open it |
|---|---|---|
| **Calls → Voice bots** | `/calling/voice-bots` | Owner, Administrator, Automation manager |
| **Calls → Voice campaigns** | `/calling/voice-campaigns` | Owner, Administrator, Broadcast manager |
| **Automations → Chatbots** (voice flows) | `/automations/chatbots` | Owner, Administrator, Automation manager |

Phone calls must be in the workspace's plan, and a voice bot needs a working AI provider. See [Plan limits](doc:admin/phone-calls#plan-limits) and [Costs](#costs).

## Voice bots

![Voice bots](/docs/omniconnect/images/platform-voice-bots.webp "Calls → Voice bots: each bot, its voice and language, the numbers it answers and its calls")

### Create a voice bot

:::steps
### Open Voice bots
Go to **Calls → Voice bots** and click **New voice bot**.

### Name and voice
Give it a **Name** (unique in the workspace) and choose the **Voice and language**. The language of the voice is also the language the bot listens for.

### First sentence
Write the **First sentence** (up to 500 characters). The bot says it when it answers an incoming call. Say that it is an automated assistant: many countries require it. You can use contact fields such as `{{contact.first_name}}`.

### What should it do?
Describe the job in **What should it do?** (up to 4,000 characters), like a note for a new colleague. For example: *Answer questions about our opening hours and prices. Offer to book a visit.*

### Knowledge and transfers
Optionally pick an AI chatbot in **Knowledge from**: the bot then answers from that chatbot's [knowledge base](doc:admin/knowledge-base). Add a number in **Connect people with**, for example `+14155550123`, to let callers reach a person.

### Style and length
Choose the **Creativity** and the **Longest call, in minutes** (1 to 15, default 5). Leave **Switched on** on, then save.
:::

| Field | What it does |
|---|---|
| **Voice and language** | The voice the bot speaks with, and its language |
| **First sentence** | The greeting of incoming calls. A voice campaign has its own first sentence |
| **What should it do?** | The bot's instructions. It keeps answers short by itself |
| **Knowledge from** | Uses the knowledge base of this AI chatbot for facts about your business |
| **Connect people with** | The number called when someone asks for a person. Without it, the bot says nobody is free on this line |
| **Creativity** | **Precise** (keeps to the same wording), **Balanced** or **Creative** (varies the wording more). Some AI models ignore it |
| **Longest call, in minutes** | After this time the bot says goodbye at the next turn |
| **Switched on** | A switched-off bot does not answer; callers hear that you can't take the call |

### Voices

| Voice | Language |
|---|---|
| Kajal (female), Arjun (male) | English (India) |
| Asha (female), Rohan (male) | Hindi |
| Joanna (female), Matthew (male) | English (United States) |
| Amy (female), Brian (male) | English (United Kingdom) |
| Lucia (female), Sergio (male) | Spanish (Spain) |
| Mia (female), Andres (male) | Spanish (Mexico) |

The bot's fixed sentences (*Sorry, I did not hear you…*, *One moment, I am connecting you with a colleague.*, goodbyes) are built in for English, Hindi and Spanish. The AI answers in the bot's language unless the caller clearly speaks another one.

### Put the bot on a number

An owner or administrator chooses the bot in **Who answers** on **Calls → Phone numbers** ([Connect a number](doc:admin/phone-calls#connect-a-number)). The **Answers on** column of the voice bots table shows the numbers each bot answers.

### Try it on your phone

Open a bot's **⋯** menu and click **Try it on your phone**. Enter **Your phone number** with its country code and pick **Call from**, then click **Call me**. The bot calls you right away, and the call opens so you can follow what is said. Test calls are marked **Test** in the call log, and Twilio charges them like any other call.

This needs a connected Twilio number. A bot that is used by a voice campaign that is still scheduled, running or paused cannot be deleted: cancel the campaign first.

### How a voice bot call works

1. The bot says its first sentence, then listens for speech or a key.
2. What the caller says is written down. The AI gets the bot's instructions, the campaign goal (on campaign calls), the contact's name, the conversation so far and matching facts from the knowledge base, and writes a short spoken answer.
3. This repeats until the conversation ends.

| What happens | What the bot does |
|---|---|
| The caller says nothing, twice | Says goodbye and ends the call |
| The caller presses **0**, or asks for a person | Transfers to **Connect people with** (rings 25 seconds). Without a transfer number, it says nobody is free and goes on |
| The transfer is not answered | *Sorry, nobody is free right now…* and the call ends |
| The caller asks not to be called again | Confirms, ends the call and switches off campaigns for that contact |
| The conversation is finished | Says goodbye and hangs up |
| The AI service fails twice, or AI replies are used up | Transfers to a person if there is a transfer number, otherwise apologises and ends the call |
| The **Longest call** time has passed | Says goodbye |

The bot is told never to guess facts that are not in the knowledge base, never to promise anything, and never to ask for card numbers, passwords or one-time codes. It cannot make bookings, take payments or change orders, and says so when asked. If asked, it says it is an automated assistant.

## Voice flows

A voice flow answers calls step by step, like a phone menu. It is built in the same canvas as chatbots.

### Create a voice flow

:::steps
### New flow
Go to **Automations → Chatbots**, click **New chatbot** and set **Answers** to **Phone calls (voice flow)**. Give it a **Name**, for example *Main phone menu*, and click **Create and open builder**.

### Choose the numbers and the voice
Open the flow's settings (**Voice flow settings**). In **Answers calls to**, tick the Twilio numbers this flow answers (administrators only). A number answered by this flow stops using its voice bot. Pick the flow's **Voice**; each step can use another one.

### Add the steps
Add steps from the palette and connect their paths on the canvas.

### Go live
The flow is created as a draft and answers no calls yet. Switch it live in the builder, as for a chatbot; steps that still need settings are highlighted first.
:::

You can also choose a voice flow in **Who answers** on **Calls → Phone numbers**, where flows are shown as *Name (voice flow)*.

### Voice flow steps

| Step | What it does | Paths |
|---|---|---|
| **Say** | Reads words aloud. Use `{{variable}}` for saved answers and contact details | Next |
| **Play audio** | Plays an MP3 or WAV file, up to 15 MB | Next |
| **Keypad menu** | *Press 1 for…*: up to 12 keys (0–9, `*`, `#`), each with its own path | One per key, **Wrong key**, **No key pressed** |
| **Collect digits** | Saves keys the caller types (up to 20, ending with `#` or `*`) in a variable | **Keys entered**, **Nothing entered** |
| **Speech question** | Asks a question and saves the spoken answer in a variable | **Answered**, **No answer** |
| **Business hours** | Follows the open or closed path by **Settings → Business hours**. Without business hours switched on, you count as open | **Open**, **Closed** |
| **Transfer to number** | Connects the caller with a person. Choose the caller ID shown (**Your phone number** or **The caller's number**) and how long it rings (5–60 seconds, default 25) | **Nobody answers** |
| **Record voicemail** | The caller leaves a message (5–600 seconds, default 120), with an optional beep | Next |
| **Connect to voice bot** | A voice bot greets the caller and holds the rest of the call. The flow ends here | None |
| **Hang up** | Says optional last words and ends the call | None |
| **Condition**, **Update attribute** | The same logic steps as in chatbots | As in chatbots |

For the steps that listen (keypad menu, digits, speech), set how long to **Wait** (1–30 seconds), how often to **Ask again** (0–5 times) and the sentences for **When nothing comes in** and **After a wrong key**. When the caller still does not answer, the call follows the other path, or ends with a goodbye if that path is not connected.

### Voicemails and the call path

- A voicemail is saved with the call (the audio stays in your Twilio account). Owners and administrators get a **New voicemail** notification that opens the call. See [Recordings and voicemails](doc:admin/phone-calls#recordings-and-voicemails).
- The call details show the **Path through the voice flow** with the keys pressed and the words heard.
- A call that passes more than 150 steps ends as *The voice flow went round in circles*.

## Voice campaigns

A voice campaign lets a voice bot call many contacts, one after the other, for example to confirm appointments. It says your first sentence, talks with each person towards your goal and writes down what they say.

![Voice campaigns](/docs/omniconnect/images/platform-voice-campaigns.webp "Calls → Voice campaigns: each campaign, its progress and its answered calls")

:::danger Consent first
Only call people who agreed to automated calls from you. Calling without consent is against the law in many countries, and Twilio can close your account for it. OmniConnect asks you to confirm this for every campaign.
:::

### Create a voice campaign

:::steps
### Start
Go to **Calls → Voice campaigns** and click **New voice campaign**. You need at least one voice bot that is switched on and a connected Twilio number.

### The call
Fill in the **Campaign name** (only you see it), the **Voice bot**, **Call from** (the Twilio number), the **First sentence** (say who is calling and that it is automated; `{{contact.first_name}}` becomes the first name), an optional **Goal** (what the bot should find out or arrange) and an optional **Text for voicemail**.

### Who to call
Pick the **Audience**: **A segment**, **Contacts with tags**, **Hand-picked contacts** or **Everyone who allows campaigns**. People who switched off campaigns are never called.

### When to call
Choose the **Days**, the hours (**From** and **Until**, between 08:00 and 21:00 in the workspace's time zone), an optional **Start** date and time, **Calls a minute** (1–30, default 5), **Tries for each person** (1–3, default 2) and **Minutes until the next try** (15–1,440, default 60).

### Confirm consent
Tick **These people agreed to automated calls from us**.

### Start
Click **Start calling**, or **Schedule campaign** when you set a start time. Without a start time, the first calls start within a minute.
:::

The first sentence is shown as *Sounds like: …* with sample values, so you can check the contact fields. A field that does not exist is refused.

### How a campaign dials

The server's scheduler runs the command `voice:run-campaigns` **every minute** (see [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)). Each run:

1. **Starts** campaigns whose start time has come. The list of people is fixed at that moment from the audience: only contacts who allow campaigns.
2. **Checks** the campaign can go on (see *Automatic pauses* below).
3. Inside the calling days and hours, **places the next calls**: up to **Calls a minute**, spread evenly over the minute. People with fewer tries go first. Each call is placed by the queue worker.
4. **Finishes** the campaign when nobody is waiting or being called.

Each person is called on the phone number saved on the contact. Twilio rings for 25 seconds and detects answering machines:

- When a **person** answers, the bot says the campaign's first sentence and talks towards the **Goal**.
- When an **answering machine** answers and you wrote a **Text for voicemail**, the bot waits for the beep and speaks it. Without that text it hangs up. The result is **Voicemail** either way.
- **No answer** and **busy** are tried again after **Minutes until the next try**, until **Tries for each person** is reached.
- Just before each call the contact is checked again: someone who switched off campaigns or was blocked meanwhile is **skipped**.
- A person who asks on the call not to be called again is opted out of all campaigns.

The bot's **Longest call** applies to campaign calls too.

### Follow the results

Click a campaign to open its page.

| Part | Contents |
|---|---|
| Tiles | **People**, **Calls finished**, **Answered**, **Voicemail** |
| **From list to answer** | People → Called → Calls finished → Answered |
| **How the calls ended** | Answered, voicemail, no answer, busy and failed |
| People table | Each **Contact**, its **Result**, **Tries** and **Next try**, with a **Result** filter |
| **How it calls** | Bot, number, hours and time zone, days, speed, tries, start and end, and the texts |

| Result | Meaning |
|---|---|
| `waiting` | Not called yet, or waiting for the next try |
| `calling` | Being called now |
| `answered` | A person answered |
| `voicemail` | An answering machine answered |
| `no_answer` / `busy` | Not reached after all tries |
| `failed` | Twilio refused or lost the call |
| `skipped` | No longer accepts campaigns |

The calls themselves, with what was said, are in **Calls → Phone calls**. The campaign page and the list refresh by themselves while the campaign runs.

### Campaign statuses and actions

| Status | Meaning | Actions |
|---|---|---|
| `scheduled` | Waiting for its start time | **Pause**, **Stop campaign** |
| `running` | Calling | **Pause**, **Stop campaign** |
| `paused` | Stopped for now; calls already ringing go on | **Go on**, **Stop campaign** |
| `finished` | Everyone was called | **Delete** |
| `cancelled` | Stopped for good: nobody else is called | **Delete** |

**Duplicate** (on the page, or the copy icon in the list) opens a new campaign with the same settings and audience. Its start time is left empty, and the people are worked out again when it starts. **Delete** removes the campaign; its calls stay in the call log.

### Automatic pauses

A campaign pauses by itself, with the reason shown in red on its page, when:

- the phone number was disconnected or is not a Twilio number;
- the voice bot was switched off or deleted;
- AI answers are not available (the plan's AI replies are used up or the AI service is not set up);
- Twilio refused five calls in a row (for example changed keys or no credit).

Fix the cause and click **Go on**. A campaign whose audience has nobody to call finishes at once with *There was nobody to call*. A call Twilio never reports on is marked **failed** after 45 minutes.

## Costs

| What | Who charges |
|---|---|
| Call minutes, including test calls, answering-machine detection, speech recognition, voices, transfers and recordings | **Twilio**, at its own prices. Check Twilio's pricing for your countries |
| The bot's answers | Your **AI provider**. Each answer counts as one **AI reply** of the plan, unless the workspace uses its own AI key. The provider used for voice bots is set in AI providers |
| Call minutes in OmniConnect | Counted per plan; see [Call minutes](doc:admin/phone-calls#call-minutes) |

See [AI Providers](doc:providers/ai) and [Twilio & Exotel](doc:providers/twilio-exotel#costs).

## Related

:::cards
- [Phone Calls & Numbers](doc:admin/phone-calls) Numbers, the call log, recordings and live calls.
- [Twilio & Exotel](doc:providers/twilio-exotel) Provider setup and costs.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) The canvas that voice flows share.
- [Knowledge Base](doc:admin/knowledge-base) Facts the voice bot answers from.
- [Attributes & Segments](doc:admin/segments-attributes) Build the audience of a voice campaign.
:::
