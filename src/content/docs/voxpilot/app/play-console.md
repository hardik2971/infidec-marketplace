---
title: Google Play Listing & Review
description: Create your re-branded VoxPilot app in Google Play Console, fill in the store listing, App content and Data safety forms (including camera, photos and files for verification documents), give reviewers a login and release through testing tracks.
---

This page walks through publishing your re-branded build on Google Play. The answers below describe what the app (version `1.0.5+6`) actually does; review them for your own business and server setup before you submit.

**Before you start:**

- a Google Play developer account (one-time USD 25) at [play.google.com/console](https://play.google.com/console);
- the signed `.aab` from [Release Build & Keystore](doc:app/deployment), built with **your** package name and server address;
- your web app live on HTTPS, because the listing links to its privacy page.

## 1. Create the app

Play Console → **Create app**:

- **App name**, for example `YourBrand – AI Voice Agents` (max 30 characters).
- **Default language**, for example English (United States).
- **App**, **Free**. Accept the declarations.

## 2. Store listing

Grow → Store presence → **Main store listing**:

| Field | Suggestion |
|---|---|
| Short description (max 80) | "AI voice calling, leads, campaigns and analytics for your workspace." |
| Full description (max 4000) | Dashboard, live calls and transcripts with AI insights, recording playback, lead pipeline with appointments and tasks, campaign controls and new campaigns, AI agents with test chat and publishing, voice library, forms, knowledge uploads, contacts and Do-Not-Call, WhatsApp replies, analytics, business verification, notifications, team invitations, dark mode and workspace switching. Say clearly that a workspace account is required and that access depends on the user's role. |
| App icon | 512 × 512 PNG, exported from the same artwork as `assets/brand/icon.png` |
| Feature graphic | 1024 × 500 PNG |
| Phone screenshots | 2 to 8 portrait screenshots (for example 1080 × 1920): Home, Calls, call details, Leads, Campaigns, More |

Store settings: category **Business** (tags such as Business, Productivity, CRM), your **contact e-mail**, your **website** and the **privacy policy URL** `https://your-domain.com/privacy`. The web app ships a Privacy Policy page at `/privacy`; review its wording for your business ([Public Pages & Content](doc:web/public-pages)). Set a real support address in **Super Admin → Platform Settings → Branding → Support email** first, because the contact page and account-deletion requests rely on it.

## 3. App content

Policy → **App content**. Complete every card:

| Section | Suggested answer |
|---|---|
| Privacy policy | `https://your-domain.com/privacy` |
| Ads | No ads |
| App access | *All or some functionality is restricted*. Add reviewer instructions (below) |
| Content rating | Category *Utility, Productivity, Communication or other*. Answer **No** to violence, sexual content, language, controlled substances and gambling. For "users can interact or exchange content" answer **Yes**, because WhatsApp messages can be sent to leads. |
| Target audience | 18 and over (business app) |
| News app / Government / Health | No |
| Financial features | None. The app shows credit balances; **Buy credits or change plan** opens checkout on your website, and no payment happens inside the app |
| Data safety | See section 4 |
| Account deletion | A URL such as `https://your-domain.com/contact`, with text explaining that users e-mail support from their account address to have the account and its data deleted. The app has no in-app delete button. |

### Reviewer access

The app requires an account, so Google needs a working login. Create a **dedicated reviewer workspace** on your production server with sample agents, calls, leads and a campaign. Do not load the seeded demo data on a production server, and do not reuse the default demo password.

```text title="App access instructions"
This is a business app for teams that use the YourBrand AI calling platform.
Use the reviewer account below, which contains a sample workspace with
agents, calls, leads and campaigns.

Email: <reviewer-account-email>
Password: <entered in the Console field only>

After signing in you land on Home. Bottom tabs: Home, Calls, Leads,
Campaigns, More. No real calls are placed from the app.
```

:::warning Keep reviewer credentials private
Type the password only into the Play Console field. Never put it in the repository, the listing or a shared document, and keep the account active for as long as the app is published.
:::

## 4. Data safety

- Does the app collect or share required data types? **Yes**
- Is all data encrypted in transit? **Yes**, if your server address is `https://`
- Can users request deletion? **Yes**, through your support contact (see Account deletion above)

Every type below is **collected, not shared** (the data goes to **your** VoxPilot server, which you operate). Purposes: **App functionality** and **Account management**.

| Category | Data type | Why |
|---|---|---|
| Personal info | **Name** | User profile; contact records the user creates |
| Personal info | **Email address** | Sign-in; contact records |
| Personal info | **Phone number** | Contact records the user creates or edits |
| Personal info | **User IDs** | Account and workspace identifiers |
| Personal info | **Address** | Registered business address entered for business verification |
| Messages | **Other in-app messages** | WhatsApp replies sent from the app |
| Photos and videos | **Photos** | A photo of a business verification document, taken with the camera or chosen from the gallery, uploaded only when the user adds a document |
| Files and docs | **Files and docs** | Verification documents (PDF, PNG, JPG) and knowledge-base files (PDF, DOCX, TXT, MD) the user picks and uploads |
| App activity | **Other user-generated content** | Notes, tasks, lead stages, campaigns, form review status |

The app does **not** collect location, the phone's address book, audio (recordings are only *played*), health or financial info, device IDs, crash logs or analytics.

### Permissions

| Platform | Entry | Used for |
|---|---|---|
| Android | `android.permission.INTERNET` | Talking to your VoxPilot server |
| Android | `<queries>` for `android.media.action.IMAGE_CAPTURE` | Opening the camera app to photograph a verification document (no `CAMERA` permission is requested; the system camera app takes the picture) |
| Android | `<queries>` for `VIEW` with `https` | **Open on website**, **Buy credits or change plan** and opening uploaded documents in the browser |
{ios:| iOS | `NSCameraUsageDescription` | "VoxPilot uses the camera to photograph business verification documents." |}
{ios:| iOS | `NSPhotoLibraryUsageDescription` | "VoxPilot lets you choose a photo of a business verification document." |}

Photos are picked with the system photo picker and files with the system document picker, so no storage permission is declared in `AndroidManifest.xml`. Plugins can merge extra entries into the final manifest; check **Merged Manifest** in Android Studio (or the **App bundle explorer** in Play Console) before you answer the permission questions{ios:, and adjust the iOS texts in `ios/Runner/Info.plist` to your brand}.

## 5. Testing tracks and release

:::steps
### Create a testing release
Test and release → Testing → **Internal testing** (or **Closed testing**) → **Create new release**. Upload the `.aab` and name the release after the version, for example `1.0.5 (6)`. Add release notes and start the rollout. On the **Testers** tab create an e-mail list and share the opt-in link.

### Use Play App Signing
On the first upload accept **Play App Signing** (Google-generated app signing key). Google re-signs the app for users; your `.jks` stays the **upload** key. If you lose the upload key, Google can reset it.

### Meet the testing requirement
**New personal developer accounts** must run a **closed test with at least 12 testers for 14 days** in a row before they can apply for production access. Organisation accounts are exempt.

### Choose countries
Test and release → Production → **Countries/regions**: add the markets you serve.

### Promote to production
Production → **Create new release** → *Add from library* → select the tested build → **Send for review**. First reviews usually take a few days to a week.
:::

## 6. Updates

:::steps
### Raise the version
In `pubspec.yaml` raise both parts, for example `1.0.5+6` → `1.0.6+7`. The number after `+` (version code) must be higher than any bundle you have uploaded, on any track. The app shows the new version automatically ([Release Build & Keystore](doc:app/deployment#3-set-the-version)).

### Build the bundle
`flutter build appbundle --release`.{mp: On Windows, if the path contains `&`, build from a copy of the app folder in a path without `&` ([Release Build & Keystore](doc:app/deployment#windows-paths-with-or-spaces)).}

### Upload
Upload `build/app/outputs/bundle/release/app-release.aab` as a new release on the same track, then promote it.
:::

If the app now uses the camera, photos or files for the first time compared with your previous release (for example when you update from a build before `1.0.2`), update the **Data safety** form before you send the new release for review.

## Checklist

- [x] Upload key and passwords backed up
- [x] Listing texts, icon, feature graphic and screenshots show your brand
- [x] Privacy policy and support e-mail reachable at your domain
- [x] Reviewer account works on the production server; password only in the Console
- [x] Data safety lists photos and files for verification documents
- [x] App content completed; closed test finished (new personal accounts)

{ios:**Next:** [iOS Build & App Store →](doc:app/ios)}
