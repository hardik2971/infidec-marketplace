---
title: Your Profile, QR & Insights
description: The Evento Profile tab, editing your profile and preferences, the digital business card QR, public profiles, profile insights, the Networking Score, achievements and the leaderboard.
---

The Profile tab is each user's home base: their tickets, hosted events, posts and badges. It is locked for guests. The code is in `lib/features/profile/` (`profile_tab.dart`, `edit_profile_screen.dart`, `my_qr_screen.dart`, `user_profile_screen.dart`, `insights_screen.dart`, `achievements_screens.dart`).

## 1. The Profile tab

![Profile](/docs/evento/images/app-profile.webp "Header, stats, actions and the profile tabs")

- **App bar**: **Notifications**, **Settings** and a menu with **NFC & QR card**, **Profile Insights**, **Leaderboard** and **My Subscriptions**.
- **Header**: photo, cover, name, username, headline, verified badge, plan badge (for example "Evento Member" or "Growth") and your Networking Score.
- **Stats**: **Networks**, **Followers**, **Events** and **Attended**.
- **Actions**: **Edit Profile**, **Share Profile** and **My business card**. Hosts also see **Set Up Subscription** ([Host Plans](doc:guide/host-plans)).
- A "Profile insight" line: "N profile views in the last 30 days."
- An **AI MATCHING** banner, "Match with new networks", with **Start Matching** ([AI Matching & Meetups](doc:guide/matching)).

### Profile tabs

| Tab | Content | Empty state |
|---|---|---|
| **Hosted** | Events you host, with Draft or Cancelled chips and a menu (Manage event, Analytics, Guest List, Share Event …) | "No Hosted Events Yet" with **+ Create Event** |
| **Attended** | Past events you had a ticket for, with **My tickets** | "No Attended Events Yet" |
| **Upcoming** | Events you are going to, with **View Ticket** | "No Upcoming Events" with **Browse Events** |
| **Posts** | Your feed posts | "No Posts Yet" with **+ Start a Post** |
| **Achievements** | Your milestone badges (see below) | |

## 2. Edit your profile

**Edit Profile** (`/profile/edit`) has two tabs and a **Save Changes** button.

**Profile Details**:

- Photo and cover photo ("Add a cover photo and up to 6 photos to your profile.").
- Title, **First Name** (required), Last Name, Birthday, Account Type (Individual or Organization).
- **Email**, **Phone Number** and **Username** are shown with **Change**, which opens the verified flows in Account Settings ([Settings](doc:guide/settings)).
- **City/Location** (for example "Atlanta, GA") and **Incognito Mode** ("When enabled, your networks can't see your location.").
- College/University, Company, Job title, About me (up to 2,500 characters) and **Sites & Social Accounts**.

**Preferences**: the three onboarding lists (vibes, people you want to meet, hobbies; up to 3 each), plus **Interests** (up to 5) and **Networking goals** (up to 3). Tap the pencil on a section to change it.

On save you see **Changes Saved!** The profile is stored in `users/<uid>`. The `onUserWritten` trigger checks the profile on every change and awards new badges ("New achievement unlocked!").

## 3. Your business card and QR

![My QR](/docs/evento/images/app-my-qr.webp "My Business Card with the QR code")

**My business card** or **NFC & QR card** opens **My Business Card** (`/profile/qr`): a card with your photo, headline and a QR code, "Let people scan this code with the Evento app to add you to their network instantly." Buttons: **Copy Link**, **Share** and **Scan someone's code**.

When someone scans it with **Scan QR Code** in the Network tab, the `connectByCard` function connects you both immediately, without a request. See [Network & Connections](doc:guide/network-connections).

:::note NFC
"Tap phones to exchange" is shown, but NFC exchange is not active in this version: on the web it reads "NFC isn't available on the web", and on phones the app asks you to use the QR code. QR exchange works everywhere a camera is available.
:::

## 4. Public profiles

Other people's profiles open at `/u/<uid>` (public, so links work for guests). They show the same header and stats with **Hosted**, **Posts** and **Achievements** tabs and these actions:

| Button | What it does |
|---|---|
| **Add** / **Pending** / **Accept** | Send, cancel or accept a connection request |
| **Message** | Opens a direct chat |
| **Subscribe** / **Subscribed** | Shown when the person sells a subscription plan |
| Bell | "Notifications from …": get notified about their **Events** and posts (`setFollow`) |
| Menu | **Share**, **Business Card**, **Remove network**, **Report** and **Block** |

**Block** ("They won't be able to find your profile, message you or see your posts. They won't be notified.") calls `blockUser`, which also removes the connection. **Report** asks for a reason (Impersonation, Spam or misleading, Harassment or bullying …) and creates a report for the moderators.

## 5. Profile Insights

![Insights](/docs/evento/images/app-insights.webp "Profile Insights with the date range and tiles")

**Profile Insights** (`/profile/insights`) loads data from the `profileInsights` Cloud Function for **Last 7 days**, **Last 30 days** or **Last 90 days**:

| Tile | Meaning |
|---|---|
| **Profile views** | Visits to your profile, with a "Profile views per day" chart |
| **Event views** | Views of events you host |
| **Revenue** | Ticket revenue per event, plus "Other (subscriptions, sponsorships)" |
| **Attendance** | Tickets sold across your events ("Total attendees", "Avg. per event") |
| **Events** | Events you hosted in the period, each with **Open event dashboard** |
| **SMS sent** / **Emails sent** | Campaign messages from your events |
| **Promo code redemptions** | Orders that used one of your codes |

Tap a tile for the detail page (`/profile/insights/<kind>`). Views are counted by the `trackView` function when someone else opens your profile or one of your event pages (your own visits are not counted).

## 6. Networking Score, achievements and leaderboard

![Achievements](/docs/evento/images/app-achievements.webp "Networking Score, tiers and milestone badges")

Every action earns points, stored on `users/<uid>.points` by the backend:

| Action | Points |
|---|---|
| Host an event (first publish) | +50 |
| Attend an event (RSVP or ticket) | +10 |
| Make a new connection | +5 (each side) |
| Publish a post | +2 |

Points are taken back when the action is undone (cancelled booking, deleted post, removed connection).

**Diamond tiers** by total score: Green (1,000, Newcomer), Red (5,000, Contributor), Blue (10,000, Connector), Purple (20,000, Leader), Gold (30,000, Influencer), Platinum (40,000, Visionary) and Black (50,000, Legacy Builder).

**Milestone badges**: Events Hosted, Events Attended and Networks each have ten badges at 10, 25, 50, 100, 250, 500, 1K, 2K, 5K and 10K. **Learn More About Achievements** explains the rules in the app.

The **Leaderboard** (`/profile/leaderboard`) ranks members by score ("All Time", "Top N") and highlights your own row.

## Tips

- Shared links use the web address in `lib/core/config/app_config.dart` (`webUrl`) and `kEventoWebBase` in `features/profile/profile_common.dart`. Change both to your own domain ([Change App Name](doc:app/change-app-name)).
- Sign out from the profile menu or from **Settings → Sign Out**.

## Related

- [Network & Connections](doc:guide/network-connections)
- [Settings, Payments & Privacy](doc:guide/settings)
- [Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding)
