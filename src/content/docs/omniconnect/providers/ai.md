---
title: AI Providers (Gemini, OpenAI, Claude)
description: Choose the AI model behind OmniConnect's AI features, get a free Google Gemini key or an OpenAI or Anthropic key, set the environment variables and control cost.
---

OmniConnect's AI features (reply suggestions, the AI agent, conversation summaries, the copywriter, the compliance check and chatbot generation) all go through **one AI provider** that you, the platform operator, choose in the API `.env`. Workspaces do not bring their own AI keys; every workspace on your server uses your key.

Two API styles are supported:

| `AI_PROVIDER` | Talks to | Works with |
|---|---|---|
| `openai` | Any **OpenAI-compatible** Chat Completions endpoint | OpenAI, **Google Gemini** (free tier), Groq, OpenRouter, Ollama and other compatible services |
| `anthropic` | Anthropic's Messages API | **Anthropic Claude** |

When `AI_PROVIDER` is empty, the API uses Anthropic if `ANTHROPIC_API_KEY` is set, otherwise OpenAI-compatible if `OPENAI_API_KEY` is set.

## Which features use AI

| Feature | Where in the platform | Who |
|---|---|---|
| **Suggest a reply with AI** | Sparkle button in the Team inbox composer | Anyone who can reply |
| **AI summary** | Contact details panel of a conversation | Anyone who can open the conversation |
| **AI agent** | Answers customers from the knowledge base (only entries switched on with *The AI agent uses this answer*); started by a chatbot's AI agent step or an automation rule, hands over when unsure | Configured by automation managers |
| **Knowledge base: ask a question** | **Knowledge base → AI agent** tab, to test answers | Automation managers |
| **Copywriter** | Template editor: writes message copy from a brief, tone and language | Template managers |
| **Compliance check** | Campaign wizard: checks the message against WhatsApp policy before sending | Broadcast managers |
| **Generate a chatbot** | Chatbots list: builds a flow from a description | Automation managers |

The API also exposes `POST /api/v1/ai/generate-image` (AI images through NVIDIA, see below). The Customer Platform does not use it out of the box.

### Hidden when no provider is configured

The platform shows these features only when the server has a working AI key. It reads that from the API: `features.ai_enabled` and `features.ai_image_enabled` on `GET /api/v1/auth/me` and `GET /api/v1/auth/config`, and the per-feature list on `GET /api/v1/ai/status`:

```json title="GET /api/v1/ai/status"
{
  "configured": true,
  "image_configured": false,
  "features": {
    "campaign_copy": true, "compliance_check": true, "generate_flow": true, "agent": true,
    "suggest_reply": true, "conversation_summary": true, "generate_image": false
  }
}
```

Without a key, the AI buttons in the inbox, template editor and campaign wizard and the chatbot generator are not shown, and the knowledge base's **AI agent** tab says *AI isn't configured*. Add a key, run `artisan optimize`, and the features appear after the page is reloaded.

See [AI Assistant & Copywriter](doc:admin/ai-assistant) and [Knowledge Base](doc:admin/knowledge-base) for how workspaces use these features.

## Option A: Google Gemini (free tier)

Gemini's free tier is the cheapest way to start. It is accessed through Gemini's OpenAI-compatible endpoint.

:::steps
### Open Google AI Studio
Go to [aistudio.google.com](https://aistudio.google.com) and sign in with a Google account.

### Create an API key
Click **Get API key → Create API key**. Choose an existing Google Cloud project or let AI Studio create one. Copy the key (it starts with `AIza`).

### Set the variables
Add these to the API `.env`:

```bash title="/var/www/omniconnect-api/shared/.env"
AI_PROVIDER=openai
OPENAI_API_KEY=AIza...
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
OPENAI_MODEL=gemini-2.5-flash
```

### Apply
Run `php8.3 artisan optimize` and restart the queue worker (the AI agent runs on the queue).
:::

The `OPENAI_MODEL` value must be a model name Gemini currently offers; `.env.example` uses `gemini-2.5-flash` as the Gemini example (its default, `gpt-4o-mini`, is an OpenAI model). Check the model list in AI Studio, because Google retires older models.

:::warning Free-tier limits and data use
The free tier has per-minute and per-day request limits per project; when they are hit, AI features return an error until the limit resets. On the free tier Google may use prompts to improve its products. For customer conversations in production, enable billing on the Google Cloud project (pay-as-you-go) in AI Studio. Limits and terms vary by account and region.
:::

## Option B: OpenAI

:::steps
### Create a key
At [platform.openai.com](https://platform.openai.com) choose a project, add billing under **Settings → Billing**, then go to **API keys → Create new secret key** and copy it (`sk-...`).

### Set the variables

```bash title="/var/www/omniconnect-api/shared/.env"
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=
OPENAI_MODEL=gpt-4o-mini
```

Leave `OPENAI_BASE_URL` empty to use OpenAI itself. When it is empty and `OPENAI_MODEL` is not set at all, the API defaults to `gpt-4o-mini`.
:::

When `OPENAI_BASE_URL` points at OpenAI, the API sends `max_completion_tokens`; for any other compatible service it sends `max_tokens`, as those services expect.

### Other OpenAI-compatible services

| Service | `OPENAI_BASE_URL` |
|---|---|
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` |
| Groq | `https://api.groq.com/openai/v1` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Ollama (self-hosted) | `http://localhost:11434/v1` |

The API appends `/chat/completions` to the base URL. Set `OPENAI_MODEL` to a model that service offers.

## Option C: Anthropic Claude

:::steps
### Create a key
At [console.anthropic.com](https://console.anthropic.com) add credit under **Billing**, then go to **API keys → Create key** and copy it (`sk-ant-...`).

### Set the variables

```bash title="/var/www/omniconnect-api/shared/.env"
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-5-5
```

`claude-sonnet-5-5` is the default when `ANTHROPIC_MODEL` is empty. Use any model your Anthropic account can access.
:::

## AI image generation (NVIDIA, optional)

Image generation uses NVIDIA's hosted image models, because Anthropic has no image API.

```bash title="/var/www/omniconnect-api/shared/.env"
NVIDIA_API_KEY=nvapi-...
NVIDIA_IMAGE_API_BASE=https://ai.api.nvidia.com/v1/genai   # default
NVIDIA_IMAGE_MODEL=black-forest-labs/flux.1-schnell        # default
```

Get a key at [build.nvidia.com](https://build.nvidia.com) (sign in, open a model page and click **Get API Key**). Images are 1024×1024. Without a key, `POST /ai/generate-image` returns `501` *AI image generation is not configured on the server.*

## Costs

Every AI action is one request to your provider, billed to **your** account:

- Reply suggestions, summaries and knowledge-base questions are short requests.
- The **AI agent** makes one request per customer message it answers, so it is the main cost driver in busy workspaces.
- Copywriter, compliance check and chatbot generation run only when someone clicks them.

Small, fast models (Gemini Flash-Lite, `gpt-4o-mini`, a Claude Haiku or Sonnet model) are enough for all of these features. Set a monthly budget or usage limit in your provider's console. See [Third-Party Service Costs](doc:admin/third-party-costs).

## Disabling AI

Leave `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` empty (or empty the key of the provider chosen in `AI_PROVIDER`) and run `artisan optimize`. Then:

- the platform hides every AI feature (see [Hidden when no provider is configured](#hidden-when-no-provider-is-configured)),
- direct API calls to the AI endpoints answer `501` (for example *AI copywriter is not configured on the server.*),
- the rest of OmniConnect works normally.

## Troubleshooting

| Symptom | Fix |
|---|---|
| *AI features are not configured on this server (missing OPENAI_API_KEY).* | `AI_PROVIDER=openai` but the key is empty. |
| *Could not reach the AI service. Please try again.* | Network error or timeout (requests time out after 90 seconds). Check outbound HTTPS from the server. |
| 404 or "model not found" from the provider | `OPENAI_MODEL` or `ANTHROPIC_MODEL` is not a model that provider offers, or `OPENAI_BASE_URL` has an extra path. Do not add `/chat/completions` yourself. |
| 429 errors | Rate or quota limit at the provider. Wait, raise the limit or enable billing. |
| Changed keys have no effect | Run `php8.3 artisan optimize` and restart `omniconnect-queue`. |

## Related

:::cards
- [AI Assistant & Copywriter](doc:admin/ai-assistant) How teams use AI in the platform.
- [Knowledge Base](doc:admin/knowledge-base) The answers the AI agent relies on.
- [Third-Party Service Costs](doc:admin/third-party-costs) Budgeting for AI and Meta charges.
- [Providers Overview](doc:providers/overview) Every provider and where it is configured.
:::
