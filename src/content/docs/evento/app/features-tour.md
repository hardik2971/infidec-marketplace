---
title: App Features Tour
description: A tour of the Evento app for attendees and hosts, from Home, events and tickets to networking, matching, messages, hosting tools, plans and settings, with links to the full guides.
---

Evento is one app for two kinds of users. **Attendees** discover events, buy tickets or RSVP, network with people they meet and chat. **Hosts** create events (by hand or with AI), sell tickets, check guests in, run campaigns and sell subscription plans. Every account can do both; hosting tools appear as soon as someone creates an event.

This page is a map of the app. Each section links to the step-by-step page in the [User Guide](doc:guide/overview).

## Sign in

![Sign in](/docs/evento/images/app-signin-demo.webp "The Sign In card with the demo panel below")
![Mobile sign-in](/docs/evento/images/app-signin-phone.webp "The Mobile method with the country picker")

The sign-in and sign-up screens (`/sign-in`, `/sign-up`) are one card under the gradient Evento mark: a **Sign In** | **Sign Up** switch, an **Email** | **Mobile** method switch, the gradient primary button, "or continue with" and **Continue with Google** (plus **Continue with Apple** on iOS and macOS). The **Mobile** method has a country picker (United States and India pinned), per-country validation and a 6-digit code screen with **Paste code** and a 30-second resend timer. In sign-in mode the **Try a demo account** panel sits below the card. On a desktop browser the card is centred and 460 px wide.

Guide: [Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding). Setup: [Google, Apple & Phone Sign-in](doc:app/social-login).

## Navigation

The bottom bar (`lib/app/shell.dart`) has four tabs and a centre **+** button:

| Tab | Route | What it shows |
|---|---|---|
| **Home** | `/home` | **Events** and **My Feed** |
| **Network** | `/network` | Your connections as a list or a map, and **Add to network** |
| **+** (Host an event) | — | Sheet *What would you like to create?*: **Create an Event**, **Create with AI**, **New Post**, **Subscription Plan** |
| **Messages** | `/messages` | Direct, group and event chats, plus matches; the tab shows an unread badge |
| **Profile** | `/profile` | Your profile, hosted events, posts, tickets, achievements and Settings |

Each tab keeps its own navigation stack (`StatefulShellRoute`). Guests can use Home and open events, but **Network**, **Messages** and **Profile** show *Sign in to see your …* with **Get Started**, and **+** asks them to create an account.

## Home and discovery

![Home](/docs/evento/images/app-home.webp "Home: Events with the Your Next Event ticket")
![Home for guests](/docs/evento/images/app-home-guest.webp "Home for guests: the Featured carousel")
![Feed](/docs/evento/images/app-feed.webp "Home: My Feed")
![Near Me](/docs/evento/images/app-near-me.webp "Browse Events Near Me: Map View")
![Search](/docs/evento/images/app-search.webp "Search with Ask AI mode")

- **Header**: greeting, avatar with a gradient ring, account switcher and the notification bell (guests see the logo and a **Sign in** pill), then a dark **Events** | **My Feed** switch.
- **Events**: a location chip and date, the search bar "Search events, people, places" with an AI button, then the hero: **Your Next Event** as a ticket with a countdown, **View Ticket** and **Event Details**, or a **Featured** carousel of the most-viewed public events when you have no plans. Below: **Host Your First Event!** for people who have not hosted, a **Browse Events** | **My Upcoming Events** switch, **Explore by category** pills, **Happening this week**, **Events for you**, **Browse events by locations** with **Near Me**, **People you might know**, trending **Public events** with view counts and the filterable **Events in** *city* list. Sections show skeleton loaders while they load.
- **My Feed** shows posts as **Public** or **Network** under a composer card ("Start a new post..."), with likes, comments and sharing.
- **Search** (`/search`) finds events, people, places and posts. **Ask AI mode** answers questions like "free AI events this weekend" ([AI Features](doc:app/ai-features)).
- **Browse Events Near Me** (`/near-me`) has a **List View** and a **Map View** with event photo pins on OpenStreetMap ([Maps & Location](doc:app/maps-location)).
- **Notifications** (`/notifications`) is the in-app notification centre with filters and inline actions.

Guide: [Home & Discover Events](doc:guide/home-discover), [Notifications](doc:guide/notifications).

## Events, tickets and check-in

![Event page](/docs/evento/images/app-event-detail.webp "Event page")
![Checkout](/docs/evento/images/app-pay-methods.webp "Checkout: Card (Stripe), PayPal and the Demo card in test mode")
![Ticket](/docs/evento/images/app-ticket.webp "Ticket with QR code")

The event page shows the flyer, date, location map, hosts, speakers and sponsors, agenda and sessions for multi-day events, who is going, and the fundraiser if there is one. Attendees pick tickets (`/event/:id/tickets`), enter a promo code, answer the host's questions, accept a waiver if required and pay at checkout. Free events use **Going / Maybe / Not going** RSVPs. Private events send a request for the host to approve.

Each ticket has a QR code (`/ticket/:id`) that the host scans at the door. **My Tickets** (`/tickets`) lists **Upcoming** and **Past** tickets. Paid checkouts open the hosted payment page of **Stripe** (card, Apple Pay, Google Pay), **PayPal** or **Razorpay** (UPI), then return to the app, which confirms the payment and shows the ticket; the buyer also gets a booking email with the QR code. The package runs on **test keys** ([Payments](doc:app/payments)).

Guide: [Event Details & RSVP](doc:guide/event-details-rsvp), [Tickets, Checkout & Refunds](doc:guide/tickets-checkout).

## Networking, matching and messages

![Network](/docs/evento/images/app-network.webp "Network tab")
![Matching](/docs/evento/images/app-matching.webp "AI matching swipe deck")
![Messages](/docs/evento/images/app-messages.webp "Messages")
![Chat](/docs/evento/images/app-chat.webp "A chat")

- **Network**: connections as a list or map, filters by distance, connection requests, follows, and adding people by search, suggestion or QR code (**My QR** on the profile, scanner at `/network/scan`).
- **Matching**: a matching profile (by hand or **Generate with AI**), verification, a swipe deck of suggested people, matches and **Network Sync** meetups (in person or virtual) with reminders.
- **Messages**: direct messages, group chats, event chats and invite links, with mute and delete.
- **Community feed**: posts with photos, likes, comments and reporting.

Guide: [Network & Connections](doc:guide/network-connections), [AI Matching & Meetups](doc:guide/matching), [Messages & Group Chats](doc:guide/messages), [Community Feed & Posts](doc:guide/community-feed).

## Profile

![Profile](/docs/evento/images/app-profile.webp "Profile")
![Insights](/docs/evento/images/app-insights.webp "Profile insights")

**Edit Profile**, **Share Profile**, a digital business card with QR code, hosted events, posts, achievements and a leaderboard, and **Insights** (profile views, events, revenue, attendance and campaign charts). Guide: [Your Profile, QR & Insights](doc:guide/profile).

## Hosting

![Create event](/docs/evento/images/app-create-event.webp "Create an Event wizard")
![Manage event](/docs/evento/images/app-manage-event.webp "Manage your event")
![Check-in](/docs/evento/images/app-check-in.webp "QR check-in")

- **Create an Event** (`/host/create`): a four-step wizard, **Details → Tickets → Settings → Preview**, covering free and paid ticket types, promo codes, questions, waivers, private and subscriber-only events, recurring and multi-day events, co-hosts, sponsors, speakers and fundraising.
- **Create with AI** (`/host/create-ai`): describe the event and get a full draft ([AI Features](doc:app/ai-features)).
- **Manage** (`/manage/:id`): sales by ticket type, guests, check-in by QR, questionnaire responses, promo codes, e-mail/SMS campaigns, roles and co-hosts, private-event requests, AI intros between guests and an after-event summary.

Guide: [Create an Event](doc:guide/create-event), [Manage Your Event](doc:guide/manage-event), [Check-in & QR Scanning](doc:guide/check-in), [Promo Codes & Campaigns](doc:guide/promos-campaigns).

## Plans, organizations and settings

![Plans](/docs/evento/images/app-plans-paywall.webp "Plans paywall")
![Settings](/docs/evento/images/app-settings.webp "Settings")

- **Evento plans**: Explorer (free), Evento Member and Founder Pass for attendees; Community (free), Growth and Enterprise for hosts. **Credits** for AI intros, swipes, SMS and e-mail. Prices live in `lib/core/config/plans.dart` and `functions/src/plans.js`.
- **Host plans**: hosts sell their own monthly or annual subscriptions to their events (`/host-plans`), and attendees subscribe from the plan page (`/plan/:id`).
- **Organizations**: shared pages with admins, followers, events and event proposals (`/org/:id`).
- **Settings**: Account Settings, Change Password, Payment, Payment History, Notifications, Permissions, App Icon Appearance, Contact Support, My Subscription Plans, My Subscriptions, Evento Plan, Invite a Friend, Terms & Conditions, Privacy Policy and Sign Out. **Delete Account** is under Account Settings.

Guide: [Evento Plans & Credits](doc:guide/plans-credits), [Host Plans](doc:guide/host-plans), [Organizations](doc:guide/organizations), [Settings, Payments & Privacy](doc:guide/settings).

## What is test mode or not connected yet

| Area | In the package | To go live |
|---|---|---|
| Payments | Stripe, PayPal and Razorpay on **test keys** (sandbox payments and refunds); the simulated **Demo card** is offered while `PAYMENTS_MODE=test` | [Payment Gateways](doc:admin/payment-gateways) |
| Host payouts | Test mode: hosts "connect" instantly; money stays in your gateway account | Stripe Connect (not included) |
| Email | Sent over your SMTP account: welcome, booking with QR, receipts, donation, refund, email campaigns | [Email (SMTP) & Templates](doc:admin/email-smtp) |
| AI | Template writer; Gemini once a key is set | [AI Features](doc:app/ai-features) |
| Push notifications | In-app notification centre only | [Push Notifications](doc:app/push-notifications) |
| SMS campaigns | Delivered in-app only | Add Twilio or similar in `sendCampaign` ([Cloud Functions Reference](doc:api/cloud-functions)) |
| Identity verification | Auto-approved on upload | Connect a KYC provider in `submitVerification` |
| Maps | OpenStreetMap tiles; only events with coordinates show on maps | [Maps & Location](doc:app/maps-location) |
| Phone, Google and Apple sign-in | Wired in the app | Enable each provider, add SHA keys and allow your SMS countries ([Google, Apple & Phone Sign-in](doc:app/social-login)) |

**Next:** [Payments →](doc:app/payments)
