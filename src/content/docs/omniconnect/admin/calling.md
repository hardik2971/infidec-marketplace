---
title: WhatsApp Calling
description: Answer and place WhatsApp voice calls in the browser: calling settings, readiness checks, the call overlay, call permission requests, the call log and microphone tips.
---

OmniConnect supports **WhatsApp Business Calling**: customers can call your business number from WhatsApp, and your team answers in the browser with a headset; agents can also call customers. The audio runs over WebRTC directly in the Customer Platform, so no phone or extra app is needed.

The **Calls** page (`/calling`, sidebar **Conversations → Calls**) holds the call log, the readiness check and the calling settings. Calls can be made and answered by the **Owner**, **Administrator** and **Operator** roles; calling settings can be saved by owners and administrators only.

Meta-side setup (enabling calling on the number, the `calls` webhook field, messaging tier requirements) is covered in [WhatsApp Business Calling](doc:providers/calling).

![WhatsApp calls](/docs/omniconnect/images/platform-calling.webp "The Calls page: call log, readiness checks and calling settings")

## Set up calling

:::steps
### Connect your number
Calling uses the WhatsApp number connected in [WhatsApp Channel](doc:admin/channel).

### Prepare Meta
Follow [WhatsApp Business Calling](doc:providers/calling) to enable calling for the number and subscribe the app to the `calls` webhook field.

### Turn calling on in OmniConnect
On **Calls**, in the **Calling settings** card, switch on **Accept WhatsApp calls** and save. The setting is pushed to the number's calling settings at Meta.

### Check readiness
The **Calling readiness** card should show a **ready** badge with every check ticked.

### Test from a browser with a microphone
Open the platform over `https://`, allow the microphone when the browser asks, and place or receive a test call.
:::

## Calling readiness

*What WhatsApp needs before customers can call you and you can call them.*

| Check | What fixes it |
|---|---|
| **WhatsApp number connected** | *Connect your WhatsApp Business Account first.* |
| **Calling enabled on the number** | *Turn calling on in calling settings.* |
| **Messaging limit tier allows calling** | *Meta requires at least the 1K messaging limit tier for calling.* |

Under the checks, **Your permissions** shows badges for what your role can do: **Can view calls**, **Can make calls**, **Can answer calls** and **Can manage settings**.

## Calling settings

| Setting | Options | What it does |
|---|---|---|
| **Accept WhatsApp calls** | On / off | Enables or disables calling on the WhatsApp number |
| **Call button in chats** | **Show** / **Hide** | Whether customers see the call icon in your WhatsApp chat |
| **Ask customers for call-back permission** | **Yes** / **No** | Lets WhatsApp ask customers who call you whether you may call them back |

## Incoming calls

When a customer calls, the call rings for every **available** owner, administrator and operator: active members of the workspace with one of those roles who have not switched off **Available to take calls** in [Notification Settings](doc:admin/notification-settings#whatsapp-calls). Each of them gets:

- the **call overlay**: a floating card *Incoming WhatsApp call* with the caller's name, a ringing animation, **Decline** and **Accept**;
- a notification *Incoming WhatsApp call* in the [notification centre](doc:admin/notifications) (and as a browser push when enabled);
- a live banner at the top of the **Calls** page with **Answer** and **Decline**.

:::steps
### Accept
Click **Accept** (or **Answer** on the Calls page). The browser asks for the microphone the first time. The call connects and a timer starts.

### Talk
The overlay offers **Mute** / **Unmute**, **Hold** (*pauses audio both ways*; WhatsApp has no hold action, so OmniConnect mutes your microphone and the speaker locally) and **Hang up**.

### End
Click **Hang up**. The overlay briefly shows the result (**Call ended**, **Not answered**, **Declined** or **Call failed**); dismiss it with ×.
:::

While a call waits, the browser plays a ringtone unless you turned off **Ringtone for incoming calls** in the same settings card; the call card appears either way. Members who switched off **Available to take calls** are not rung, and the call still reaches their available teammates.

When one agent answers, the others see a message such as *Priya answered the call from Ana* and their overlay closes. If a second call rings while you are on a call, it appears in a smaller **Also calling** card with its own **Decline** and **Accept**.

:::warning Keep the tab open
The browser tab owns the audio. Closing or reloading it during a call ends your side of the call, and the platform warns you before you leave.
:::

## Outgoing calls

You can call a customer in two ways:

- From a conversation in the [Team Inbox](doc:admin/team-inbox): **⋮ → Call on WhatsApp**.
- From **Calls → Start a call**: enter a **Phone number** (for example `+15550102030`) **or contact ID** and click **Call**.

The overlay shows *Starting call…*, then *Calling…* / *Ringing…* until the customer answers. **Cancel** stops a call that has not been answered yet. Only one call at a time per browser: *Finish the current call first.*

### Call permission (Meta rule)

:::note WhatsApp's permission rule
A business may call a customer only after the customer has **allowed calls** from that business. If permission is missing, OmniConnect does not dial: it sends the customer an interactive **call-permission request** in the chat instead and shows *Call permission requested*. When the customer accepts, you see *The customer allowed calls. You can call them now.* Call again at that point.
:::

WhatsApp delivers the permission request only **inside the 24-hour customer service window**. If the customer has not written in the last 24 hours, you get: *This contact hasn't messaged you in the last 24 hours, so WhatsApp won't deliver a call-permission request. Ask them to send you a message first, then call again.*

Other messages you may see when placing a call:

| Message | Meaning |
|---|---|
| *WhatsApp calling is not enabled for this phone number…* | Turn on **Accept WhatsApp calls** and check Meta's setup |
| *This contact can't receive WhatsApp calls…* | The number is not on WhatsApp or the app does not support calling |
| *You've already asked this contact for call permission recently…* | WhatsApp allows only a couple of requests per contact; the limit resets once a call connects |
| *You've hit WhatsApp's limit on connected calls with this contact for the last 24 hours…* | Message the customer instead for now |
| *Outbound calling isn't active for this number yet…* | Meta enables business-initiated calls once the number's messaging limit is high enough; customers can still call you |
| *Calling isn't fully configured for this number on Meta's side…* | The `calls` webhook prerequisites are missing; see [WhatsApp Business Calling](doc:providers/calling) |

## The call log

The table lists every call, newest first, with live updates.

| Column | Contents |
|---|---|
| **Contact** | Name and number, with an icon for incoming or outgoing |
| **Status** | Ringing, Answered, Ended, Missed, Rejected or Failed |
| **Agent** | The team member on the call |
| **Length** | Talk time |
| **When** | Start date and time |

Filter with **All calls** / **Incoming** / **Outgoing** and the status selector (**Answered**, **Ended**, **Missed**, **Rejected**, **Failed**, **Ringing**). **Search by contact** finds calls by the contact's name or number. Calls still in progress have an **End** button, which also ends calls left open by another tab or agent.

| Status | Meaning |
|---|---|
| `ringing` | The call is ringing |
| `answered` | In progress |
| `ended` | Connected and finished normally |
| `missed` | Not answered (including an outgoing call cancelled before the customer picked up) |
| `rejected` | Declined |
| `failed` | Could not be connected |

Call volumes, answer rates and durations per agent are in **Analytics → WhatsApp calls** ([Analytics & Reports](doc:admin/analytics)).

## Microphone and browser

| Message | What to do |
|---|---|
| **Microphone blocked** | Allow microphone access for the site in the browser's address bar, then try again. While a call is still ringing you can fix the permission and click **Accept** again. |
| **No microphone found** | Connect a microphone or headset |
| **Calls need a secure connection** | Open the platform over `https://` (browsers only allow the microphone on secure pages or `localhost`) |
| **Microphone is busy** | Close the other app that is using the microphone |
| **Audio connection failed** | The audio path could not be established; check the network or firewall and call again |

Use a recent Chrome, Edge, Firefox or Safari with a headset for the best audio.

## Related

:::cards
- [WhatsApp Business Calling](doc:providers/calling) Enable calling for the number at Meta.
- [Team Inbox](doc:admin/team-inbox) Start calls from a conversation.
- [Notification Settings](doc:admin/notification-settings) Availability for calls and the ringtone.
- [Notifications](doc:admin/notifications) Incoming call and missed call alerts.
- [Analytics & Reports](doc:admin/analytics) Call analytics.
:::
