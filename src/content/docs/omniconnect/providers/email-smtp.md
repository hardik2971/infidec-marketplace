---
title: E-mail (SMTP)
description: Configure the MAIL_* settings so OmniConnect can send sign-in, sign-up and password reset codes, invitations, reports, invoices and ticket answers through Gmail or any SMTP provider.
---

OmniConnect sends e-mail for sign-in and sign-up codes, password reset codes, two-step verification, team invitations, scheduled reports, data exports, invoices and support ticket answers. The API uses Laravel's mailer with the `MAIL_*` variables in its `.env`. You, the platform operator, set this up once for all workspaces.

:::note Customer mailboxes are separate
These settings are only for the platform's own mail. A workspace that wants customers' e-mails in its team inbox, and to answer or send campaigns from its own address, connects its own mailbox on **Settings → Channels** with its own SMTP and IMAP servers. See [Email Inbox](doc:admin/email-inbox).
:::

:::warning Required in production
Out of the box `MAIL_MAILER=log`: e-mails are not sent but written to `storage/logs/laravel.log`. That is handy on localhost, but on a live server nobody would receive sign-in codes, two-step verification codes or invitations. Configure SMTP before you invite real users.
:::

## E-mails OmniConnect sends

| E-mail | Subject (codes are prefixed with `APP_NAME —`) | When |
|---|---|---|
| Sign-in code | *Your sign-in code* | A user signs in with a one-time code instead of a password |
| Two-step verification code | *Your two-step verification code* | Sign-in for a user or workspace with e-mail two-step verification |
| Two-step setup confirmation | *Confirm two-step verification* | A user turns on two-step verification under **Settings → Security** |
| Sign-up code | *Verify your email* | A new user signs up and the sign-up code step is on (see [below](#the-sign-up-code)) |
| Password reset code | *Reset your password* | A user clicks **Forgot password?** on the sign-in page and enters their e-mail |
| Team invitation | *(inviter) invited you to (workspace)*, with an **Accept invitation** button | An owner or administrator invites a member under **Settings → Members**, and on **Resend invitation**. The link opens `/accept-invite?token=…` and expires after 7 days |
| Added to a workspace | *You were added to (workspace)* | An administrator adds a member directly with a password |
| Password reset by an administrator | *(APP_NAME) — your password was reset* | An administrator resets a member's password; the e-mail contains the temporary password |
| Scheduled reports | Account, inbox and WhatsApp calls reports | Schedules under **Settings → Scheduled reports** and analytics report schedules (sent by the scheduler) |
| Chat export | *Your WhatsApp Chat Backup is Ready – (file name)* | A backup/export requested with an e-mail address under **Settings → Backups** |
| Shopify data request | Export of the shop's data | Shopify's mandatory customer data request webhook |
| Sign-in e-mail changed | *(APP_NAME) — Your sign-in email was changed* | Sent to the old address after a user changes their sign-in e-mail |
| Invoice | *(APP_NAME) — Invoice (number)* | A paid subscription invoice is e-mailed to the workspace's billing e-mail |
| Support ticket answer | *Ticket #(number): (subject)*, with an **Open the ticket** button | The support desk answers a ticket a member opened under **Help** |

Codes are 6 digits, valid for **10 minutes**, limited to 5 attempts, and can be re-sent after 30 seconds. If sending fails, the user sees *We could not send the code. Please try again.* and the error is logged as *OTP mail failed*. The code e-mails use the `resources/views/mail/otp.blade.php` template; invitations and the other account notices are built in `app/Mail/InvitationMail.php`.

### The sign-up code

When it is on, **Create your workspace** shows **Continue** instead of **Create workspace**: OmniConnect e-mails a 6-digit code to the work e-mail and creates the account only after the **Verification code** is entered. `SIGNUP_EMAIL_OTP` in the API `.env` decides:

| `SIGNUP_EMAIL_OTP` | Sign-up code step |
|---|---|
| `true` | Always on |
| `false` | Off; the account is created straight away |
| empty (default) | On when `MAIL_MAILER` is a real mailer such as `smtp`; off with `log` or `array` |

So a fresh install with `MAIL_MAILER=log` lets people sign up without a code, and switching to SMTP turns the code on automatically. Google, Facebook and Apple sign-up skip this step, because the provider has already confirmed the address.

### The password reset code

:::steps
### Request a code
On `/signin` the user clicks **Forgot password?**, enters their **Email** and receives a 6-digit code (*Reset your password*). For privacy the page says the same thing whether or not the account exists.

### Choose a new password
They enter the **6-digit code**, a **New password** and **Confirm new password** (at least 8 characters with a letter and a number).

### Signed in
OmniConnect updates the password, signs out every session and signs the user straight back in with the new password. If two-step verification is on, they continue to the code step.
:::

## Settings

```bash title="/var/www/omniconnect-api/shared/.env"
MAIL_MAILER=smtp
MAIL_SCHEME=
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=your-smtp-username
MAIL_PASSWORD=your-smtp-password
MAIL_FROM_ADDRESS="no-reply@example.com"
MAIL_FROM_NAME="${APP_NAME}"
```

| Variable | What it does |
|---|---|
| `MAIL_MAILER` | `smtp` for real delivery; `log` writes e-mails to the log file |
| `MAIL_SCHEME` | Empty or `smtp` for port 587 (STARTTLS is used automatically); `smtps` for port 465 (implicit TLS) |
| `MAIL_HOST`, `MAIL_PORT` | Your provider's SMTP server and port |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP credentials (often an app password or an API key) |
| `MAIL_FROM_ADDRESS` | Sender address. Use an address on a domain you control and have authenticated (SPF, DKIM) |
| `MAIL_FROM_NAME` | Sender name; defaults to `APP_NAME` (`OmniConnect`) |

Apply changes with `php8.3 artisan optimize` and restart the queue worker (`sudo systemctl restart omniconnect-queue`), which sends the reports and exports.

## Option A: Gmail or Google Workspace with an app password

Good for small installations and testing.

:::steps
### Turn on 2-Step Verification
On the Google account that will send mail, open [myaccount.google.com/security](https://myaccount.google.com/security) and turn on **2-Step Verification**. App passwords are not available without it.

### Create an app password
Open [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), enter a name such as *OmniConnect* and click **Create**. Copy the 16-character password (without spaces). On Google Workspace, an administrator may have to allow app passwords first; this varies by organisation.

### Set the variables

```bash title="/var/www/omniconnect-api/shared/.env"
MAIL_MAILER=smtp
MAIL_SCHEME=
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=you@gmail.com
MAIL_PASSWORD=abcdefghijklmnop
MAIL_FROM_ADDRESS="you@gmail.com"
MAIL_FROM_NAME="OmniConnect"
```
:::

:::note Gmail limits
Gmail sends from the account's own address (a different `MAIL_FROM_ADDRESS` is rewritten unless you add it as a verified "Send mail as" alias) and has daily sending limits (roughly 500 recipients a day for a free account, more on Workspace). For many workspaces use a transactional provider instead.
:::

## Option B: a transactional e-mail provider

Any provider with SMTP works. Typical values:

| Provider | `MAIL_HOST` | `MAIL_PORT` | Username / password |
|---|---|---|---|
| Amazon SES | `email-smtp.<region>.amazonaws.com` | 587 | SES SMTP credentials (created in the SES console, not your AWS keys) |
| Brevo | `smtp-relay.brevo.com` | 587 | Your Brevo login / SMTP key |
| Mailgun | `smtp.mailgun.org` (or `smtp.eu.mailgun.org`) | 587 | Domain SMTP user / password |
| SendGrid | `smtp.sendgrid.net` | 587 | `apikey` / your API key |
| Postmark | `smtp.postmarkapp.com` | 587 | Server API token as both username and password |
| Zoho Mail | `smtp.zoho.com` (or regional host) | 465 with `MAIL_SCHEME=smtps` | Mailbox address / app password |

Exact hosts depend on your account's region; copy them from the provider's SMTP settings page.

:::steps
### Verify your sending domain
In the provider's dashboard add `yourdomain.com` (or a subdomain such as `mail.yourdomain.com`) and publish the DNS records it shows: **SPF** (TXT), **DKIM** (TXT or CNAME) and, ideally, a **DMARC** policy such as `v=DMARC1; p=none; rua=mailto:dmarc@example.com`.

### Create SMTP credentials
Create SMTP credentials or an API key with sending permission.

### Leave the sandbox
Some providers (Amazon SES in particular) start in a sandbox that only sends to verified addresses. Request production access before going live.

### Set the variables and apply
Fill in the `MAIL_*` values, run `artisan optimize` and restart the queue worker.
:::

## Test delivery

Send a test message from the server:

```bash
cd /var/www/omniconnect-api/current
sudo -u www-data -H php8.3 artisan tinker --execute="Illuminate\Support\Facades\Mail::raw('SMTP works.', fn (\$m) => \$m->to('you@example.com')->subject('OmniConnect SMTP test'));"
```

No output means the SMTP server accepted the message. An exception names the problem (authentication, TLS or connection). Then test a real flow: on the platform sign-in page request a sign-in code, or invite yourself under **Settings → Members**.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Connection could not be established` / timeout | Outbound SMTP is blocked by the hosting provider or firewall (many block port 25, some 587/465). Try the other port or ask the host to open it. |
| `Expected response code 250 but got 535` | Wrong username or password. For Gmail use an app password, not the account password. |
| TLS or certificate errors | Port 465 needs `MAIL_SCHEME=smtps`; port 587 needs it empty or `smtp`. |
| Mail arrives in spam | Authenticate the domain (SPF, DKIM, DMARC) and send from that domain. |
| Reports and exports never arrive, codes do | The queue worker or the scheduler is not running. See [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime). |
| Sign-up waits for a code that never arrives | Fix SMTP first, or set `SIGNUP_EMAIL_OTP=false` to skip the sign-up code. |
| Changes have no effect | Run `php8.3 artisan optimize` and restart `omniconnect-queue`. |

## Related

:::cards
- [Profile & Security (2FA)](doc:admin/security) Two-step verification for users.
- [Team, Teams & Roles](doc:admin/team-roles) Inviting members by e-mail.
- [Analytics & Reports](doc:admin/analytics) Scheduled e-mail reports.
- [Environment Configuration](doc:installation/environment-configuration) All API variables.
:::
