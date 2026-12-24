---
title: Telegram & SMS Providers
description: Set up a Telegram bot and an SMS number at Twilio or Exotel for OmniConnect: where each key comes from, how webhooks are registered, India DLT rules, sending speed and costs.
---

Telegram and SMS are connected by each workspace on **Settings → Channels** with its **own** accounts. Nothing is needed in the server `.env`, and you as the platform operator never see the keys. This chapter explains where the keys come from and what OmniConnect does with them. The steps inside the platform are in [Channels](doc:admin/channels).

One thing does matter on the server: **`APP_URL`** must be your API's public HTTPS address, for example `https://api.your-domain.com`. Every webhook address below is built from it, and Twilio's signature check uses it. The queue worker must run, because incoming events are processed on the queue ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).

## Telegram

A Telegram channel is a **bot**. Customers find it by its link (`https://t.me/your_bot`) and must write first; a bot can't message someone who never wrote to it.

:::steps
### Create the bot
In Telegram, open a chat with **@BotFather** and send `/newbot`. Choose a display name and a username ending in `bot`. For a bot you already have, send `/token`.

### Copy the token
BotFather replies with a token like `123456789:AAE…`. Keep it secret: anyone with it controls the bot.

### Connect it
In OmniConnect, **Settings → Channels → Telegram → Connect**, paste the **Bot token** and click **Connect**.
:::

On connect OmniConnect calls Telegram's `getMe` to check the token, then `setWebhook` with:

| Setting | Value |
|---|---|
| URL | `https://api.your-domain.com/api/v1/webhooks/channels/{connection-id}` |
| Secret | A random secret Telegram sends back in the `X-Telegram-Bot-Api-Secret-Token` header; other requests are refused |
| Updates | `message` and `callback_query` (button taps) |

Things to know:

- A bot has one webhook. Connecting the same bot to another tool (or another OmniConnect server) takes the webhook away from this one.
- Messages in groups are ignored; only private chats reach the inbox.
- Files customers send are saved up to 20 MB, the most a bot can download.
- When a customer has stopped the bot, sending fails with *This person stopped the bot, so Telegram doesn't deliver messages to them.*
- Disconnecting calls `deleteWebhook`.

**Cost:** Telegram bots are free.

## SMS with Twilio

You need a [Twilio](https://www.twilio.com) account with a phone number that can send SMS.

:::steps
### Get a number
In the Twilio console buy a number with SMS capability (or use one you have). In some countries Twilio asks for a registration before the number can send, for example A2P 10DLC in the US.

### Copy the keys
On the first page of the Twilio console copy the **Account SID** (starts with `AC`, 34 characters) and the **Auth token**.

### Connect it
In OmniConnect, **Settings → Channels → SMS → Connect**, choose **Twilio**, enter **Account SID**, **Auth token** and **Phone number** with the country code (for example `+14155550123`), and click **Connect**.
:::

On connect OmniConnect checks that the number belongs to the account and can send SMS, then sets the number's **A message comes in** address in Twilio to `https://api.your-domain.com/api/v1/webhooks/channels/{connection-id}` (method POST). You don't have to change anything in Twilio. Every SMS also asks Twilio to report delivery to the same address, so the inbox shows sent, delivered and failed ticks.

Each request from Twilio is checked against the `X-Twilio-Signature` header with your auth token. If you change the auth token in Twilio, enter the new one with **Edit** on the channel. If `APP_URL` differs from the address Twilio calls (for example `http` instead of `https`), every request fails the check.

Things to know:

- Pictures are sent inside the SMS (MMS) only to US and Canadian numbers. Elsewhere the file is sent as a link.
- Texts longer than 1,500 characters are split into several SMS.
- Chatbot buttons are sent as a numbered list; the customer answers with the number.
- Disconnecting clears the number's incoming-message address in Twilio.

**Cost:** Twilio bills your account for the number every month and for every SMS and MMS sent and received. Prices depend on the country. See [Twilio's SMS pricing](https://www.twilio.com/en-us/sms/pricing) and [Third-Party Service Costs](doc:admin/third-party-costs).

## SMS with Exotel

[Exotel](https://exotel.com) is used mostly in India and South-East Asia. You need an Exotel account with an **ExoPhone** that can send SMS.

:::steps
### Copy the keys
In the Exotel dashboard open **Settings → API settings**. Copy the **API key**, **API token** and **Account SID**, and note the region of your account: Singapore (`api.exotel.com`) or Mumbai (`api.in.exotel.com`).

### Connect it
In OmniConnect, **Settings → Channels → SMS → Connect**, choose **Exotel** and enter the keys, the **Region** and the **ExoPhone** as it appears under **ExoPhones** (for example `08047112345`). Fill in the DLT fields for India (below) and click **Connect**.

### Receive SMS
Exotel has no API to point an ExoPhone's incoming SMS at OmniConnect, so the dialog shows one more step with the **Address for incoming SMS**. Copy it.

### Add the address in Exotel
In the Exotel dashboard, open **App Bazaar** and create an SMS app, or edit the one your ExoPhone already uses. Add the **Passthru** applet and paste the address as its URL. Save the app. In **ExoPhones**, choose this app for incoming SMS on your number.
:::

The address looks like `https://api.your-domain.com/api/v1/webhooks/channels/{connection-id}/exotel/{token}`. Exotel doesn't sign its requests, so the long token in the address is the key. *Keep it private: anyone with this address can post messages to your inbox.* When Exotel sends its account SID, OmniConnect checks it too. The address stays the same when you replace the keys with **Edit**, and you can see it again there.

Delivery reports need no setup: every SMS tells Exotel where to report. Incoming SMS must be switched on for your ExoPhone by Exotel; ask Exotel support if replies do not arrive.

### India: DLT

For SMS to numbers in India, operators accept only text that matches a template approved on a DLT portal. Enter the IDs from your DLT account:

| Field | What it is |
|---|---|
| **DLT entity ID** | Your registered business. Needed for every SMS to a number in India. Digits only. |
| **Sender ID** | Optional. Your approved header, 3 to 11 letters or digits, for example `SHOPIN`. Without it, SMS are sent from the ExoPhone. |
| **DLT template ID** | Optional. Sent with every SMS from this number, so only text that matches this one template gets through. Leave it empty if Exotel matches templates for your account. |

Text with Hindi or other non-Latin scripts, or emoji, is sent as Unicode automatically.

Things to know:

- Exotel SMS carry no files; a file is sent as a link.
- Exotel takes 200 API requests a minute per account. OmniConnect retries a send that Exotel refused for too many requests.
- Disconnecting doesn't change anything in Exotel. Remove the Passthru app from the ExoPhone yourself.

**Cost:** Exotel bills your account for every SMS. DLT registration is a separate fee paid to the DLT operator. See [Third-Party Service Costs](doc:admin/third-party-costs).

## Sending speed in campaigns

Campaigns that send on these channels are paced per connection:

| Channel | Messages per second |
|---|---|
| Telegram | 25 |
| SMS, Twilio | 10 |
| SMS, Exotel | 3 |

An SMS campaign can reach any contact with a phone number. A Telegram campaign reaches only contacts who wrote to that bot. See [Broadcast Campaigns](doc:admin/campaigns).

## Phone calls and voice bots

The same Twilio or Exotel account can also be used for ordinary phone calls and voice bots, under **Calls → Phone numbers** (`/calling/numbers`). That is set up separately; see [WhatsApp Business Calling](doc:providers/calling) and [WhatsApp Calling](doc:admin/calling).

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| *This is not a Telegram bot token.* | The token was cut short. It looks like `123456789:AAE…`. |
| Telegram messages stopped arriving | The bot was connected elsewhere, which replaced its webhook. Click **Edit** and save the token again to register the webhook again. |
| *The account SID starts with AC and has 34 characters.* | You copied another ID. Use the Account SID from the Twilio console's first page. |
| Twilio replies never arrive and the log shows `401 Invalid signature` | `APP_URL` is not the exact public HTTPS address of the API, or the auth token changed. Fix `APP_URL` and run `php artisan optimize`, or enter the new token. |
| *Choose the region of your Exotel account* | Pick Singapore or Mumbai, as shown next to the API keys in the Exotel dashboard. |
| *The ExoPhone … can't send SMS.* | Ask Exotel to enable SMS on the number. |
| Indian SMS are not delivered | The text doesn't match an approved DLT template, or the entity ID is missing. |

## Related

:::cards
- [Channels](doc:admin/channels) Connect the channels in the platform.
- [Third-Party Service Costs](doc:admin/third-party-costs) What each provider bills.
- [Providers Overview](doc:providers/overview) Every outside service in one place.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) The worker that processes incoming messages.
:::
