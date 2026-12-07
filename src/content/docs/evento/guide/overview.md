---
title: User Guide Overview
description: How people use the Evento app, from browsing as a guest to buying tickets, networking and hosting events, with links to every user guide page.
---

The User Guide explains the Evento mobile and web app screen by screen, the way your users see it. Use it to learn the product before you rebrand it, to write your own help centre, or to train support staff. Admin panel tasks are covered separately in [Admin Panel Overview](doc:admin/overview).

The app code is in `evento_app/lib/features/` (one folder per feature) and every route is listed in `lib/app/paths.dart`. Anything that changes data goes through a Cloud Function in `evento_backend/functions/src/` ([Cloud Functions Reference](doc:api/cloud-functions)).

## Two journeys, one account

Every Evento account can attend **and** host. There is no separate host sign-up: anyone who is signed in can tap the **+** button in the bottom bar and create an event. What changes between the two journeys is the plan behind the account:

| | Attendee plans | Host plans |
|---|---|---|
| Free plan | **Explorer** | **Community** |
| Paid plans | **Evento Member**, **Founder Pass** | **Growth**, **Enterprise**, **Revenue Partner** (custom) |
| Where to change it | Settings → **Evento Plan** | Settings → **Evento Plan** |

See [Evento Plans & Credits](doc:guide/plans-credits) for prices and limits.

### The attendee journey

![Attendee journey](/docs/evento/images/evento-attendee-journey.webp "Discover, RSVP or buy, show the QR pass at the door, then connect with the people you met")

1. **Discover** events on Home, by city, on the map or with Ask AI search.
2. **RSVP** to a free event, **buy tickets** for a paid one, or **request to join** a private one.
3. Show the **ticket QR** at the door, where the host scans it.
4. **Connect** with people: connection requests, the digital business card, AI matching and chat.
5. After the event, **leave feedback** and keep the conversation going in Messages and the feed.

### The host journey

![Host journey](/docs/evento/images/evento-host-journey.webp "Create or generate an event, publish, sell and promote, check guests in, then review the summary")

1. **Create** an event step by step, or describe it and let **Create with AI** draft it.
2. Add **tickets**, promo codes, questions, a waiver, a fundraiser and co-hosts, then **publish**.
3. **Promote** it: share link, event QR, campaigns, organization listing, subscription plans.
4. **Run the door**: guest list, RSVP approvals, QR or manual check-in.
5. **Review** the sales dashboard and the post-event summary.

## The app at a glance

The bottom bar has five items: **Home**, **Network**, the **+** button (tooltip "Host an event"), **Messages** and **Profile**. Home opens on **Events**: your next event as a ticket (or a **Featured** carousel when you have no plans), **Explore by category**, **Happening this week**, cities and the full event list. **My Feed** next to it is the community feed. See [Home & Discover Events](doc:guide/home-discover).

The sign-in and sign-up screens are one card with a **Sign In** | **Sign Up** switch and an **Email** | **Mobile** switch, plus **Continue with Google** (and **Continue with Apple** on Apple devices). See [Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding).

![Home](/docs/evento/images/app-home.webp "Home with the Events and My Feed toggle and the Your Next Event ticket")
![Profile](/docs/evento/images/app-profile.webp "Profile with tickets, hosted events, posts and achievements")
![Create menu](/docs/evento/images/app-create-event.webp "The create wizard opened from the + button")

The **+** button opens "What would you like to create?" with four choices: **Create an Event**, **Create with AI**, **New Post** and **Subscription Plan**.

## Guests and locked features

People can use parts of the app without an account (the "Locked" flow in `lib/core/auth_gate.dart`). The router lets guests open the intro, sign-in pages, Home, event pages, search, city pages, Near Me, public profiles (`/u/…`), organization pages (`/org/…`) and plan pages (`/plan/…`).

- The **Network**, **Messages** and **Profile** tabs show a locked screen, "Sign in to see your Network" (or Messages, Profile), with a **Get Started** button.
- Any action that needs an account (RSVP, buy, like, comment, follow, share to your network, report, donate, host) opens the **Get Started** sheet with **Create Account** and **Sign In**.

![Locked tab](/docs/evento/images/app-locked-tab.webp "A guest opening the Profile tab")

## Test mode in this package

The package ships with real payment gateways and email, configured with **test** keys. Your users see real screens and real data, but:

| Area | What happens now |
|---|---|
| Payments | Stripe Checkout, PayPal and Razorpay hosted pages with test keys (card `4242 4242 4242 4242`): no real money moves. While `PAYMENTS_MODE=test`, a **Demo card** option (simulated, `testMode: true`) is also offered |
| Refunds | Gateway orders are refunded at the gateway; Demo card orders only in Evento |
| Host payouts | **Set Up Payouts** marks the account as connected immediately (no Stripe Connect) |
| Email | Real SMTP email: welcome, booking with QR, receipts, donation, refund and Email campaigns. Addresses at `example.com` are skipped |
| SMS campaigns | Counted against the allowance, delivered as in-app notifications only |
| Push notifications | In-app notification centre only (no FCM) |
| AI features | Template generator until you set `GEMINI_API_KEY` |
| Identity verification | Auto-approved when the upload is well formed |
| Maps | OpenStreetMap tiles, no API key |

[Payments](doc:app/payments), [Payment Gateways](doc:admin/payment-gateways), [Email (SMTP) & Templates](doc:admin/email-smtp), [AI Features](doc:app/ai-features) and [Push Notifications](doc:app/push-notifications) explain how to go live.

:::tip Try it with the demo accounts
On the live demo the sign-in page ends with **Try a demo account**: tap **Ava Chen** (host) or **Leo Martinez** (attendee) to fill in the form, then **Sign In**. All demo passwords are `Evento@2026`. See [Demo Instructions](doc:admin/demo-instructions).
:::

## Attending events

:::cards
- [Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding) Intro slides, the Sign In | Sign Up card (email, mobile code, Google, Apple), profile setup and preferences.
- [Home & Discover Events](doc:guide/home-discover) The redesigned Home: next event or featured events, categories, this week, city lists, filters, Near Me and Ask AI search.
- [Event Details & RSVP](doc:guide/event-details-rsvp) The event page, free RSVPs, Maybe, private requests, feedback.
- [Tickets, Checkout & Refunds](doc:guide/tickets-checkout) Ticket picker, promo codes, payment, the ticket pass and cancellations.
- [Your Profile, QR & Insights](doc:guide/profile) Profile tabs, business card, insights, achievements and leaderboard.
:::

## Networking

:::cards
- [Network & Connections](doc:guide/network-connections) Connection requests, suggestions, QR exchange and the network map.
- [AI Matching & Meetups](doc:guide/matching) Match profile, verification, swipes, matches and Network Sync meetups.
- [Messages & Group Chats](doc:guide/messages) Direct messages, groups, event chats and invite links.
- [Community Feed & Posts](doc:guide/community-feed) Posting, likes, comments, sharing and moderation.
:::

## Hosting events

:::cards
- [Create an Event](doc:guide/create-event) The four-step wizard: details, tickets, settings, preview and publish.
- [Create an Event with AI](doc:guide/create-with-ai) Describe the event and review the generated draft.
- [Manage Your Event](doc:guide/manage-event) The host view, the Manage menu, editing and cancelling.
- [Sales, Guests & Summary](doc:guide/sales-guests) Host dashboard, guest list, responses and the post-event summary.
- [Check-in & QR Scanning](doc:guide/check-in) Scan tickets, manual check-in and undo.
- [Promo Codes & Campaigns](doc:guide/promos-campaigns) Discounts and email or SMS campaigns.
- [Co-hosts, Roles & Requests](doc:guide/roles-requests) Co-hosts, sponsors, speakers and RSVP approvals.
- [Fundraising & Donations](doc:guide/fundraising) Fundraiser events and donations.
:::

## Plans, organizations and account

:::cards
- [Evento Plans & Credits](doc:guide/plans-credits) Attendee and host plans, the paywall and credit packs.
- [Host Plans (Subscriptions)](doc:guide/host-plans) Sell monthly or annual access to your events.
- [Organizations](doc:guide/organizations) Brand pages with admins, followers and event proposals.
- [Notifications](doc:guide/notifications) The notification centre, actions and reminders.
- [Settings, Payments & Privacy](doc:guide/settings) Account, cards, payouts, history, permissions and account deletion.
:::
