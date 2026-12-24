---
title: Twilio & Exotel (Phone Calls)
description: Set up Twilio and Exotel accounts for phone calls in OmniConnect: keys, numbers, the webhook addresses OmniConnect uses, the Exotel App Bazaar flow, troubleshooting and costs.
---

OmniConnect places and receives **ordinary phone calls** through the workspace's own **Twilio** or **Exotel** account. Each workspace enters its own keys in the Customer Platform, so the server needs **no Twilio or Exotel keys in `.env`**. The day-to-day screens are in [Phone Calls & Numbers](doc:admin/phone-calls) and [Voice Bots & Voice Campaigns](doc:admin/voice-bots).

| | Twilio | Exotel |
|---|---|---|
| **Best for** | AI voice bots, voice flows (IVR menus) and voice campaigns | Indian ExoPhones that ring your team's own phones |
| **Incoming calls** | Answered by a voice bot or a voice flow | Ring a list of numbers and teammates |
| **Outgoing calls** | Voice bot test calls and voice campaigns | Click-to-call: Exotel rings the teammate, then the customer |
| **Setup in the provider** | None: OmniConnect sets the number's addresses itself | One App Bazaar flow per number |
| **Recordings** | Kept in your Twilio account; deleting in OmniConnect deletes them at Twilio | Kept in your Exotel account; deleting in OmniConnect only removes them from OmniConnect |

:::note Not WhatsApp calling
WhatsApp calls need no Twilio or Exotel account: Meta carries them and agents talk in the browser. See [WhatsApp Business Calling](doc:providers/calling). Twilio and Exotel are only for calls on the normal phone network.
:::

## Before you start

| Requirement | Why |
|---|---|
| `APP_URL` is the public **https** address of the API, for example `https://api.your-domain.com` | Every address Twilio and Exotel call is built from it. Twilio's signature check also uses it, so it must be the exact address Twilio reaches |
| The API is reachable from the internet | Twilio and Exotel call your server during every call. A server on `localhost` cannot receive calls; use a tunnel for local tests |
| Queue worker and scheduler running | Voice campaigns are started every minute by `voice:run-campaigns`, and their calls are placed by the queue. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) |
| An AI provider | Voice bots need an AI provider set for voice bots. See [AI Providers](doc:providers/ai) |
| A plan with phone calls | Connecting numbers needs the **Phone calls and voice bots** feature. See [Plan limits](doc:admin/phone-calls#plan-limits) |

Only owners and administrators can connect numbers. Keys are stored encrypted and never sent back to the browser.

## Twilio

### 1. Get a Twilio number

:::steps
### Create a Twilio account
Sign up at [twilio.com](https://www.twilio.com) and add credit.

### Buy a number with voice
In the Twilio console, buy a phone number that has the **Voice** capability. Some countries need documents (a regulatory bundle) before Twilio gives you a number; that happens at Twilio.

### Copy the keys
On the first page of the Twilio console, copy the **Account SID** (starts with `AC`, 34 characters) and the **Auth token**.
:::

:::tip Twilio trial accounts
A Twilio trial account has restrictions, such as calling only numbers you verified at Twilio. Upgrade the account before you run voice campaigns.
:::

### 2. Connect it in OmniConnect

In **Calls → Phone numbers**, click **Connect a number → Twilio number**, paste the **Account SID** and **Auth token**, type the number with its country code (`+14155550123`), choose **Who answers** and click **Connect**. See [A Twilio number](doc:admin/phone-calls#a-twilio-number).

OmniConnect then checks the number with Twilio and changes two settings on it:

| Twilio setting | Set to |
|---|---|
| **A call comes in** (Voice URL, `POST`) | `https://api.your-domain.com/api/v1/webhooks/phone/{number-id}/answer` |
| **Call status changes** (status callback, `POST`) | `https://api.your-domain.com/api/v1/webhooks/phone/{number-id}/status` |

`{number-id}` is the ID OmniConnect gives the number. You do not need to paste anything into Twilio. The previous settings are saved and put back when you disconnect the number in OmniConnect.

During a call, Twilio also calls per-call addresses under `/api/v1/webhooks/phone/{number-id}/calls/{call-id}/…` (start, turn, transfer, status, recording, voice flow and voicemail), and fetches audio files of voice flows from a short-lived signed address.

### Security

Every request from Twilio carries an `X-Twilio-Signature`, which OmniConnect checks with the number's **Auth token** and the full address. Requests with a wrong signature get `401 Invalid signature.`

:::warning After changing the auth token
If you change the Auth token in Twilio, connect the number again in OmniConnect with the new token. Until then, every call is refused with a signature error, and recordings cannot be played or deleted.
:::

### SMS on the same number

The **SMS** channel is connected separately in **Settings → Channels**, with the same kind of keys. It only changes the number's SMS address, so one Twilio number can take both SMS and calls.

## Exotel

Exotel is a cloud telephony provider in India and South-East Asia. Exotel cannot run OmniConnect's call steps (no live AI voice), so an Exotel number does three things: **click-to-call**, **incoming calls that ring your team**, and **call reports with recordings**. Voice bots, voice flows and voice campaigns are refused on Exotel numbers.

### 1. Get the Exotel details

:::steps
### Open your Exotel account
Your Exotel account, its activation and the ExoPhones it gets are handled by Exotel.

### Copy the API keys
In the Exotel dashboard open **Settings → API settings** and copy the **API key**, the **API token** and the **Account SID**.

### Note the region
Exotel accounts live in one of two regions: **Singapore** (`api.exotel.com`) or **Mumbai** (`api.in.exotel.com`). Pick the one your account uses.

### Choose the ExoPhone
Note the ExoPhone (your Exotel virtual number), for example `+918047112345`. Numbers typed without a country code are read as Indian numbers.
:::

### 2. Connect it in OmniConnect

In **Calls → Phone numbers**, click **Connect a number → Exotel number**, fill in the keys, the **Region** and the **ExoPhone**, choose who is rung and click **Connect**. OmniConnect checks the keys with Exotel and that the ExoPhone belongs to this account. See [An Exotel number](doc:admin/phone-calls#an-exotel-number).

### 3. Incoming calls: App Bazaar flow

Incoming calls need a flow in Exotel's **App Bazaar**. After connecting, OmniConnect shows the window **Set up incoming calls in Exotel** with two addresses (open it again later from **⋯ → Exotel setup**):

| Address | Where it goes | Looks like |
|---|---|---|
| **Call details address** | Passthru applet | `https://api.your-domain.com/api/v1/webhooks/exotel/{number-id}/{secret}/passthru` |
| **Ring list address** | Connect applet (numbers from a URL) | `https://api.your-domain.com/api/v1/webhooks/exotel/{number-id}/{secret}/connect` |

:::steps
### Create a flow
In the Exotel dashboard, open **App Bazaar** and create a new flow.

### Passthru applet
Add a **Passthru** applet and paste the **call details address**. Make it async so callers don't wait.

### Connect applet
Add a **Connect** applet after it. Set it to take the numbers to dial from a URL and paste the **ring list address**. Recording follows the **Record calls on this number** setting in OmniConnect.

### After the call
After the Connect applet, on the branch for when the call ends and the branch for when nobody answers, add a **Passthru** applet with the call details address again, then a **Hangup** applet.

### Link the ExoPhone
Save the flow, then link this ExoPhone to it on the **ExoPhones** page of the Exotel dashboard.
:::

How it works: the first Passthru logs the incoming call and notifies the team. The Connect applet asks OmniConnect whom to ring and gets up to 10 numbers, each rung for up to 30 seconds, with a one-hour call limit. When nobody should be rung (empty list, or outside working hours with **Only during working hours**), OmniConnect answers `404` and Exotel goes on as if nobody answered. The second Passthru brings the result, the length and the recording.

:::danger Keep these addresses private
Exotel does not sign its requests. The secret part of each address (48 characters) is the key: anyone with it can send call details for this number. OmniConnect also checks the account SID and the called number when Exotel sends them. Connecting the same number again keeps the same addresses.
:::

### Click-to-call

Click-to-call needs no extra Exotel setup. When a teammate clicks **Call from your phone**, OmniConnect asks Exotel to ring the teammate's own number (from **Settings → Profile → Phone**) and then the customer, showing the ExoPhone. Exotel reports the answer and the end to `…/webhooks/exotel/{number-id}/{secret}/status` by itself.

### Recordings at Exotel

With recording on, Exotel records both sides. OmniConnect plays recordings by fetching them from Exotel (with the number's keys) or from Exotel's storage, and passes the audio on. Exotel has no way to delete a recording from outside, so **Delete recording** in OmniConnect only removes it from OmniConnect.

### SMS through Exotel

An Exotel SMS channel is connected separately in **Settings → Channels**. SMS to Indian numbers needs a DLT entity ID and approved DLT templates; calls do not.

## Troubleshooting

| Problem | What to check |
|---|---|
| *The number … is not in this Twilio account.* | The Account SID and the number belong to different Twilio accounts or subaccounts |
| *The number … can't make or take calls.* | Buy a number with the **Voice** capability |
| *This number is already connected to another workspace.* | Disconnect it in the other workspace first |
| Calls to a Twilio number are not answered by the bot | The number shows **not answering**: choose a voice bot or flow and switch it on. Check that `APP_URL` is the public https address and the API is reachable |
| Twilio's debugger shows `401` from your server | The signature check failed: `APP_URL` differs from the address Twilio calls (for example `http` instead of `https`), or the Auth token changed |
| *Exotel doesn't accept this API key and API token…* | Copy the keys again from **Settings → API settings** and check the region |
| *The number … is not an ExoPhone of this Exotel account.* | Check the ExoPhone, the Account SID and the region |
| Exotel calls are not logged | The App Bazaar flow is missing, not linked to the ExoPhone, or uses old addresses |
| Nobody's phone rings on an Exotel number | Add numbers or teammates (with a phone in their profile), and check **Only during working hours** |
| *Add your own phone number in your profile first…* | The teammate needs a phone number in **Settings → Profile** |
| A voice campaign paused with *Twilio refused several calls in a row* | Check the Twilio balance, the keys and the number's calling permissions for those countries |

## Costs

OmniConnect does not charge for calls. Your provider does:

| Provider | What it bills |
|---|---|
| **Twilio** | Every call minute in and out, phone number rent, and voice extras such as speech recognition, neural voices, answering-machine detection, transfers (the colleague's part of the call is a second call) and recordings. See Twilio's pricing page |
| **Exotel** | Its plan, ExoPhone rent, call minutes (click-to-call rings two phones: the teammate and the customer) and recordings. See your Exotel plan |
| **AI provider** | Every answer of a voice bot. It also counts as one AI reply of the workspace's plan unless the workspace uses its own AI key |

OmniConnect counts call minutes per month (each call rounded up to the minute) so the workspace can see its use and the plan can limit it. See [Call minutes](doc:admin/phone-calls#call-minutes) and [Third-Party Service Costs](doc:admin/third-party-costs).

## Related

:::cards
- [Phone Calls & Numbers](doc:admin/phone-calls) Connect numbers and read the call log.
- [Voice Bots & Voice Campaigns](doc:admin/voice-bots) Bots, voice flows and campaigns on Twilio numbers.
- [WhatsApp Business Calling](doc:providers/calling) Calls inside WhatsApp, without a telephony provider.
- [AI Providers](doc:providers/ai) The AI behind voice bots.
:::
