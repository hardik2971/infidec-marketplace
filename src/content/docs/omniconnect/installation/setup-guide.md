---
title: Setup Guide (First 10 Steps)
description: A ten-step checklist to take a new OmniConnect workspace from a fresh install to live customer conversations, campaigns, chatbots, payments and reports.
---

You have installed OmniConnect and created your first workspace. This checklist takes a workspace from empty to fully live, in the order that avoids dead ends: WhatsApp first, because templates, campaigns and chatbots all need a connected number.

It is written for the workspace **Owner** or an **Administrator**. Each step links to the page with the full details.

:::note Before step 1
The installation itself must be finished: API, queue worker, Reverb and scheduler running, both web apps deployed, SMTP and the Meta webhook configured. See [Installation Overview](doc:installation/overview).
:::

:::steps
### 1. Connect your WhatsApp number
Open **Settings → WhatsApp channel** and use **Connect with Meta** (Embedded Signup) or enter the **WhatsApp Business Account ID**, **Phone number ID** and **Permanent access token** and click **Connect number**.

![WhatsApp channel settings](/docs/omniconnect/images/platform-settings-channel.webp "Settings → WhatsApp channel shows the connected number and its status")

Check that the status shows the number as connected. Then send a WhatsApp message **to** your business number from your own phone: it should appear in the **Team inbox** within seconds. If it does not, the webhook or the queue worker is not set up (see [Troubleshooting](doc:installation/troubleshooting#webhook-verification-fails)).

Details: [WhatsApp Channel](doc:admin/channel), [Embedded Signup & Phone Numbers](doc:providers/embedded-signup).

Other channels are optional and connected the same way from **Settings → Channels**: Messenger and Instagram, Telegram, SMS (Twilio or Exotel), an e-mail mailbox and website chat. Phone numbers for calls and voice bots are added under **Calls → Phone numbers**. See [Channels](doc:admin/channels) and [Phone Calls](doc:admin/phone-calls).

### 2. Complete the business profile
In **Settings → WhatsApp channel**, fill in **About**, **Industry**, **Website**, **Contact email** and **Description**. Customers see these on your WhatsApp profile. In **Settings → Business hours** set your opening hours, which rules can use for out-of-hours replies.

### 3. Invite your team and set roles
In **Settings → Members**, click **Invite member**, enter **Full name**, **Email** and one or more **Roles** (for example *Operator* for agents, *Broadcast manager* for marketing). Group agents into **Settings → Teams** if you route conversations by department. Add **Canned responses** in **Settings → Canned responses** so agents can answer common questions quickly.

Details: [Team, Teams & Roles](doc:admin/team-roles), [Inbox Settings & Materials](doc:admin/inbox-settings).

### 4. Create and submit message templates
Outside the 24-hour customer service window, WhatsApp only allows **approved templates**. Open **Campaigns → Template library** to start from a ready-made template, or **Your templates → New template** to write your own with the live preview. Submitted templates are reviewed by Meta; approval usually takes minutes but can take longer.

![Template builder](/docs/omniconnect/images/platform-template-new.webp "The template builder with live WhatsApp preview")

Details: [Message Templates](doc:admin/message-templates).

### 5. Import your contacts
Open **Contacts → Import** and upload a CSV or Excel (.xlsx) file with at least a phone number column. Map the columns to contact fields and custom **Attributes**, and add a tag so you can find this import later. Build **Segments** (for example "Customers in Mumbai") for targeted campaigns.

![Contact import](/docs/omniconnect/images/platform-contact-import.webp "Upload a CSV or Excel file and map its columns")

Only message people who agreed to hear from you on WhatsApp. Details: [Import & Export Contacts](doc:admin/contact-import), [Attributes & Segments](doc:admin/segments-attributes).

### 6. Send your first campaign
Go to **Campaigns → New campaign**. The wizard has five steps: **Basics**, **Audience**, **Message**, **Schedule** and **Review**. Start with a small segment (your own team, for example), send now or schedule it, then open the campaign to follow sent, delivered, read and failed counts.

![New campaign wizard](/docs/omniconnect/images/platform-campaign-new.webp "Five short steps from template to inbox")

Details: [Broadcast Campaigns](doc:admin/campaigns).

### 7. Build a chatbot
Open **Automations → Chatbots → New chatbot**, or start from a chatbot template. A new chatbot starts as a **Draft**. Use the visual builder to greet customers, show buttons or lists, collect details and hand over to an agent, then switch it to **Live** (**Make live**); if the flow is incomplete, OmniConnect lists what to fix first. Start it from a keyword or from an automation rule.

![Chatbot builder](/docs/omniconnect/images/platform-chatbot-builder.webp "The visual chatbot builder")

Details: [Chatbots & Chatbot Builder](doc:admin/chatbots).

### 8. Add an automation rule
In **Automations → Rules → New rule**, pick a trigger (for example *A customer sends a message*), add conditions (for example *Message contains keywords* or *Time of day*) and choose an action (*Send a message*, *Assign the chat*, *Start a chatbot*, *Add a row to Google Sheets* …). A good first rule: when a customer writes outside working hours, send a message saying when you will reply.

Details: [Automation Rules](doc:admin/automation-rules), [Drips & Sequences](doc:admin/drips-sequences).

### 9. Set up payments and commerce (optional)
If you sell on WhatsApp, open **Commerce → Payments** and click **Connect Razorpay** or **Connect Creem** to collect payments with links and QR codes in your own account. Add products in **Commerce → Catalog**, configure **Checkout**, and turn on **Order automations** for order confirmations and updates. Shopify stores connect under **Commerce → Shopify store**.

![Payment links](/docs/omniconnect/images/platform-payment-links.webp "Payment links you can send in a chat")

Details: [Payment Links, QR & Transactions](doc:admin/payments), [Catalog & Storefront](doc:admin/catalog-storefront), [Shopify & Abandoned Carts](doc:admin/shopify).

### 10. Turn on analytics reports and go live
Check **Analytics → Inbox** for response times and operator performance. In **Settings → Scheduled reports** add the people who should get a summary by e-mail. Turn on browser notifications for your agents in **Settings → Notifications**, then share the inbox with your team: you are live.

![Inbox analytics](/docs/omniconnect/images/platform-analytics-inbox.webp "Inbox analytics and operator performance")

Details: [Analytics & Reports](doc:admin/analytics), [Notification Preferences & Push](doc:admin/notification-settings).
:::

## Go-live checklist

- [ ] An incoming WhatsApp message appears in the **Team inbox** live, without reloading.
- [ ] A reply from the inbox reaches your phone.
- [ ] At least one template is **approved**.
- [ ] A test campaign to your own number shows *delivered* and *read*.
- [ ] Two-step verification is on for the Owner (**Settings → Security**). See [Profile & Security (2FA)](doc:admin/security).
- [ ] A first backup is exported (**Settings → Backups**). See [Backups & Data Export](doc:admin/data-backups).
- [ ] The plan in **Billing → Your plan** covers your team size and contact volume. See [Billing, Plans & Limits](doc:admin/billing).

:::tip Use the AI assistant
If an AI key is configured on the server or under **Settings → AI providers**, agents get reply suggestions and conversation summaries in the inbox, and the template editor gets an AI copywriter and compliance check. Add your FAQs to the **Knowledge base** so the assistant answers from your own content. See [AI Assistant & Copywriter](doc:admin/ai-assistant).
:::

## Related

:::cards
- [Create Your First Workspace](doc:installation/first-workspace) sign-up, onboarding and invitations.
- [Team Inbox](doc:admin/team-inbox) handle conversations day to day.
- [Broadcast Campaigns](doc:admin/campaigns) plan, send and measure campaigns.
- [Troubleshooting](doc:installation/troubleshooting) when a step does not work.
:::
