---
title: Website Voice Widget
description: Let website visitors talk to your AI agent in the browser: create a widget on the New widget page, restrict domains, brand it, paste the one-line embed snippet and review conversations.
---

The **Website Widget** (**Build → Website Widget**, `/app/widgets`) puts a voice assistant on your website. Visitors click a launcher, speak (or type) and your AI agent answers in the browser. Each conversation lands in [Calls](doc:admin/calls) with a transcript, insights and a lead score. Viewing needs `agents.view`; creating and editing needs `widgets.manage` (Owner, Admin and Agent Builder). The menu item appears when the **Website Voice Widget** plugin is enabled ([Plugins](doc:superadmin/plugins)).

![Website widget](/docs/voxpilot/images/platform-widgets.webp "Widget cards and the selected widget with Setup, Embed, Try it live and Conversations tabs and the live preview")

## Before you start

The widget can only use a **published** agent. Publish a Conversational, Incoming or Flow agent first ([AI Agents](doc:admin/ai-agents)). If you have none, the editor shows **No published agents yet**.

## Create a widget: the New widget page

**New widget** opens its own page at `/app/widgets/new` (breadcrumb **Website widget → New widget**) with a **Back to widgets** button. It is titled **New website widget**: "Pick the agent, restrict it to your domains and match your brand."

:::steps
### Name it and pick the agent
**Widget name** (for example "Website — Homepage") and **Agent**. The first published agent is pre-selected. Only published agents can power a widget.

### Restrict it to your websites
Add hostnames under **Allowed websites**, for example `yourdomain.com`. `*.example.com` covers subdomains; add `example.com` separately for the bare domain. With no domains, an amber **Any website can embed this widget** warning appears.

### Match your brand
Set the appearance (table below) and watch the **Live preview** on the right. It is a visual preview only.

### Set conversation behaviour
Choose the session length, voice and typing options, contact capture and consent (table below).

### Create the widget
**Create widget** saves it and opens the widget's **Embed** tab with your snippet. **Cancel** returns to the list.
:::

### Appearance

| Field | Default |
|---|---|
| **Launcher button label** | Call AI assistant |
| **Panel title** | Talk to us |
| **Subtitle** | Ask a question — our AI assistant answers instantly. |
| **Brand colour** | `#6D28D9`, or one of the swatches, or a custom colour (must be a hex colour) |
| **Position & theme** | Left or **Right** (default); Light, Dark or **Auto** (default) |

### Conversation settings

| Setting | Default | Notes |
|---|---|---|
| **Maximum session length** | 5 min | 1 to 30 minutes. Sessions end automatically at this limit; credits are reserved for it. |
| **Spoken replies** | On | The agent's ElevenLabs voice when configured, otherwise the browser's voice |
| **Allow typing** | On | A text box next to the microphone (always shown when voice input is unsupported) |
| **Ask for contact details** | Off | Name plus email or phone before starting; creates or links a CRM contact |
| **Require consent checkbox** | On | Visitors must accept the notice before the conversation starts |
| **Consent / disclosure text** | "This conversation is with an AI assistant and may be recorded and transcribed." | Up to 300 characters |
| **Widget active** | On | Turn off to hide the assistant on every site without removing the snippet |

## The embed snippet

Open the widget and go to the **Embed** tab. Paste the snippet just before the closing `</body>` tag on every page where the assistant should appear:

```html title="Embed snippet"
<script src="https://your-domain.com/widget.js" data-key="pk_..." async></script>
```

The script URL is your VoxPilot address (the API serves `/widget.js` at the site root) and `data-key` is the widget's public key. Use **Copy snippet** or **Copy key**.

| Optional attribute | Effect |
|---|---|
| `data-open="true"` | Opens the panel on load |
| `data-target="#id"` | Renders the widget inline inside that element instead of as a floating launcher |

The public key only identifies the widget. Sessions use short-lived signed tokens and are limited per visitor. With allowed websites set, the tab shows **Origin protection on** and lists them.

**Regenerate key** issues a new key. The old snippet stops working immediately, so update your website straight away.

## Managing widgets

Each card shows **Active** or **Off**, the agent, the first allowed domains (or **Any website**), conversations in the last 30 days and all-time, and a red **Agent not published** badge if the agent lost its live version. Select a card to open its tabs:

| Tab | Use it to |
|---|---|
| **Setup** | Edit everything above, then **Save changes** or **Discard** |
| **Embed** | Copy the snippet or key, regenerate the key |
| **Try it live** | **Load widget** embeds the real `widget.js` on the page so you can talk to the agent as visitors will. Preview sessions use credits for spoken minutes and are marked as test conversations. Save first; the widget reads its saved configuration. |
| **Conversations** | Visitor, outcome, lead temperature and score, topics and length. Click a row to open the call. Needs `calls.view`. |

**Delete** removes the widget; the snippet stops working on every site at once. Past conversations stay in Calls.

![Widget conversation](/docs/voxpilot/images/platform-widget-call.webp "A widget conversation in Calls: transcript, AI insights and timeline")

:::note No audio is stored
For widget conversations, speech is transcribed in the visitor's browser and the transcript is the record. Calls shows them with the **Widget** channel badge.
:::

## Related

- [Calls, Transcripts & Recordings](doc:admin/calls)
- [Forms](doc:admin/forms)
- [Domain, Nginx & SSL](doc:installation/domains-ssl)
