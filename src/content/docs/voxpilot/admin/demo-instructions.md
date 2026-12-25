---
title: Demo Instructions
description: How to try VoxPilot before installing it, using the live demo website or the local demo accounts, plus a suggested 15-minute tour of agents, campaigns, calls and the CRM.
---

There are two ways to see VoxPilot in action: the **live demo website** that Infidec hosts, or a **local copy** on your own computer with the seeded demo workspace. Both run the same code that ships in the package.

## Live demo

| What | URL |
|---|---|
| **Marketing Website** | [voxpilot-infidec.web.app](https://voxpilot-infidec.web.app) |
| **Sign in** (Workspace Platform and Super Admin) | [voxpilot-infidec.web.app/login](https://voxpilot-infidec.web.app/login) |
{mp:| **Product page** | [VoxPilot on the Infidec Marketplace](/products/voxpilot-ai-voice-calling-agents-crm-saas) |}

If the live sign-in page shows a **Demo accounts** card, click it to fill in the workspace login. Otherwise demo logins are **shared on request**, so the workspace stays usable for everyone. E-mail [contact@infidec.com](mailto:contact@infidec.com) or message us on WhatsApp at **+91 81289 74378** and we will send a workspace login and, if you want, a Super Admin login.

:::warning The live demo is shared
Do not enter real customer data or real phone numbers. Payments on the demo run in test mode and no real money moves. Your own installation uses **your** server, **your** provider accounts and **your** payment keys.
:::

## Local demo accounts

The quickest way to explore everything, including the Super Admin console, is a local copy. Follow [Localhost Setup](doc:installation/localhost-setup); after `npm run db:seed` these accounts exist:

| Account | E-mail | Password | Opens |
|---|---|---|---|
| **Workspace owner** (Brightline Solar) | `demo@voxpilot.test` | `Demo@1234` | The Workspace Platform at `/app` |
| Team member, **Admin** | `maya.chen@voxpilot.test` | `Demo@1234` | The same workspace with the Admin role |
| Team member, **Campaign Manager** | `raj.patel@voxpilot.test` | `Demo@1234` | The same workspace with the Campaign Manager role |
| Team member, **Analyst** | `lena.fischer@voxpilot.test` | `Demo@1234` | The same workspace with the Analyst role |
| **Super Admin** | `superadmin@voxpilot.test` | `SuperAdmin@123` | The Super Admin console at `/admin` |

When the server runs in **demo mode**, the sign-in page shows a **Demo accounts** section: **Workspace owner** (*Brightline Solar · click to fill*) and, outside production only, **Super Admin** (*Platform console · click to fill*). Clicking a card fills in the e-mail and password; then click **Sign in**. The Mobile App shows the same **Workspace owner** card (*Tap to fill*) on its sign-in screen.

| Setting | Effect |
|---|---|
| `DEMO_MODE` not set | Demo mode is **on** in development and **off** when `NODE_ENV=production` |
| `DEMO_MODE=true` | Shows the Workspace owner card even in production (use it only on a public demo site). The Super Admin login is never published in production. |
| `DEMO_MODE=false` | No demo cards anywhere |

The cards use `SEED_DEMO_EMAIL` / `SEED_DEMO_PASSWORD` (and `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD`) when you seeded with your own values.

:::danger Turn demo mode off on a real installation
With `DEMO_MODE=true` anyone who opens your sign-in page can sign in to the demo workspace. Leave it unset (or `false`) in production unless the server is a throwaway demo.
:::

![Sign-in page with demo accounts](/docs/voxpilot/images/public-login.webp "The sign-in page in demo mode with the click-to-fill Workspace owner and Super Admin cards")

The seed creates the **Brightline Solar** workspace with agents, knowledge sources, contacts, campaigns, hundreds of calls with transcripts and insights, a CRM pipeline and billing history. Five extra tenants fill the Super Admin views. All demo phone numbers use the fictional `555-01XX` range, so no real person can ever be dialled.

:::tip Calls without a telephony account
Locally, the **call simulator** drives the whole call lifecycle. The *Website Leads — Fast Follow-up* campaign starts dialling (simulated) as soon as the server starts, inside its 07:00–22:00 calling window, so you can watch live calls immediately. See [Call Simulator & Offline Mode](doc:providers/call-simulator).
:::

## Suggested tour (15 minutes)

Sign in as the **workspace owner** and follow these steps.

:::steps
### Dashboard (1 minute)
Look at the KPIs (total calls, qualified leads, connection rate, appointments), the call trend and the live calls. The **Get your AI calling live** card is the onboarding checklist. See [Dashboard](doc:admin/dashboard).

### AI Agents (3 minutes)
Open **AI Agents** and pick an agent. Walk through the tabs: *Overview*, *Prompt & Behavior*, *Voice*, *Knowledge*, *Tools & Qualification*, *Call settings* and *Versions*. Use the test console to chat with the agent using the real runtime. See [AI Agents](doc:admin/ai-agents).

### Flow Builder (1 minute)
Open **Flow Builder** to see a node-based conversation with branches and form steps. See [Flow Builder](doc:admin/flow-builder).

### Knowledge Base (1 minute)
Open **Knowledge Base**, then use **Test retrieval** to see which chunks an agent would receive. See [Knowledge Base](doc:admin/knowledge-base).

### Campaigns (3 minutes)
Open the *Website Leads — Fast Follow-up* campaign. The **Live monitor** shows calls placed, connection rate, qualified leads and appointments. Then click **New campaign** to see the four-step wizard: basics, audience, schedule and limits, summary. See [Campaigns](doc:admin/campaigns).

### Calls (2 minutes)
Open **Calls** and pick a completed call. Read the transcript, play the recording and check the **AI insights**: summary, sentiment, lead score and next action. See [Calls, Transcripts & Recordings](doc:admin/calls).

### Leads & CRM (2 minutes)
Open **Leads & CRM**, filter by hot, warm or cold and move a lead to another stage. See [Leads & CRM Pipeline](doc:admin/leads-crm).

### Analytics and billing (1 minute)
Open **Analytics** for trends and outcomes, then **Billing & Credits** to see the plan, the credit balance and the ledger. See [Analytics & Reports](doc:admin/analytics).

### Super Admin (1 minute)
Sign out and sign in as the **Super Admin**. Look at **Overview**, **Tenants** and **Providers & Keys**. See [Super Admin Overview](doc:superadmin/overview).
:::

![Live campaign monitor](/docs/voxpilot/images/platform-campaign-live.webp "A campaign's Live monitor: calls placed, connection rate, qualified leads and recently finished calls")

![Call detail](/docs/voxpilot/images/platform-call-detail.webp "A call with transcript, recording and AI insights")

## The Mobile App demo

The Mobile App connects to the live demo server by default. Tap the **Workspace owner** demo card (when the server is in demo mode) or sign in with the workspace login you received to see the same workspace on your phone. Build and run it as described in [Run the App](doc:app/run-the-app). See [App Features Tour](doc:app/features-tour).

## Questions

- E-mail: [contact@infidec.com](mailto:contact@infidec.com)
- WhatsApp: +91 81289 74378
{mp:- [Contact form](/contact-us?product=voxpilot)}
- [Support](doc:support) · [FAQs](doc:faqs)

**Next:** [Third-Party Service Costs →](doc:admin/third-party-costs)
