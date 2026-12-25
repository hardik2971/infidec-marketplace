---
title: Sign-in & Sessions
description: How the VoxPilot mobile app signs users in (including one-tap demo logins in demo mode), keeps the refresh token in secure storage, refreshes access tokens, switches workspaces and applies role permissions.
---

The mobile app uses the same sign-in API as the web app. No extra server setting is needed: any workspace user who can sign in on the website can sign in on the phone.

![Sign-in screen](/docs/voxpilot/images/app-login.webp "Sign-in with work email and password")
![Sign-in filled](/docs/voxpilot/images/app-login-filled.webp "Filled in and ready to sign in")

## The sign-in screen

| Element | What it does |
|---|---|
| **Work email** and **Password** | Signs in with `POST /api/v1/auth/login`. The eye icon shows or hides the password |
| **Forgot password?** | Opens a sheet that sends a reset link (`/auth/forgot-password`). The user completes the reset on the website |
| **Create a free account** | Opens `<server>/register` in the phone browser. Sign-up happens on the website, not in the app |
| Long-press on the logo | Changes the server address ([Connect to Your Server](doc:app/server-address)) |

### One-tap demo login

When the server runs in demo mode (`DEMO_MODE=true`, or unset outside production), the screen loads `/api/v1/public/config` and shows a **DEMO ACCOUNT** card for the **Workspace owner** with the e-mail and *Tap to fill*. Tapping it fills in the e-mail and password; the user then taps **Sign in**. Only the workspace-owner demo is offered in the app (the Super Admin cannot use the app). With demo mode off, or when the server can't be reached, the card is not shown. Turn demo mode off on a production server ([Demo Instructions](doc:admin/demo-instructions)).

The screen always uses the light theme, whatever the device setting. Too many failed attempts return *"Too many attempts. Please wait a few minutes and try again."*, which comes from the server's rate limit.

### Who can sign in

| Account | Result |
|---|---|
| Member of one or more workspaces | Signed in to the current workspace |
| User with no workspace | A *No workspace yet* screen with a **Sign out** button. Create a workspace on the website or ask a teammate for an invitation |
| Super Admin with no workspace | Refused: *"The mobile app is for workspace users. Platform admins can use the web admin console."* |

## How the session works

| Token | Lifetime | Where the app keeps it |
|---|---|---|
| Access token (JWT) | `ACCESS_TOKEN_TTL_MIN`, default 15 minutes | Memory only. Sent as `Authorization: Bearer …` |
| Refresh token | `REFRESH_TOKEN_TTL_DAYS`, default 30 days | The platform keystore through `flutter_secure_storage` (Android Keystore{ios:, iOS Keychain}) |

On login the server sets the refresh token as an HttpOnly cookie, named `vp_rt`, or `__session` when the server runs behind Firebase Hosting. The browser would store it automatically; the app reads it from the response and saves it in secure storage. It then:

1. Sends every API call with the access token and the headers `x-requested-with: voxpilot` and `x-client: voxpilot-mobile`.
2. On a **401** response, calls `POST /api/v1/auth/refresh` once with the saved cookie, then repeats the original request.
3. On app start, the splash screen uses the saved cookie to restore the session, so users stay signed in between launches.

The server rotates the refresh token on every refresh. If an old token is replayed outside a short grace window, the whole session is revoked. The app then shows *"Your session expired. Please sign in again."* on the sign-in screen.

If the phone is offline at launch, the app shows the sign-in screen but keeps the saved cookie, so the next launch with a connection restores the session.

The lifetimes are server settings in `.env` ([Environment Configuration](doc:installation/environment-configuration)). No change in the app is needed.

## Signing out

| Action | Where | Effect |
|---|---|---|
| **Sign out** | Bottom of **More**, or **Profile & settings** | Calls `/auth/logout` and deletes the saved cookie on this phone |
| **Sign out of all devices** | **Profile & settings → Account** | Calls `/auth/logout-all`, ending every session of the user, web included |

## Workspace switcher

Users who belong to more than one workspace can switch without signing out:

1. Open **More** and tap the profile card at the top.
2. Under **Workspace**, tap the workspace row (it shows **Switch** when there is more than one).
3. Pick a workspace in the *Switch workspace* sheet.

The app calls `/auth/switch-tenant`, receives a new access token and reloads every tab for the selected workspace.

## Roles and permissions

The session includes the user's workspace role and permission list. The app hides actions the role cannot use, for example:

| Permission | Shows |
|---|---|
| `calls.view` | Recent and live calls on Home |
| `campaigns.manage` | **New campaign**; start, pause, resume and cancel a campaign; end a live call |
| `agents.manage` | **Publish** on an agent; **Use for an agent** in the Voice library |
| `knowledge.manage` | **Add knowledge** |
| `forms.manage` | **Mark reviewed**, **Archive** and **Restore** on a form submission |
| `compliance.manage` | Editing business verification details, uploading documents and submitting (owners and admins) |
| `billing.manage` | **Buy credits or change plan** |
| `contacts.manage` | **Add contact**, edit, notes and Do-Not-Call |
| `leads.manage` | **Move stage** on a lead and ticking off tasks |
| `messaging.send` | The WhatsApp reply box |
| `members.manage` | **Invite** on the Team screen |

**More** tiles are hidden when the role lacks the matching `*.view` permission (for example `forms.view`, `knowledge.view`, `numbers.view` for Phone numbers and Verification, `integrations.view`, and `tenant.manage` for Workspace settings). Workspace owners see everything. The server enforces the same permissions, so hiding a button is a convenience, not the security boundary. Roles are managed on the web ([Team, Roles & Permissions](doc:admin/team-roles)).

## Profile & settings

**More → profile card** opens *Profile & settings*: **Edit name**, **Change password** (at least 10 characters with letters and numbers), **Sign out of all devices**, the workspace switcher, the **Appearance** choice (System, Light, Dark) and an **About** card with the server address and version. Unverified users also see **Verify your email — resend link**.

**Next:** [Change Package Name →](doc:app/change-package-name)
