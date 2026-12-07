---
title: Create an Event with AI
description: How hosts use Evento's Create with AI flow to turn a title and a short description into a complete event draft, what the generateEventDraft function returns, and how it behaves with and without a Gemini key.
---

**Create with AI** ("Describe it, we draft it for you") lets a host type a few sentences and get a full event draft: title, description, category, tags, date and time, venue and tickets. The host then reviews it in the normal wizard and publishes. The screen is `lib/features/host_create/create_with_ai_screen.dart` (`/host/create-ai`) and the server side is `generateEventDraft` in `evento_backend/functions/src/events.js` and `ai.js`.

## Who can use it

Any signed-in user. The result is an ordinary draft, so the same plan rules apply when publishing ([Create an Event](doc:guide/create-event#step-4-event-preview-and-publish)).

## Step by step

![Create with AI](/docs/evento/images/app-create-ai.webp "Create with AI, step 2: describe your event")

:::steps
### Open Create with AI
Tap **+** → **Create with AI**. The header reads **CREATE WITH AI · STEP 1 OF 2**.

### Step 1: Start with the basics
"A title, a flyer and a format — we'll write the rest."
- **Event Title** (at least 3 characters, for example "AI Action Tech Series").
- **Flyer**: upload one or pick from the Evento gallery.
- **Event Format**: In-Person, Virtual or Hybrid.

Tap **Next**.

### Step 2: Describe your event
**CREATE WITH AI · STEP 2 OF 2**, "The more you share, the better your draft."
- **When & where**: **Date** and **Venue** (search a location), or **Add meeting link** for virtual events.
- **Tell Us Everything About Your Event**: at least 20 characters ("Add a little more detail (at least 20 characters)."). The hint lists what helps: who should attend, what's included, when and where, ticket pricing, the vibe and special highlights. Example: "Exclusive founder happy hour in Miami on Friday 6:30-9pm."

### Generate
Tap **Generate My Event**. "AI AT WORK: Creating your event.. Writing your description, agenda and tickets."

### Review in the wizard
The normal four-step wizard opens on step 1 with the banner **Your Event is Ready!** "Review the details below. Happy with it? Publish. Want changes? Edit away." Every field can be edited before you go to **Event Preview** and **Publish Event**.
:::

If generation fails, you go back to step 2 with "We couldn't generate your event: …".

## What the AI fills in

The `generateEventDraft` function returns:

| Field | How it is decided |
|---|---|
| **Title** | Your title if you gave one; otherwise generated from the prompt |
| **Description** | 100–160 words from Gemini, or a template description |
| **Category** | Detected from keywords (Music, Comedy, Tech, Business, Wellness, Food & Drink, Arts, Sports, Community, Education) and matched to the app's categories |
| **Tags** | Up to 5 |
| **Start and end** | Your date, or a date and time read from the prompt ("Friday 6:30-9pm"); the length defaults to 3 hours (2 hours for education events) |
| **Venue** | Your venue if you gave one; otherwise the venue, address and city from the prompt |
| **Tickets** | Gemini proposes up to 4 tiers. The template creates one ticket: "General Admission" at the price found in the prompt (for example "$25"), or a free "Free RSVP" ticket, each with 100 places |

Your own title, venue and date always win over the generated values. The response also records which generator was used (`aiProvider`: `gemini` or `evento-template`).

## Plan check for paid drafts

If the draft contains paid tickets and you are on the **Community** plan, the app immediately shows "Paid ticketing is a Growth feature" with two choices:

- **Upgrade to Growth** opens the host paywall.
- **Proceed as free event** converts the tickets to free ("We'll publish this as a free event.").

## Voice input

The microphone button shows "Voice input isn't available here". On the web: "Voice descriptions aren't supported in the web app yet." On phones the app suggests the keyboard's dictation button. **Type instead** closes the message.

:::note Test mode: template generator
Without a key, the draft comes from a deterministic template generator: it always works, but the text is generic. To get Gemini-written drafts, give the functions a `GEMINI_API_KEY` (read from `process.env` in `ai.js`) and redeploy:

```bash title="Terminal"
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions
```

A Secret Manager secret is only passed to functions that declare it, so also add `secrets: ['GEMINI_API_KEY']` to the options in `onCall()` in `functions/src/common.js`, or put the key in `evento_backend/functions/.env` (keep that file out of git). The model defaults to `gemini-2.0-flash`; override it with `GEMINI_MODEL`. The same key powers description **Generate**, Ask AI search, AI intros and campaign **Generate ✨**. See [AI Features](doc:app/ai-features).
:::

## Tips

- Put the price in the prompt ("tickets $25", "free") to get the right ticket type.
- Mention the audience and format: the template uses keywords to pick the category and tags.
- Always check the date and time in step 1 of the wizard before publishing.

## Related

- [Create an Event](doc:guide/create-event)
- [Evento Plans & Credits](doc:guide/plans-credits)
- [AI Features](doc:app/ai-features)
