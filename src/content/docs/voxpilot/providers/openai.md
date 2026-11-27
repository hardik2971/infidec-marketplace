---
title: OpenAI (LLM, Realtime & Insights)
description: Create an OpenAI API key and connect it to VoxPilot for agent replies, post-call insights, knowledge-base embeddings, OpenAI Realtime voice and OpenAI SIP.
---

One OpenAI API key powers most of VoxPilot's intelligence. Without a key the platform keeps working on offline fallbacks, which are fine for demos but not for real customers.

## What OpenAI is used for

| Feature | OpenAI API | Model | Offline fallback |
|---|---|---|---|
| Agent replies on the standard pipeline (and AI steps in flows) | Chat Completions | Per agent: **Language model** on the agent's **Prompt & Behavior** tab (`gpt-4o-mini`, `gpt-4o`, `gpt-4.1-mini`) | Offline reasoning engine grounded in the knowledge base |
| Post-call insights: summary, sentiment, lead score, disposition, keywords, extracted fields | Chat Completions (JSON) | The agent's language model | Local heuristics (`local-heuristics-v1`) |
| Knowledge-base embeddings and retrieval | Embeddings | `OPENAI_EMBEDDING_MODEL`, default `text-embedding-3-small` | Local hashed embeddings (`local-hash-1536`) |
| OpenAI Realtime voice engine | Realtime API over the call's media stream | Per agent: `gpt-realtime-2` (default), `gpt-realtime`, `gpt-realtime-mini` | Standard pipeline |
| OpenAI Realtime SIP | Realtime calls + webhooks | As above | Call is not accepted |

The agent editor shows an **Offline reasoning engine active** notice while no key is configured.

## 1. Create an API key

:::steps
### Sign in to the OpenAI platform
Open [platform.openai.com](https://platform.openai.com) and select (or create) the **project** VoxPilot should bill to.

### Add billing
Under **Settings → Billing**, add a payment method or prepaid credit. Keys on an account without credit return errors and VoxPilot falls back to offline mode.

### Create the key
Go to **API keys → Create new secret key**, choose the project, give it a name such as *VoxPilot production* and copy the key (`sk-...`). It is shown only once.

### Note the project ID (for SIP only)
If you plan to use OpenAI SIP, copy the project ID (`proj_...`) from the project's general settings.
:::

:::tip Allow the models you use
If you restrict model access on the project, allow the chat model your agents use, the embedding model and, for realtime voice, the realtime model.
:::

## 2. Add the key to VoxPilot

**Super Admin → Providers & Keys → Add provider**, choose **OpenAI · LLM & Realtime**, enter a label and the **API key**. The optional fields are only needed for OpenAI SIP: **Realtime SIP webhook secret** (`whsec_…`) and **OpenAI project ID**. Save, then click **Check**: a valid key reports *API key valid*.

Or use environment variables:

```bash title=".env"
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
# OpenAI Realtime SIP (optional)
OPENAI_PROJECT_ID=proj_...
OPENAI_SIP_WEBHOOK_SECRET=whsec_...
```

:::warning Keep 1536-dimension embeddings
Knowledge chunks are stored in a pgvector column with **1536 dimensions**. `text-embedding-3-small` produces 1536 dimensions. Do not switch `OPENAI_EMBEDDING_MODEL` to a model with another size. After adding a key for the first time, use **Re-index** (or **Re-crawl** for website sources) on existing knowledge sources so they are embedded with OpenAI instead of the local embedder.
:::

## 3. Use OpenAI Realtime on an agent

:::steps
### Choose the engine
Open the agent and go to **Call settings → Voice engine**. Select **OpenAI Realtime (speech-to-speech)**.

### Pick the model and voice
Choose the **Realtime model**. For `gpt-realtime-2` you can also set **Reasoning effort** (`minimal`, `low`, `medium`, `high`, extra high); *Low* is the default and suits most calls. Choose a **Realtime voice** (for example `marin` or `cedar`).

### Publish and test
Publish the agent and place a test call on a real number.
:::

Realtime needs a live Twilio or Plivo media stream and the **Realtime Voice Engines** plugin. If anything is missing, the call runs on the standard pipeline and the call timeline shows the reason. See [Voice Engines Compared](doc:providers/voice-engines).

## Retries and failures

Chat and embedding requests time out (25 s and 60 s), and are retried twice on rate limits (`429`) and server errors. A request that still fails does not break the call: VoxPilot uses the offline reply or local embedding for that turn. Token usage is recorded for each workspace and appears per provider and usage type in **Super Admin → Usage & Costs**.

:::note OpenAI-compatible endpoints
`OPENAI_BASE_URL` changes the base URL for chat, embeddings, health checks and SIP requests. Only point it at a service that implements the same API.
:::

## Related

- [OpenAI SIP setup](doc:providers/sip-trunks)
- [Knowledge Base](doc:admin/knowledge-base)
- [Call Engine & AI Pipeline](doc:api/call-engine)
- [Third-Party Service Costs](doc:admin/third-party-costs)
