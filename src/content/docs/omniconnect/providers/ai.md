---
title: AI Providers (Gemini, OpenAI, Claude)
description: Choose the platform's AI model behind OmniConnect's AI features, get a Google Gemini, OpenAI or Anthropic key, set up call transcription and AI images, and understand how workspaces can add their own AI keys.
---

OmniConnect's AI features (reply suggestions, tone rewrites, summaries, AI agents, voice bots, the Copilot assistant, the copywriter, the compliance check, chatbot generation and Comment to DM checks) run on one of two sources:

| Source | Set by | Billed to | Capped by |
|---|---|---|---|
| **Platform AI** | You, the platform operator, in the API `.env` (this page) | Your provider account | Each workspace's plan (monthly AI replies) |
| **The workspace's own keys** | Each workspace's owner or administrator under **Settings → AI providers** | The workspace's provider account | The workspace's own spending limits |

A workspace that adds no key always uses the platform AI. A workspace with its own key can choose which provider each feature uses. If neither exists, AI features are hidden. See [Your own AI keys](doc:admin/ai-assistant#your-own-ai-keys).

For the platform AI, two API styles are supported:

| `AI_PROVIDER` | Talks to | Works with |
|---|---|---|
| `openai` | Any **OpenAI-compatible** Chat Completions endpoint | OpenAI, **Google Gemini**, Groq, OpenRouter, Ollama and other compatible services |
| `anthropic` | Anthropic's Messages API | **Anthropic Claude** |

When `AI_PROVIDER` is empty, the API uses Anthropic if `ANTHROPIC_API_KEY` is set, otherwise OpenAI-compatible if `OPENAI_API_KEY` is set.

## Which features use AI

| Feature | Where in the platform | Who |
|---|---|---|
| **Suggest a reply with AI** and **Change the tone with AI** | Team inbox composer | Operators |
| **AI summary** | Details panel of a conversation | Anyone who can open the conversation |
| **AI agents** | Answer customers from the knowledge base; started by a chatbot step, an automation rule or from the inbox | Configured by automation managers |
| **Voice bots** | Answer phone calls ([Voice Bots & Voice Campaigns](doc:admin/voice-bots)) | Configured on the Calling pages |
| **Assistant (Copilot)** | Top bar: answers questions about the workspace and suggests changes to confirm | Every role |
| **Copywriter** | Template editor: writes message copy from a brief, tone and language | Template and broadcast managers |
| **Compliance check** | Campaign wizard: checks the message against WhatsApp policy | Template and broadcast managers |
| **Generate or edit a chatbot** | Chatbots and the chatbot builder | Automation managers |
| **Comment to DM** | AI checks on Facebook and Instagram comments ([Comment to DM](doc:admin/comment-automations)) | Automation managers |

The API also exposes `POST /api/v1/ai/generate-image` (AI images through NVIDIA, see below). The Customer Platform does not use it out of the box.

### Hidden when no AI is available

The platform shows these features only when AI is available to the workspace: the server has a working key, or the workspace has its own. It reads that from the API: `features.ai_enabled` and `features.ai_image_enabled` on `GET /api/v1/auth/me` (and, before sign-in, `GET /api/v1/auth/config`), and the per-feature list on `GET /api/v1/ai/status`:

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

Without AI, the AI buttons in the inbox, template editor and campaign wizard, the chatbot generator and the Assistant are not shown, and the knowledge base's **AI agent** tab says *AI isn't configured*. Add a key, run `artisan optimize`, and the features appear after the page is reloaded.

See [AI Assistant & Copywriter](doc:admin/ai-assistant) and [Knowledge Base](doc:admin/knowledge-base) for how workspaces use these features.

## Option A: Google Gemini

Gemini has a free tier and is accessed through Gemini's OpenAI-compatible endpoint.

:::steps
### Open Google AI Studio
Go to [aistudio.google.com](https://aistudio.google.com) and sign in with a Google account.

### Create an API key
Click **Get API key → Create API key**. Choose an existing Google Cloud project or let AI Studio create one. Copy the key.

### Set the variables
Add these to the API `.env`:

```bash title="/var/www/omniconnect-api/shared/.env"
AI_PROVIDER=openai
OPENAI_API_KEY=your-gemini-key
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
OPENAI_MODEL=gemini-2.5-flash
```

### Apply
Run `php8.3 artisan optimize` and restart the queue worker (the AI agents run on the queue).
:::

The `OPENAI_MODEL` value must be a model name Gemini currently offers; `.env.example` uses `gemini-2.5-flash` as the Gemini example (its default, `gpt-4o-mini`, is an OpenAI model). Check the model list in AI Studio, because Google retires older models.

:::warning Free-tier limits and data use
The free tier has per-minute and per-day request limits per project; when they are hit, AI features return an error until the limit resets. On the free tier Google may use prompts to improve its products. For customer conversations in production, enable billing on the Google Cloud project. Limits and terms vary by account and region.
:::

## Option B: OpenAI

:::steps
### Create a key
At [platform.openai.com](https://platform.openai.com) choose a project, add billing under **Settings → Billing**, then go to **API keys → Create new secret key** and copy it.

### Set the variables

```bash title="/var/www/omniconnect-api/shared/.env"
AI_PROVIDER=openai
OPENAI_API_KEY=your-openai-key
OPENAI_BASE_URL=
OPENAI_MODEL=gpt-4o-mini
```

Leave `OPENAI_BASE_URL` empty to use OpenAI itself. When `OPENAI_MODEL` is not set, the API defaults to `gpt-4o-mini`.
:::

When the endpoint is OpenAI's, the API sends `max_completion_tokens`; for any other compatible service it sends `max_tokens`, as those services expect.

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
At [console.anthropic.com](https://console.anthropic.com) add credit under **Billing**, then go to **API keys → Create key** and copy it.

### Set the variables

```bash title="/var/www/omniconnect-api/shared/.env"
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-key
ANTHROPIC_MODEL=claude-sonnet-5-5
```

`claude-sonnet-5-5` is the default when `ANTHROPIC_MODEL` is not set. Use any model your Anthropic account can access.
:::

## Workspace AI keys

Workspaces on a plan with **Your own AI keys** (Pro, Enterprise and the trial) can add keys for these providers under **Settings → AI providers**. You do not need to configure anything on the server for this.

| Provider | Called through |
|---|---|
| OpenAI | OpenAI Chat Completions |
| Anthropic Claude | Anthropic Messages API |
| Google Gemini | Gemini's OpenAI-compatible endpoint |
| Groq | Groq's OpenAI-compatible endpoint |
| DeepSeek | DeepSeek's OpenAI-compatible endpoint |
| xAI Grok | xAI's OpenAI-compatible endpoint |
| Mistral AI | Mistral's OpenAI-compatible endpoint |
| OpenRouter | OpenRouter's OpenAI-compatible endpoint |

Keys are checked with the provider before they are saved and stored encrypted. Each AI call records the provider, model and tokens used, shown to the workspace under **Token usage**. If a workspace key fails, the feature shows the reason (for example *Your OpenAI key was rejected… Check or replace it in Settings → AI providers.*) and stops; it never falls back to the platform AI. Replies made with a workspace key do not count towards the plan's monthly AI replies. Details: [Your own AI keys](doc:admin/ai-assistant#your-own-ai-keys).

## Call transcription (optional)

Recorded WhatsApp calls can be written out as text. This always uses OpenAI's speech-to-text API (`/v1/audio/transcriptions`):

```bash title="/var/www/omniconnect-api/shared/.env"
# Empty = OPENAI_API_KEY, unless OPENAI_BASE_URL points to another provider.
OPENAI_TRANSCRIPTION_KEY=
OPENAI_TRANSCRIPTION_MODEL=whisper-1
```

- When `OPENAI_API_KEY` is an OpenAI key and `OPENAI_BASE_URL` is empty, nothing more is needed.
- When `OPENAI_API_KEY` belongs to another provider (for example Gemini through `OPENAI_BASE_URL`), set `OPENAI_TRANSCRIPTION_KEY` to an OpenAI key.
- Without a usable key, the call settings say *Writing out calls is not set up on this server.*

See [Calling](doc:admin/calling).

## AI image generation (NVIDIA, optional)

Image generation uses NVIDIA's hosted image models, because Anthropic and most text providers have no image API.

```bash title="/var/www/omniconnect-api/shared/.env"
NVIDIA_API_KEY=your-nvidia-key
NVIDIA_IMAGE_API_BASE=          # default https://ai.api.nvidia.com/v1/genai
NVIDIA_IMAGE_MODEL=             # default black-forest-labs/flux.1-schnell
```

Get a key at [build.nvidia.com](https://build.nvidia.com) (sign in, open a model page and click **Get API Key**). Images are 1024×1024. Without a key, `POST /ai/generate-image` returns `501` *AI image generation is not configured on the server.*

## Costs

Every platform AI action is one request to your provider, billed to **your** account:

- Reply suggestions, tone rewrites, summaries, knowledge-base questions and Copilot questions are short requests. Each person can ask the Copilot up to 100 questions a day.
- **AI agents** and **voice bots** make one request per customer message or spoken turn they answer, so they are the main cost driver in busy workspaces. They are capped by each plan's monthly AI replies (Starter 200, Pro 1,000, Enterprise 5,000).
- Copywriter, compliance check and chatbot generation run only when someone clicks them.

Small, fast models (Gemini Flash, `gpt-4o-mini`, a Claude Haiku or Sonnet model) are enough for all of these features. Set a monthly budget or usage limit in your provider's console. See [Third-Party Service Costs](doc:admin/third-party-costs).

## Disabling the platform AI

Leave `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` empty (or empty the key of the provider chosen in `AI_PROVIDER`) and run `artisan optimize`. Then:

- workspaces without their own key see no AI features (see [Hidden when no AI is available](#hidden-when-no-ai-is-available)),
- direct API calls to the AI endpoints answer `501`,
- workspaces with their own key keep using it,
- the rest of OmniConnect works normally.

## Troubleshooting

| Symptom | Fix |
|---|---|
| *AI features are not configured on this server (missing OPENAI_API_KEY).* | `AI_PROVIDER=openai` but the key is empty (or `ANTHROPIC_API_KEY` for `anthropic`). |
| *Could not reach the AI service. Please try again.* | Network error or timeout (requests time out after 90 seconds). Check outbound HTTPS from the server. |
| *The AI service rejected the request: …* | The provider refused the call. A 404 or "model not found" means `OPENAI_MODEL` or `ANTHROPIC_MODEL` is not a model that provider offers, or `OPENAI_BASE_URL` has an extra path. Do not add `/chat/completions` yourself. |
| 429 errors | Rate or quota limit at the provider. Wait, raise the limit or enable billing. |
| A workspace says *The monthly AI spending limit you set has been reached* | That workspace's own limit on its own keys. Its administrator raises it under **Settings → AI providers**. |
| Changed keys have no effect | Run `php8.3 artisan optimize` and restart `omniconnect-queue`. |

## Related

:::cards
- [AI Assistant & Copywriter](doc:admin/ai-assistant) How teams use AI in the platform.
- [Knowledge Base](doc:admin/knowledge-base) The knowledge the AI agents rely on.
- [Third-Party Service Costs](doc:admin/third-party-costs) Budgeting for AI and Meta charges.
- [Providers Overview](doc:providers/overview) Every provider and where it is configured.
:::
