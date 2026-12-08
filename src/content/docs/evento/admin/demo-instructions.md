---
title: Demo Instructions
description: Live demo links and demo logins for the Evento app and Admin Panel, a suggested 15-minute tour, and how to run or switch off the demo on your own installation.
---

Use the live demo to explore Evento before installing it, or to check how a feature is meant to behave. The demo runs the same code that ships in the package, with the demo dataset from `tools/seed_demo.js` (AI events across the USA).

## Live demo links

| What | URL | Login |
|---|---|---|
| **Evento app (web)** | [https://evento-infidec.web.app](https://evento-infidec.web.app) | Host `ava.host@example.com` or attendee `leo.demo@example.com` |
| **Admin Panel** | [https://evento-infidec-admin.web.app](https://evento-infidec-admin.web.app) | Super admin `admin.ops@example.com`, moderator `demo.moderator@example.com`, support `demo.support@example.com` |

The password for every demo account is **`Evento@2026`**. You do not need to type anything: both sign-in screens show a **Try a demo account** panel. In the app it sits **below the sign-in card** (scroll down a little on a phone) and only appears in **Sign In** mode, not on **Sign Up**. Tap a tile to switch to **Email** and fill in the form, wait for "Demo account filled in. Tap Sign In.", then press **Sign In**. The panel never submits on its own.

![App sign-in with demo tiles](/docs/evento/images/app-signin-demo.webp "The app sign-in: tap Ava (host) or Leo (attendee) to fill in the form")
![Admin sign-in with demo tiles](/docs/evento/images/admin-signin.webp "The Admin Panel sign-in: super admin, moderator and support tiles")

| Demo account | Who | What you will see |
|---|---|---|
| **Ava Chen** (`ava.host@example.com`) | Host, San Francisco. Founder of the Bay Area AI Collective | Growth plan, payouts connected (test), verified. Hosts 5 events (2 past with check-ins and feedback), a private dinner with approvals and one pending request, a sent email campaign, an organization and the "AI Collective Insider" subscription plan with 4 subscribers |
| **Leo Martinez** (`leo.demo@example.com`) | Attendee, Austin. ML engineer | Evento Member plan. Paid tickets (one bought with promo `BUILDERS20`), a free virtual RSVP, a "maybe", 2 past events checked in with feedback, 8 connections plus 2 pending, direct, group and event chats, saved events, a subscription to Ava's plan and a donation |
| **Ops Team** (`admin.ops@example.com`) | `super_admin` | Every module, including **Admin Team & Roles** |
| **Mia Moderator** (`demo.moderator@example.com`) | `moderator` | Reports, posts, chats and suspensions; no refunds or broadcasts |
| **Sam Support** (`demo.support@example.com`) | `support` | Read-only lookups of users and orders |

:::warning The demo is shared
Every visitor uses the same demo accounts, so events, posts, chats and settings may have been changed by someone else. Resets are **not guaranteed**. Do not enter real personal data. Payments run with **test keys** only: no card is ever charged. Your own installation uses **your** Firebase project and never connects to the demo.
:::

## What the demo will not do

- **Payments** use the gateways' **test mode**. At checkout choose **Card** (Stripe's test page: card `4242 4242 4242 4242`, any future date, any CVC) or **PayPal** (sandbox), or the simulated **Demo card**. No real money moves. Cancelling a Stripe or PayPal booking refunds it in the provider's test environment.
- **Emails** are not sent to the demo accounts: they all use `@example.com`, which Evento never emails (`skipped-example`). Your own installation sends real emails over your SMTP account.
- **SMS campaigns** are delivered **in-app** only. Allowances and overage are tracked, but no SMS leaves the system.
- **Host payouts** run in test mode; no money is transferred to hosts.
- **Push notifications** appear in the in-app notification centre, not on the lock screen.
- **AI** features use the built-in template generator unless the project has a `GEMINI_API_KEY`.
- **Identity verification** is approved automatically on upload.
- **Admin Panel changes.** The three demo staff accounts are **read-only**. You can open every module their role allows, with real data, but every change (saving settings, refunds, broadcasts, moderation, role changes) is refused with *"This is a read-only demo account: changes are disabled in the live demo."* A banner at the top of the console says so.

## Suggested tour (15 minutes)

1. **Sign in as Leo.** Open the app, tap the **Leo Martinez** tile and sign in. Look at **Home**: the **Your Next Event** ticket, **Explore by category**, **Happening this week**, the city list and **My Feed**. Sign out and open Home as a guest to see the **Featured** carousel instead.
2. **Open an event.** Choose *GenAI Builders Night* and look at the ticket tiers, the host, the guest list and the map.
3. **Book a ticket.** Tap **RSVP Now from …**, pick a tier, try the promo code `AICOLLECTIVE`, answer the pre-event questions and pay with the saved test card. Open **View Ticket** to see the QR ticket.
4. **Network.** Open **Network** to see Leo's connections and pending requests, then try **Add to Network**, and **My QR code** on the profile.
5. **Matching.** From an event, open matching, swipe through suggestions and look at the AI intro.
6. **Messages.** Open a direct chat, the group chat and the event chat.
7. **Switch to Ava.** Sign out and sign in with the **Ava Chen** tile. Open one of her events and tap **Manage Event**: sales, guests, check-in, promo codes, campaigns, roles and requests.
8. **Create an event with AI.** Tap **+**, choose **Create with AI**, type something like "AI founders breakfast in San Francisco next Friday 9am" and review the draft before publishing.
9. **Plans.** Open Ava's host plan page and the plans paywall to see Evento plans and credits.
10. **Admin Panel.** Open the console and sign in with the **Ops Team** tile. Look at the **Dashboard**, then open **Events** and find the event you booked; your test order is under **Orders & Payments**.
11. **Moderate.** Open **Community (Posts)** and try **Hide** on a post: the read-only demo account is refused. Then open **Audit Log** and look at the before/after diffs of earlier changes.
12. **Try the roles.** Sign out and sign in with **Sam Support**. The same detail pages show no action buttons, and **Admin Team & Roles** is not available.

![Event detail](/docs/evento/images/app-event-detail.webp "An event page in the app: ticket tiers, host, guests and RSVP Now")

![Admin events](/docs/evento/images/admin-events.webp "The same events in the Admin Panel")

## Run your own public demo

The demo panels ship **switched on** (`defaultValue: true`) because they point at the `@example.com` demo accounts. On your installation they only work after you have created those accounts with [Load the Demo Data](doc:installation/demo-data) and [Create the Super Admin](doc:installation/super-admin).

| File | Panel shown on | Accounts listed |
|---|---|---|
| `evento_app/lib/features/auth/widgets/demo_logins.dart` | App sign-in | `kDemoAccounts`: Ava Chen (host) and Leo Martinez (attendee) |
| `evento_admin/lib/features/auth/demo_logins.dart` | Admin Panel sign-in | Ops Team (super admin), Mia Moderator, Sam Support |

```dart title="evento_app/lib/features/auth/widgets/demo_logins.dart"
/// Turn off for a production release with `--dart-define=DEMO_LOGINS=false`.
const kShowDemoLogins = bool.fromEnvironment('DEMO_LOGINS', defaultValue: true);
```

:::steps
### Create the demo accounts
Run `node tools/seed_demo.js` for the app accounts and `node tools/set_admin.js` with `--create` for the three staff accounts ([Load the Demo Data](doc:installation/demo-data)).

### Make the demo staff accounts read-only
Add `--demo` to the three `set_admin.js` commands ([Create the Super Admin](doc:installation/super-admin#optional-the-demo-staff-accounts)). The accounts get the extra claim `demo: true`: they can open every screen of their role, but the server refuses every change, so visitors cannot invite staff, change roles, send broadcasts, refund orders or moderate content on your public demo.

### Use a separate Firebase project if you can
A public demo is easiest to keep clean in its own Firebase project, separate from your production users.

### Build and deploy
Build normally (the panels are on by default) and deploy both sites ([Build & Deploy to Hosting](doc:installation/hosting)).
:::

## Switch the demo panels off for production

Build both apps with the dart-define below. Do this for every **production** web build, Android bundle and iOS archive:

```bash title="Terminal"
flutter build web --release --dart-define=DEMO_LOGINS=false
flutter build appbundle --release --dart-define=DEMO_LOGINS=false
flutter build ipa --release --dart-define=DEMO_LOGINS=false
```

:::danger Never ship demo logins to production
The demo password is compiled into the app and shown to every visitor. Anyone can sign in with it. On a production installation, either build with `DEMO_LOGINS=false` or never create the demo accounts, and never give a real staff account the password `Evento@2026`. A demo **super_admin** account on a live installation would let any visitor refund orders and change roles.
:::

## Questions

- E-mail: [contact@infidec.com](mailto:contact@infidec.com)
- [Support](doc:support) · [FAQs](doc:faqs)

**Next:** [Third-Party Service Costs →](doc:admin/third-party-costs)
