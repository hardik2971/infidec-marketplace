---
title: Lead Forms & Spam Protection
description: How the contact-sales and book-a-demo forms validate leads, block spam with a honeypot, fill-time check, rate limit and Turnstile, and deliver them to your webhook.
---

The Marketing Website has two lead forms: **Contact sales** (`/contact-sales`) and **Book a demo** (`/book-a-demo`). Both post JSON to a route handler on the website itself (`/api/contact-sales`, `/api/book-demo`), which checks the request for spam, validates it and then writes the lead to the server log or forwards it to a URL you choose. Leads are **not** stored in the OmniConnect API or the Customer Platform, and they do not appear under **Contacts → Ad leads**, which holds leads from Meta Instant Forms ([Leads](doc:admin/leads)).

This page is for the developer who installs the website and whoever decides where sales leads should land (a CRM, a Slack channel, an automation tool such as Make or n8n, or your own endpoint).

![Contact sales form](/docs/omniconnect/images/website-contact-sales.webp "The contact-sales form with inline validation")
![Book a demo form](/docs/omniconnect/images/website-book-demo.webp "The book-a-demo form with date, time slot and focus areas")

## The two forms

### Contact sales

| Field | Rule |
|---|---|
| **Full name** | Required, 2–80 characters |
| **Work email** | Required, valid e-mail, up to 120 characters |
| **Company** | Required, 2–120 characters |
| **Phone (with country code)** | Required, 7–20 characters: digits, spaces, `( ) -` and an optional leading `+` |
| **Team size** | Required: `1-10`, `11-50`, `51-200`, `201-1000` or `1000+` |
| **Most interested in** | Optional: Team inbox, Campaigns, Chatbots and AI, WhatsApp calling, Payments and commerce, Team rollout, API and integrations, Something else |
| **How can we help?** | Required, 10–2,000 characters |
| Consent checkbox | Required: "I agree to be contacted by OmniConnect about my enquiry, by email, phone or WhatsApp…" |

After sending, the visitor sees **Message sent** with a note that a specialist will reply within one business day.

### Book a demo

| Field | Rule |
|---|---|
| **Full name**, **Work email**, **Company**, **Team size** | Same rules as above |
| **WhatsApp number** | Same rule as the phone above ("We'll send the meeting link here too.") |
| **Preferred date** | Required, `YYYY-MM-DD`, today or later |
| **Preferred time** | Required: Morning (10am – 12pm IST), Afternoon (2pm – 4pm IST) or Evening (5pm – 7pm IST) |
| **What should we focus on?** | Optional chips: Shared inbox, Broadcasts, Chatbots and AI, Calling, Automation, Payments, Integrations |
| **Anything we should know?** | Optional, up to 1,000 characters |

After sending, the visitor sees **Demo requested**. The form does not book a calendar slot by itself: your team confirms the time and sends the invite.

The rules live in `lib/schemas.ts` and are shared by the browser and the server, so the visitor sees the same error messages before and after sending. Change options such as team sizes (`teamSizes`), time slots (`demoSlots`), interests (`interests` in `components/forms/contact-form.tsx`) and goals (`goals` in `components/forms/book-demo-form.tsx`) there.

:::note Time zone of the slots
The slots are labelled in IST. If your sales team works in another time zone, change the `demoSlots` labels in `lib/schemas.ts`.
:::

## What happens when a form is sent

Both routes use the same handler (`lib/leads.ts`), in this order:

| # | Check | Result when it fails |
|---|---|---|
| 1 | **Rate limit** — 5 submissions per minute per IP address, per form | `429` "Too many submissions. Please wait a minute and try again." with a `Retry-After` header |
| 2 | Body must be JSON | `400` |
| 3 | **Honeypot** — a hidden field named `website_url` must be empty | The server answers `201` as if it worked, logs a warning and drops the lead, so bots learn nothing |
| 4 | **Fill time** — at least 3 seconds between opening the page and sending | `400` "That was very quick. Please check your details and send the form again." |
| 5 | **Validation** with the zod schema (book-a-demo also rejects past dates) | `422` "Some fields need attention." with an `errors` map per field |
| 6 | **Cloudflare Turnstile**, when configured | `400` "We couldn't verify you're human…" |
| 7 | **Delivery** to `LEADS_WEBHOOK_URL`, or to the server log | Never fails for the visitor (see below) |

On success the route returns `201` with `{ ok: true, id }`, where `id` is a new UUID for the lead.

:::warning The rate limit is per server instance
The limiter keeps its counters in memory. On Firebase Hosting each Cloud Functions instance (up to `maxInstances`) and on a Node.js server each process has its own counters, and a restart clears them. It blunts bursts from a single address; Turnstile is the stronger protection.
:::

The visitor's IP is read from `X-Forwarded-For` (first address), then `CF-Connecting-IP`, then `X-Real-IP`. Behind your own Nginx, pass `X-Forwarded-For` to the Node.js server, otherwise every visitor shares the same counter ([Build & Deploy](doc:web/deployment#run-it-on-your-own-server-pm2-and-nginx)).

## Turn on Cloudflare Turnstile

Turnstile is Cloudflare's free, privacy-friendly CAPTCHA alternative. When both keys are set, the forms show the widget, a visitor who sends the form before completing it sees "Complete the verification below", and the server verifies the token with Cloudflare before accepting the lead. When either key is empty, Turnstile is skipped and the honeypot, fill-time check and rate limit still apply.

:::steps
### Create a widget
In the Cloudflare dashboard open **Turnstile → Add widget**. Enter a name, add your website hostname (for example `www.yourdomain.com`, and `localhost` for testing) and choose the **Managed** mode. Copy the **Site Key** and the **Secret Key**.

### Add the keys
```bash title="omniconnect-website/.env.production.local"
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your-turnstile-site-key
TURNSTILE_SECRET_KEY=your-turnstile-secret-key
```
Use `.env.local` for local development. `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is built into the browser code; `TURNSTILE_SECRET_KEY` stays on the server.

### Rebuild and deploy
`NEXT_PUBLIC_*` values are read at build time. Delete the `.next` folder, build again and deploy ([Build & Deploy](doc:web/deployment)).

### Test it
Open `/contact-sales`. The widget appears below the consent checkbox; send a test lead and check that it arrives.
:::

The widget is loaded from `challenges.cloudflare.com` only on pages with a form. If it cannot load (for example a content blocker), the form shows "The security check couldn't load. Disable content blockers for this page and reload."

## Deliver leads to your webhook

Without `LEADS_WEBHOOK_URL`, each lead is written to the server log as one `[lead:contact-sales]` or `[lead:book-demo]` line with the full JSON. On Firebase Hosting you read it in the Cloud Functions logs; on your own server in the Node.js / PM2 output. That is fine for testing, but set a webhook before launch so no lead depends on someone reading logs.

:::steps
### Create a receiving URL
Any HTTPS endpoint that accepts a JSON `POST` works: a Make or n8n webhook trigger, a Zapier "Catch Hook", a Slack workflow webhook behind an automation, or a route in your own CRM.

### Set the variables
```bash title="omniconnect-website/.env.production.local"
LEADS_WEBHOOK_URL=https://hooks.yourdomain.com/omniconnect-leads
# optional, recommended
LEADS_WEBHOOK_SECRET=a-long-random-string
```
Both are server-only and are read when a form is sent.

### Deploy and send a test lead
Deploy the website, send a real test from `/contact-sales` and confirm it reaches the endpoint. The server log shows `delivered <id> to webhook` on success.
:::

### Request format

```http
POST /omniconnect-leads HTTP/1.1
Content-Type: application/json
User-Agent: OmniConnect-Website/1.0
X-OmniConnect-Event: lead.contact-sales
X-OmniConnect-Delivery: 6f1c2a9e-0c1b-4f7e-9a51-2b8f0d3c7a11
X-OmniConnect-Signature: sha256=<hex HMAC-SHA256 of the raw body>
```

`X-OmniConnect-Event` is `lead.contact-sales` or `lead.book-demo`. `X-OmniConnect-Delivery` is the lead `id`. The signature header is sent only when `LEADS_WEBHOOK_SECRET` is set.

```json title="Body (contact-sales)"
{
  "type": "contact-sales",
  "id": "6f1c2a9e-0c1b-4f7e-9a51-2b8f0d3c7a11",
  "submittedAt": "2026-12-08T09:41:12.512Z",
  "source": "omniconnect-website",
  "lead": {
    "name": "Priya Sharma",
    "email": "priya@example.com",
    "company": "Example Retail",
    "phone": "+91 98765 43210",
    "teamSize": "11-50",
    "interest": "Campaigns",
    "message": "We want to move order updates and offers to WhatsApp.",
    "consent": true
  },
  "context": {
    "page": "/contact-sales",
    "referrer": "https://www.google.com/",
    "utm": { "source": "google", "medium": "cpc", "campaign": "brand" }
  }
}
```

For `book-demo`, `lead` contains `name`, `email`, `company`, `phone`, `teamSize`, `date`, `slot`, `goals` (array) and `notes`.

`context` is attribution: the page the form was sent from, the referrer and the UTM parameters (`source`, `medium`, `campaign`, `term`, `content`). UTM values from the landing URL are kept in the browser tab's session storage, so they survive navigation to the form page. They are only sent with the lead, never to third parties.

### Delivery rules

- Timeout **4 seconds**, then **one retry** after 0.5 seconds on a network error, a timeout, `408`, `429` or a `5xx`. Other `4xx` answers are not retried.
- Any `2xx` answer counts as delivered.
- If delivery fails, the visitor still sees the success message and the server logs `webhook delivery failed (…); lead kept in log:` followed by the full lead JSON, so you can recover it by hand.

### Verify the signature

Compute an HMAC-SHA256 of the **raw** request body with your secret and compare it with the header in constant time:

```js title="Node.js receiver"
import { createHmac, timingSafeEqual } from "node:crypto";

export function isValidLead(rawBody, header, secret) {
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  return header?.length === expected.length && timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}
```

```php title="PHP receiver"
$raw = file_get_contents('php://input');
$expected = 'sha256=' . hash_hmac('sha256', $raw, getenv('LEADS_WEBHOOK_SECRET'));
if (! hash_equals($expected, $_SERVER['HTTP_X_OMNICONNECT_SIGNATURE'] ?? '')) {
    http_response_code(401);
    exit;
}
```

Use `X-OmniConnect-Delivery` to ignore duplicates if your endpoint answered slowly and the retry arrived too.

## Analytics event

When a form is sent successfully and the visitor accepted analytics cookies, the site sends a `generate_lead` event with `form: "contact-sales"` or `"book-demo"` to Google Analytics 4 and Microsoft Clarity ([Branding, SEO, Consent & Analytics](doc:web/branding-seo#analytics)). Mark `generate_lead` as a key event in GA4 to count conversions.

## Environment variables

| Variable | Where it is used | Required |
|---|---|---|
| `LEADS_WEBHOOK_URL` | Server: URL that receives each lead as JSON | No (leads go to the log) |
| `LEADS_WEBHOOK_SECRET` | Server: HMAC key for `X-OmniConnect-Signature` | No |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Browser: renders the Turnstile widget (build time) | No, but set both or neither |
| `TURNSTILE_SECRET_KEY` | Server: verifies the token with Cloudflare | No, but set both or neither |

## Related

:::cards
- [Build & Deploy](doc:web/deployment) Where to put these variables in production.
- [Branding, SEO, Consent & Analytics](doc:web/branding-seo) Consent banner, GA4 and Clarity.
- [Editing Content](doc:web/content) Change the contact details shown next to the forms.
- [Outgoing Webhooks](doc:admin/webhooks) Webhooks from the Customer Platform itself.
- [Leads](doc:admin/leads) Leads from Meta ads inside the platform.
:::
