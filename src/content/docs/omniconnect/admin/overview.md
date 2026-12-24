---
title: Platform Overview
description: A map of the OmniConnect Customer Platform: sidebar modules, settings, workspaces and switching between them, the ten roles, plan tiers and limits, and realtime updates.
---

The **Customer Platform** is the web app your customers use to run their conversations. Every business that signs up gets its own **workspace**. The owner invites the team, connects WhatsApp and the other channels, and gives each person one or more **roles**; each person then sees only the modules those roles open.

This page is the map: what is in the sidebar, how workspaces and roles work, what the plan controls and how live updates reach the screen. Each module has its own page in this section.

![Customer Platform dashboard](/docs/omniconnect/images/platform-dashboard-sample.webp "The dashboard of the sample workspace, with the sidebar, global search, the notification bell and the account menu")

## The screen at a glance

| Area | What it holds |
|---|---|
| **Sidebar** (left) | The workspace name, then the modules in four groups. Collapse it with the arrow button on its edge. On small screens it opens from the menu button. |
| **Search pages and actions** (top) | The command palette. Open it with <kbd>Ctrl</kbd> + <kbd>K</kbd> to jump to any page or action you can access. |
| **Language** | Switches the interface between **English**, **Spanish** and **Hindi**. The choice is saved on your profile. See [Languages](doc:admin/languages). |
| **Theme toggle** | Switches between light and dark mode. |
| **Notification bell** | The latest notifications, with a link to the full notifications centre. |
| **Account menu** (your avatar) | **Your profile**, **Settings**, **Switch or add workspace** and **Sign out**. It also shows your name and your first role. |

## Sidebar modules

Items with a count badge (**Team inbox**, **Notifications**) show unread totals, refreshed live.

| Group | Menu items | Docs |
|---|---|---|
| **Conversations** | Dashboard, Team inbox, Groups, **Calls** (WhatsApp calls, Phone calls, Voice bots, Voice campaigns, Phone numbers), Notifications | [Dashboard](doc:admin/dashboard), [Team Inbox](doc:admin/team-inbox), [WhatsApp Groups](doc:admin/groups), [WhatsApp Calling](doc:admin/calling), [Phone Calls](doc:admin/phone-calls), [Voice Bots](doc:admin/voice-bots), [Notifications](doc:admin/notifications) |
| **Engage** | **Contacts** (All contacts, Ad leads, Segments, Attributes, Import) | [Contacts](doc:admin/contacts), [Ad Leads](doc:admin/leads), [Attributes & Segments](doc:admin/segments-attributes), [Import & Export Contacts](doc:admin/contact-import) |
| | **Pipelines**, **Calendar** (Appointments, Booking links, Staff) | [Pipelines](doc:admin/pipelines), [Calendar & Bookings](doc:admin/calendar-bookings) |
| | **Campaigns** (All campaigns, Scheduled, Meta ads, Social posts, Template library, Your templates) | [Broadcast Campaigns](doc:admin/campaigns), [Meta Ads](doc:admin/meta-ads), [Social Posts](doc:admin/social-posts), [Message Templates](doc:admin/message-templates) |
| | **Automations** (Rules, Chatbots, AI agents, Comment to DM, Drips, Sequences, WhatsApp Flows) and **Knowledge base** | [Automation Rules](doc:admin/automation-rules), [Chatbots & Chatbot Builder](doc:admin/chatbots), [AI Agents](doc:admin/ai-agents), [Comment Automations](doc:admin/comment-automations), [Drips & Sequences](doc:admin/drips-sequences), [WhatsApp Flows](doc:admin/whatsapp-flows), [Knowledge Base](doc:admin/knowledge-base) |
| **Grow** | **Commerce** (Catalog, All orders, Orders, Order automations, Checkout, Payments, Discounts, WooCommerce, Shopify store, Shopify orders, Abandoned carts, Storefront) | [Catalog & Storefront](doc:admin/catalog-storefront), [Orders & Checkout](doc:admin/orders-checkout), [Payment Links, QR & Transactions](doc:admin/payments), [Discounts](doc:admin/discounts), [Order Automations](doc:admin/order-automations), [Shopify & Abandoned Carts](doc:admin/shopify), [Abandoned Carts](doc:admin/abandoned-carts) |
| | **Connectors** (API access, Webhooks, API reference, Integrations) | [API Access & Tokens](doc:admin/api-access), [Outgoing Webhooks](doc:admin/webhooks), [Integrations](doc:admin/integrations) |
| | **Analytics** (Inbox, WhatsApp calls, Cart recovery) | [Analytics & Reports](doc:admin/analytics) |
| **Account** | **Billing** (Your plan, Switch plan, Billing details, Charges), **Support desk** (your own team only), **Settings**, **Help** (Guides, Support tickets) | [Billing, Plans & Limits](doc:admin/billing), [Support Desk](doc:admin/support-desk) |

The **AI assistant** buttons sit where you work, for example **Suggest a reply with AI** and **AI summary** in the team inbox, and the copywriter and compliance check in templates and campaigns. They appear only when an AI provider is configured on the server or by the workspace (**Settings → AI providers**). See [AI Assistant & Copywriter](doc:admin/ai-assistant).

The **Support desk** item appears only for the sign-in e-mails listed in the API's `SUPPORT_AGENTS`: your own team, who answer the support tickets of every workspace.

### Settings

**Settings** opens a page of cards in four groups. Everyone can open their own account cards; the rest depend on role.

| Group | Cards | Who can open them |
|---|---|---|
| **Your account** | Profile, Security, Notifications | Every member |
| **Workspace** | Members, Teams | Roles with *user management* (Owner, Administrator) |
| | Workspace, Channels, WhatsApp channel, Website chat, Business hours, AI providers | Roles with *settings* (Owner, Administrator) |
| **Inbox** | Inbox & chatbot, Canned responses, Tags, Materials | Roles with *settings* |
| **Data** | Contact sources, Blocked contacts, Scheduled reports, Backups | Roles with *settings* |

See [Channels](doc:admin/channels), [WhatsApp Channel](doc:admin/channel), [Website Chat](doc:admin/website-chat), [Inbox Settings & Materials](doc:admin/inbox-settings), [Notification Preferences & Push](doc:admin/notification-settings), [Profile & Security (2FA)](doc:admin/security) and [Backups & Data Export](doc:admin/data-backups).

## Workspaces and multi-business accounts

A **workspace** is one business: its channels, contacts, conversations, campaigns, automations, orders, team and subscription. All of its data is kept separate from every other workspace on your installation.

- **Sign-up** creates a user and a new workspace at the same time, with that user as **Owner** and a **14-day trial**. See [Sign Up, Sign In & Onboarding](doc:admin/getting-started).
- **Invitations.** An owner or administrator invites people by e-mail from **Settings → Members** and picks their roles. The same person can be invited to several workspaces, with different roles in each.
- **Choosing a workspace.** A person who belongs to more than one business sees **Choose a workspace** after signing in, with each business and their roles in it.
- **Switching or adding.** Open the account menu and click **Switch or add workspace** to go back to that list at any time, or to create another workspace. One free trial applies per person: a second workspace gets what is left of the first trial.

## Roles

Roles are set per workspace, and a member can hold several roles at once: their access is the sum of all of them. **Owner** and **Administrator** open every module.

| Role | Opens these modules | Typical user |
|---|---|---|
| **Owner** | Everything | The person who created the workspace. Cannot be assigned to others. |
| **Administrator** | Everything | A manager who runs the workspace with the owner |
| **Broadcast manager** | Campaigns (including voice campaigns, Meta ads and social posts), Templates | Marketing staff |
| **Template manager** | Templates | Someone who writes and submits message templates |
| **Contact manager** | Contacts, CRM (Pipelines, Calendar, Ad leads) | Someone who organises contacts and deals |
| **Operator** | Team inbox, Groups, Calls, Notifications, CRM | A support or sales agent answering chats and calls |
| **Developer** | Connectors (API access, Webhooks, API reference, Integrations) | A developer connecting other systems |
| **Dashboard viewer** | Dashboard, Analytics | A manager who only reads figures |
| **Billing manager** | Billing | Finance staff |
| **Automation manager** | Automations, Knowledge base, Voice bots, Commerce | Someone who builds chatbots, rules, AI agents, flows and the shop |

Members can also be limited to **some channels** of the inbox, so an agent only sees the chats of the channels assigned to them. Every member can open **Help** and their own **Profile**, **Security** and **Notifications** settings. Opening a page outside your roles leads to an access-denied page, and the API refuses the same request, so hiding a menu item is never the only protection. See [Team, Teams & Roles](doc:admin/team-roles).

![Team members and roles](/docs/omniconnect/images/platform-settings-team.webp "Settings → Members: invite people and choose their roles")

## Plans, trial and limits

Access to the platform depends on the workspace's subscription:

- A new workspace starts with a **14-day trial** of the **Pro** plan. No card is needed.
- Three tiers can be sold: **Starter**, **Pro** and **Enterprise**, each **Monthly** or **Yearly**, paid through Razorpay (INR) or Creem (USD, EUR). Only tiers with a price are offered; the others show **Contact us**. See [Billing, Plans & Limits](doc:admin/billing).
- When the trial ends without an active subscription, gated actions are refused until the workspace subscribes under **Billing → Switch plan**.

| What happens | API answer | What the user sees |
|---|---|---|
| Trial over and no active subscription | `402 SUBSCRIPTION_REQUIRED` | *Your free trial has ended. Choose a plan to continue.* |
| Feature not in the plan | `403 PLAN_UPGRADE_REQUIRED` | *Your current plan does not include this feature. Please upgrade to access it.* |
| A monthly or total limit is reached | `403 PLAN_LIMIT_REACHED` (with `limit` and `used`) | *You've reached your plan's limit (…). Upgrade to add more.* |

The limits come from `api/config/plans.php`, and the API enforces every one of them:

| Limit | Starter | Pro | Enterprise |
|---|---|---|---|
| Contacts | 5,000 | Unlimited | Unlimited |
| Team seats (owner included) | 3 | Unlimited | Unlimited |
| Campaigns per month / campaign messages per month | 30 / 5,000 | Unlimited | Unlimited |
| Automation runs per month | 1,000 | 5,000 | 25,000 |
| AI replies per month | 200 | 1,000 | 5,000 |
| Chatbots / knowledge bases / segments | 5 / 1 / 10 | Unlimited | Unlimited |
| Channels besides WhatsApp / integrations | 2 / 2 | Unlimited | Unlimited |
| Developer API | Not included | 20,000,000 calls per month | 50,000,000 calls per month |
| Phone lines and voice minutes | Not included | Unlimited | Unlimited |
| Channels that can be connected | WhatsApp, website chat, Telegram | All | All |

Starter also excludes some chatbot steps (WhatsApp Flow, Google Sheet, webhook and payment steps). The Starter and Enterprise limits are starting values you can change in `config/plans.php` before you sell those tiers.

:::note Meta's own limits still apply
OmniConnect's plans do not change Meta's rules. WhatsApp's messaging limits, template approval and the **24-hour customer service window** (free-form replies are only allowed within 24 hours of the customer's last message; after that you must send an approved template) apply to every workspace.
:::

## Realtime updates

The platform keeps a websocket connection to **Laravel Reverb** on private channels: one for the workspace (only its active members can join) and one for each user. Over them the platform receives:

| Event | What updates |
|---|---|
| `message.created` | New messages appear in the open chat and the conversation list |
| `message.status` | Sent, delivered, read and failed ticks |
| `conversation.updated` | Assignment, status, unread counts and the reply window |
| `notification.created` | The notification bell and the Notifications badge |
| `call.updated` | Incoming and ongoing calls |
| `typing` | Typing indicators |

If realtime is not configured (`NEXT_PUBLIC_REVERB_APP_KEY` empty), the platform still works; lists refresh when you reload or navigate. See [Realtime Events (Reverb)](doc:api/realtime) and [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## If a page fails to load

Each section of the platform has its own error screen. If something goes wrong while a page is shown, only that page is replaced by *This page couldn't load. Something went wrong while showing this page. Try again, or open another page.*; the sidebar and top bar keep working.

- **Try again** loads the page again.
- **Go to dashboard**, or any sidebar item, takes you elsewhere. The error clears as soon as you move to another page.

If the screen shows a **Reference** code, include it when you contact support.

## Related

:::cards
- [Demo Instructions](doc:admin/demo-instructions) Try the live demo with a 15-minute tour.
- [Sign Up, Sign In & Onboarding](doc:admin/getting-started) Create a workspace and finish onboarding.
- [Team, Teams & Roles](doc:admin/team-roles) Invite members and assign roles.
- [Billing, Plans & Limits](doc:admin/billing) Trial, plans, invoices and limits.
:::
