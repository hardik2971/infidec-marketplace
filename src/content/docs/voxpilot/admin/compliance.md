---
title: Compliance & Do-Not-Call
description: Set permitted countries, local calling hours, consent and AI and recording disclosures, complete the attestations that unlock outbound campaigns, and manage the do-not-call list.
---

VoxPilot checks compliance at two levels before it dials:

1. **Workspace gate**: outbound campaigns cannot launch until the workspace's compliance setup is complete.
2. **Per-contact checks**: every recipient is checked for do-not-call status, consent, destination country and local calling hours, when the campaign is validated and again right before each call.

You configure both in **Settings → Compliance** (`/app/settings?tab=compliance`). Editing needs `compliance.manage` (Owner and Admin by default).

![Compliance settings](/docs/voxpilot/images/platform-compliance.webp "Settings → Compliance: permitted countries, calling hours, consent and disclosures")

:::warning Not legal advice
These settings are technical gates, not legal advice. Review the rules for every market you call, for example TCPA, FCC/FTC and state laws in the US, TRAI and DLT requirements in India, and GDPR/PECR in the UK and EU, with qualified counsel before real outbound calling.
:::

## The compliance gate

At the top of the tab, a red callout **Outbound campaigns are blocked until these items are complete** lists what is missing. When nothing is missing it turns green: **Compliance setup complete**.

| Missing item | How to fix it |
|---|---|
| Acknowledge the calling compliance terms | Tick the lawful-basis attestation |
| Confirm your do-not-call list has been reviewed | Tick the do-not-call attestation |
| Enable the automated/AI voice disclosure | Turn on **Automated / AI voice disclosure** |
| Select at least one permitted destination country | Pick countries under **Permitted destination countries** |
| Workspace status is suspended, closed or past_due | Pay the open invoice in [Billing](doc:admin/billing-credits) or contact the platform administrator |

## Destinations & calling hours

| Setting | Default | Effect |
|---|---|---|
| **Permitted destination countries** | None | Calls are only placed to the countries you enable (18 countries are listed) |
| **Calling hours start (contact local time)** | 09:00 | No call before this time in the contact's time zone |
| **Calling hours end** | 20:00 | No call after this time |

Calling hours use the contact's own time zone, or the workspace time zone when the contact has none. They apply on top of each campaign's own schedule window ([Campaigns](doc:admin/campaigns)). A recipient outside the hours is not skipped; it is retried 30 minutes later.

## Consent & disclosures

| Setting | Default | Effect |
|---|---|---|
| **Require recorded consent** | On | Contacts with unknown or missing consent are never dialled |
| **Automated / AI voice disclosure** | On | The agent says it is an AI assistant at the start of every call |
| **AI disclosure message** | "This call is being made by an AI assistant on behalf of {{company}}." | `{{company}}` inserts the workspace name |
| **Recording disclosure message** | "This call may be recorded for quality and training purposes." | Played when recording is on for the call |

Contacts with consent **denied** or **revoked** are never called, even if **Require recorded consent** is off. Set consent per contact or during the CSV import ([Contacts & Import](doc:admin/contacts)).

Recording itself is configured in **Settings → Recording & retention** ([Workspace Settings & Storage](doc:admin/settings#recording-retention)).

## Attestations

- *Our do-not-call list has been reviewed and imported into VoxPilot.*
- *I confirm we have a lawful basis to call our contacts and will follow applicable calling rules.*

The date of the acknowledgement is shown under the checkboxes. Click **Save compliance settings**.

## Per-contact checks

Before each call, VoxPilot skips a recipient when:

| Reason shown | Cause |
|---|---|
| Contact is archived | The contact was archived |
| Number is on the do-not-call list | The number is in the workspace's do-not-call list |
| Consent was denied or revoked | The contact's consent status is denied or revoked |
| Consent is missing or unknown | **Require recorded consent** is on and consent is not granted |
| Destination country XX is not enabled | The contact's country is not permitted |
| Outside permitted local calling hours | Retried later instead of skipped |

The reason appears on the campaign's recipient list. See [Campaigns](doc:admin/campaigns).

## The do-not-call list

The do-not-call list holds numbers that must never be dialled by any campaign. Open it from **Contacts → Do-not-call list** (`/app/contacts?tab=dnc`).

Numbers are added in five ways:

| Source | How |
|---|---|
| Manually | **Add to do-not-call list** on the list (phone number and reason), or on a contact's page |
| During a call | When a caller says something like "stop calling", "remove my number" or "take me off", the agent apologises, ends politely and the number is added with the reason *Requested during call* |
| Workflows | The **Add to do-not-call list** workflow action ([Integrations, Webhooks & Workflows](doc:admin/integrations#workflows-tab)) |
| API | Contact writes with the `contacts:write` scope ([REST API & API Keys](doc:api/rest-api)) |
| Flows | A **Tool** node set to **Add to do-not-call** ([Flow Builder](doc:admin/flow-builder)) |

Adding a number skips its pending campaign attempts. Viewing the list needs `contacts.view`; changing it needs `contacts.manage`. A contact on the list shows an **On do-not-call list** callout on its page.

## Related

- [Contacts & Import](doc:admin/contacts)
- [Campaigns](doc:admin/campaigns)
- [Business Verification (KYC)](doc:admin/verification-kyc)
- [Security & Multi-Tenancy](doc:api/security)
