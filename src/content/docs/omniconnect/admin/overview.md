---
title: Platform Overview
description: A map of the OmniConnect Customer Platform: sidebar modules, workspaces and switching between them, the ten roles, plan limits and realtime updates.
---

The **Customer Platform** is the web app your customers use to run WhatsApp for their business. Every business that signs up gets its own **workspace**. The owner invites the team, connects a WhatsApp number and gives each person one or more **roles**, and each person then sees only the modules those roles open.

This page is the map: what is in the sidebar, how workspaces and roles work, what the plan controls and how live updates reach the screen. Each module has its own page in this section.

![Customer Platform dashboard](/docs/omniconnect/images/platform-dashboard.webp "The dashboard with the sidebar, the workspace name, global search, the notification bell and the account menu")

## The screen at a glance

| Area | What it holds |
|---|---|
| **Sidebar** (left) | The workspace name, then the modules in four groups. Collapse it with the arrow button on its edge. On small screens it opens from the menu button. |
| **Search pages and actions** (top) | The command palette. Open it with <kbd>Ctrl</kbd> + <kbd>K</kbd> to jump to any page or action you can access. |
| **Theme toggle** | Switches between light and dark mode. |
| **Notification bell** | The latest notifications, with a link to the full notifications centre. |
| **Account menu** (your avatar) | **Your profile**, **Settings**, **Switch workspace** and **Sign out**. It also shows your name and your first role. |

## Sidebar modules

The sidebar is grouped the same way as these docs. Items with a count badge (**Team inbox**, **Notifications**) show unread totals, refreshed live.

| Group | Menu items | Docs |
|---|---|---|
| **Conversations** | Dashboard, Team inbox, Groups, Calls, Notifications | [Dashboard](doc:admin/dashboard), [Team Inbox](doc:admin/team-inbox), [WhatsApp Groups](doc:admin/groups), [WhatsApp Calling](doc:admin/calling), [Notifications](doc:admin/notifications) |
| **Engage** | **Contacts** (All contacts, Segments, Attributes, Import) | [Contacts](doc:admin/contacts), [Attributes & Segments](doc:admin/segments-attributes), [Import & Export Contacts](doc:admin/contact-import) |
| | **Campaigns** (All campaigns, Scheduled, Template library, Your templates) | [Broadcast Campaigns](doc:admin/campaigns), [Message Templates](doc:admin/message-templates) |
| | **Automations** (Rules, Chatbots, Drips, Sequences, WhatsApp Flows) and **Knowledge base** | [Automation Rules](doc:admin/automation-rules), [Chatbots & Chatbot Builder](doc:admin/chatbots), [Drips & Sequences](doc:admin/drips-sequences), [WhatsApp Flows](doc:admin/whatsapp-flows), [Knowledge Base](doc:admin/knowledge-base) |
| **Grow** | **Commerce** (Catalog, Orders, Order automations, Checkout, Payments, Shopify store, Shopify orders, Abandoned carts, Storefront) | [Catalog & Storefront](doc:admin/catalog-storefront), [Orders & Checkout](doc:admin/orders-checkout), [Payment Links, QR & Transactions](doc:admin/payments), [Order Automations](doc:admin/order-automations), [Shopify & Abandoned Carts](doc:admin/shopify) |
| | **Connectors** (API access, Webhooks, Integrations) | [API Access & Tokens](doc:admin/api-access), [Outgoing Webhooks](doc:admin/webhooks), [Integrations](doc:admin/integrations) |
| | **Analytics** (Inbox, WhatsApp calls) | [Analytics & Reports](doc:admin/analytics) |
| **Account** | **Billing** (Your plan, Switch plan, Billing details, Charges), **Settings**, **Help** | [Billing, Plans & Limits](doc:admin/billing), [WhatsApp Channel](doc:admin/channel), [Team, Teams & Roles](doc:admin/team-roles) |

The **AI assistant** has no menu item of its own: its buttons sit where you work, for example **Suggest a reply with AI** and **AI summary** in the team inbox, and the copywriter and compliance check in templates and campaigns. They appear only when an AI provider is configured on the server; otherwise they are hidden. See [AI Assistant & Copywriter](doc:admin/ai-assistant).

The **Contacts** pages also have a **Blocked** tab next to **Import**, for blocking and unblocking numbers ([Contacts](doc:admin/contacts#blocking)).

### Settings

**Settings** opens a page of cards in four groups. Everyone can open their own account cards; the rest depend on role.

| Group | Cards | Who can open them |
|---|---|---|
| **Your account** | Profile, Security, Notifications | Every member |
| **Workspace** | Members, Teams | Roles with *user management* (Owner, Administrator) |
| | WhatsApp channel, Business hours | Roles with *settings* (Owner, Administrator) |
| **Inbox** | Inbox & chatbot, Canned responses, Tags, Materials | Roles with *settings* |
| **Data** | Contact sources, Blocked contacts, Scheduled reports, Backups | Roles with *settings* |

See [WhatsApp Channel](doc:admin/channel), [Inbox Settings & Materials](doc:admin/inbox-settings), [Notification Preferences & Push](doc:admin/notification-settings), [Profile & Security (2FA)](doc:admin/security) and [Backups & Data Export](doc:admin/data-backups).

## Workspaces and multi-business accounts

A **workspace** is one business: its WhatsApp number, contacts, conversations, campaigns, automations, orders, team and subscription. All of its data is kept separate from every other workspace on your installation.

- **Sign-up** creates a user and a new workspace at the same time, with that user as **Owner** and a **14-day trial**. See [Sign Up, Sign In & Onboarding](doc:admin/getting-started).
- **Invitations.** An owner or administrator invites people by e-mail from **Settings → Members** and picks their roles. The same person can be invited to several workspaces, with different roles in each.
- **Choosing a workspace.** A person who belongs to more than one business sees **Choose a workspace** after signing in, with each business and their roles in it.
- **Switching.** Open the account menu and click **Switch workspace** to go back to that list at any time. The sidebar shows the name of the workspace you are in.

## Roles

Roles are set per workspace, and a member can hold several roles at once: their access is the sum of all of them. **Owner** and **Administrator** open every module.

| Role | Opens these modules | Typical user |
|---|---|---|
| **Owner** | Everything | The person who created the workspace. Cannot be assigned to others. |
| **Administrator** | Everything | A manager who runs the workspace with the owner |
| **Broadcast manager** | Campaigns, Templates | Marketing staff who send campaigns |
| **Template manager** | Templates | Someone who writes and submits message templates |
| **Contact manager** | Contacts | Someone who imports and organises contacts |
| **Operator** | Team inbox, Groups, Calls, Notifications | A support or sales agent answering chats and calls |
| **Developer** | Connectors (API access, Webhooks, Integrations) | A developer connecting other systems |
| **Dashboard viewer** | Dashboard, Analytics | A manager who only reads figures |
| **Billing manager** | Billing | Finance staff |
| **Automation manager** | Automations, Knowledge base, Commerce | Someone who builds chatbots, rules, flows and the shop |

Every member can also open **Help** and their own **Profile**, **Security** and **Notifications** settings. Opening a page outside your roles leads to an access-denied page, and the API refuses the same request, so hiding a menu item is never the only protection. See [Team, Teams & Roles](doc:admin/team-roles).

![Team members and roles](/docs/omniconnect/images/platform-settings-team.webp "Settings → Members: invite people and choose their roles")

## Plans, trial and limits

Access to the platform depends on the workspace's subscription:

- A new workspace starts with a **14-day trial** that unlocks every feature. No card is needed.
- The seeded plan is one **Pro** plan sold **Monthly** or **Yearly**, paid through Razorpay or Creem. See [Billing, Plans & Limits](doc:admin/billing).
- When the trial ends without an active subscription, gated actions are refused until the workspace subscribes under **Billing → Switch plan**.

| What happens | API answer | What the user sees |
|---|---|---|
| Trial over and no active subscription | `402 SUBSCRIPTION_REQUIRED` | *Your free trial has ended. Choose a plan to continue.* |
| Feature not in the plan | `403 PLAN_UPGRADE_REQUIRED` | *Your current plan does not include this feature. Please upgrade to access it.* |
| A monthly or total limit is reached | `403 PLAN_LIMIT_REACHED` (with `limit` and `used`) | *You've reached your plan's limit (…). Upgrade to add more.* |

The seeded plan is unlimited for campaigns, contacts, segments, chatbots, seats, integrations and webhook endpoints, and includes **5,000 automation triggers**, **1,000 AI replies** and **20,000,000 public API calls** per month.

:::note Meta's own limits still apply
OmniConnect's plan does not change Meta's rules. WhatsApp's messaging limits, template approval and the **24-hour customer service window** (free-form replies are only allowed within 24 hours of the customer's last message; after that you must send an approved template) apply to every workspace.
:::

## Realtime updates

The platform keeps a websocket connection to **Laravel Reverb** on a private channel for the workspace. Only active members of that workspace can join it. Over it the platform receives:

| Event | What updates |
|---|---|
| `message.created` | New messages appear in the open chat and the conversation list |
| `message.status` | Sent, delivered, read and failed ticks |
| `conversation.updated` | Assignment, status, unread counts and the reply window |
| `notification.created` | The notification bell and the Notifications badge |
| `call.updated` | Incoming and ongoing WhatsApp calls |
| `typing` | Typing indicators |

If realtime is not configured (`NEXT_PUBLIC_REVERB_APP_KEY` empty), the platform still works; lists refresh when you reload or navigate. See [Realtime Events (Reverb)](doc:api/realtime) and [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## If a page fails to load

Each section of the platform (Dashboard, Team inbox, Contacts, Campaigns, Settings and so on) has its own error screen. If something goes wrong while a page is shown, only that page is replaced by *This page couldn't load. Something went wrong while showing this page. Try again, or open another page.*; the sidebar and top bar keep working.

- **Try again** loads the page again.
- **Go to dashboard**, or any sidebar item, takes you elsewhere. The error clears as soon as you move to another page, so one failed page never sticks to the next.

If the screen shows a **Reference** code, include it when you contact support.

## Related

:::cards
- [Demo Instructions](doc:admin/demo-instructions) Try the live demo with a 15-minute tour.
- [Sign Up, Sign In & Onboarding](doc:admin/getting-started) Create a workspace and finish onboarding.
- [Team, Teams & Roles](doc:admin/team-roles) Invite members and assign roles.
- [Billing, Plans & Limits](doc:admin/billing) Trial, plans, invoices and limits.
:::
