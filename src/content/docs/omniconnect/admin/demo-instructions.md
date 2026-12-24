---
title: Demo Instructions
description: How to try OmniConnect before installing it, with the live demo links, the demo login, the sample workspace Lumen Living, a 15-minute guided tour and what the demo cannot do.
---

You can try OmniConnect in the browser before you install anything. A live copy of the **Marketing Website** and the **Customer Platform** runs the same code that ships in the download, with a shared demo workspace you can sign in to.

## Live demo

| What | Address |
|---|---|
| **Marketing Website** | [omniconnect-infidec.web.app](https://omniconnect-infidec.web.app) |
| **Customer Platform** (sign in) | [omniconnect-infidec-platform.web.app](https://omniconnect-infidec-platform.web.app) |
| **Product page** | [OmniConnect on the Infidec Marketplace](/products/omniconnect-whatsapp-business-automation-saas) |

## Demo login

| Field | Value |
|---|---|
| E-mail | `demo@omniconnect.test` |
| Password | `Demo@12345` |
| Workspace | **Lumen Living** |

You do not have to type them. The sign-in page shows a **Demo access** card under the form. Click **Click to fill**, and the e-mail and password are filled in for you; then click **Sign in**.

![Sign-in page with the demo access card](/docs/omniconnect/images/platform-signin.webp "The sign-in page with the click-to-fill Demo access card")

## The sample workspace

**Lumen Living** is a fictitious home-decor shop filled with sample data: 24 contacts, 14 chats across WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail and website chat, 5 campaigns with delivery results, 4 chatbots, a sales pipeline with 9 deals, 6 products and 8 orders, and 6 appointments with 2 staff members. All names, e-mail addresses (`example.com`) and phone numbers (the reserved `555-01xx` range) are made up.

The sample data is **reset every night**, so dates stay recent and anything visitors added is removed.

![Dashboard of the sample workspace](/docs/omniconnect/images/platform-dashboard-sample.webp "The dashboard of Lumen Living with sample data")

:::warning The demo is shared
Everyone uses the same demo workspace. Do not enter real customer data, real phone numbers or real payment keys, and do not connect a real WhatsApp number or any other channel. Anything you create can be seen, changed or deleted by other visitors until the nightly reset.
:::

:::tip Your own demo
On your own installation, `php artisan omniconnect:demo-account` creates the same login and `php artisan omniconnect:demo-data` adds the same sample data. See [Demo Account](doc:installation/demo-account) and [Sample Data & Demo Reset](doc:installation/sample-data).
:::

## What the demo cannot do

The demo workspace has **no channel connected**. Everything can be opened and explored, but nothing goes out to real people:

| Action | In the demo |
|---|---|
| Replying in the team inbox, sending templates or media | Refused: *Your WhatsApp number is not connected. Connect it from Settings → Channel first.* (other channels are not connected either) |
| Sending or scheduling a campaign | Refused, because no channel is connected. The scheduled sample campaign shows as failed if it comes due before the nightly reset. |
| Creating a message template | Saved as a **draft** (*Template saved as a draft (WhatsApp is not connected)*) instead of being submitted to Meta |
| WhatsApp calls, phone calls, voice bots and voice campaigns | Need a connected WhatsApp number or a Twilio or Exotel number |
| Meta ads, social posts and comment-to-DM | Need a connected Facebook Page, Instagram account or ad account |
| WhatsApp groups and publishing WhatsApp Flows | Need a connected number |
| Payment links and QR codes | Need the workspace's own Razorpay or Creem account |
| AI buttons (AI agents, reply suggestions, summaries, copilot, copywriter, flow generation) | Shown only if an AI provider is configured; otherwise they are hidden |

Your own installation has none of these limits once a business connects its channels.

## Suggested tour (15 minutes)

Sign in with the demo login and follow these steps. The sidebar on the left has every module.

:::steps
### Dashboard (1 minute)
Open conversations, response rate, first reply time, automation share and campaign results for 7, 30 or 90 days. See [Dashboard](doc:admin/dashboard).

### Team inbox (2 minutes)
Open **Team inbox**. The sample chats come from several channels; each one shows its channel. Look at the conversation list, the chat and the details panel with assignment, tags, internal notes and the reply window. In the composer, type <kbd>/</kbd> to see canned responses. See [Team Inbox](doc:admin/team-inbox).

### Contacts, pipelines and calendar (2 minutes)
Open **Contacts → All contacts**, then **Segments**, **Attributes** and **Import**. Open **Pipelines** to see the 9 sample deals by stage, and **Calendar** for appointments, booking links and staff. See [Contacts](doc:admin/contacts), [Pipelines](doc:admin/pipelines) and [Calendar & Bookings](doc:admin/calendar-bookings).

### Campaigns and templates (2 minutes)
Open **Campaigns → All campaigns** to see the sample WhatsApp, e-mail and SMS campaigns with their results, then start a new one to walk through the wizard (the send itself is refused). Look at **Template library**, **Meta ads** and **Social posts**. See [Broadcast Campaigns](doc:admin/campaigns) and [Message Templates](doc:admin/message-templates).

### Automations and chatbots (3 minutes)
Open **Automations → Chatbots**: four chatbots built from the starter templates. Open one in the visual builder. Then look at **Rules**, **AI agents**, **Comment to DM**, **Drips**, **Sequences** and **WhatsApp Flows**, and the **Knowledge base**. See [Chatbots & Chatbot Builder](doc:admin/chatbots), [AI Agents](doc:admin/ai-agents) and [Automation Rules](doc:admin/automation-rules).

### Calls (1 minute)
Open **Calls**: WhatsApp calls, phone calls, voice bots, voice campaigns and phone numbers. See [Phone Calls](doc:admin/phone-calls) and [Voice Bots](doc:admin/voice-bots).

### Commerce (2 minutes)
Open **Commerce**: the 6 sample products in **Catalog**, the 8 orders in **All orders**, then **Checkout**, **Payments**, **Discounts**, **Abandoned carts**, the Shopify and WooCommerce pages and **Storefront**. See [Catalog & Storefront](doc:admin/catalog-storefront) and [Orders & Checkout](doc:admin/orders-checkout).

### Connectors, analytics and settings (2 minutes)
Open **Connectors → API access**, **Webhooks**, **API reference** and **Integrations**. Then **Analytics → Inbox**, **WhatsApp calls** and **Cart recovery**. Finish in **Settings → Channels** to see every channel a business can connect, and **Billing → Your plan** for the trial. See [Channels](doc:admin/channels) and [Analytics & Reports](doc:admin/analytics).
:::

![Team inbox](/docs/omniconnect/images/platform-inbox-omnichannel.webp "The team inbox with chats from several channels")
![Sales pipeline](/docs/omniconnect/images/platform-pipelines.webp "The sales pipeline with sample deals")
![Chatbot builder](/docs/omniconnect/images/platform-chatbot-builder.webp "The visual chatbot builder canvas")

## The Marketing Website

Open the [Marketing Website](https://omniconnect-infidec.web.app) to see the public site that ships in the download: the home page, feature pages, solutions, integrations, pricing, the blog and resources, and the **Book a demo** and **Contact sales** forms. Its **Start free trial** and **Log in** buttons lead to the demo platform. See [Website Overview](doc:web/overview).

![Marketing website home](/docs/omniconnect/images/website-home.webp "The Marketing Website home page")
![Website pricing](/docs/omniconnect/images/website-pricing.webp "The Marketing Website pricing page")

## Questions

- E-mail: [contact@infidec.com](mailto:contact@infidec.com)
- [Support](doc:support) · [FAQs](doc:faqs)

## Related

:::cards
- [Platform Overview](doc:admin/overview) Modules, workspaces, roles and plan limits.
- [Third-Party Service Costs](doc:admin/third-party-costs) What you pay providers when you go live.
- [Localhost Setup](doc:installation/localhost-setup) Run your own copy on your computer.
- [Sample Data & Demo Reset](doc:installation/sample-data) The same sample workspace on your installation.
:::
