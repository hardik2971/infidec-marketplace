---
title: Website Chat
description: Add an OmniConnect chat button to your website, choose its look and questions, limit it to your domains, paste the embed code and answer visitors in the team inbox.
---

**Settings → Website chat** (`/settings/website-chat`) puts a chat button on your website. *A chat button for your website. Visitors' messages arrive in your team inbox.* Visitors need no app and no account: they click the button, type, and your team answers from the [Team Inbox](doc:admin/team-inbox).

The page opens for the **Owner** and **Administrator** roles. Website chat is included in every plan and does not count towards the plan's channel limit.

![Website chat](/docs/omniconnect/images/platform-website-chat.webp "Settings → Website chat: your chat buttons, the sites they run on and how many chats each started")

## The list

Each website chat is one row:

| Column | What it shows |
|---|---|
| **Name** | The name only your team sees |
| **Websites** | The domains it may run on, or *Any website* |
| **Chats** | How many visitors started a chat through it |
| **On** | Switches the chat on or off (*The chat is on* / *The chat is off*) |

The row's **⋮** menu has **Get the code**, **Edit** and **Delete**. Click a row to edit it. **Search website chats** filters the list by name. You can create several chats, for example one per website or one per language.

## Create a website chat

:::steps
### Start
Click **New website chat**.

### Name it and choose the websites
Enter a **Name** (*Only your team sees this.*, up to 100 characters). In **Websites**, add the domains the chat may run on, for example `shop.example.com`. *The chat works only on these and their subdomains. Leave empty to allow any website.*

### Choose the look
Set the button, colour, position, texts and pictures (see the table below). The preview on the right shows the **Button**, the open **Chat** and, when you ask questions, the **Questions** form.

### Choose what to ask
Under *Ask before the chat starts*, set **Name**, **Email** and **Phone number** to **Don't ask**, **Optional** or **Required**.

### Save
Click **Create**. The toast says *Website chat created* and the code dialog opens. When editing, the button is **Save** (*Website chat saved*).
:::

### Look and behaviour

| Setting | Values | Default |
|---|---|---|
| **Button** | **Circle**, **Rounded**, **Square** or **With text** | Circle |
| **Button text** | Shown only with **With text**, up to 40 characters | *Chat with us* |
| **Colour** | A colour code such as `#0E7C66`, or pick one | `#0E7C66` |
| **Position** | **Bottom right** or **Bottom left** | Bottom right |
| **Title** | The heading of the chat window, up to 60 characters | *Hi there* |
| **Welcome text** | Up to 160 characters. *Outside your business hours, visitors read that you're away instead.* | *Ask us anything. We usually reply within a few minutes.* |
| **Logo or photo** | Shown at the top of the chat. JPG or PNG | None |
| **Button icon** | Replaces the speech bubble. JPG or PNG | Speech bubble |
| **Visitors can send files** | *Pictures and documents up to 10 MB.* | On |

Outside your [business hours](doc:admin/inbox-settings#business-hours-and-away-message) the window shows *We're away now. Leave a message and we'll reply.* in place of the welcome text.

:::note About the phone number
A number the visitor types is not checked. *The number is saved on the contact as a detail, because nobody has checked that it's theirs.* It is kept as the contact attribute `website_phone`, not as the contact's WhatsApp number, and never links the visitor to an existing contact.
:::

## Add the chat to your website

**Get the code** opens *Add the chat to your website*:

1. Copy this code.
2. Paste it just before `</body>` on every page that should have the chat. Most website builders have a box for this, often called "custom code" or "footer scripts".
3. Open your website and send a test message. It appears in your team inbox.

The code is one line. It loads the widget from your API domain:

```html title="Embed code"
<script src="https://api.your-domain.com/widget/v1/loader.js" data-widget-key="wgt_abc123" async></script>
```

Your own code, with your API address (`APP_URL`) and the chat's key, is shown in the dialog; use **Copy code**. The widget draws itself inside its own shadow root, so your site's styles and the widget's don't affect each other. When the chat is switched off the dialog warns *This chat is switched off, so it won't show on your website yet.*

:::tip Domains and testing
With **Websites** filled in, the chat answers only pages on those domains and their subdomains (`www.` is ignored). A page on another site gets *This chat is not set up for this website.* Leave **Websites** empty while you test on a local or staging address, then add your real domains.
:::

## How visitors' chats appear

- The visitor opens the chat and writes. With the first message, OmniConnect creates a contact named *Website visitor (4 letters)* with the source **Website chat**, and opens a conversation on the **Website chat** channel. Name and e-mail from the questions form fill in the contact.
- The conversation appears in the inbox like any other, with the **Website chat** channel tab and icon. The details panel shows **Channel**, **Last on your site** and the **Page** the visitor was on (without the query string).
- There is no 24-hour window: you can answer at any time, and the visitor sees it the next time the page is open.
- Your replies appear in the widget. The visitor's browser checks for new messages every few seconds while the chat window is open and less often while it is closed. Your message shows as delivered once the browser has it and as read once the visitor has the window open.
- Teammates' names are shown above their replies only for members who switched on **Sign my replies with my name** ([Inbox Settings & Materials](doc:admin/inbox-settings#your-inbox-preferences)).
- Chatbots, automation rules, the welcome and away messages, canned auto-replies and the AI agent answer website chats as they do on WhatsApp. Buttons and lists from a chatbot appear as buttons in the widget.
- The visitor's session is kept in the browser, so the conversation continues across pages and visits on the same device.
- A visitor can send at most 20 messages a minute. A blocked contact can't send more messages in the widget.
- Website visitors are not opted in to campaigns.

## Edit, switch off or delete

- **Edit** changes any setting; the change shows on your website the next time a page loads.
- The **On** switch hides the chat on your website straight away without losing anything.
- **Delete** removes the chat. Conversations that came through it stay in the inbox.

## Related

:::cards
- [Channels](doc:admin/channels) Every channel in one inbox.
- [Team Inbox](doc:admin/team-inbox) Answer the chats.
- [Inbox Settings & Materials](doc:admin/inbox-settings) Business hours, the welcome message and canned responses.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Let a bot answer website visitors.
:::
