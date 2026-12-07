---
title: Load the Demo Data
description: Fill your Evento installation with a realistic demo dataset (21 accounts, 10 AI events across the USA, an organization, a host plan and all their activity) and remove it again.
---

An empty event platform is hard to evaluate. `tools/seed_demo.js` builds a full, realistic dataset in **your** project: 21 US-based accounts, 10 AI events, an organization, a host subscription plan and all the activity around them. It is the same dataset the live demo uses ([Demo Instructions](doc:admin/demo-instructions)).

:::warning Demo data is for demos and testing
Every demo account uses the password **`Evento@2026`** and an `@example.com` address. `mail.js` never emails reserved test domains, so seeding sends no real email (each attempt is logged as `skipped-example` in `mailLog`). Load it on a demo or staging project, or remove it with `--clean` before you open your platform to real users.
:::

## Before you start

- [x] **Email/Password** sign-in is enabled ([Create the Firebase Project](doc:installation/firebase-project#4-enable-authentication))
- [x] Rules, indexes and **all functions** are deployed: the script books, RSVPs and publishes through the real callables ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy))
- [x] `secret/evento-infidec-firebase.json` and `secret/web-config.json` exist for **your** project ([Secrets & Environment](doc:installation/environment-configuration))
- [x] `cd tools && npm install` has been run

## 1. Run the seed

```bash title="Terminal"
node tools/seed_demo.js
```

It takes about **6 minutes** and logs each stage (`accounts: 21`, `plans, payouts, cards: done`, `connections: …`). The script is **idempotent**: run it again at any time and it only creates or tops up what is missing.

### How it works

Accounts and profiles are written with the Admin SDK. **Everything else** is done as each signed-in user, through the same callables and Firestore REST writes the app uses: `publishEvent`, `quoteOrder` / `bookEvent` (the simulated **Demo card** checkout, so keep `PAYMENTS_MODE=test` while you seed; nothing is charged), `setRsvp`, `reviewRsvp`, `checkIn`, `submitFeedback`, `cancelBooking`, `donate`, `sendCampaign`, `inviteRole` / `respondRoleInvite`, connection requests and follows, organization calls, `subscribeHostPlan`, chats, posts, likes and comments. That keeps stats, ticket inventory, notifications, feeds and badges consistent, exactly as if real people had used the app.

- IDs are deterministic and prefixed `demo_` (`demo_evt_*`, `demo_org_baaic`, `demo_plan_insider`, `demo_post_*`); documents written with the Admin SDK carry `demo: true`.
- Event dates are **relative to the day you seed**: 2 past events, 3 this week, the rest over the next 7 weeks. Order, RSVP and check-in times are backdated so sales charts and guest lists look natural.
- Photos are loaded from Unsplash URLs; nothing is uploaded to your Storage bucket.

## 2. What you get

| Account | Who | Highlights |
|---|---|---|
| `ava.host@example.com` | Ava Chen, San Francisco, founder of the Bay Area AI Collective | Growth plan (annual), payouts connected (test), verified. Hosts 5 events, co-hosted with Marcus, a private dinner with approvals, an email campaign, the organization and the "AI Collective Insider" plan (4 subscribers) |
| `leo.demo@example.com` | Leo Martinez, Austin, ML engineer | Evento Member (annual). Paid tickets, a free virtual RSVP, a "maybe", 2 past check-ins with feedback, 8 connections plus 2 pending, DMs, a group and an event chat, 4 saved events, a host-plan subscription and a donation |
| `marcus.host@example.com` | Marcus Johnson, New York | Growth plan. Hosts 3 events (virtual forum, healthcare roundtable, Miami pitch night fundraiser). Org admin |
| `priya.host@example.com` | Priya Raman, Seattle | Growth plan. Hosts CV Hack Night Seattle and the Denver robotics meetup (both free). A pending event proposal to the org |
| 17 more `@example.com` attendees | SF, NYC, Austin, Seattle, Boston, Chicago, LA, Miami, Denver | Bookings, RSVPs, connections, posts, likes and comments |

The ten events: Prompt Engineering Workshop LA (past), Women in AI Brunch Austin (past), **GenAI Builders Night SF** (Early Bird / GA / VIP, promos `BUILDERS20` and `AICOLLECTIVE`, pre-event questions), Computer Vision Hack Night Seattle (free), Responsible AI Forum Chicago (virtual, free), AI x Healthcare Roundtable NYC (required question), AI Product Leaders Dinner SF (private, approval required), Robotics & Embodied AI Meetup Denver (free), AI Startup Pitch Night Miami (fundraiser) and **LLM Agents Summit 2027, Boston** (two days with an agenda and speakers, promo `AGENTS15`).

![Home with demo data](/docs/evento/images/app-home.webp "The app's Home screen after seeding: city events and My Upcoming")
![Admin dashboard with demo data](/docs/evento/images/admin-dashboard.webp "The Admin Panel dashboard with the demo orders and sign-ups")

The demo **staff** accounts (`admin.ops@`, `demo.moderator@`, `demo.support@example.com`) are not created by this script; see [Create the Super Admin](doc:installation/super-admin#optional-the-demo-staff-accounts).

## 3. Check the counters

```bash title="Terminal"
node tools/reconcile.js --dry
```

It recomputes denormalised counters (event `going`, `checkins`, `ticketsSold` and `revenue`, ticket `sold`, profile connections, attended and hosted, networking points) and removes duplicate achievement notifications. After a clean seed it reports **0 change(s)**. If it reports drift, run it without `--dry` to fix it.

## The smaller test dataset

`tools/seed.js` is an older, smaller dataset used by the automated tests: five accounts (`maya.host@`, `qa.tester@`, `jordan.lee@`, `priya.shah@`, `sam.okafor@example.com`), five events in Atlanta and New York (paid tiers, free, private, multi-day), an organization, a host plan and posts. The comedy event has the promo codes `LAUGH10` ($10 off) and `EVENTO20` (20 % off). Its documents are tagged `seed: true`.

```bash title="Terminal"
node tools/seed.js           # create or update
node tools/seed.js --clean   # remove everything tagged seed:true, including the accounts
```

You need it only if you run `tools/live_test.js` or `tools/admin_smoke.js`, which sign in as these accounts. `admin_smoke.js` also signs in as `admin.ops@example.com` (super admin, password `Evento@2026`), which no seed script creates: create it with `node tools/set_admin.js admin.ops@example.com super_admin --create --name "Ops Team"`. See [Testing, Backups & Monitoring](doc:installation/backups) and [Test & Maintenance Tools](doc:api/tools).

## Removing the demo data

```bash title="Terminal"
node tools/seed_demo.js --clean
```

This deletes the 21 demo accounts and everything they created: their events with orders, tickets and event chats, subscriptions and host plans, posts, chats, organizations, invites, matches and syncs, likes, follows and connections to other users, usernames, and cities that only demo events introduced. Your own accounts and events are not touched.

:::tip Cleaning up after testing
- `node tools/cleanup_demo_noise.js` (dry run) and `--apply` remove posts and events left behind by QA scripts (posts marked "QA test post", `liveTest` or `adminSmoke` fixtures, events whose title starts with "QA ") without touching `demo_` data.
- `node tools/admin_cleanup.js` (dry run) and `--apply` remove leftovers of an interrupted `admin_smoke.js` or `admin_tour.js` run.
- Run `node tools/reconcile.js` afterwards so counters match again.
:::

**Next:** [Custom Domains & SSL →](doc:installation/domains)
