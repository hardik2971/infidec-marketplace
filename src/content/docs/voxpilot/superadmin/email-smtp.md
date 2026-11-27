---
title: Email (SMTP)
description: Configure outgoing e-mail with the MAIL_* or SMTP_* variables, learn which e-mails VoxPilot sends, and read the Email outbox to debug logged and failed messages.
---

VoxPilot sends e-mail from the API server through any SMTP service (Gmail or Google Workspace, Amazon SES, Mailgun, Postmark, your host's mail server and so on) using **nodemailer**. SMTP is configured in `.env` only; there is no SMTP form in the console. Every message is also written to the **Email outbox**, which you read under **Platform Settings → Email outbox**.

## SMTP variables

VoxPilot reads `SMTP_*` variables and accepts the Laravel-style `MAIL_*` names as aliases. `.env.example` uses the `MAIL_*` names. When both are set, `SMTP_*` wins.

| `MAIL_*` name (in `.env.example`) | `SMTP_*` name | Purpose | Default |
|---|---|---|---|
| `MAIL_HOST` | `SMTP_HOST` | SMTP server. Empty = e-mail is only logged | `smtp.gmail.com` in `.env.example` |
| `MAIL_PORT` | `SMTP_PORT` | `465` uses TLS from the start; other ports use STARTTLS when the server offers it | `587` |
| `MAIL_USERNAME` | `SMTP_USER` | SMTP login. Empty = no authentication | empty |
| `MAIL_PASSWORD` | `SMTP_PASSWORD` | SMTP password or app password | empty |
| `MAIL_FROM_ADDRESS` | `SMTP_EMAIL_FROM` | The From address | `no-reply@voxpilot.local` |
| `MAIL_FROM_NAME` | `SMTP_FROM_NAME` | The From name. Not in `.env.example`; add it yourself | `VoxPilot` |

`MAIL_SCHEME=smtp` also appears in `.env.example`, but the API does not read it.

```bash title=".env"
MAIL_HOST=smtp.your-provider.com
MAIL_PORT=587
MAIL_USERNAME=apikey-or-user
MAIL_PASSWORD=your-smtp-password
MAIL_FROM_ADDRESS=no-reply@your-domain.com
MAIL_FROM_NAME="Your Brand"
```

Restart the API (and the worker, if it runs separately) after editing `.env`. See [Environment Configuration](doc:installation/environment-configuration).

:::tip Gmail
With Gmail or Google Workspace, turn on 2-step verification and create an **app password** for `MAIL_PASSWORD`. Your normal password is rejected.
:::

:::warning Host set but no login
`.env.example` ships with `MAIL_HOST=smtp.gmail.com`. If you leave the host but not the username and password, VoxPilot tries to send without authentication, Gmail refuses, and every e-mail ends up `failed`. Either fill in all the values or clear `MAIL_HOST` so messages are only logged.
:::

## Which e-mails are sent

| E-mail | Sent when |
|---|---|
| Verify your e-mail | A user registers |
| Reset your password | A user asks for a reset. The link expires in 1 hour |
| Workspace invitation | A workspace member invites someone |
| Business verification approved / needs changes | You decide in [KYC Review](doc:superadmin/kyc) |
| Announcement copy | You tick **Also send by email** in [Announcements](doc:superadmin/announcements) |
| Contact form | A visitor uses the public contact form. Sent to the **Support email** in Branding, or the From address |
| Form submission notification | A form set up by a workspace notifies by e-mail ([Forms](doc:admin/forms)) |
| Flow e-mail step | A Flow Builder flow sends an e-mail ([Flow Builder](doc:admin/flow-builder)) |

All use one HTML layout in `apps/api/src/services/email.ts`: a header, the title, the body, an optional button with the link also printed as text, and a footer. The header and footer say "VoxPilot"; edit that file to white-label them.

## The Email outbox

**Platform Settings → Email outbox** lists the last 100 e-mails with **To**, **Subject**, **Status**, **Error** and **Time**.

![Platform Settings](/docs/voxpilot/images/admin-settings.webp "Platform Settings, with the Email outbox as the last tab")

| Status | Meaning |
|---|---|
| `queued` | Written to the outbox, sending in progress |
| `sent` | Accepted by your SMTP server |
| `logged` | No SMTP host configured. Stored only, and the link is written to the API log |
| `failed` | The SMTP server refused it. The **Error** column has the reason |

"When SMTP is not configured, emails (verification, password reset, invitations) are stored here with status 'logged' and their links are written to the API log." That makes local development easy: register, then copy the verification link from the API console.

:::note No automatic retry
A `failed` e-mail is not retried. Fix the SMTP settings, restart the API and trigger the action again (for example **Forgot password**).
:::

## Troubleshooting

| Symptom | Check |
|---|---|
| Everything is `logged` | `MAIL_HOST` / `SMTP_HOST` is empty, or the API was not restarted |
| `failed` with an authentication error | Username and password, or the Gmail app password |
| `failed` with a timeout | Your server or hosting provider blocks outbound port 587 or 465 |
| Mail arrives in spam | Set up SPF, DKIM and DMARC for the From domain at your mail provider |

## Related

- [Platform Settings & Storage](doc:superadmin/settings-storage)
- [Environment Configuration](doc:installation/environment-configuration)
- [Branding, SEO & Languages](doc:superadmin/branding-translations)
