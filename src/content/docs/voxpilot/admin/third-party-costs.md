---
title: Third-Party Service Costs
description: VoxPilot is a one-time purchase. Telephony, AI, the server, the domain, e-mail and payment gateways are billed by their own providers; this page shows which you need and rough costs.
---

VoxPilot is a one-time purchase. The **external services it connects to are not included**: their providers bill you directly, in your own name. Nothing on this page is charged by Infidec.

:::warning Approximate figures only
Every price on this page is an **indicative range** at the time of writing, rounded and in US dollars. Prices differ by country, volume, plan and currency, and providers change them often. **Always check each provider's own pricing page** before you set your plans and credit prices.
:::

## What is required and what is optional

| Service | Needed for | Can you launch without it? |
|---|---|---|
| **Server (VPS or cloud VM)** | Running the API, worker, database and web app | **No** |
| **Domain name** | Your platform address, HTTPS and provider webhooks | **No**, providers need a public HTTPS address |
| **Telephony** (Twilio, Plivo or a SIP trunk) | Real phone calls and phone numbers | Only for demos: the call simulator replaces it |
| **Phone numbers** | Caller IDs for outbound calls and numbers for inbound agents | Only for demos |
| **OpenAI** | LLM replies, post-call insights, embeddings, OpenAI Realtime | Technically yes (an offline rules engine and local embeddings take over), but not for real customers |
| **ElevenLabs** | Natural voices, voice cloning, ElevenLabs Conversational AI | Yes, Twilio's built-in voice is used, but quality is lower |
| **SMTP e-mail** | Verification, password reset and invitation e-mails | Technically yes: e-mails are kept in the Super Admin outbox and logged, but users never receive them |
| **Payment gateway** (Stripe, PayPal or Razorpay) | Selling plans and credit packages online | Yes, if you bill customers yourself |
| **Object storage** (S3-compatible) | Storing recordings and uploads off the server | Yes, files are stored on the server's disk by default |
| **WhatsApp Cloud API** (Meta) | WhatsApp messaging | Yes, it is an optional channel |
| **Google Cloud OAuth client** | Google Calendar and Sheets sync | Yes, it is an optional integration |
| **Firebase (Blaze plan)** | Serving the web app from Firebase Hosting | Yes, this layout is optional |
| **Google Play / Apple Developer** | Publishing the Mobile App | Yes, if you skip the app |

## How your costs relate to your prices

Your customers pay **you** in VoxPilot **credits**. By default one credit is charged per started billable minute, and assigned phone numbers cost credits every month. You set these in **Super Admin → Platform Settings → Credit pricing**, and the prices of plans and credit packages in **Plans & Pricing** and **Credit Packages**. See [Plans & Credit Packages](doc:superadmin/plans-packages).

Your **own** cost per call minute is roughly telephony + voice + LLM. **Platform Settings → Provider cost estimates** stores your per-minute estimates, and **Usage & Costs** shows the result next to the credits used. Set your credit price comfortably above your real cost per minute.

## Telephony (per minute)

| Provider | What you pay for | Indicative range |
|---|---|---|
| **Twilio** | Outbound and inbound voice minutes, call recording, recording storage | Around US$0.01–0.03 per minute for US calls; international destinations are often much higher |
| **Plivo** | Outbound and inbound voice minutes | Often slightly below Twilio for the same route; varies by country |
| **Your own SIP trunk** | Whatever your carrier charges | Depends entirely on the carrier |

Some countries also require **business registration** (regulatory bundles) before numbers can be bought, which may carry its own fees. See [Business Verification (KYC)](doc:admin/verification-kyc).

## Phone numbers (per month)

| Provider | Indicative range |
|---|---|
| **Twilio** | Around US$1–2 per month for a US local number; toll-free and other countries cost more |
| **Plivo** | Around US$0.50–1 per month for a US local number |

Numbers are billed by the provider every month whether or not they are used.

## OpenAI

OpenAI charges **per token** (text) and, for OpenAI Realtime, **per audio minute equivalent**. VoxPilot's default model for agent replies and summaries is `gpt-4o-mini`, with `text-embedding-3-small` for knowledge-base embeddings.

| Use | Indicative range |
|---|---|
| Pipeline agent replies and post-call insights with `gpt-4o-mini` | Usually around US$0.001–0.01 per call minute |
| Knowledge-base embeddings | A few cents per thousand pages |
| **OpenAI Realtime** speech-to-speech | Much higher, typically around US$0.05–0.30 per call minute depending on the model |

Set a **monthly usage limit** in your OpenAI account. See [OpenAI](doc:providers/openai).

## ElevenLabs

ElevenLabs sells **monthly plans** with a character or credit allowance for text-to-speech, plus per-minute pricing for **Conversational AI**.

| Use | Indicative range |
|---|---|
| Text-to-speech plans | From around US$5 per month for small allowances to US$100–300+ per month for business volumes |
| Conversational AI agents | Roughly US$0.08–0.15 per minute, depending on the plan |

The standard pipeline caches spoken phrases, which reduces repeated text-to-speech. See [ElevenLabs](doc:providers/elevenlabs).

## Server

| Size | Indicative range |
|---|---|
| Small VPS for a pilot (2 vCPU, 4 GB RAM) | Around US$10–25 per month |
| Larger VM for many concurrent calls, or a managed PostgreSQL database | US$40–200+ per month |

See [Requirements](doc:installation/requirements).

## Domain and SSL

A `.com` domain typically costs around **US$10–20 per year**. The SSL certificate is **free**: the Ubuntu script issues one from Let's Encrypt and renews it automatically. See [Domain, Nginx & SSL](doc:installation/domains-ssl).

## SMTP e-mail

Any SMTP server works (the template uses `smtp.gmail.com` on port 587). A Gmail or Google Workspace mailbox with an app password is fine to start; Google Workspace is billed per user per month. Transactional e-mail services with SMTP often have a free tier and then charge per thousand e-mails. See [Email (SMTP)](doc:superadmin/email-smtp).

## Payment gateways

Gateways charge **per successful transaction**, not per month: typically a percentage plus, for Stripe and PayPal, a small fixed fee. Razorpay charges a percentage per domestic transaction in India, with higher rates for international cards. VoxPilot adds no fee. See [Payment Gateways](doc:superadmin/payment-gateways).

## Optional services

| Service | How it is billed |
|---|---|
| **Object storage** (AWS S3, Cloudflare R2, Backblaze B2, DigitalOcean Spaces) | Per GB stored per month, plus requests and, for some providers, downloads |
| **WhatsApp Cloud API** | Meta charges per message or conversation, by category and country |
| **Firebase Hosting + Cloud Functions** | Blaze (pay-as-you-go) plan; a generous free quota, then per invocation and per GB transferred |
| **Google Play** | One-time US$25 developer registration |
| **Apple Developer Program** | US$99 per year |

:::tip Set spending limits everywhere
Telephony, OpenAI, ElevenLabs and Google Cloud all support budget alerts or hard limits. Turn them on before the first real campaign. A misconfigured campaign can place many calls quickly.
:::

**Next:** [Installation Overview →](doc:installation/overview)
