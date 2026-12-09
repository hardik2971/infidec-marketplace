---
title: Demo Instructions
description: How to try OmniConnect before installing it, with the live demo links, the demo login, a 15-minute guided tour of the main modules and what the demo cannot do.
---

You can try OmniConnect in the browser before you install anything. Infidec hosts a live copy of the **Marketing Website** and the **Customer Platform**, running the same code that ships in the package, with a shared demo workspace you can sign in to.

## Live demo

| What | Address |
|---|---|
| **Marketing Website** | [omniconnect-infidec.web.app](https://omniconnect-infidec.web.app) |
| **Customer Platform** (sign in) | [omniconnect-infidec-platform.web.app](https://omniconnect-infidec-platform.web.app) |
| **Product page** | [OmniConnect on the Infidec Marketplace](/products/omniconnect-whatsapp-business-automation-saas) |

## Demo login

| Field | Value |
|---|---|
| E-mail | `demo@omniconnect.app` |
| Password | `Demo@12345` |

You do not have to type them. The sign-in page shows a **Demo access** card under the form. Click it (**Click to fill**), and the e-mail and password are filled in for you; then click **Sign in**.

![Sign-in page with the demo access card](/docs/omniconnect/images/platform-signin.webp "The sign-in page with the click-to-fill Demo access card")

:::warning The demo is shared
Everyone uses the same demo workspace. Do not enter real customer data, real phone numbers or real payment keys, and do not connect a real WhatsApp number to it. Anything you create can be seen, changed or deleted by other visitors, and the workspace can be reset at any time.
:::

:::tip Your own demo
On your own installation the same card appears when you set `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` in the platform's environment, and `php artisan omniconnect:demo-account` creates or resets the matching workspace. See [Demo Account](doc:installation/demo-account).
:::

## What the demo cannot do

The demo workspace has **no WhatsApp number connected**. Everything can be opened and explored, but anything that needs Meta does not go out:

| Action | In the demo |
|---|---|
| Replying in the team inbox, sending templates or media | Refused: *Your WhatsApp number is not connected. Connect it from Settings → Channel first.* |
| Sending or scheduling a campaign | Refused, because WhatsApp is not connected for the workspace |
| Creating a message template | Saved as a **draft** (*Template saved as a draft (WhatsApp is not connected)*) instead of being submitted to Meta for review; a draft can be submitted later from a workspace with a connected number |
| WhatsApp calls | **Calling readiness** shows that the number is not connected; no calls can be placed or received |
| WhatsApp groups and publishing WhatsApp Flows | Need a connected number to Meta |
| Payment links and QR codes | Need the workspace's own Razorpay or Creem account, which the demo does not have |
| AI buttons (reply suggestions, AI summary, copywriter, flow generation) | Shown only if the demo server has an AI provider configured; otherwise they are hidden |

Your own installation has none of these limits once a business connects its number. See [Embedded Signup & Phone Numbers](doc:providers/embedded-signup).

## Suggested tour (15 minutes)

Sign in with the demo login and follow these steps. The sidebar on the left has every module.

:::steps
### Dashboard (1 minute)
The first card is a live view of the inbox: open conversations, conversations waiting for an agent and those handled by chatbots. Below it are the KPIs, **Message volume** (sent and received), **Latest activity** and **Campaign performance**. See [Dashboard](doc:admin/dashboard).

### Team inbox (2 minutes)
Open **Team inbox**. Look at the three panes: the conversation list, the chat, and the details panel with **Assignment** (agent and team), **Tags**, **Internal notes** and the **Reply window** (plus the **AI summary** when AI is set up). Click **New chat** to see how a conversation is started with a template, and hover a message to see **Reply**, the pin and the reaction picker. In the composer, type <kbd>/</kbd> to see canned responses, and note the buttons to attach a file and send a template. See [Team Inbox](doc:admin/team-inbox).

### Contacts (2 minutes)
Open **Contacts → All contacts**, then **Segments** and **Attributes**. Open **Import** to see the CSV and Excel (.xlsx) upload and column mapping, and **Blocked** for the blocked numbers. See [Contacts](doc:admin/contacts) and [Import & Export Contacts](doc:admin/contact-import).

### Templates (2 minutes)
Open **Campaigns → Template library**: pre-written templates that follow WhatsApp's rules, filtered by industry and category. Pick one and customise it to open the builder with its **Live preview** of how the message looks in WhatsApp. See [Message Templates](doc:admin/message-templates).

### Campaigns (2 minutes)
Open **Campaigns → All campaigns** and start a new campaign to walk through the five steps: **Basics**, **Audience**, **Message**, **Schedule** and **Review**. You can go through every step; the send itself is refused in the demo. See [Broadcast Campaigns](doc:admin/campaigns).

### Automations and chatbots (3 minutes)
Open **Automations → Rules** to see the trigger and action builder and the built-in **Welcome Message** and **Out of Office** rules. Then open **Chatbots**, create a chatbot from a starter template or a blank canvas, and click **Create and open builder** to work on the visual canvas with nodes such as Message, Buttons, List, Question, Condition, Delay, Webhook, AI agent and Hand over. Look at **Drips**, **Sequences** and **WhatsApp Flows** too. See [Chatbots & Chatbot Builder](doc:admin/chatbots) and [Automation Rules](doc:admin/automation-rules).

### Knowledge base (1 minute)
Open **Knowledge base**: the answers your AI agent and team draw on, plus a test box to ask what a customer might and see how the agent answers. See [Knowledge Base](doc:admin/knowledge-base).

### Commerce (1 minute)
Open **Commerce** and click through **Catalog**, **Orders**, **Order automations**, **Checkout**, **Payments** (links, QR codes, transactions), **Shopify store**, **Shopify orders**, **Abandoned carts** and **Storefront**. See [Catalog & Storefront](doc:admin/catalog-storefront).

### Connectors and analytics (1 minute)
Open **Connectors → API access**, **Webhooks** and **Integrations** (HubSpot, Google Sheets, Shopify). Then **Analytics → Inbox** and **WhatsApp calls**. See [API Access & Tokens](doc:admin/api-access) and [Analytics & Reports](doc:admin/analytics).
:::

![Team inbox](/docs/omniconnect/images/platform-inbox.webp "The team inbox: conversation list, open chat and the contact details panel")
![Chatbot builder](/docs/omniconnect/images/platform-chatbot-builder.webp "The visual chatbot builder canvas")
![New campaign wizard](/docs/omniconnect/images/platform-campaign-new.webp "The five-step new campaign wizard")

If you still have a minute, open **Billing → Your plan** to see the trial and plan, and **Settings** for the WhatsApp channel, members, teams, inbox settings, security and backups.

## The Marketing Website

Open the [Marketing Website](https://omniconnect-infidec.web.app) to see the public site that ships in the package: the home page, feature pages, solutions, integrations, pricing, the blog and resources, and the **Book a demo** and **Contact sales** forms. Its **Start free trial** and **Log in** buttons lead to the demo platform. See [Website Overview](doc:web/overview).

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
- [Demo Account](doc:installation/demo-account) Set up the demo login on your installation.
:::
