---
title: Create Your First Workspace
description: Sign up on your OmniConnect Customer Platform, finish the onboarding wizard, connect a WhatsApp number and invite your team, with the e-mail codes explained.
---

OmniConnect is multi-tenant: every business that signs up gets its own **workspace** with its own WhatsApp number, contacts, team and plan. Once the API and the Customer Platform are deployed, create the first workspace yourself to check that everything works end to end.

The person who signs up becomes the workspace **Owner**. Owners and Administrators can open every part of the workspace; the other roles are described in [Team, Teams & Roles](doc:admin/team-roles).

## Before you start

- [ ] The API answers `https://api.yourdomain.com/api/v1/health` and the platform opens at `https://app.yourdomain.com/signin`.
- [ ] **SMTP is configured** in the API `.env` (`MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`). With the default `MAIL_MAILER=log`, codes and invitations are only written to the log. See [E-mail (SMTP)](doc:providers/email-smtp).
- [ ] The reference data is seeded (`php artisan db:seed --force`), so plans and the template library exist.
- [ ] Optional: the Meta app is ready if you want to connect WhatsApp during onboarding. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app).

## Sign up and onboard

:::steps
### Open the sign-up page
Go to `https://app.yourdomain.com/signup` (or click **Create a workspace** under the sign-in form). The page is titled **Create your workspace** with the line *Start a 14-day trial. No card needed.*

![Create your workspace page](/docs/omniconnect/images/platform-signup.webp "The sign-up page creates a new workspace with a 14-day trial")

### Fill in the form
| Field | Rule |
|---|---|
| **Your name** | At least 2 characters |
| **Business name** | At least 2 characters. This becomes the workspace name. |
| **Work email** | Must be unique: one sign-up per e-mail address |
| **Phone (optional)** | International format, for example `+1 555 010 2030` |
| **Password** | 8+ characters with an uppercase letter and a number |

Click **Create workspace**. With SMTP configured, the button reads **Continue** instead: enter the 6-digit code e-mailed to you in **Verification code** and click **Verify and create workspace**. The API creates the user, the business with a **14-day trial**, and signs you in.

:::note The sign-up e-mail code
`SIGNUP_EMAIL_OTP` in the API `.env` decides whether sign-up asks for the code: `true` always, `false` never. Left empty (the default), the code is asked only when `MAIL_MAILER` is a real mailer (not `log` or `array`), so an installation without e-mail still lets people sign up. After changing it, run `php artisan config:cache`.
:::

### Connect WhatsApp
The onboarding wizard opens at `/onboarding` with four steps: **Connect WhatsApp**, **Business profile**, **Invite your team**, **All set**.

![Onboarding wizard](/docs/omniconnect/images/platform-onboarding.webp "Three quick steps and your team can start replying on WhatsApp")

The **Connect your WhatsApp number** card offers two ways:

- **Connect with Meta** (Embedded Signup). Shown when `NEXT_PUBLIC_META_APP_ID` and `NEXT_PUBLIC_META_CONFIG_ID` are set. Meta's popup lets you pick or create the business account and number.
- **Enter the credentials** from your Meta app dashboard (WhatsApp → API setup): **WhatsApp Business Account ID**, **Phone number ID** and a **Permanent access token** (a system-user token with `whatsapp_business_messaging` and `whatsapp_business_management`). Click **Connect number**.

Not ready yet? Click **I'll connect later**. You can connect any time in **Settings → WhatsApp channel**.

### Fill in the business profile
**Tell customers who you are**: **About** (up to 139 characters), **Industry**, **Website**, **Contact email** and **Description**. These show on your WhatsApp business profile. Click **Save and continue**, or **Skip for now**.

### Invite your team
Add one row per person: **Name**, **Email** and a **Role** (default *Operator*). Click **Add another** for more rows, then **Send invites**. Each person gets an e-mail invitation. You can change roles any time in **Settings → Members**.

### Finish
On **You're ready**, click **Go to the dashboard**. (If you arrived from the website's pricing page with a plan, you choose between **Choose the … plan**, which opens billing with that plan selected, and **Start with the free trial**.) Finishing is saved on the workspace, so the wizard does not show again; only an Owner who hasn't finished it is sent there.

![Dashboard](/docs/omniconnect/images/platform-dashboard.webp "The dashboard after onboarding")
:::

## E-mail codes (OTP)

OmniConnect sends 6-digit codes by e-mail for several flows. Every code is valid for **10 minutes**, allows **5 attempts**, and a new code can be requested after **30 seconds**.

| Flow | Where | API endpoint |
|---|---|---|
| **Sign in with an email code** | Sign-in page → **Sign in with an email code** → **Email me a code** → enter the code → **Verify and sign in** | `POST /api/v1/auth/login-otp-request`, `POST /api/v1/auth/verify-otp-login` |
| **Forgot password** | **Forgot password?** (`/forgot-password`) → **Send code** → code, **New password** / **Confirm new password** → **Update password**, and you are signed in | `POST /api/v1/otp/send` (`purpose=password_reset`), `POST /api/v1/auth/reset-password` |
| **Two-step verification by e-mail** | After the password, **Two-step verification** asks for the code we e-mailed | `POST /api/v1/auth/verify-2fa` |
| **Sign-up e-mail verification** | On the sign-up page, after **Continue**: **Verification code** → **Verify and create workspace**. Asked when `SIGNUP_EMAIL_OTP` is on (see above). | `POST /api/v1/otp/send` (`purpose=email_verification`), then the code as `otp` in `POST /api/v1/auth/register` |

:::note
For privacy, the code request endpoints answer *If an account exists, a code has been sent* whether or not the address is registered. If no e-mail arrives, check the SMTP settings and the API log for *OTP mail failed*.
:::

## Invited team members

1. The invited person receives an e-mail from your workspace with a link to `/accept-invite?token=…`. Invitations expire after **7 days**. If one expires or gets lost, use **Resend invitation** in the member's row menu on **Settings → Members**.
2. The link opens the **Join <business name>** page, which shows who invited them and with which roles.
3. A new user enters **Your name** and **Create a password** (at least 8 characters, with a letter and a number) and clicks **Accept invitation**. Someone who already has an OmniConnect account with that e-mail just clicks **Accept invitation**; the link's token is enough.
4. A user who belongs to several workspaces picks one on **Choose a workspace** after sign-in, and can change later with **Switch workspace** in the profile menu.

![Team members and roles](/docs/omniconnect/images/platform-settings-team.webp "Settings → Members: invite members and set their roles")

:::tip Seats count against the plan
Each invited member, including pending invitations, uses a seat of the workspace's plan. When the limit is reached the API answers `PLAN_LIMIT_REACHED`. See [Billing, Plans & Limits](doc:admin/billing).
:::

## Check the workspace

- [ ] You reach the **Dashboard** and stay signed in after a page refresh.
- [ ] **Settings → WhatsApp channel** shows your number as connected (if you connected one).
- [ ] An invited teammate can accept and sign in.
- [ ] Sending a test message from **Team inbox** works (see [Setup Guide (First 10 Steps)](doc:installation/setup-guide)).

## Related

:::cards
- [Setup Guide (First 10 Steps)](doc:installation/setup-guide) everything to do after the first sign-in, in order.
- [Sign Up, Sign In & Onboarding](doc:admin/getting-started) the sign-in options for your end users.
- [WhatsApp Channel](doc:admin/channel) connect, check and manage the WhatsApp number.
- [Team, Teams & Roles](doc:admin/team-roles) what each role can open.
:::
