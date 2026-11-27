---
title: Changelog
description: Release history of VoxPilot, from the first multi-tenant release to the flow builder, the Flutter mobile app and the optional Firebase Hosting layout, with upgrade steps.
---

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

- **VoxPilot mobile app** (Flutter, Android and iOS), package `io.voxpilot.voxpilot_mobile`, version `1.0.0+1`, for workspace users: splash and onboarding, sign-in with password reset, Home, Calls with live transcripts, Leads & CRM, Campaigns and a More menu with agents, contacts, WhatsApp, analytics, knowledge base, widgets, numbers, billing, team and profile ([App Features Tour](doc:app/features-tour)).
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
| 27 November 2026 | Flutter mobile app for Android and iOS; widget page; home page hero; this documentation |

## Updating an existing installation

1. Back up the database (`pg_dump`) and the `STORAGE_DIR` folder, and keep your `.env` (especially `ENCRYPTION_KEY`) safe ([Updates, Backups & Monitoring](doc:installation/backups)).
2. Get the new release (`git pull` or extract the new package), keeping your `.env` and any changes you made.
3. On an Ubuntu server installed with the script, run `infrastructure/deployment/update-ubuntu.sh`. Otherwise run `npm ci`, `npm run build`, `npm run db:migrate` and `pm2 reload ecosystem.config.cjs`.
4. If you use the Firebase Hosting layout, deploy the new web build to Hosting after the server is updated ([Firebase Hosting (Optional)](doc:installation/firebase-hosting)).
5. For the mobile app, raise `version:` in `apps/mobile/pubspec.yaml`, build a new release and upload it to the stores ([Release Build & Keystore](doc:app/deployment)).
