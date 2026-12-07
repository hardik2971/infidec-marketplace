---
title: AI Matching & Meetups
description: Evento's Advanced Networking flow: the networking profile, verification, swiping for matches at an event or anywhere, mutual matches, Network Sync meetups, swipe limits and host AI intros.
---

AI matching ("Match with New Networks") helps attendees meet the right people instead of leaving it to chance. Users build a short networking profile, swipe through suggested people, and when both sides like each other they get a match, a chat and the option to book a meetup called a **Network Sync**. Hosts can also pair up their guests with **AI Network Match**. The code is in `lib/features/matching/`; the server side is `evento_backend/functions/src/matching.js` and `matching_core.js`.

## 1. Where to start

| Entry point | Who you see |
|---|---|
| Event page → **MEET PEOPLE** → **Start matching** | People going to (or Maybe for) that event |
| Profile tab → **AI MATCHING** → **Start Matching** | Any onboarded Evento user |
| Messages → **Matches** filter → **Match with New Networks** | Any onboarded Evento user |
| Event chat → "Network with people with similar interests!" | People at that event |

If you have not set up a networking profile yet, you go to **Set Up My Profile** first; otherwise straight to the swipe deck (`/match/swipe`).

## 2. Set up your networking profile

![Match setup](/docs/evento/images/app-match-setup.webp "Set Up My Profile: objectives, interests and availability")

"How do you want to set up your profile?" offers **Write My Profile Manually** or **Generate with AI** ("We'll fill in your info based on what we know about you."), which pre-fills the steps from your Evento profile. The steps are:

1. **Where are you based?** ("I'm based in").
2. **Profile Pictures**: "You can add up to 9 photos. Add at least 2."
3. **Your Intro**: anything you want matches to know.
4. **What are your objectives?** Up to 3, kept private and used for matching: Brainstorm with peers, Grow your team, Start a company, Business development, Invest, Explore projects, Mentor others, Organize Events, Raise funding, Find a cofounder.
5. **What are you interested in?** Pick from the list or add your own.
6. **Let's get the conversation rolling!** Conversation starters.
7. **When should we schedule your meetings?** Time slots in your local time zone; each meeting is 60 minutes.

**Finish** (or **Finish and Verify**) saves the profile on your user document (`matchProfile`).

## 3. Get verified

"We need to know it's you" offers three methods:

| Method | What the user does |
|---|---|
| **Connect LinkedIn** | Enters a `linkedin.com/in/…` URL |
| **Video selfie** | Follows the tips, agrees to "Let Evento store your data?" and records a short selfie |
| **Scan your ID** | Photographs the back of a driver's licence |

The `submitVerification` function stores the submission in `verifications` and sets `verified: true` on the profile, which adds the verified badge. **Skip** is allowed.

:::warning Verification auto-approves
There is no identity provider connected: any well-formed LinkedIn URL or uploaded file is approved immediately and kept for manual audit. Connect a KYC provider in `submitVerification` (`matching.js`) before you rely on the badge ([AI Features](doc:app/ai-features)).
:::

## 4. Swipe

![Matching](/docs/evento/images/app-matching.webp "The swipe deck with Pass, Connect and the reasons you matched")

The match hub has three tabs: **Match**, **Schedule** and **Profile**. On **Match**, each card shows photos (tap left or right to browse), name, headline, **Why you matched**, "Based in", "Looking to" (objectives), **Interests**, **Intro**, **Conversation starters** and **Availability**. The first time, a short tutorial explains "Swipe right to network", "Swipe left to pass" and "Tap to explore".

- **Connect** (swipe right) or **Pass** (swipe left). The other person never learns about a pass.
- **Undo last swipe** (rewind) brings back the last card.
- At the end: "You're all caught up" with **Refresh**.

**Behind the scenes:** `matchSuggestions` ranks up to 20 people by shared interests, shared objectives, shared hobbies and vibes, the same city and a small boost for verified people, skipping people you already swiped, your connections and blocked users. `swipe` records the choice in `swipes/<uid>/out/<targetId>`. If the other person already liked you, `createMatch` creates a match in `matches` and a match chat. If not, they get an anonymous "Someone wants to connect" notification.

## 5. Swipe limits

| Plan | Swipes | Rewind |
|---|---|---|
| **Explorer** | 10 free swipes per day, then swipe credits | No ("Rewind is a premium perk…") |
| **Evento Member** | 10 free per day, then swipe credits | Yes |
| **Founder Pass** | Unlimited | Yes |
| Unlimited swipes add-on | Unlimited for the period ($19.99/month or $99.99/year) | Yes |

The hub shows "N left" with **Get More** and **Upgrade**. When you run out: "You're Out of Swipes", a countdown "Free swipes refresh in: …" and **Get More Swipes**, which offers packs of 10 ($4.99), 25 ($9.99) and 50 ($16.99) or the unlimited add-on. Purchased swipes never expire and are used after the free daily ones. See [Evento Plans & Credits](doc:guide/plans-credits).

## 6. It's a match

When both people connect, **Network Match!** ("IT'S MUTUAL") appears: "You and <name> both want to connect." with **Send Network Sync**, **Message <name>** and **Keep swiping**. The match shows under **Messages → Matches** with "You matched! Say hello." Inside the chat you can **Rate This Match** (1–5, `rateIntro`). Unmatching (`unmatch`) deletes the match for both people and takes you out of the match chat.

## 7. Network Sync meetups

![Messages](/docs/evento/images/app-messages.webp "Network Sync invites arrive in the chat")

A Network Sync is a proposed one-to-one meetup.

:::steps
### Choose a time
**Schedule Network Sync** shows a calendar. Pick a day to see times that fit both people's availability ("No shared availability on this day." if none), then **Select time** and **Proceed**.

### Choose the format
**In-Person**: **Propose a Place** (place name and address) or pick one of your upcoming events. "You can propose up to 3 locations or events." **Virtual**: "We'll send a meeting link 30 minutes before the meeting."

### Add an intro
**Write manually**, or **AI Generated**, which calls `aiIntro` to draft a message from the reasons you matched.

### Send
**Send Network Sync Invite** calls `sendSync`. The invite appears as a card in your chat with that person, and they get "<name> invited you to a Network Sync".
:::

The other person opens the sync (`/sync/<id>`) and can **Accept** one of the proposals, **Decline Invite** or **Propose a different time**. Either side can **Change Date or Time**, **Switch to virtual meetup** / **Switch to in-person meetup** or **Cancel Meetup**; each change posts a line in the chat (`respondSync`). Virtual syncs get a Jitsi link (`https://meet.jit.si/Evento-<id>`). The scheduled `reminders` function sends "Your Network Sync starts in 30 minutes" with the link or place.

**My Schedule** (`/schedule`) lists your upcoming and past Network Syncs and events.

## 8. Host AI Network Match

Hosts can introduce their own guests. From the event's Manage menu choose **AI Network Match** (`/manage/<id>/intros`):

1. Pick a **Match Mode**: **Shared interests** (recommended), **Complementary objectives** (for example founders with investors) or **Random mix** (icebreaker). At least 2 attendees must be going.
2. **Run AI Match**. `hostIntroSuggestions` pairs the going attendees and shows each pair with a "% match" and the reasons.
3. **Accept** or **Skip** each pair (or **Accept All**), optionally edit **Message to include**, then **Send**.
4. "Intros Sent Successfully!" Each pair becomes a match with a chat that mentions the host (`sendHostIntros`), and appears in Messages as "You were introduced by an event host".

:::note AI in test mode
Matching scores are calculated by rules in `matching_core.js` and do not need an AI key. Only the intro text uses Gemini when `GEMINI_API_KEY` is set; otherwise a template sentence is used.
:::

## Related

- [Network & Connections](doc:guide/network-connections)
- [Messages & Group Chats](doc:guide/messages)
- [Networking admin](doc:admin/networking)
