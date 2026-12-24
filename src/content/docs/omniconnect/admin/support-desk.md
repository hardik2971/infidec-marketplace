---
title: Support Desk & Help Tickets
description: How workspaces ask your team for help with Help › Support tickets, how your support agents answer every workspace's tickets on the Support desk, and the SUPPORT_* settings.
---

OmniConnect has a built-in ticket system between **your customers** (the workspaces on your installation) and **your own support team** (you, the operator).

| Side | Page | Who uses it |
|---|---|---|
| Customer | **Help → Support tickets** (`/help/tickets`) | Every member of every workspace |
| Operator | **Support desk** (`/support-desk`) | Only the people you list in `SUPPORT_AGENTS` |

A customer opens a ticket, your team is e-mailed, an agent answers on the Support desk, and the customer gets the answer in the app and by e-mail.

## Set it up

Add these keys to the API `.env`, then run `php artisan config:cache`:

```bash title="omniconnect-api/.env"
# New tickets and customer replies are e-mailed here (empty = to every SUPPORT_AGENTS address)
SUPPORT_EMAIL=support@example.com
# Sign-in e-mails of your support team, separated by commas
SUPPORT_AGENTS=agent1@example.com,agent2@example.com
# Optional: shown in the footer of report and backup e-mails
SUPPORT_URL=https://help.example.com
SUPPORT_WHATSAPP=+91 98765 43210
# Optional: only for an outside help desk (see below)
SUPPORT_DESK_SECRET=
```

| Key | What it does |
|---|---|
| `SUPPORT_EMAIL` | Receives an e-mail for every new ticket and every customer reply. When empty, the e-mail goes to every address in `SUPPORT_AGENTS`. It is also the support address in the footer of report and backup e-mails (empty there = `MAIL_FROM_ADDRESS`). |
| `SUPPORT_AGENTS` | The people who can open the Support desk. Case does not matter. |
| `SUPPORT_URL` | A **Help center** link in the footer of report and backup e-mails. Empty = no link. |
| `SUPPORT_WHATSAPP` | A **WhatsApp support** link (`wa.me`) in the footer of report and backup e-mails. Only the digits are used. Empty = no link. |
| `SUPPORT_DESK_SECRET` | Lets another help desk post answers through the API. Empty = that endpoint is off. |

The platform's **Help** page also has a **Contact support** card. Its e-mail address comes from `NEXT_PUBLIC_SUPPORT_EMAIL` in the platform's `.env` (`omniconnect-front`). When that is empty, the card links to the website's contact page instead.

Ticket e-mails need a working mail server ([Email (SMTP)](doc:providers/email-smtp)). If an e-mail fails, the ticket is still saved.

:::warning Who can answer
Everyone in `SUPPORT_AGENTS` sees the tickets of **every workspace**, including the workspace name, the requester's e-mail and any attached screenshots. Add someone only after they have their own OmniConnect account with a **verified e-mail**. An address in the list whose account is not verified, or is disabled, gets no access.
:::

## Help › Support tickets (customers)

![Help tickets](/docs/omniconnect/images/platform-help-tickets.webp "Help → Support tickets: the workspace's tickets with their status")

**Help** in the sidebar has two tabs: **Guides** (searchable how-to guides and keyboard shortcuts) and **Support tickets**.

### Open a ticket

:::steps
### Start
Open **Help → Support tickets** and click **New ticket** (or **Open a support ticket** on the Help page).

### Fill in the form
| Field | Notes |
|---|---|
| **Subject** | Required, up to 255 characters |
| **Topic** | General question, Something isn't working, Billing, Account or Feature request |
| **Priority** | Low, Medium (default) or High |
| **Message** | Required. Tell the team what you were doing and what you expected to happen. |
| **Attach an image or PDF** | Optional. One PNG, JPG, WebP or PDF file up to 10 MB. |

### Send
The ticket gets a number (for example **#12**) and the status **Waiting for support**. Your support team is e-mailed.
:::

### Statuses

| Customer sees | Support desk shows | Meaning |
|---|---|---|
| **Waiting for support** | **Needs an answer** | New, or the customer wrote last |
| **Waiting for you** | **Waiting for the customer** | Support answered |
| **Resolved** | **Resolved** | Support answered and marked it resolved |
| **Closed** | **Closed** | The customer closed it |

### Follow a ticket

- The list has tabs per status with counts, and a search by subject or ticket number (`#12` or `12`).
- Open a ticket to read the conversation. Answers from your team carry a **Support** badge and the agent's name.
- **Send reply** adds a message (with an optional file). A reply on a **Waiting for you** or **Resolved** ticket opens it again (**Waiting for support**).
- **Close ticket** ends it. A closed ticket cannot get new replies; open a new one instead.
- When support answers, the person who opened the ticket gets an in-app notification (*Support answered ticket #12*) and an e-mail with **Open the ticket**.

**Who sees which tickets:** the **Owner** and **Administrators** see every ticket of the workspace. Other members see only the tickets they opened themselves.

## Support desk (your team)

![Support desk](/docs/omniconnect/images/platform-support-desk.webp "Support desk: tickets from every workspace, with the workspace, requester, topic, priority and status")

People listed in `SUPPORT_AGENTS` see **Support desk** in the sidebar (under **Account**) after they sign in. Nobody else sees it, and the API refuses it with `403` for everyone else.

The list shows tickets from every workspace with **Ticket**, **From**, **Topic**, **Priority**, **Status** and **Last message**, newest activity first. Filter by status and search by subject, workspace name, workspace code or the requester's e-mail. The e-mail your team receives for a ticket has an **Answer the ticket** button that opens it on the desk.

### Answer a ticket

:::steps
### Open it
Click the ticket. The side panel shows the **Workspace** (name and code), **From** (name and e-mail), **Topic** and **Priority**, and the conversation with any attachments.

### Write the answer
Type in the answer box. The customer sees your name on the answer.

### Send
Click **Send answer** to set the ticket to **Waiting for the customer**, or **Send and mark as resolved** to set it to **Resolved**. The customer is notified in the app and by e-mail.
:::

:::note
A support agent does not need to be a member of the customer's workspace. They do need their own OmniConnect account and workspace to sign in to.
:::

## Answers from another help desk

If your team already uses another help desk, it can post answers into OmniConnect tickets. Set `SUPPORT_DESK_SECRET` to a long random value, then send:

```bash title="Answer a ticket from another system"
curl -X POST "https://api.example.com/api/v1/support-desk/tickets/TICKET_ID/reply" \
  -H "x-support-desk-secret: your-secret" \
  -H "Content-Type: application/json" \
  -d '{"body": "Thanks, this is fixed now.", "agent_name": "Example Support", "resolve": true}'
```

| Field | Notes |
|---|---|
| `body` | Required, up to 10,000 characters |
| `agent_name` | Optional, shown to the customer. Default *OmniConnect support*. |
| `resolve` | Optional. `true` = **Resolved**; otherwise **Waiting for the customer**. |

The ticket ID is in the e-mail your team receives for each ticket (*Ticket id*). A wrong secret returns `401`; with no secret set, the endpoint returns `404`.

## Related

:::cards
- [Email (SMTP)](doc:providers/email-smtp) Ticket e-mails need a working mail server.
- [Team, Teams & Roles](doc:admin/team-roles) Who sees which tickets in a workspace.
- [Notifications](doc:admin/notifications) Where the "Support answered" notice appears.
:::
