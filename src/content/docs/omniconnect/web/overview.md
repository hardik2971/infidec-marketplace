---
title: Website Overview
description: What the OmniConnect Marketing Website contains, how it is built and how its sign-up, login and plan links send visitors to the Customer Platform.
---

The Marketing Website (the `website/` folder of the download) is the public face of OmniConnect. It explains every part of the product, shows pricing, collects sales leads and demo requests, and sends visitors to the [Customer Platform](doc:admin/overview) to start a trial or log in. It is a **Next.js 16** app (App Router) written in TypeScript and styled with **Tailwind CSS v4**.

Unlike a static site, it has two small **server routes** (`/api/contact-sales` and `/api/book-demo`) that validate and forward form leads, so it runs as a Next.js server: with `npm run start` behind Nginx (the package includes a PM2 file and an Nginx template), or on another Node.js host such as Firebase Hosting ([Build & Deploy](doc:web/deployment)). It does not talk to the OmniConnect API and has no database.

A live copy runs at [omniconnect-infidec.web.app](https://omniconnect-infidec.web.app) ([Demo Instructions](doc:admin/demo-instructions)).

![Marketing website home](/docs/omniconnect/images/website-home.webp "The home page: hero with the platform mock-up, channels, journey, flow builder, features, pricing, integrations and FAQs")

## How it fits with the rest of OmniConnect

| Part | Folder in the download | Typical address | Local port |
|---|---|---|---|
| Marketing Website | `website/` | `https://www.your-domain.com` | 3000 |
| Customer Platform | `platform/` | `https://app.your-domain.com` | 3001 |
| API (Laravel) | `api/` | `https://api.your-domain.com` | 8000 |

The website only **links** to the platform. Two environment variables tie them together:

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The website's own public address: canonical links, Open Graph URLs, JSON-LD, `sitemap.xml`, `robots.txt` |
| `NEXT_PUBLIC_APP_URL` | The Customer Platform address. Login and sign-up buttons are built from it |

Both are read in `lib/site.ts`:

| Button | Goes to |
|---|---|
| **Log in** (header, mobile menu) | `site.app.login` → `<NEXT_PUBLIC_APP_URL>/signin` |
| **Start free trial** and every sign-up call to action | `getSignupUrl()` → `<NEXT_PUBLIC_APP_URL>/signup?…` |
| **Book a demo** (header, home hero) | `/book-a-demo` on the website |
| **Contact sales** (pricing page "Talk to sales" card, footer, 404 page) | `/contact-sales` on the website |

### Plan and source parameters on sign-up links

`getSignupUrl()` adds up to three query parameters to the sign-up URL:

| Parameter | Value | Set by |
|---|---|---|
| `plan` | `pro` (the plan shown on the website, `id` in `content/plans.ts`) | Pricing card, ROI calculator |
| `cycle` | `monthly` or `yearly` | Pricing card (follows the monthly / yearly toggle); the ROI calculator sends `monthly` |
| `ref` | Where the button is, for example `header`, `home-hero`, `home-pricing`, `feature-team-inbox`, `integration-shopify` | Every sign-up button |

For example, the pricing card with yearly billing links to `https://app.your-domain.com/signup?plan=pro&cycle=yearly&ref=pricing`.

### What the platform does with them

The Customer Platform reads `plan` and `cycle` and carries them through to billing (`src/lib/plan-intent.ts` in `platform/`). It accepts `starter`, `pro` and `enterprise` as plan names, so you can add sign-up links for the other tiers if you sell them.

:::steps
### Sign-up
The **Create your workspace** form shows "Your trial includes everything. The Pro Yearly plan will be ready when you subscribe." The choice is kept in the browser, so it survives the sign-up e-mail code and Google, Facebook or Apple sign-in.

### Onboarding
On the last onboarding step the owner sees **Choose the Pro Yearly plan** next to **Start with the free trial**.

### Billing
**Choose the … plan** opens **Billing › Switch plan** with that plan and cycle preselected (`/billing/switch-plan?plan=pro&cycle=annual`; the website's `yearly` becomes the platform's `annual`). [Billing, Plans & Limits](doc:admin/billing) covers the rest.
:::

Every new workspace still starts on the 14-day trial, whichever button the owner picks. `ref` is not used by the platform; it shows up in your analytics (`cta_click` events record it).

### Links from the platform back to the website

The platform reads `NEXT_PUBLIC_WEBSITE_URL` (in `platform/`). Its sign-up page links to `<website>/legal/terms` and `<website>/legal/privacy`, and the Help page falls back to `<website>/contact-sales` when no support e-mail is set.

The website's `next.config.ts` also redirects some paths permanently (308):

| Path | Goes to |
|---|---|
| `/terms`, `/privacy` | `/legal/terms`, `/legal/privacy` |
| `/contact` | `/contact-sales` |
| `/careers` | `/about` |
| `/features/instagram-automation`, `/features/click-to-whatsapp-ads` | `/features` |
| `/integrations/<slug>` for `woocommerce`, `salesforce`, `zoho-crm`, `stripe`, `google-calendar`, `zapier`, `make`, `meta-ads`, `instagram`, `freshdesk`, `zendesk` | `/integrations/library` |
| `/resources/blog/click-to-whatsapp-ads-guide` | `/resources/blog` |

:::warning Six integration pages are hidden by these redirects
`content/integrations.ts` has pages for **WooCommerce**, **Salesforce**, **Zoho CRM**, **Google Calendar**, **Meta Ads** and **Instagram**, but the redirect list above still sends those addresses to `/integrations/library`. Redirects run before any page, so those six pages cannot be opened (their tiles lead back to the library). To publish them, delete `woocommerce`, `salesforce`, `zoho-crm`, `google-calendar`, `meta-ads` and `instagram` from the list in `redirects()` in `next.config.ts`, then build again.
:::

The API also lists `WEBSITE_URL` in its CORS origins and uses it as the default link of "visit website" template buttons ([Environment Configuration](doc:installation/environment-configuration)).

## Pages

| Route | Page | Content source |
|---|---|---|
| `/` | Home: hero with the platform mock-up and the "works with" strip, four product facts, the channel hub, the conversation journey, the flow builder, the feature grid, teams and industries, use cases, the pricing card, integrations and FAQ | `app/(marketing)/page.tsx`, `content/home.ts`, `content/channels.ts` |
| `/features` | All features in four groups, plus an "Also included" list | `content/features.ts` (`featureGroups`, `alsoIncluded`) |
| `/features/<slug>` | 19 feature pages (below) | `content/features.ts` |
| `/solutions` | Solutions by team and by industry | `content/solutions.ts` |
| `/solutions/marketing`, `/sales`, `/support` | Team solution pages | `content/solutions.ts` (`kind: "team"`) |
| `/solutions/<slug>` | 6 industry pages (below) | `content/solutions.ts` (`kind: "industry"`) |
| `/pricing` | The Pro plan card with monthly / yearly and USD / INR / EUR toggles, a "Talk to sales" card, the "Everything included" table, Meta messaging charges, pricing FAQ | `content/plans.ts`, `metaRates` in `pricing/page.tsx` |
| `/integrations` | Popular integrations and integrations by category | `content/integrations.ts` |
| `/integrations/library` | Filterable, searchable integration directory | `content/integrations.ts` |
| `/integrations/overview` | Native integrations, AI models, and the REST API and webhooks | `integrations/overview/page.tsx` |
| `/integrations/<slug>` | 21 integration pages (below) | `content/integrations.ts` |
| `/resources/blog` | Blog index with category filter | `content/blog.ts` |
| `/resources/blog/<slug>` | 5 blog posts | `content/blog.ts`, cover `public/blog/<slug>.svg` |
| `/resources/customers` | **Use cases**: common plays by industry and the product areas each is built with (no named customers or results) | `content/resources.ts` (`industryUseCases`) |
| `/resources/chatbot-library` | Chatbot templates with "use this template" sign-up links | `content/resources.ts` (`chatbotTemplates`) |
| `/resources/ebooks` | Ebook cards (link to contact sales) | `content/resources.ts` (`ebooks`) |
| `/roi-calculator` | Interactive ROI calculator (leads, conversion, deal value, agents, agent cost) | `components/marketing/roi-calculator.tsx` |
| `/about` | Values and product pillars | `content/resources.ts` (`companyValues`, `productPillars`) |
| `/contact-sales` | Contact-sales form, with the sales e-mail and (when set) the phone number | `components/forms/contact-form.tsx` |
| `/book-a-demo` | Book-a-demo form | `components/forms/book-demo-form.tsx` |
| `/book-demo` | Permanent redirect to `/book-a-demo` | `book-demo/page.tsx` |
| `/legal/privacy`, `/legal/terms`, `/legal/refund`, `/legal/cookies` | Legal pages | `content/legal.ts` |
| `/terms`, `/privacy`, `/contact` and retired pages | Permanent redirects (see above) | `next.config.ts` |
| `/sitemap.xml`, `/robots.txt` | Generated | `app/sitemap.ts`, `app/robots.ts` |
| any other URL | 404 page "This page left the chat." | `app/not-found.tsx` |

**Feature pages (19), in the four groups of the features page:**

| Group | Slugs |
|---|---|
| Talk to customers | `omnichannel-inbox`, `team-inbox`, `whatsapp-business-calling`, `phone-voice` |
| AI and automation | `whatsapp-chatbot` (AI agent), `ai-copilot`, `no-code-chatbots`, `automation`, `comment-to-dm` |
| Grow and sell | `campaigns`, `email-marketing`, `ads-lead-generation`, `commerce-payments` |
| Run the business | `crm-pipeline`, `bookings-calendar`, `analytics`, `security-roles`, `whatsapp-business-api` |

Six of them (`team-inbox`, `campaigns`, `whatsapp-chatbot`, `no-code-chatbots`, `whatsapp-business-api`, `whatsapp-business-calling`) have their own folder with an extra interactive demo; the shared `features/[slug]` route serves the rest. The "Also included" list names smaller capabilities without a page of their own, such as WhatsApp groups, the website chat widget, the template library, the knowledge base from PDFs and web pages, UPI QR codes, scheduled e-mail reports, help guides and support tickets, and the app in English, Hindi and Spanish.

**Industry pages (6):** `ecommerce`, `education`, `healthcare`, `real-estate`, `financial-services`, `travel`.

**Integration pages (21), by category:**

| Category | Integrations |
|---|---|
| Channels | WhatsApp Cloud API, Instagram, Facebook Messenger, Telegram, Email (IMAP and SMTP) |
| Voice & SMS | Twilio, Exotel |
| E-commerce | Shopify, WooCommerce |
| CRM | HubSpot, Salesforce, Zoho CRM |
| Payments | Razorpay, Creem |
| Advertising | Meta Ads |
| Productivity | Google Sheets, Google Calendar |
| AI | OpenAI, Claude, Gemini |
| Developer | Webhooks & REST API |

These are the integrations the Customer Platform actually has ([Integrations](doc:admin/integrations)).

**Blog posts (5):** `whatsapp-pricing-2026-explained`, `abandoned-cart-recovery-playbook`, `ai-agent-handoff-best-practices`, `team-inbox-sla-setup`, `cod-to-prepaid-whatsapp-playbook`.

![Feature page](/docs/omniconnect/images/website-features.webp "A feature page with highlights, setup steps and FAQs")
![Pricing page](/docs/omniconnect/images/website-pricing.webp "Pricing with the monthly / yearly toggle and the plan card")

![Integrations page](/docs/omniconnect/images/website-integrations.webp "Integrations grouped by category")
![Book a demo](/docs/omniconnect/images/website-book-demo.webp "The book-a-demo form")

The feature, integration and pricing copy describes what the Customer Platform in this package does. The website shows one plan, **Pro**, monthly or yearly, in USD, INR or EUR, with the same amounts as the API's default Pro prices in `api/config/plans.php`. The site has no invented customer counts, metrics, testimonials or customer stories.

:::warning Replace the company details before launch
In the download, `lib/site.ts` and `content/legal.ts` hold placeholders: **Your Company Name**, `hello@example.com`, `sales@example.com`, **Your company address**, an empty phone number (which hides the phone line) and "Your City, Your State" as the courts in the terms. The social links point at the networks' home pages, and the ebooks are sample cards. Replace all of them with your own, and if you change prices in the API, change `content/plans.ts` too ([Editing Content](doc:web/content)).
:::

## Header, footer and menus

- **Header**: sticky, turns solid with a blur when you scroll. Desktop has mega menus for **Product** (four columns: Talk to customers, AI and automation, Grow and sell, Run the business), **Solutions** and **Resources**, plus **Pricing** and **Integrations** links; on the right **Log in**, **Book a demo** and **Start free trial**. On mobile a drawer shows the same links.
- **Footer**: logo, social links, link columns (Product, Grow and run, Solutions, Resources, Company), legal links (Privacy, Terms, Refunds, Cookies), a **Cookie preferences** button and the copyright line with `site.legalName`.

Menus come from `content/nav.ts` and `content/footer.ts` ([Editing Content](doc:web/content#navigation-and-footer)).

## Lead forms

`/contact-sales` and `/book-a-demo` post JSON to the website's own route handlers. Each lead is validated with zod, checked for spam (hidden honeypot field, a 3-second minimum fill time, 5 submissions per minute per IP, optional Cloudflare Turnstile) and then written to the server log or forwarded to your CRM, Slack or automation tool through `LEADS_WEBHOOK_URL` with an optional HMAC signature ([Lead Forms & Spam Protection](doc:web/lead-forms)).

![Contact sales](/docs/omniconnect/images/website-contact-sales.webp "The contact-sales form")

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16.5 (App Router, Cache Components, Turbopack), React 19, TypeScript 5 |
| Styling | Tailwind CSS v4 (tokens in `app/globals.css`, compiled with `@tailwindcss/turbopack`), `clsx`, `tailwind-merge` |
| Animation | `framer-motion` in client components only; everything honours *reduced motion* |
| Icons | `lucide-react` plus a few hand-drawn SVGs (logo, double tick, social icons) in `components/ui/icons.tsx` |
| Fonts | Bricolage Grotesque (headings) and Instrument Sans (body) via `next/font/google` |
| Validation | `zod` schemas shared by the forms and the route handlers (`lib/schemas.ts`) |
| SEO | Metadata API, JSON-LD, generated `sitemap.xml`, `robots.txt`, Open Graph and Twitter images |
| Privacy | First-party cookie consent; Google Analytics 4 and Microsoft Clarity load only after consent |
| Hosting | Node.js 22 (`"engines": { "node": "22" }`): PM2 and Nginx on your server, or another Node.js host such as Firebase Hosting |

## Highlights

- Every feature, solution, integration, blog and legal page is generated from typed data files in `content/`, so adding a page is a data change.
- Product mock-ups (the platform hero, channel hub, chat, flow builder and feature visuals) are drawn in HTML and CSS with fictional names and messages, not screenshots.
- Structured data on every page: Organization and WebSite, SoftwareApplication with plan offers on the home and pricing pages, BreadcrumbList, FAQPage and BlogPosting.
- Accessible forms: labelled fields, inline errors, focus moves to the first invalid field.
- A cookie banner with **Accept all**, **Reject all** and **Preferences**, reopened from the footer ([Branding, SEO, Consent & Analytics](doc:web/branding-seo)).

## Related

:::cards
- [File Structure](doc:web/file-structure) Where every page, component and content file lives.
- [Editing Content](doc:web/content) Change text, features, pricing, blog posts and legal pages.
- [Rebranding the Platform & Website](doc:web/rebranding) Your name, logo, colours and company details in every app.
- [Build & Deploy](doc:web/deployment) Environment variables, PM2 and Nginx, or another Node.js host.
:::
