---
title: Email Inbox
description: Connect a support mailbox over SMTP and IMAP so customers' e-mails arrive in the OmniConnect team inbox and your answers go out in the same thread.
---

The **Email** channel connects a mailbox, for example `support@example.com`, to the [Team Inbox](doc:admin/team-inbox). *Customers' emails arrive in the inbox and your answers go out from this address, in the same thread.* OmniConnect reads new mail over **IMAP** and sends your answers over **SMTP**, with the mailbox's own servers and password.

Mailboxes are connected on **Settings → Channels** ([Channels](doc:admin/channels)) by the **Owner** or an **Administrator**. A workspace can connect several mailboxes. Email is part of the Pro and Enterprise plans by default.

:::note Not the same as the system mail
This chapter is about a mailbox your *customers* write to. The e-mails OmniConnect itself sends (sign-up codes, invitations, reports) use the server's `MAIL_*` settings, described in [E-mail (SMTP)](doc:providers/email-smtp).
:::

## What you need

- An e-mail address with **IMAP** access switched on and an SMTP server to send from. Most providers offer both.
- The password. Gmail and Outlook need IMAP switched on and an **app password** when two-step sign-in is on.
- Servers that are reachable on the internet. Addresses on a private network (such as `127.0.0.1` or `10.x`) are refused: *The SMTP server must be reachable on the internet.* For local testing only, the platform operator can allow them with `EMAIL_CHANNEL_ALLOW_PRIVATE_HOSTS=true` in the API `.env`.

## Connect a mailbox

:::steps
### Open the dialog
On **Settings → Channels**, click **Connect** on the **Email** card. *Connect a mailbox* opens.

### Enter the address
Fill in **Email address** (the address customers write to) and, optionally, **Sender name** (*Shown to customers.*).

### Pick the provider
**Provider** fills in the servers for **Gmail / Google Workspace**, **Outlook / Microsoft 365**, **Zoho Mail** or **Yahoo Mail**. Choose **Other** for any mail host and type the servers yourself.

### Fill in both servers
**Sending (SMTP)** and **Receiving (IMAP)** each have **Server**, **Port**, **Security**, **User name** and **Password**. Leave **User name** empty to use the e-mail address.

### Test
Click **Test connection**. OmniConnect checks sending and receiving separately and shows **Works** or the error for each, so you know which one is wrong.

### Connect
Click **Connect**. *Mailbox connected. New email arrives in the inbox within a few minutes.*
:::

### Server settings of common providers

| Provider | SMTP server | IMAP server |
|---|---|---|
| Gmail / Google Workspace | `smtp.gmail.com`, port 465, SSL | `imap.gmail.com`, port 993, SSL |
| Outlook / Microsoft 365 | `smtp.office365.com`, port 587, TLS (STARTTLS) | `outlook.office365.com`, port 993, SSL |
| Zoho Mail | `smtp.zoho.com`, port 465, SSL | `imap.zoho.com`, port 993, SSL |
| Yahoo Mail | `smtp.mail.yahoo.com`, port 465, SSL | `imap.mail.yahoo.com`, port 993, SSL |

**Security** is **SSL** (encrypted from the start, usually ports 465 and 993), **TLS (STARTTLS)** (usually ports 587 and 143) or **None** (only for test servers).

Passwords are stored encrypted and never sent back to the browser.

## How mail reaches the inbox

The scheduler runs `email:poll` every 2 minutes. It reads new mail of every connected, switched-on mailbox (one queued job per mailbox, up to 50 e-mails per round). **Check for new email** in the mailbox's **⋮** menu on **Settings → Channels** reads it straight away (*n new emails* or *No new email*). The row shows *Mailbox checked (time ago)*.

The scheduler and the queue worker must be running. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

- **The first read** takes only the mail of the last 3 days, so an old mailbox doesn't flood the inbox. After that, every new e-mail comes in once. Reading the same e-mail again never stores it twice.
- **One chat per customer address.** An e-mail from an address that a contact already has joins that contact. Otherwise a new contact is created with the sender's name and the source **Email**. It is not opted in to marketing.
- **Threads.** The subject is shown above each e-mail in the chat. Each e-mail's headers are kept, so your answers go out in the customer's thread, and a reply that quotes an older message points at it.
- **HTML e-mails** show as text in the chat. **View email** opens the e-mail with its own layout in a safe frame. Copies (*Copy to …*) are listed under the subject.
- **Attachments** become file messages right after the e-mail.
- **Your own mail and bounces** never become chats. A bounce marks the e-mail you sent as failed.
- **Automatic e-mails** (out-of-office replies, newsletters, no-reply senders) are labelled *Automatic email*. They never create a contact and never start a chatbot, rule or auto-reply.
- **A switched-off mailbox** is not read. Mail waits on the server and comes in when you switch it on again.

If the mailbox can't be read, for example because the password changed, the error is shown in red on the mailbox's row and the next round tries again.

## Answer an e-mail

Open the conversation in the inbox and write as usual. There is no 24-hour window on e-mail.

- A normal answer goes out in the thread with *Re:* and the original subject.
- **New subject** in the composer's **+** menu adds a subject field: *Subject of a new email thread*. The × button (*Answer in the thread instead*) removes it again.
- **Email template** in the **+** menu sends one of your e-mail templates (built under **Campaigns → Email templates**, `/campaigns/templates/email`). *Merge tags such as {{first_name}} are filled in for this customer.*
- Canned responses, files, AI suggestions, products and discount codes work as on other channels. Chatbot buttons are sent as a numbered list; the customer answers with the number or the option's text.

**New chat** in the inbox can also start a fresh e-mail: choose the mailbox as **Channel**, then pick a contact or type an e-mail address, add a subject and write the first e-mail.

## Unsubscribe from campaign mail

Campaigns can send on a mailbox too ([Broadcast Campaigns](doc:admin/campaigns)). Every campaign e-mail carries an unsubscribe line and `List-Unsubscribe` headers, so mail programs can show their own one-click **Unsubscribe**.

- The link opens a page on the platform (`/unsubscribe`) that asks *Unsubscribe from (business)?* before doing anything, so link scanners can't unsubscribe anyone. After **Unsubscribe**: *You're unsubscribed.*
- Unsubscribing stops **campaign e-mail only**. The contact shows *Unsubscribed from email*, campaigns skip the e-mail channel for them and go on to their next channel, if any. Answers to their own e-mails still reach them, and WhatsApp and other channels are not affected.
- Your team can switch marketing e-mail back on from the contact page (**Send marketing email again**) or stop it by hand (**Stop marketing email**). See [Contacts](doc:admin/contacts).

## Edit a mailbox

**Edit** in the mailbox's **⋮** menu changes the **Name in this workspace**, the **Sender name** and both servers. Password fields left empty (*Empty: keep the saved one.*) keep the saved passwords. **Test connection** tests the changed settings together with the saved passwords. Only changed settings are sent, and any change is checked with the mail servers before it is saved. The e-mail address itself can't change: *This is a different email address. Connect it as a new channel instead.*

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| **Receiving (IMAP)** fails with Gmail or Outlook | IMAP is off for the mailbox, or two-step sign-in is on and you used the normal password. Switch IMAP on and create an app password. |
| *The SMTP server … could not be found.* | A typo in the server name. |
| *The … server must be reachable on the internet.* | The server is on a private address. Use the public server name. |
| Mail arrives late | It is read every 2 minutes, and only while the scheduler and queue worker run. Use **Check for new email** to read it now. |
| An out-of-office reply did not create a chat | Automatic e-mails from unknown senders never create contacts. |
| Old mail is missing | The first read takes only the last 3 days. |

## Related

:::cards
- [Channels](doc:admin/channels) Every channel in one inbox.
- [Team Inbox](doc:admin/team-inbox) Answer the e-mails.
- [E-mail (SMTP)](doc:providers/email-smtp) The server's own system mail.
- [Broadcast Campaigns](doc:admin/campaigns) Send campaigns by e-mail.
:::
