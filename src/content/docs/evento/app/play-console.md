---
title: Google Play Listing & Review
description: Create the Evento app in Google Play Console, fill in the store listing, App content and Data safety forms, give reviewers access and release through the testing tracks.
---

This page lists the listing fields, the App content answers and the Data safety table for Evento. Replace every name, text, URL and contact detail with your own before you submit.

**Before you start:** a Google Play developer account (one-time USD 25) at [play.google.com/console](https://play.google.com/console), and the signed `.aab` from [Android Release & Keystore](doc:app/deployment), built with `--dart-define=DEMO_LOGINS=false`.

## 1. Create the app

Play Console → **Create app**:

- App name, for example `YourBrand: Events & Networking` (max 30 characters).
- Default language.
- **App**, **Free**. Accept the declarations.

## 2. Store listing

Grow users → Store presence → **Main store listing**:

| Field | Source |
|---|---|
| Short description (max 80) | Your own text, for example "Discover events, get tickets and grow your network, all in one app." |
| Full description (max 4000) | Your own text covering event discovery, tickets and RSVPs, hosting and check-in, networking and matching, messages and plans |
| App icon | 512 × 512 PNG, exported from your 1024 × 1024 master icon ([Change Logo & App Icon](doc:app/change-app-logo)) |
| Feature graphic | 1024 × 500 PNG |
| Phone screenshots | 2 to 8 screenshots, for example Home, event page, checkout, ticket QR, Network, matching, Messages, Create with AI |

Store settings: category **Events** (or **Social**), up to five tags, your **contact e-mail**, your **website** and the **privacy policy URL**.

:::warning Replace the legal pages first
`web/privacy.html` and `web/terms.html` are short drafts marked *Draft for review* and list the demo support address. Publish your approved privacy policy and terms on your domain before you submit, and use that privacy URL here.
:::

## 3. App content

Policy and programs → **App content**. Complete every card:

| Section | Answer |
|---|---|
| Privacy policy | `https://<your-domain>/privacy.html` (or your own policy page) |
| Ads | No ads |
| App access | *All or some functionality is restricted*. Add reviewer instructions (below) |
| Content rating | Category *Social* or *Communication*. Users can interact and share content (chat, posts, profiles): **Yes**. Answer the remaining questions for your content. Expected: Teen or similar, depending on the region |
| Target audience | 18 and over |
| Data safety | See section 4 |
| Account deletion | Users can delete their account in the app (**Settings → Account Settings → Delete Account**, which calls the `deleteAccount` function). Google also asks for a **web link** where users can request deletion; provide a page or form on your website |
| Financial features | Payments are processed by third parties (Stripe, PayPal, Razorpay) on their own hosted pages; the app does not store card data |
| Government, news, health | No |

### Reviewer access

Evento needs an account for most features, so Google needs a working login. Create a **dedicated reviewer account** in your own project with realistic data: a ticket, a connection, a chat and, if you want reviewers to see hosting, an event they host. The demo data accounts work well for this if you loaded them ([Load the Demo Data](doc:installation/demo-data)). In **App access**, add instructions such as:

```text title="App access instructions"
YourBrand is an events and networking app. Guests can browse events, but tickets,
networking, messages and hosting need an account. Use the account below.

Email: <reviewer-account-email>
Password: <entered in the Console field only>

Bottom tabs: Home, Network, + (create an event), Messages, Profile.
Payments run in TEST mode: no real money is charged. On the card payment page use
4242 4242 4242 4242, any future expiry date and any CVC.
```

:::warning Keep reviewer credentials private
Type the password only into the Play Console field. Never put it in the repository, the listing or a shared document, and keep the account active for as long as the app is published. Do not hand reviewers the public demo password from the package.
:::

## 4. Data safety

- Does the app collect or share required user data types? **Yes**
- Is all data encrypted in transit? **Yes** (Firebase uses HTTPS)
- Can users request deletion? **Yes**, in the app and through your web link

| Data type | Collected | Shared | Purpose | Optional |
|---|---|---|---|---|
| Name | Yes | No | App functionality, Account management | Required |
| Email address | Yes | No | Account management, App functionality | Required for e-mail sign-up |
| Phone number | Yes | No | Account management (phone sign-in) | Optional |
| User IDs | Yes | No | App functionality, Account management | Required |
| Approximate location (city) | Yes | No | App functionality (events near you) | Optional |
| Photos | Yes | No | App functionality (profile, flyers, posts) | Optional |
| Messages (in-app chats) | Yes | No | App functionality | Optional |
| Other user-generated content (posts, comments, event details, answers) | Yes | No | App functionality | Optional |
| Purchase history | Yes | No | App functionality | Optional |
| Other info (birthday, gender, job title, company, interests) | Yes | No | App functionality, Personalisation | Optional |

Adjust the table to your build:

- **Precise location**: declare it only if you add device location ([Maps & Location](doc:app/maps-location)). Remove `ACCESS_FINE_LOCATION` from the manifest if you do not use it.
- **Payment info**: card, PayPal and UPI details are entered on the provider's hosted page (Stripe Checkout, PayPal, Razorpay) and processed by the provider; the app and Firestore keep only the order, the payment method, the card brand and last 4 digits. Declare *Financial info* (purchase history) according to each provider's guidance.
- **Email**: transactional emails (booking, receipt, refund) and email campaigns are sent to the account's address over your SMTP provider.
- **AI**: if you enable Gemini, event text and intro details are sent to Google for processing ([AI Features](doc:app/ai-features)). Data sent to a service provider that processes it on your behalf usually does not count as sharing; check Google's definitions.
- The camera is used for QR scanning on the device and for photos the user chooses to upload.

## 5. Testing tracks and release

:::steps
### Create a testing release
Test and release → Testing → **Internal testing** (or **Closed testing**) → **Create new release**. Upload `app-release.aab`, name the release `1.0.0 (1)`, add release notes and roll it out. On the **Testers** tab, create an e-mail list and share the opt-in link.

### Use Play App Signing
On the first upload, accept the **Google-generated app signing key**. Google re-signs the app for users; your `.jks` stays the **upload** key. Then copy the **App signing key** SHA-1 and SHA-256 from **Test and release → Setup → App integrity** into your Android app in Firebase (**Project settings → General → Your apps → Add fingerprint**), then download `google-services.json` again and upload a new build. Without them, **Continue with Google** and phone sign-in fail in the Play build even though they work in debug ([Google, Apple & Phone Sign-in](doc:app/social-login#google)).

### Meet the testing requirement
**New personal developer accounts** must run a **closed test with at least 12 testers for 14 days** in a row before they can apply for production access. Organisation accounts are exempt.

### Choose countries
Production → **Countries/regions**: add your markets.

### Promote to production
Production → **Create new release** → *Add from library* → select the tested build → **Send for review**. First reviews usually take a few days.
:::

## 6. Updates

Raise `version` in `pubspec.yaml` (for example `1.0.0+1` → `1.0.1+2`), update `AppInfo`, run `flutter build appbundle --release --dart-define=DEMO_LOGINS=false` and upload the new bundle to the same track.

## Checklist

- [ ] Upload key and passwords backed up
- [ ] Listing texts, icon, feature graphic and screenshots show your brand
- [ ] Privacy policy, terms and account deletion page live on your domain
- [ ] Reviewer account works; password only in the Console
- [ ] Data safety and App content completed for your build
- [ ] App signing key fingerprints added to Firebase
- [ ] Closed test finished (new personal accounts)

**Next:** [iOS Build & App Store →](doc:app/ios)
