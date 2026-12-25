---
title: Changelog
description: Release history of VoxPilot, from the first multi-tenant release to the flow builder, the Flutter mobile app, the optional Firebase Hosting layout, demo mode, server-enforced team seat limits and self-service account deletion, with upgrade steps.
---

## v1.4.3 — 25 Dec 2026

Prepaid plans with Razorpay, and Mobile App 1.0.5.

**Platform**

- **Plans can be bought with Razorpay or PayPal.** They are prepaid: one payment covers one month or one year and does not renew on its own ([Prepaid plans](doc:admin/billing-credits#prepaid-plans)). Stripe plans still renew automatically.
- Billing shows **Paid until** and **Renew**. Renewing early adds the new period after the current end, so no days are lost.
- Owners are reminded in the app and by e-mail 7 days and 1 day before a prepaid plan ends; if it is not renewed the workspace moves to the free plan with a notice.
- The Billing page no longer keeps checking a payment that belongs to another workspace; it tells you once.
- The home page shows the demo login and the *Open live demo* button only when `DEMO_MODE` is on, with the account the server really has; otherwise the button says **Sign in**.
- Documentation corrections: demo logins are **off by default** (also on a local install, since 1.4.1; set `DEMO_MODE=true` to show them), Node.js **22** is the minimum, the Windows release-build steps for the mobile app, the Android SDK levels (`compileSdk` and `targetSdk` 36) and the default `MAIL_FROM_ADDRESS`.
{cc:- The download now includes this complete guide offline, in `documentation/guide/`.}
- `.env.example` no longer lists `STRIPE_CURRENCY`, `PAYPAL_CURRENCY` and `RAZORPAY_CURRENCY`, which were never read: the currency comes from each plan and credit pack.
- The demo flow seed books on a weekday, so the tests pass on every day of the week. 307 automated tests (6 new prepaid-plan tests).

**Mobile App 1.0.5 (build `1.0.5+6`)**

- Billing shows **Paid until** for prepaid plans.

**Upgrade notes**

- No database migration and no new `.env` values. Run the usual update.
- To sell plans with Razorpay, set each plan's currency to INR (or USD with international payments enabled in Razorpay) and register the Razorpay webhook with `payment_link.paid`.
## v1.4.2 — 17 Dec 2026

Self-service account deletion on the web and in the app, and Mobile App 1.0.4.

**Platform**

- **Delete my account** in Settings → Profile & security. A summary shows what happens to each workspace, then the password and the word `DELETE` confirm it ([Delete your account](doc:admin/settings#delete-your-account)).
- A workspace whose **only member** deletes their account is closed at once and **erased with all its data and files after 30 days** (local disk, the platform bucket and the workspace's own bucket). Its phone numbers return to the pool. The Super Admin sees **Will be erased on …** and can reopen it before then ([Tenants](doc:superadmin/tenants#tenant-statuses)).
- The only owner of a workspace with other members must make someone else an owner first. Other members just leave; their records stay with the workspace.
- New public page `/delete-account` (footer link) to give Google Play as the account-deletion link. The Privacy Policy points to it.
- The Ubuntu update script waits up to 30 seconds for the API to start before checking its health.
- 301 automated tests (7 new account-deletion tests).

**Mobile App 1.0.4 (build `1.0.4+5`)**

- **Profile & settings → Delete account**, with the same summary, password and `DELETE` confirmation.

**Upgrade notes**

- One database migration (`0006_account_deletion`: two new columns on workspaces). `update-ubuntu.sh` applies it.
- No new `.env` values.
- In Google Play Console → **Data safety → Data deletion**, answer that users can delete their account in the app and give `https://your-domain/delete-account` as the web link.
## v1.4.1 — 09 Dec 2026

Team seat limits enforced by the server, and Mobile App 1.0.3.

**Platform**

- **Seat limits are enforced by the API**, not just shown in the browser. Open invitations hold a seat until they are accepted, revoked or expire; re-sending an invitation to the same e-mail does not use another seat ([Team, Roles & Permissions](doc:admin/team-roles#seats)).
- **Accepting an invitation re-checks the limit.** If the workspace filled up in the meantime, the invitee sees a clear message and no account is created. Simultaneous accepts can never exceed the plan.
- **Reactivating a member** needs a free seat.
- **Plan changes respect seats**: a workspace cannot switch itself to a plan with fewer seats than active members. When the platform moves a workspace to a smaller plan (cancellation, non-renewal or a Super Admin change), everyone keeps access, the workspace gets an *over its seat limit* notification and cannot add members until it is back within the plan ([Billing, Plans & Credits](doc:admin/billing-credits#plan-changes-and-team-seats)).
- The **Team** page shows seat usage (*“4 of 10 seats used · 2 held by open invitations”*) and disables **Invite teammate** and **Reactivate** when no seat is free.
- **Editing one field keeps everything else.** Changing a contact's tag, stage or notes keeps its name; editing a campaign keeps its schedule, limits and goal, and a running campaign's settings can be saved; changing one compliance setting keeps the allowed countries, calling hours and terms; plan, credit-package and automation edits keep their other fields.
- 294 automated tests (7 new seat-limit tests, 6 new partial-edit tests).

**Mobile App 1.0.3 (build `1.0.3+4`)**

- **Team** shows seat usage, warns when the team is over its limit and disables **Invite** when no seat is free. The list refreshes right after an invitation is sent.
- The app reads its version from the build: the **More** footer and **Profile & settings → About → Version** always show the installed version (they were hard-coded before).

**Upgrade notes**

- No database migration and no new `.env` values.
- Run the usual update: `git pull` then `bash infrastructure/deployment/update-ubuntu.sh` as the PM2 user ([Updating an existing installation](#updating-an-existing-installation)).
- Workspaces that already have more active members than their plan allows keep everyone; they just cannot add members until they are within the plan.

## v1.4.0 — 04 Dec 2026

Demo logins, better popups, a clearer error when the web app is missing, and Mobile App 1.0.2.

**Platform**

- **Demo logins controlled by `DEMO_MODE`**: the web sign-in page and the mobile app sign-in screen show **Demo accounts** buttons that fill in a demo login with one tap. On by default outside production, off in production. The Super Admin login is never shown in production. `npm run db:seed -- --workspace-only` adds only the demo workspace to a live demo server ([Demo Mode & Demo Logins](doc:installation/demo-mode)).
- **Popups fit the screen**: every popup keeps its header (and footer) visible, has a fixed maximum height (85% of the window height, 90% on phones) and scrolls its body with a visible scrollbar. Dropdown menus and the notifications list are also capped to the window.
- **Clear error when the web app is not built**: if `apps/web/dist/index.html` is missing or unreadable, the server now answers **503** *VoxPilot web app is not built on this server* instead of a generic 500 error. Fix: run `npm run build` as the PM2 user and restart ([Troubleshooting](doc:installation/troubleshooting#web-app-is-not-built-503)).
{ios:- The home page phone mockup no longer shows the *Now on iOS & Android* badge.}

**Mobile App 1.0.2 (build `1.0.2+3`)**

- New Android package name **`com.infidec.voxpilot`** (was `io.voxpilot.voxpilot_mobile`).
- **Business verification (KYC)**: enter the business details and upload documents from the camera, the photo library or files, then submit for review.
- **Voice library**: search voices, play previews and assign a voice to an agent.
- **Forms**: see form submissions with their answers, mark them reviewed or archive them.
- **Add knowledge**: upload a file, add a web page, crawl a website or paste text.
- **Create campaigns from the phone**: choose the agent, caller ID, recipients and calling hours, then start the campaign.
- **Buy credits** and **Change plan** open checkout on the website billing page.
- **Flow builder**, **Integrations** and **Workspace settings** are explained in the app, with an **Open on website** button.
- New splash and onboarding artwork.
{mp:- A Google Play **store listing pack** ships in `VoxPilot-PlayStore/`: the listing guide `PLAY-STORE-LISTING.md`, a 512×512 app icon, a 1024×500 feature graphic and eight phone screenshots. Your upload key, reviewer login and release builds stay out of version control ([Google Play Listing & Review](doc:app/play-console)).}

**Upgrade notes**

- No new required `.env` values. `DEMO_MODE` is optional; leave it empty (or `false`) on a real platform.
- Run the usual update: `bash infrastructure/deployment/update-ubuntu.sh`, or `npm ci`, `npm run build`, `npm run db:migrate` and `pm2 restart all` as the PM2 user.
- Mobile App: because the package name changed, a build with `com.infidec.voxpilot` is a **new app** on the stores. If you already published under your own package name, keep yours ([Change Package Name](doc:app/change-package-name)).

## v1.3.0 — 25–27 November 2026

The visual Flow Builder, then the Flutter mobile app, production hosting options and website updates.

**Flow Builder (25 November)**

- New **Flow Builder** section at `/app/flows` with **Flows**, **Templates** and **Execution Logs**, and a full-screen editor at `/app/flows/:id` ([Flow Builder](doc:admin/flow-builder)).
- A flow is a flow agent. **Active** flows are published; **Inactive** flows are paused and are not used by calls, campaigns, inbound numbers, the website widget or OpenAI SIP.
- Six new node types: **Appointment** (live availability and booking), **Webhook** (signed JSON POST), **Delay**, **Play Audio** (MP3/WAV upload or HTTPS URL), **Send Email** and **Send WhatsApp**.
- Flows run on the pipeline voice engine so that pauses, waits and audio playback work on every call.
- Payment gateways: Stripe, PayPal, Razorpay and the built-in sandbox ([Billing, Plans & Credits](doc:admin/billing-credits)).

**Hosting and deployment (26 November)**

- Optional production layout: static web assets on **Firebase Hosting**, with the `voxpilotProxy` Cloud Function forwarding everything else to your own server ([Firebase Hosting (Optional)](doc:installation/firebase-hosting)).
- The Ubuntu install script is safe on a server that already hosts other sites ([Ubuntu Server Deployment](doc:installation/ubuntu-server)).

**Mobile app and website (27 November)**

- **VoxPilot mobile app** (Flutter, Android{ios: and iOS}), package `io.voxpilot.voxpilot_mobile`, version `1.0.0+1`, for workspace users: splash and onboarding, sign-in with password reset, Home, Calls with live transcripts, Leads & CRM, Campaigns and a More menu with agents, contacts, WhatsApp, analytics, knowledge base, widgets, numbers, billing, team and profile ([App Features Tour](doc:app/features-tour)).
- The server address is set at build time with `--dart-define=API_BASE_URL=…` or changed on the device by long-pressing the logo on the sign-in screen ([Connect to Your Server](doc:app/server-address)).
- **New widget** opens as its own page with a **Back** button instead of a modal ([Website Voice Widget](doc:admin/website-widget)).
- The home page hero shows a phone mockup of the mobile app with an animated live-call card ([Public Pages & Content](doc:web/public-pages)).

## v1.2.0 — 25 November 2026

Scheduling, roles and voice.

- **Conflict-free booking**: agents check existing appointments, Google Calendar busy times, business hours, buffers, notice and capacity before booking, and offer the nearest free times when a slot is taken. Per-agent **Booking rules** in Call settings ([Appointments & Tasks](doc:admin/appointments)).
- Agents can find, reschedule and cancel the caller's own appointments (pipeline, flow and realtime agents), with history, events and Google sync. Manual bookings over a taken slot return a conflict with alternatives, or **Book anyway**.
- **Custom roles and per-member permission overrides** in **Settings → Roles & permissions**, with the `roles.manage` permission, no privilege escalation and last-owner protection ([Team, Roles & Permissions](doc:admin/team-roles)).
- **Background sound** on calls (office, call centre, café, soft static) with volume and preview ([Agent Voice & Call Settings](doc:admin/agent-call-settings)).
- OpenAI `gpt-realtime-2` as the default for realtime agents, with a reasoning-effort setting ([OpenAI](doc:providers/openai)).
- **Voice cloning** with ElevenLabs and a mandatory consent attestation; clones are private to the workspace ([Voice Library](doc:admin/voice-library)).
- Developer API: versioned agent export/import with dry run and idempotency, bulk contact upsert (1,000 rows per request) and asynchronous import jobs (up to 50,000 rows) ([REST API & API Keys](doc:api/rest-api)).
- **S3-compatible storage** for recordings (platform bucket or a workspace's own bucket) with a migration job ([Workspace Settings & Storage](doc:admin/settings#storage)), and whole-website crawling into the knowledge base ([Knowledge Base](doc:admin/knowledge-base)).

## v1.1.0 — 24 November 2026

Feature parity release.

- **Flow** and **Incoming** agent types, a visual flow editor (10 node types), execution log, flow templates, and agent and flow import/export ([Incoming (Inbound) Agents](doc:admin/incoming-agents)).
- Agent settings: turn timeout 0.5–5 s, automatic language detection, 37 languages and ElevenLabs v3.
- Voice engines: **OpenAI Realtime** and **ElevenLabs Conversational AI** over Twilio and Plivo media streams, full **Plivo** support, **SIP trunks** and **OpenAI SIP** ([Voice Engines Compared](doc:providers/voice-engines)).
- Embeddable **website voice widget** with transcripts and AI summaries.
- **Forms** with routing and webhook filters, **Google Calendar** two-way sync and **Google Sheets** sync ([Google Calendar & Sheets](doc:admin/google)), and **WhatsApp** messaging and templates with workflow actions.
- **Business verification (KYC)** with Super Admin review and Twilio regulatory bundles ([Business Verification (KYC)](doc:admin/verification-kyc)).
- REST API: trigger and hang up calls, new scopes, per-key IP allowlist and rate limit, and a Swagger playground at `/api/docs`.
- Super Admin: plugins, branding, SEO (robots and sitemap), languages and translations, banned words, live call and queue monitor, targeted announcements and payment gateway checks.
- **Call keywords** and **PDF reports** ([Analytics & Reports](doc:admin/analytics)). 187 automated tests.

## v1.0.0 — 24 November 2026

First release of VoxPilot.

- Multi-tenant workspaces, role-based access with seven roles, invitations and sessions with refresh-token rotation.
- AI agent builder with versions, templates, a test console and test calls; voice library; knowledge base with pgvector retrieval (RAG).
- Contacts with consent and do-not-call, a CSV import wizard; campaigns with scheduling, concurrency, retries, a compliance gate and a live monitor; inbound routing.
- Calls with transcripts, AI insights and secure recordings; leads pipeline, appointments and tasks; analytics.
- Credit ledger, plans and credit packs, payment gateways with a sandbox; webhooks, API keys, workflows and an OpenAPI document.
- Super Admin console (14 screens), announcements, audit logs, support sessions and maintenance mode.
- Deployment kit (PM2, Nginx, Docker and the Ubuntu script), 40 automated tests and a browser smoke test.

### Milestones

| Date | Milestone |
|---|---|
| 24 November 2026 | v1.0.0: the API, worker, workspace platform, Super Admin console and marketing website |
| 24 November 2026 | v1.1.0: flow and incoming agents, realtime engines, Plivo and SIP, widget, forms, Google, WhatsApp, KYC |
| 25 November 2026 | v1.2.0: conflict-free scheduling, custom roles, voice cloning, S3 storage, website crawl |
| 25 November 2026 | v1.3.0: Flow Builder |
| 26 November 2026 | Optional Firebase Hosting layout; Ubuntu install safe on shared servers |
| 27 November 2026 | Flutter mobile app for Android{ios: and iOS}; widget page; home page hero; this documentation |
| 04 December 2026 | v1.4.0: `DEMO_MODE` demo logins, scrolling popups, 503 for a missing web build, Mobile App 1.0.2 (`com.infidec.voxpilot`){mp:, Play Store listing pack} |
| 09 December 2026 | v1.4.1: server-enforced team seat limits, seat usage on the Team page, Mobile App 1.0.3 |
| 17 December 2026 | v1.4.2: delete my account (web and app), closed workspaces erased after 30 days, `/delete-account` page, Mobile App 1.0.4 |
| 25 December 2026 | v1.4.3: prepaid plans with Razorpay and PayPal (Paid until, Renew, reminders), Mobile App 1.0.5 |

## Updating an existing installation

1. Back up the database (`pg_dump`) and the `STORAGE_DIR` folder, and keep your `.env` (especially `ENCRYPTION_KEY`) safe ([Updates, Backups & Monitoring](doc:installation/backups)).
2. Get the new release (`git pull` or extract the new package), keeping your `.env` and any changes you made.
3. On an Ubuntu server installed with the script, run `bash infrastructure/deployment/update-ubuntu.sh`. Otherwise, as the user that runs PM2 (never with `sudo`), run `npm ci`, `npm run build` (web app **and** API), `npm run db:migrate` and `pm2 restart all` ([Troubleshooting](doc:installation/troubleshooting)).
4. If you use the Firebase Hosting layout, deploy the new web build to Hosting after the server is updated ([Firebase Hosting (Optional)](doc:installation/firebase-hosting)).
5. For the mobile app, raise `version:` in `apps/mobile/pubspec.yaml`, build a new release and upload it to the stores ([Release Build & Keystore](doc:app/deployment)).
