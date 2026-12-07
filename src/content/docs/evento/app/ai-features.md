---
title: AI Features (Gemini)
description: What the AI features in Evento do, how the built-in template writer works without any key, and how to switch them to Google Gemini with a GEMINI_API_KEY on the Cloud Functions.
---

Evento uses AI to write events, descriptions and networking intros, and to answer event questions. All AI work happens in the **Cloud Functions**, never in the app, so no AI key is ever shipped to phones or browsers.

Out of the box the AI features use a **deterministic template writer** in `evento_backend/functions/src/ai.js`. It detects the category, tags, date and price from the host's text and writes a good, predictable draft, so every AI button works with no key and no cost. When you configure a **Gemini API key**, the same functions ask Google Gemini first and fall back to the templates if Gemini fails.

![Create with AI](/docs/evento/images/app-create-ai.webp "Create with AI")
![Ask AI search](/docs/evento/images/app-search.webp "Search in Ask AI mode")
![Matching](/docs/evento/images/app-matching.webp "Matching and AI intros")

## Where AI is used

| Feature | Where in the app | Callable | Uses Gemini when a key is set |
|---|---|---|---|
| **Create with AI** | **+** → **Create with AI** (`/host/create-ai`): title, flyer and format, then date, venue and *Tell Us Everything About Your Event* → **Generate My Event** | `generateEventDraft` | Yes: title, description, category, tags, start time, duration, venue and tickets as JSON |
| **Generate** description links | Event details, sessions, ticket descriptions, campaign messages, host plan descriptions | `generateDescription` | Yes: 90–140 word description |
| **Ask AI mode** | Search (`/search`) → **Ask AI mode** switch | `askAiEvents` (works for guests too) | Partly: events are found by keyword and category scoring; Gemini only writes the two-sentence answer |
| **AI intro** message | Network Sync invite (`/match/sync/:userId`) | `aiIntro` | Yes: a 2–3 sentence intro message |
| Host **AI intros** between guests | Manage → intros (`/manage/:id/intros`) | `hostIntroSuggestions`, `sendHostIntros` | No: pairs are scored by interests, objectives or at random |
| Match suggestions | Matching swipe deck | `matchSuggestions` | No: scoring in `matching_core.js` |

**Voice input** on Create with AI is not available; the app shows *Voice input isn't available here* and suggests typing or the keyboard's dictation button.

`generateEventDraft` returns `aiProvider: 'gemini'` or `'evento-template'`, so you can tell which writer produced a draft.

## Turn on Gemini

Get an API key in [Google AI Studio](https://aistudio.google.com) (or from a Google Cloud project with the Generative Language API enabled). `ai.js` reads two environment variables:

| Variable | Required | Default |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Empty, which means template mode |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` |

:::warning `secrets:set` alone is not enough
`ai.js` reads `process.env.GEMINI_API_KEY`, and `GEMINI_API_KEY` is not declared in `functions/src/secrets.js` (which only declares the payment and SMTP secrets). A value stored with `firebase functions:secrets:set GEMINI_API_KEY` is only passed to functions that list it in their `secrets` option, so on its own it never reaches the code and the app stays in template mode. Use option A or option B below.
:::

### Option A: environment file (simplest)

Create `evento_backend/functions/.env`:

```properties title="evento_backend/functions/.env"
GEMINI_API_KEY=<your-gemini-api-key>
# GEMINI_MODEL=<a current Gemini model id>
```

Then redeploy the functions that use AI:

```bash title="Terminal"
cd evento_backend
firebase deploy --only functions:generateEventDraft,functions:generateDescription,functions:askAiEvents,functions:aiIntro --project <your-project-id>
```

Firebase loads `.env` into `process.env` at deploy time. The root `.gitignore` already excludes `**/functions/.env*`; never commit the file or put it in a ZIP you share.

### Option B: Secret Manager

Recommended for production: the key is encrypted, access is audited and it never sits in a file.

```bash title="Terminal"
firebase functions:secrets:set GEMINI_API_KEY --project <your-project-id>
```

Then declare it next to the payment and SMTP secrets and bind it to the four AI callables, so `process.env.GEMINI_API_KEY` is filled at runtime. The `onCall` wrapper in `common.js` already accepts a `secrets` option:

```js title="evento_backend/functions/src/secrets.js"
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');
// …add GEMINI_API_KEY to module.exports
```

```js title="evento_backend/functions/src/events.js (same for generateDescription, askAiEvents, and aiIntro in matching.js)"
exports.generateEventDraft = onCall(async (data) => {
  // … unchanged
}, { secrets: [S.GEMINI_API_KEY] });
```

`askAiEvents` is public, so its options are `{ auth: false, secrets: [S.GEMINI_API_KEY] }`; `matching.js` needs `const S = require('./secrets');`. Redeploy the functions afterwards ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)). Each function that lists the secret must be able to read it, so set the secret **before** deploying.

## Check that it works

1. In the app, open **+** → **Create with AI**, fill in a title and a few sentences, and tap **Generate My Event**.
2. The draft should read differently from the template text (*Expect great people, good energy …*).
3. In the Firebase console → **Functions → Logs**, a `gemini failed` warning means the call to Gemini failed and the template was used. Common causes: wrong key, API not enabled, quota exceeded or a retired model name.

If the default `gemini-2.0-flash` model is retired or unavailable in your region, set `GEMINI_MODEL` to a current model ID from Google's model list and redeploy.

## Costs and privacy

- Gemini is billed per token by Google; the Gemini free tier has rate limits. Each **Generate My Event** is one request, each description or intro is one short request. See [Third-Party Service Costs](doc:admin/third-party-costs).
- The prompts include what the host typed, event titles and, for intros, the two users' names, headlines and shared interests. Mention the AI provider in your privacy policy.
- To change the prompts or word counts, edit the prompt strings in `functions/src/ai.js` and `askAiEvents` in `functions/src/events.js`.

Related: [Create an Event with AI](doc:guide/create-with-ai), [AI Matching & Meetups](doc:guide/matching), [Cloud Functions Reference](doc:api/cloud-functions).

**Next:** [Google, Apple & Phone Sign-in →](doc:app/social-login)
