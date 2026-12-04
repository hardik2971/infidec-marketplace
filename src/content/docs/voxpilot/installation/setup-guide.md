---
title: Setup Guide (First 10 Steps)
description: The first ten things to do in a new VoxPilot workspace, from the workspace profile and compliance settings to the first agent, phone number, campaign and reviewed call.
---

Your platform is live and you have a workspace. These ten steps take an empty workspace to its first real campaign. Most take a few minutes each. Follow them yourself once, so you can guide your customers through them.

The workspace has its own checklist too: the **Get your AI calling live** card on the [Dashboard](doc:admin/dashboard) tracks eight of these steps (compliance, agent, knowledge, publish, number, contacts, campaign and first call) and ticks each one off automatically from the workspace's real data. The card disappears when all eight are done.

![The workspace dashboard](/docs/voxpilot/images/platform-dashboard.webp "The dashboard of a set-up workspace. In a new workspace the Get your AI calling live checklist appears at the top")

:::steps
### 1. Workspace profile
**Settings → Workspace.** Check the company name, time zone and country. The company name is used in agent greetings through the `{{company}}` variable, and the time zone drives schedules and reports. See [Workspace Settings & Storage](doc:admin/settings).

### 2. Compliance
**Settings → Compliance.** Enable the destination countries and calling hours, set the consent and disclosure options (AI disclosure, recording disclosure) and confirm the attestations. **Outbound campaigns are blocked until these items are complete.** See [Compliance & Do-Not-Call](doc:admin/compliance).

### 3. Recording and retention
**Settings → Recording & retention.** Decide whether calls are recorded, and how long recordings and transcripts are kept, within the bounds the Super Admin set. Recordings are only reachable through short-lived, audited links.

### 4. Your first AI agent
**AI Agents → New agent.** Start from a template (for example Lead Qualification or Appointment Setter) or from scratch. Set the objective, prompt, greeting and closing on *Prompt & Behavior*, and choose a voice on *Voice*. See [AI Agents](doc:admin/ai-agents) and [Agent Voice & Call Settings](doc:admin/agent-call-settings).

### 5. Knowledge
**Knowledge Base.** Upload documents, add web pages or crawl your website, or paste text, so the agent can answer product questions. Use **Test retrieval** to see what the agent would receive, then attach the sources on the agent's *Knowledge* tab. See [Knowledge Base](doc:admin/knowledge-base).

### 6. Test and publish the agent
Chat with the agent in the test console, which uses the real runtime. When it behaves well, click **Publish**. Campaigns only use **published** versions; every publish creates an immutable version you can restore later.

### 7. A phone number
**Phone Numbers → Buy number.** Search local numbers and buy one to use as the caller ID, or as the number an inbound agent answers. Some countries require **Business Verification** first. With the call simulator active you can skip this step for testing. See [Phone Numbers](doc:admin/phone-numbers) and [Business Verification (KYC)](doc:admin/verification-kyc).

### 8. Contacts
**Contacts → Import CSV.** Upload a CSV, map the columns, review the dry run (valid, duplicates, invalid, suppressed, consent unknown) and import. Numbers are normalised to E.164 and Do-Not-Call numbers are never dialled. See [Contacts & Import](doc:admin/contacts).

### 9. Your first campaign
**Campaigns → New campaign.** Choose the published agent, the audience (by tags, by lead stage, picked contacts or all contacts), the calling window, concurrency and retries, then launch it. Watch progress on the **Live monitor**. Start with a small audience. See [Campaigns](doc:admin/campaigns).

### 10. Review the first call and invite your team
**Calls.** Open a finished call and check the transcript, recording and AI insights (summary, sentiment, lead score). Qualified leads appear in **Leads & CRM**. Then open **Team** and invite colleagues with the right role. See [Calls, Transcripts & Recordings](doc:admin/calls) and [Team, Roles & Permissions](doc:admin/team-roles).
:::

![Agent editor](/docs/voxpilot/images/platform-agent-editor.webp "The agent editor with its tabs and the live test console")

## Optional next steps

| Feature | Where | Docs |
|---|---|---|
| Inbound calls on your number | **AI Agents** (incoming agent) and **Phone Numbers** | [Incoming (Inbound) Agents](doc:admin/incoming-agents) |
| Visual conversation flows | **Flow Builder** | [Flow Builder](doc:admin/flow-builder) |
| A voice widget on your website | **Website Widget** | [Website Voice Widget](doc:admin/website-widget) |
| WhatsApp follow-ups | **WhatsApp** | [WhatsApp Messaging](doc:admin/whatsapp) |
| Google Calendar and Sheets | **Integrations** | [Google Calendar & Sheets](doc:admin/google) |
| Webhooks, workflows and API keys | **Integrations** | [Integrations, Webhooks & Workflows](doc:admin/integrations) |
| Buying credits or changing plan | **Billing & Credits** | [Billing, Plans & Credits](doc:admin/billing-credits) |

## Before the first real campaign

- [ ] `CALL_SIMULATOR=false` and a real telephony provider connected (**Super Admin → Overview** shows the provider badges)
- [ ] A test call to your own phone sounds right, including the AI and recording disclosures
- [ ] Every imported contact has a lawful consent basis; Do-Not-Call list imported
- [ ] Calling hours and destination countries match the rules in each target country
- [ ] Spending limits set in your Twilio or Plivo, OpenAI and ElevenLabs accounts
- [ ] `SANDBOX_PAYMENTS=false` and live payment keys with working webhooks, if you sell online
- [ ] SMTP e-mails arrive in the inbox, not spam
- [ ] Backups scheduled, see [Updates, Backups & Monitoring](doc:installation/backups)

:::warning Compliance is your responsibility
VoxPilot's consent, Do-Not-Call, calling-hour, disclosure and retention controls are technical safeguards, not legal advice. Review the rules that apply to you (for example TCPA and FCC rules in the US, or TRAI and DLT rules in India) before any real outbound calling.
:::

**Next:** [Updates, Backups & Monitoring →](doc:installation/backups)
