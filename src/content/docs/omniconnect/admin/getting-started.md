---
title: Sign Up, Sign In & Onboarding
description: Create an OmniConnect workspace, sign in with a password or an e-mail code, pass two-step verification, switch workspaces, accept invitations and finish onboarding.
---

Everyone reaches the Customer Platform through the same few screens: **Create your workspace** for new businesses, **Welcome back** for returning users, **Two-step verification** when the workspace has 2FA switched on, and **Choose a workspace** for people who belong to more than one business. A new owner then goes through a three-step onboarding wizard before landing on the dashboard.

This page covers every one of those screens. Team members who were invited by someone else use the [invitation](#accept-an-invitation) flow instead of signing up.

![Sign-in page](/docs/omniconnect/images/platform-signin.webp "The sign-in page with the click-to-fill demo access card")

## Create a workspace (sign up)

Signing up creates three things at once: your user account, a new business (the **workspace**) and your membership in it with the **Owner** role. The workspace starts a **14-day trial**; no card is needed.

![Create your workspace](/docs/omniconnect/images/platform-signup.webp "The Create your workspace form")

:::steps
### Open the sign-up page
Go to `https://app.yourdomain.com/signup`, or click **Create a workspace** under the sign-in form.

### Fill in the form

| Field | What to enter |
|---|---|
| **Your name** | Your full name (at least 2 characters). Teammates see it on assignments and notes. |
| **Business name** | The name of the workspace, for example your company or brand. |
| **Work email** | Your login. It must not already be used by another account. |
| **Phone (optional)** | Your own number, for example `+1 555 010 2030`. |
| **Password** | 8 or more characters, with at least one uppercase letter and one number. |

### Continue
Click **Create workspace**, or **Continue** when the e-mail code step is on (below). If the e-mail is already registered, or the password is too weak, the message appears under the field.

### Confirm your e-mail (when the code step is on)
OmniConnect e-mails a 6-digit code to your work e-mail. Enter it in **Verification code** and click **Verify and create workspace**. **Send a new code** sends another one; **Change details** goes back to the form.

### Continue to onboarding
You are signed in straight away and taken to the [onboarding wizard](#the-onboarding-wizard).
:::

By continuing you accept the **Terms** and **Privacy Policy** of your Marketing Website: the links point to `/legal/terms` and `/legal/privacy` on the website address configured for the platform.

### The e-mail code step

Whether sign-up asks for the e-mail code is set by `SIGNUP_EMAIL_OTP` in the API `.env`:

| `SIGNUP_EMAIL_OTP` | Sign-up |
|---|---|
| `true` | Always asks for the code |
| `false` | Never asks; the account is created directly |
| empty (default) | Asks for the code when a real mailer is configured (`MAIL_MAILER` other than `log` or `array`), so a server without e-mail still lets people sign up |

The code needs working SMTP ([E-mail (SMTP)](doc:providers/email-smtp)). The platform reads the setting from `GET /auth/config`.

### Coming from the pricing page

The website's pricing buttons open sign-up with the chosen plan, for example `/signup?plan=pro&cycle=yearly` (`plan` can be `starter`, `pro` or `enterprise`). The form then shows *Your trial includes everything. The Pro Yearly plan will be ready when you subscribe.* The choice is remembered through the e-mail code and social sign-in, offered again at the end of onboarding, and preselected on **Billing → Switch plan** ([Billing, Plans & Limits](doc:admin/billing)). You still start on the free trial; nothing is charged until you subscribe.

### Sign up with Google, Facebook or Apple

When social sign-in is configured (see [below](#google-facebook-and-apple-sign-in)), the sign-up page shows the same buttons under the form. A new account created this way gets a workspace named after the **Business name** you typed (or *Your name's Business* if the field is empty) and goes to onboarding.

## Sign in

The sign-in page (`/signin`) offers two ways in. Switch between them with the button under the form: **Sign in with an email code** or **Sign in with a password**.

### With a password

:::steps
### Enter your credentials
Type your **Email** and **Password**. The eye icon shows or hides the password.

### Sign in
Click **Sign in**. A wrong combination shows *These credentials do not match our records.* under the password field.
:::

### With an e-mail code

:::steps
### Ask for a code
Click **Sign in with an email code**, type your **Email** and click **Email me a code**.

### Enter the code
A 6-digit code arrives by e-mail. Type it in the **6-digit code** boxes (you can paste it) and click **Verify and sign in**. **Send a new code** requests another one.
:::

| Code rule | Value |
|---|---|
| Valid for | 10 minutes |
| Wrong attempts allowed | 5, then request a new code |
| Wait before requesting another code | 30 seconds |

The sign-in endpoints are rate-limited to 10 requests per minute per client. A session token is valid for 30 days; after that you sign in again.

### Google, Facebook and Apple sign-in

Under the password / e-mail code switch, the sign-in page can show **Sign in with Google**, **Continue with Facebook** and **Continue with Apple**. Each button appears only when its setting is filled in the platform's build environment:

| Button | Platform variable(s) |
|---|---|
| Google | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` |
| Facebook | `NEXT_PUBLIC_FACEBOOK_APP_ID`. Add `https://app.yourdomain.com/signin` as a valid OAuth redirect URI in the Facebook app. |
| Apple | `NEXT_PUBLIC_APPLE_CLIENT_ID` and `NEXT_PUBLIC_APPLE_REDIRECT_URI` (a Return URL registered for the Apple Services ID) |

With none of them set, the page shows only the password and e-mail code options. The provider's token is checked by the API (`/auth/google`, `/auth/facebook`, `/auth/apple`), so the API needs the matching provider settings too. Someone signing in this way for the first time gets a new account and workspace and goes through onboarding. See [Google Sign-In & Sheets](doc:providers/google).

### Where you land

After a successful sign-in the platform decides the next screen:

1. **Two-step verification** if the workspace has 2FA switched on.
2. **Choose a workspace** if you belong to more than one business.
3. **Onboarding** if you are the workspace's **Owner** and haven't finished onboarding yet. Other members never see it.
4. Otherwise the first page your role can open: the **Dashboard** for owners, administrators and dashboard viewers, the **Team inbox** for operators, **Campaigns** for broadcast managers, and so on (see [Team, Teams & Roles](doc:admin/team-roles)).

If you opened a deep link while signed out (for example a conversation link from a notification e-mail), you return to that page after signing in.

## Demo access card

When the platform is built with `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` set, a dashed **Demo access** card appears under the sign-in form with the demo e-mail and password. Clicking it (**Click to fill**) fills both fields and shows *Demo credentials filled. Press Sign in.* Leave either variable empty to hide the card.

The live demo uses `demo@omniconnect.test` / `Demo@12345`. On your own installation create or reset a demo workspace, and fill it with sample data, with:

```bash
php artisan omniconnect:demo-account --email=demo@example.com --password='Choose-A-Demo-Pass1' --business="Demo Store"
php artisan omniconnect:demo-data --email=demo@example.com
```

See [Demo Account](doc:installation/demo-account), [Sample Data & Demo Reset](doc:installation/sample-data) and [Demo Instructions](doc:admin/demo-instructions).

## Two-step verification

Two-step verification (2FA) is switched on per workspace by its owner or an administrator in **Settings → Security** (see [Profile & Security (2FA)](doc:admin/security)). When it is on, everyone signing in to that workspace sees **Two-step verification** after the password or e-mail code step.

| Method | What you enter |
|---|---|
| **E-mail** | The 6-digit code sent to your e-mail address. **Resend code** sends a new one. |
| **Authenticator app** | The 6-digit code from your authenticator app (TOTP). |
| **Recovery code** | Click **Use a recovery code** and enter one of the workspace's saved recovery codes (`xxxxx-xxxxx`). Each works once. |

Click **Verify**. The verification session lasts 10 minutes; after that the screen shows *Verification session expired. Sign in again.* **Use another account** returns to the sign-in page.

## Choose a workspace

One person can be a member of several businesses, for example an agency operator who works for two clients. When you belong to more than one, **Choose a workspace** (`/auth/accounts`) lists each business with its logo and your roles there. Click one to open it.

You can switch at any time: open the account menu (your name, top right) and choose **Switch or add workspace**. Data never mixes between workspaces; each one has its own contacts, inbox, templates, plan and team.

## Accept an invitation

Owners and administrators invite teammates from **Settings → Members** or the onboarding wizard. The invitee receives an e-mail with a link to `/accept-invite?token=…`, valid for 7 days.

:::steps
### Open the link
The page shows **Join *Business name***, who invited you and the roles you were given.

### Complete your account
Your **Email** is fixed. If you do not have an OmniConnect account yet, enter **Your name** and **Create a password** (at least 8 characters, with a letter and a number). If you already have an account with that e-mail, the token in the link is enough: no password or other fields are asked (*Accepting adds this workspace to it*).

### Accept
Click **Accept invitation**. You are signed in to the new workspace and taken to the first page your role can open.
:::

If the link is incomplete the page says *This invitation link is missing its token. Open the link from your email again.* If it has expired, ask an administrator to use **Resend invitation** ([Team, Teams & Roles](doc:admin/team-roles)).

## Forgot password

:::steps
### Request a code
On the sign-in page click **Forgot password?** (`/forgot-password`). On **Reset your password**, enter your **Email** and click **Send code**. If an account exists for that e-mail, a 6-digit code is sent to it.

### Choose a new password
On **Choose a new password**, enter the **6-digit code**, a **New password** (at least 8 characters, with a letter and a number) and **Confirm new password**, then click **Update password**. **Resend code** sends a fresh code.

### You're signed in
The password is changed, every other session of your account is signed out, and you are signed straight in with the new password (through two-step verification or the workspace choice, if they apply).
:::

Behind the screen, the code is requested with `POST /otp/send` (`purpose: password_reset`) and the new password is set with `POST /auth/reset-password`.

Signed-in users change their password in **Settings → Profile** instead.

## The onboarding wizard

A new workspace opens `/onboarding`: *Welcome, (first name). Three quick steps and your team can start replying on WhatsApp.* A progress bar shows **Connect WhatsApp → Business profile → Invite your team → All set**. Every step can be skipped and done later from Settings.

![Onboarding wizard](/docs/omniconnect/images/platform-onboarding.webp "The onboarding wizard: connect WhatsApp, business profile, invite your team")

:::steps
### Connect WhatsApp
The **Connect your WhatsApp number** card offers **Continue with Facebook** with the **Connect with Meta** button (Meta's Embedded Signup popup, when it is configured) or the manual fields **WhatsApp Business Account ID**, **Phone number ID** and **Permanent access token** (a system-user token with `whatsapp_business_messaging` and `whatsapp_business_management`) from your Meta app (WhatsApp → API setup). If a number is already connected you see *Your number … is connected.* and **Continue**. Choose **I'll connect later** to skip. Full instructions: [Meta App & WhatsApp Cloud API](doc:providers/meta-app) and [Embedded Signup & Phone Numbers](doc:providers/embedded-signup).

### Business profile
*Tell customers who you are.* These fields are shown on your WhatsApp business profile:

| Field | Notes |
|---|---|
| **About** | Up to 139 characters |
| **Industry** | Retail, Apparel, Beauty, Edu, Finance, Grocery, Health, Hotel, Prof services, Restaurant, Travel or Other |
| **Website** | A full `https://` address |
| **Contact email** | Shown to customers |
| **Description** | Up to 512 characters |

Click **Save and continue**, or **Skip for now**. Saving needs a connected number, because the profile is stored at Meta.

### Invite your team
*Bring your team.* Add a row per person with **Name**, **Email** and **Role** (every role except Owner; **Operator** is preselected). **Add another** adds rows. **Send invites** e-mails each person an invitation; rows without a name or a valid e-mail are ignored. If some invites fail, the error is shown and you stay on the step.

### All set
*You're ready.* Click **Go to the dashboard**. If you chose a plan on the pricing page, you get **Choose the Pro Yearly plan** (or the plan you picked), which opens it on **Billing → Switch plan**, and **Start with the free trial**.
:::

Finishing the wizard is stored on the workspace (`POST /onboarding/complete`; `GET /onboarding` reads the state, and the business carries `onboarding_completed`). It never shows again, on any device. Only the **Owner** of a workspace that hasn't finished it is sent to `/onboarding` after signing in; invited members go straight to their first page.

## Signing out

Open the account menu and choose **Sign out**. The session token is revoked on the API and the realtime connection is closed.

## Related

:::cards
- [Dashboard](doc:admin/dashboard) What every number on the home page means.
- [Team, Teams & Roles](doc:admin/team-roles) Invite people and decide what each role can open.
- [Profile & Security (2FA)](doc:admin/security) Turn on two-step verification and change your password.
- [WhatsApp Channel](doc:admin/channel) Connect or change the WhatsApp number later.
:::
