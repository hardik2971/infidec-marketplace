---
title: Profile & Security (2FA)
description: Edit your OmniConnect profile, photo and password, and protect every sign-in to the workspace with two-step verification by authenticator app or e-mail code.
---

Two pages under **Settings → Your account** cover the signed-in person:

- **Profile** (`/settings/profile`): your name, photo, phone and password.
- **Security** (`/settings/security`): two-step verification (2FA) for signing in to the workspace.

Both pages are visible to every member, whatever their role. The profile behind them (`GET` / `PATCH /users/me`) works for every role too, so an operator or a contact manager can update their own name, phone, photo and password.

![Security](/docs/omniconnect/images/platform-settings-security.webp "Settings → Security: two-step verification with authenticator app or e-mail code")

## Profile

The top card shows your photo, name and e-mail.

### Photo

- Click **Upload photo** (or the camera button on the avatar) and pick a JPG, PNG or WebP image up to 5 MB. Your photo appears in the team inbox and member lists.
- **Remove** deletes it; your initials are shown instead.

### Personal details

| Field | Notes |
|---|---|
| **Full name** | Shown to teammates and, when replies are signed, to customers |
| **Email** | Your sign-in e-mail. *Contact an administrator to change your sign-in email.* |
| **Phone** | Optional |

Click **Save changes**.

### Change your password

:::steps
### Enter your current password
Type it in **Current password**.

### Choose a new one
Enter the **New password** twice (**Confirm new password**). It needs at least 8 characters with letters and numbers, and must differ from the current one.

### Save
Click **Change password**. You stay signed in on this device; every other session of your account is signed out.
:::

Forgot your password? Use **Forgot password?** on the sign-in page ([Sign Up, Sign In & Onboarding](doc:admin/getting-started)). An administrator can also send you a temporary password from **Settings → Members** ([Team, Teams & Roles](doc:admin/team-roles)).

## Two-step verification (2FA)

Two-step verification asks for a 6-digit code after the password.

:::note 2FA is per business, not per member
In OmniConnect two-step verification is a **workspace setting**. Once it is on, **every member** signing in to the workspace must enter a code, with the same method. There is no personal on/off switch. Only the **Owner** and **Administrators** can turn it on or off and manage recovery codes; other members see its status.
:::

| Method | How members get the code |
|---|---|
| **Authenticator app** | Google Authenticator, 1Password, Authy or similar. Works offline. The workspace has one shared authenticator key, so every member adds the same key to their app. |
| **Email code** | A 6-digit code is e-mailed to the member each time they sign in. Needs working SMTP. |

The **Two-step verification** card shows **On** or **Off**. When on, it says where the codes come from.

### Turn on with an authenticator app

:::steps
### Start
On **Settings → Security**, click **Turn on** and choose **Authenticator app**.

### Add the key to your app
Scan the **QR code** with your authenticator app. If you can't scan it, add an account by hand with the setup key shown below it (**Copy key**), or tap **Open in authenticator app** on a phone. The key is valid for 15 minutes; if it expires, start again.

### Verify
Enter the 6-digit code your app shows in **Enter the 6-digit code** and click **Verify and turn on**.

### Save your recovery codes
**Save your recovery codes** shows 10 one-time codes. Use **Copy codes** or **Download** (a text file, `omniconnect-recovery-codes.txt`) and keep them somewhere safe, then click **I've saved them**. They are shown only this once.

### Share the key with your team
Give the same key (or QR code) to each member through a secure channel so they can add it to their own authenticator app before they next sign in.
:::

### Turn on with e-mail codes

:::steps
### Start
Click **Turn on** and choose **Email code**. OmniConnect e-mails you a 6-digit code.

### Verify
Enter the code and click **Verify and turn on**.

### Save your recovery codes
Copy or download the 10 recovery codes and click **I've saved them**.
:::

### Recovery codes

Recovery codes let someone in when they can't get a verification code (a lost phone, an unreachable mailbox). Each code looks like `xxxxx-xxxxx` and works **once**, in place of a 6-digit code. Because 2FA belongs to the workspace, the codes do too: one set for the whole workspace.

- The **Recovery codes** card shows how many are left (for example **7 left**). It warns when few remain.
- **Generate new codes** issues a fresh set of 10. Confirm with a current code (or a recovery code); your old codes stop working, and the new ones are shown once in **Save your new recovery codes**.

### Signing in with 2FA on

After the e-mail and password, the sign-in page asks for the code. With **Email code**, the code is sent automatically and can be re-sent with **Resend code**. The sign-in challenge is valid for 10 minutes.

No code to hand? Click **Use a recovery code**, enter one of the saved recovery codes and continue. That code is then used up.

:::warning Keep a way in
With the authenticator method, everyone depends on the shared key. Store it, and the recovery codes, in your password manager. With the e-mail method, every member needs access to their mailbox and the server needs working SMTP ([E-mail (SMTP)](doc:providers/email-smtp)).
:::

### Turn off

Click **Turn off** on the card. In **Turn off two-step verification?** confirm with a code:

- **Authenticator app**: enter the current code from your app.
- **Email code**: click **Email me a code**, then enter the code.
- Or click **Use a recovery code instead** and enter one of the recovery codes.

Click **Turn off**. Sign-in is then protected by passwords only.

## Sessions

OmniConnect signs you in with a personal access token per device.

| To do this | Use |
|---|---|
| Sign out of the current device | **Sign out** in the account menu at the top right |
| Sign out all your other devices | Change your password (see above) |
| Sign a teammate out of every device | **Sign out everywhere** on **Settings → Members** (Owner and Administrator) |
| Lock out a teammate with a new password | **Send password reset** on **Settings → Members** |

## Related

:::cards
- [Team, Teams & Roles](doc:admin/team-roles) Invite members, reset passwords and sign members out.
- [Notification Preferences & Push](doc:admin/notification-settings) Choose which alerts reach you.
- [Sign Up, Sign In & Onboarding](doc:admin/getting-started) Signing in, forgotten passwords and workspaces.
- [Security, Tenancy, Roles & Plan Limits](doc:api/security) How the API protects data.
:::
