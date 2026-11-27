---
title: Google Play Listing & Review
description: Create your re-branded VoxPilot app in Google Play Console, fill in the store listing, App content and Data safety forms, give reviewers a login and release through testing tracks.
---

This page walks through publishing your re-branded build on Google Play. Answers below are suggestions based on what the app does; review them for your own business and server setup before you submit.

**Before you start:**

- a Google Play developer account (one-time USD 25) at [play.google.com/console](https://play.google.com/console);
- the signed `.aab` from [Release Build & Keystore](doc:app/deployment), built with **your** package name and server address;
- your web app live on HTTPS, because the listing links to its privacy page.

## 1. Create the app

Play Console → **Create app**:

- App name, for example `YourBrand – AI Calling CRM` (max 30 characters).
- Default language, for example English (United Kingdom) or English (US).
- **App**, **Free**. Accept the declarations.

## 2. Store listing

Grow → Store presence → **Main store listing**:

| Field | Suggestion |
|---|---|
| Short description (max 80) | "Monitor AI voice agents, calls, leads and campaigns from your phone." |
| Full description (max 4000) | Live calls and transcripts, AI call insights, lead pipeline, campaign controls, contacts and Do-Not-Call, WhatsApp replies, analytics, team invitations, dark mode. Say clearly that a workspace account is required |
| App icon | 512 × 512 PNG, exported from the same artwork as `assets/brand/icon.png` |
| Feature graphic | 1024 × 500 PNG |
| Phone screenshots | 2 to 8 portrait screenshots: Home, Calls, call details, Leads, Campaigns, More |

Store settings: category **Business**, your **contact e-mail**, your **website** and the **privacy policy URL** `https://your-domain.com/privacy`. The web app ships a Privacy Policy page at `/privacy`; review its wording for your business ([Public Pages & Content](doc:web/public-pages)).

## 3. App content

Policy → **App content**. Complete every card:

| Section | Suggested answer |
|---|---|
| Privacy policy | `https://your-domain.com/privacy` |
| Ads | No ads |
| App access | *All or some functionality is restricted*. Add reviewer instructions (below) |
| Content rating | Category *Utility, Productivity, Communication or other*. Answer **No** to violence, sexual content, language, controlled substances and gambling |
| Target audience | 18 and over (business app) |
| News app / Government / Health | No |
| Financial features | None. The app shows credit balances but takes no payments; purchases happen on the website |
| Data safety | See section 4 |

### Reviewer access

The app requires an account, so Google needs a working login. Create a **dedicated reviewer workspace** on your production server with sample agents, calls, leads and a campaign. Do not use the demo password `Demo@1234`; the seeded demo data must not be loaded on a production server.

```text title="App access instructions"
This is a business app for teams that use the YourBrand AI calling platform.
Use the reviewer account below, which contains a sample workspace with
agents, calls, leads and campaigns.

Email: <reviewer-account-email>
Password: <entered in the Console field only>

After signing in you land on Home. Bottom tabs: Home, Calls, Leads,
Campaigns, More. Calls in this workspace are sample data.
```

:::warning Keep reviewer credentials private
Type the password only into the Play Console field. Never put it in the repository, the listing or a shared document, and keep the account active for as long as the app is published.
:::

## 4. Data safety

- Does the app collect or share required data types? **Yes**
- Is all data encrypted in transit? **Yes**, if your server address is `https://`
- Can users request deletion? **Yes**, through your support contact (Google may ask for an account-deletion URL; your `/contact` page can serve as the request form)

| Data type | Collected | Shared | Purpose |
|---|---|---|---|
| Name | Yes | No | App functionality, Account management |
| Email address | Yes | No | App functionality, Account management |
| Phone number (of contacts entered by the user) | Yes | No | App functionality |
| Messages (WhatsApp replies) | Yes | No | App functionality |
| Other user-generated content (notes, tasks, lead stages) | Yes | No | App functionality |
| Audio (call recordings, played back only) | No | — | — |
| Location, photos, contacts on the phone | No | — | — |
| Crash logs and analytics | No | — | — |

The app requests only the `INTERNET` permission. It does not read the phone's address book, camera or microphone. Data entered in the app is sent to **your** VoxPilot server.

## 5. Testing tracks and release

:::steps
### Create a testing release
Test and release → Testing → **Internal testing** (or **Closed testing**) → **Create new release**. Upload the `.aab`, name it `1.0.0 (1)`, add release notes and start the rollout. On the **Testers** tab create an e-mail list and share the opt-in link.

### Use Play App Signing
On the first upload accept **Use Google-generated key**. Google re-signs the app for users; your `.jks` stays the **upload** key. If you lose the upload key, Google can reset it.

### Meet the testing requirement
**New personal developer accounts** must run a **closed test with at least 12 testers for 14 days** in a row before they can apply for production access. Organisation accounts are exempt.

### Choose countries
Test and release → Production → **Countries/regions**: add the markets you serve.

### Promote to production
Production → **Create new release** → *Add from library* → select the tested build → **Send for review**. First reviews usually take 1–7 days.
:::

## 6. Updates

Raise `version` in `pubspec.yaml` (for example `1.0.0+1` → `1.0.1+2`), update the version text in the app, run `flutter build appbundle --release` and upload the new `app-release.aab` to the same track.
## Checklist

- [x] Upload key and passwords backed up
- [x] Listing texts, icon, feature graphic and screenshots show your brand
- [x] Privacy policy reachable at your domain
- [x] Reviewer account works on the production server; password only in the Console
- [x] Data safety and App content completed
- [x] Closed test finished (new personal accounts)

**Next:** [iOS Build & App Store →](doc:app/ios)
