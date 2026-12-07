---
title: Demo Logins
description: How the Try a demo account panel on the Evento sign-in screen works, which accounts it fills in, how to change them and how to hide the panel in production builds.
---

The sign-in screen shows a **Try a demo account** panel below the sign-in card (on a phone, scroll down a little). It lets reviewers, clients and testers see a fully populated host or attendee account with one tap, without typing an e-mail address.

![Sign in with demo accounts](/docs/evento/images/app-signin-demo.webp "The demo panel below the Sign In card")

## What it does

The panel has a **DEMO** badge, the title *Try a demo account*, the hint *Tap an account to fill in the form, then press Sign In.*, two account tiles and the line *Password for all demo accounts: Evento@2026*.

| Tile | Account | What the account shows |
|---|---|---|
| **Ava Chen** · Host | `ava.host@example.com` | Runs AI events across the US: dashboards, sales, check-in. Growth plan, five hosted events (two past with check-ins and feedback), a private dinner with approvals, an e-mail campaign, an organization and a host subscription plan with subscribers |
| **Leo Martinez** · Attendee | `leo.demo@example.com` | Has tickets, connections, chats and a feed. Evento Member plan, paid and free tickets, past check-ins, connections and pending requests, direct, group and event chats, saved events |

Tapping a tile switches the form to the **Email** tab, fills in the e-mail and password and shows *Demo account filled in. Tap Sign In.* It **never signs in by itself**; the user still taps **Sign In**. The panel only appears in sign-in mode, never on **Create My Account**.

:::warning The accounts must exist in your project
The tiles only fill in the form. The accounts themselves are created by the demo data script. Run `node tools/seed_demo.js` against **your** Firebase project first ([Load the Demo Data](doc:installation/demo-data)); otherwise **Sign In** fails with an incorrect e-mail or password error.
:::

## Where it is defined

```dart title="lib/features/auth/widgets/demo_logins.dart"
/// Turn off for a production release with `--dart-define=DEMO_LOGINS=false`.
const kShowDemoLogins = bool.fromEnvironment('DEMO_LOGINS', defaultValue: true);

const kDemoAccounts = [
  DemoAccount(role: 'Host', name: 'Ava Chen', email: 'ava.host@example.com', …),
  DemoAccount(role: 'Attendee', name: 'Leo Martinez', email: 'leo.demo@example.com', …),
];
```

The password is `DemoAccount.password = 'Evento@2026'`. The panel is added in `lib/features/auth/widgets/auth_panel.dart` with `if (!_up && kShowDemoLogins)`.

## Hide the panel in production

The panel is **on by default**. Pass `DEMO_LOGINS=false` at build time to remove it:

```bash title="Terminal"
flutter build appbundle --release --dart-define=DEMO_LOGINS=false
flutter build ipa --release --dart-define=DEMO_LOGINS=false
flutter build web --release --dart-define=DEMO_LOGINS=false
```

`bool.fromEnvironment` is a compile-time constant, so the panel and its texts are removed from the build entirely, not just hidden.

:::danger Check your deploy script
`tools/deploy_web.sh` runs `flutter build web --release` **without** the flag, so the deployed web app shows the demo panel. That is intended for a public demo site. For your production web app, add `--dart-define=DEMO_LOGINS=false` to the build line in the script ([Web Build](doc:app/web-build)).
:::

Decide per build:

| Build | Recommended |
|---|---|
| Public demo web app for buyers or clients | Panel **on** |
| Play Store and App Store releases | Panel **off**. Give store reviewers a dedicated account in the review form instead ([Google Play Listing & Review](doc:app/play-console)) |
| Your production web app | Panel **off** |
| Internal testing builds | Either |

## Use your own demo accounts

To show your own accounts, edit `kDemoAccounts`:

```dart title="lib/features/auth/widgets/demo_logins.dart"
const kDemoAccounts = [
  DemoAccount(
    role: 'Host',
    name: 'Your Host',
    email: 'host.demo@yourbrand.com',
    blurb: 'Hosts weekly meetups with ticket sales and check-in',
    icon: Icons.mic_external_on_outlined,
    tone: 0, // index into AppColors.pastels (0 lilac, 1 peach, 2 mint, 3 sky, 4 butter, 5 blush)
  ),
];
```

Create the accounts in Firebase Authentication with the password you set in `DemoAccount.password`, and give them realistic data. Use addresses at a domain you control or `example.com`, never real customer addresses.

:::tip Reset the demo data
Visitors can change demo accounts (book tickets, send messages, edit profiles). Run `node tools/seed_demo.js` again to top up missing data, or `node tools/seed_demo.js --clean` followed by a fresh seed to start over. `node tools/reconcile.js --dry` reports drift in counters ([Test & Maintenance Tools](doc:api/tools)).
:::

## Admin Panel demo logins

The Admin Panel has its own *Try a demo account* panel (super admin, moderator and support) that uses the same `DEMO_LOGINS` flag. See [Demo Instructions](doc:admin/demo-instructions).

**Next:** [App Features Tour →](doc:app/features-tour)
