---
title: WhatsApp Business Calling
description: Enable WhatsApp Business Calling on a connected number, understand call permissions and browser WebRTC audio, add a TURN relay, set up written-out calls and know Meta's calling limits.
---

**WhatsApp Business Calling** lets customers call your business number from WhatsApp, and lets your agents call customers back, with the audio running **in the agent's browser** (WebRTC). No phone, SIP trunk or extra telephony provider is involved: Meta carries the call and OmniConnect relays the call setup between Meta and the browser.

Ordinary phone calls on the normal phone network (AI voice bots, voice campaigns, click-to-call) are a separate feature that uses your own Twilio or Exotel account. See [Twilio & Exotel](doc:providers/twilio-exotel).

Owners and administrators turn calling on and choose its settings. Operators place and answer calls. Dashboard viewers can see the call log. The day-to-day screens are described in [WhatsApp Calling](doc:admin/calling); this page covers the provider side.

![Calls page](/docs/omniconnect/images/platform-calling.webp "Calls → WhatsApp calls: the call log, Calling readiness and Calling settings")

## Requirements

| Requirement | Why |
|---|---|
| A connected WhatsApp number | Calling runs on the same Cloud API number. See [Embedded Signup & Phone Numbers](doc:providers/embedded-signup) |
| The `calls` webhook field subscribed | Incoming calls, ringing, answer and hang-up arrive on it. See [WhatsApp Webhook](doc:providers/whatsapp-webhook) |
| Messaging limit tier above 250 | The readiness check fails on `TIER_50` and `TIER_250`. Meta enables business-initiated calls only on numbers with a higher limit |
| The Customer Platform on **HTTPS** | Browsers only give microphone access on secure origins (https or localhost). Otherwise the agent sees *Calls need a secure connection* |
| A microphone and a modern browser | Chrome, Edge, Firefox or Safari. Meta's calling uses the Opus codec, which every browser offers |
| Realtime (Reverb) running | The ringing call is pushed to agents instantly; the platform also polls as a fallback |

:::note Availability varies
Meta rolls WhatsApp Business Calling out by country and account. If enabling calling fails with a Meta error, check Meta's current calling availability for your business's and your customers' countries.
:::

## 1. Enable calling on the number

:::steps
### Open Calls
In the platform sidebar open **Conversations → Calls → WhatsApp calls**.

### Check readiness
The **Calling readiness** card lists three checks: **WhatsApp number connected**, **Calling enabled on the number** and **Messaging limit tier allows calling**, each with a hint when it fails.

### Turn calling on
In **Calling settings** switch on **Accept WhatsApp calls** and save. The API sends `calling.status = ENABLED` to Meta (`POST /{phone-number-id}/settings`) and stores the setting. Only owners and administrators can save these settings.

### Choose the options
Set **Call button in chats** to **Show** or **Hide** (Meta's `call_icon_visibility`: whether customers see the call icon in your chat), and **Ask customers for call-back permission** to **Yes** or **No** (Meta's `callback_permission_status`). Save again.
:::

The settings card reads the live values back from Meta, so it always shows what Meta has stored.

## 2. Incoming calls

When a customer taps the call icon:

1. Meta sends a `calls` webhook with a `connect` event and the caller's **SDP offer**.
2. The API creates a call record, stores the offer and pushes a `call.updated` event to the workspace. The call rings for active owners, administrators and operators who are **Available to take calls**: they see the ringing overlay and get a notification. Each member sets this, and **Ringtone for incoming calls**, on the **WhatsApp calls** card under **Settings → Notifications**; members who switch availability off are not rung while teammates still are.
3. When an agent clicks answer, their browser asks for the microphone, builds an **SDP answer** and posts it to `POST /calling/calls/{id}/answer`. The API sends `pre_accept` and then `accept` to Meta with that answer.
4. Audio flows directly between Meta and the browser. Either side can hang up; the call ends as *ended*, *missed* or *rejected*.

## 3. Outgoing calls and call permission

WhatsApp only lets a business call a customer who has **granted call permission**.

:::steps
### Start the call
An operator clicks **Start a call** on the Calls page and enters a **Phone number** or a contact ID in the *Start a WhatsApp call* dialog, or calls from an open conversation in the Team inbox.

### Permission check
The browser creates an SDP offer and posts it to `POST /calling/initiate`. If the customer has not allowed calls, Meta rejects it and OmniConnect automatically sends an interactive **call permission request** message instead: *We'd like to call you on WhatsApp. Tap Allow to let us call you.*

### The customer allows it
The customer's reply arrives on the `messages` webhook and the agent's screen is updated. The agent calls again and the customer's phone rings.
:::

:::warning The 24-hour rule applies
Meta only delivers a call-permission request inside the **24-hour customer service window**. If the customer has not messaged you in the last 24 hours, the platform shows: *This contact hasn't messaged you in the last 24 hours, so WhatsApp won't deliver a call-permission request. Ask them to send you a message first, then call again.*
:::

## Browser audio, STUN and TURN

Meta's calling API does **not** support trickle ICE, so the browser waits up to 4 seconds to gather network candidates and puts them all in the SDP it sends. By default it uses Google's public STUN server (`stun:stun.l.google.com:19302`) to find the agent's public address.

Behind strict corporate firewalls or symmetric NAT, STUN alone often fails: the call connects but there is no audio, or it drops after a few seconds. Add a **TURN relay** to the Customer Platform env:

```bash title="omniconnect-front/.env.production.local"
NEXT_PUBLIC_TURN_URL=turns:turn.yourdomain.com:5349
NEXT_PUBLIC_TURN_USERNAME=omniconnect
NEXT_PUBLIC_TURN_PASSWORD=your-turn-password
```

All three must be set for the TURN server to be used. You can run your own (for example coturn) or use a hosted TURN service. Delete `.next`, rebuild and redeploy the platform afterwards.

:::note TURN credentials are public
`NEXT_PUBLIC_*` values are shipped to every browser. Use a TURN account dedicated to OmniConnect, ideally with bandwidth limits, and rotate the password if it is abused.
:::

## Written-out calls

Owners and administrators can switch on **Write out calls** in **Calling settings**. The browser of the agent on the call then records each side while the call is answered, and sends both sound files to the API when it ends. A queued job sends them to OpenAI's transcription endpoint, stores the text on the call and deletes the files, also when the transcription fails. The text appears under **What was said** in the call details. See [Written-out calls](doc:admin/calling#written-out-calls) for what agents see.

The setting only appears when the API has a key for transcription:

```bash title="omniconnect-api/.env"
# Empty = OPENAI_API_KEY, unless OPENAI_BASE_URL points to another provider.
OPENAI_TRANSCRIPTION_KEY=
OPENAI_TRANSCRIPTION_MODEL=whisper-1
```

| Your AI setup | What to set |
|---|---|
| `OPENAI_API_KEY` is an OpenAI key and `OPENAI_BASE_URL` is empty | Nothing: that key is used |
| `OPENAI_BASE_URL` points to another provider (for example Gemini), or you use only Anthropic | Set `OPENAI_TRANSCRIPTION_KEY` to an OpenAI key |

Transcription always goes to OpenAI and is billed by OpenAI per audio minute. The queue worker must run. Run `php artisan config:cache` after changing `.env`.

## Limits and error messages

These come from Meta and are shown to agents in plain language:

| Message | Meaning |
|---|---|
| *WhatsApp calling is not enabled for this phone number.* | Turn on **Accept WhatsApp calls** first. |
| *This contact can't receive WhatsApp calls…* | The number is not on WhatsApp or the customer's app does not support calling. |
| *You've already asked this contact for call permission recently…* | Meta allows only a couple of permission requests per contact; the limit resets once a call connects. |
| *You've hit WhatsApp's limit on connected calls with this contact for the last 24 hours.* | Message the customer instead for now. |
| *Outbound calling isn't active for this number yet…* | Meta enables business-initiated calls once the messaging limit reaches 2,000+ conversations per day; customers can still call you. |
| *Calling isn't fully configured for this number on Meta's side…* | Usually the `calls` webhook field is not subscribed. |
| *This contact is blocked. Unblock them to place a call.* | Unblock the contact under **Settings → Blocked contacts**. |

Other limits:

- Calls are **audio only**; there is no audio recording, transfer or conference. A call can be turned into text after it ends (see [Written-out calls](#written-out-calls)), but its sound is not kept.
- An agent must keep the platform tab open to receive calls (browser push notifications help them notice; see [Push Notifications](doc:providers/push)).
- Meta charges for business-initiated calls by duration and country; user-initiated calls are currently free. Check Meta's pricing page, as it changes.

Call volumes, answer rates and durations are reported under **Analytics → WhatsApp calls**.

![WhatsApp calls analytics](/docs/omniconnect/images/platform-analytics-calls.webp "Analytics → WhatsApp calls")

## Related

:::cards
- [WhatsApp Calling](doc:admin/calling) Answering and placing calls in the platform.
- [WhatsApp Webhook](doc:providers/whatsapp-webhook) Subscribe the `calls` field.
- [Analytics & Reports](doc:admin/analytics) Call analytics and scheduled call reports.
- [Third-Party Service Costs](doc:admin/third-party-costs) What Meta charges for calls.
- [Twilio & Exotel](doc:providers/twilio-exotel) Ordinary phone calls, voice bots and click-to-call.
:::
