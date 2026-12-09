---
title: Website Overview
description: What the OmniConnect Marketing Website contains, how it is built and how its sign-up, login and plan links send visitors to the Customer Platform.
---

The Marketing Website (`omniconnect-website/`) is the public face of OmniConnect. It explains the product, shows pricing, collects sales leads and demo requests, and sends visitors to the [Customer Platform](doc:admin/overview) to start a trial or log in. It is a **Next.js 16** app (App Router) written in TypeScript and styled with **Tailwind CSS v4**.

Unlike a static site, it has two small **server routes** (`/api/contact-sales` and `/api/book-demo`) that validate and forward form leads, so it runs as a Next.js server: on **Firebase Hosting** with server-side rendering in Cloud Functions, or with `npm run start` behind Nginx ([Build & Deploy](doc:web/deployment)). It does not talk to the OmniConnect API and has no database.

A live copy runs at [omniconnect-infidec.web.app](https://omniconnect-infidec.web.app) ([Demo Instructions](doc:admin/demo-instructions)).

![Marketing website home](/docs/omniconnect/images/website-home.webp "The home page: live chat hero, product journey, features, pricing, integrations and FAQs")

## How it fits with the rest of OmniConnect

| Part | Folder | Typical address | Local port |
|---|---|---|---|
| Marketing Website | `omniconnect-website/` | `https://www.yourdomain.com` | 3000 |
| Customer Platform | `omniconnect-front/` | `https://app.yourdomain.com` | 3001 |
| API (Laravel) | `omniconnect-api/` | `https://api.yourdomain.com` | 8000 |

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
| **Book a demo** (header) | `/book-a-demo` on the website |
| **Contact sales** (pricing page "Talk to sales" card, footer, 404 page) | `/contact-sales` on the website |

### Plan and source parameters on sign-up links

`getSignupUrl()` adds up to three query parameters to the sign-up URL:

| Parameter | Value | Set by |
|---|---|---|
| `plan` | `pro` (the only plan, `id` in `content/plans.ts`) | Pricing card, ROI calculator |
| `cycle` | `monthly` or `yearly` | Pricing card (follows the monthly / yearly toggle); the ROI calculator sends `monthly` |
| `ref` | Where the button is, for example `header`, `home-hero`, `pricing-cta`, `feature-team-inbox`, `integration-shopify` | Every sign-up button |

For example, the pricing card with yearly billing links to `https://app.yourdomain.com/signup?plan=pro&cycle=yearly&ref=pricing`.

### What the platform does with them

The Customer Platform reads `plan` and `cycle` and carries them through to billing (`src/lib/plan-intent.ts` in `omniconnect-front`):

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

The platform reads `NEXT_PUBLIC_WEBSITE_URL` (in `omniconnect-front`). Its sign-up page links to `<website>/legal/terms` and `<website>/legal/privacy`, and the Help page falls back to `<website>/contact-sales` when no support e-mail is set.

The website's `next.config.ts` also redirects older paths permanently (308), so links from older platform builds or bookmarks keep working:

| Old path | Goes to |
|---|---|
| `/terms`, `/privacy` | `/legal/terms`, `/legal/privacy` |
| `/contact` | `/contact-sales` |
| `/features/instagram-automation`, `/features/click-to-whatsapp-ads` | `/features` |
| `/integrations/<slug>` of integrations the platform does not offer (WooCommerce, Salesforce, Zoho CRM, Stripe, Google Calendar, Zapier, Make, Meta Ads, Instagram, Freshdesk, Zendesk) | `/integrations/library` |
| `/resources/blog/click-to-whatsapp-ads-guide` | `/resources/blog` |

The API also lists `WEBSITE_URL` in its CORS origins and uses it as the default link of "visit website" template buttons ([Environment Configuration](doc:installation/environment-configuration)).

## Pages

| Route | Page | Content source |
|---|---|---|
| `/` | Home: live chat hero, product facts, conversation journey, flow builder, feature grid, teams and industries, use cases, pricing card, integrations, FAQ | `app/(marketing)/page.tsx`, `content/home.ts` |
| `/features` | All features | `content/features.ts` |
| `/features/<slug>` | 9 feature pages (below) | `content/features.ts` |
| `/solutions` | Solutions by team and by industry | `content/solutions.ts` |
| `/solutions/marketing`, `/sales`, `/support` | Team solution pages | `content/solutions.ts` (`kind: "team"`) |
| `/solutions/<slug>` | 6 industry pages (below) | `content/solutions.ts` (`kind: "industry"`) |
| `/pricing` | The Pro plan card with monthly / yearly and USD / INR / EUR toggles, a "Talk to sales" card, the "Everything included" table, Meta messaging charges, pricing FAQ | `content/plans.ts`, `metaRates` in `pricing/page.tsx` |
| `/integrations` | Popular integrations and integrations by category | `content/integrations.ts` |
| `/integrations/library` | Filterable, searchable integration directory | `content/integrations.ts` |
| `/integrations/overview` | Native integrations, AI models, and the REST API and webhooks | `integrations/overview/page.tsx` |
| `/integrations/<slug>` | 10 integration pages (below) | `content/integrations.ts` |
| `/resources/blog` | Blog index with category filter | `content/blog.ts` |
| `/resources/blog/<slug>` | 5 blog posts | `content/blog.ts`, cover `public/blog/<slug>.svg` |
| `/resources/customers` | **Use cases**: common plays by industry and the product areas each is built with (no named customers or results) | `content/resources.ts` (`industryUseCases`) |
| `/resources/chatbot-library` | Chatbot templates with "use this template" sign-up links | `content/resources.ts` (`chatbotTemplates`) |
| `/resources/ebooks` | Ebook cards (link to contact sales) | `content/resources.ts` (`ebooks`) |
| `/roi-calculator` | Interactive ROI calculator (leads, conversion, deal value, agents, agent cost) | `components/marketing/roi-calculator.tsx` |
| `/about` | Story, values, milestones | `content/resources.ts` (`companyValues`, `milestones`) |
| `/careers` | Perks and open roles | `content/resources.ts` (`careerPerks`, `openRoles`) |
| `/contact-sales` | Contact-sales form | `components/forms/contact-form.tsx` |
| `/book-a-demo` | Book-a-demo form | `components/forms/book-demo-form.tsx` |
| `/book-demo` | Permanent redirect to `/book-a-demo` | `book-demo/page.tsx` |
| `/legal/privacy`, `/legal/terms`, `/legal/refund`, `/legal/cookies` | Legal pages | `content/legal.ts` |
| `/terms`, `/privacy`, `/contact` and retired pages | Permanent redirects (see above) | `next.config.ts` |
| `/sitemap.xml`, `/robots.txt` | Generated | `app/sitemap.ts`, `app/robots.ts` |
| any other URL | 404 page "This page left the chat." | `app/not-found.tsx` |

**Feature pages (9):** `team-inbox`, `campaigns`, `whatsapp-chatbot`, `no-code-chatbots`, `whatsapp-business-api`, `whatsapp-business-calling` (each has its own folder with an extra interactive demo) and `automation`, `commerce-payments`, `analytics` (served by the shared `features/[slug]` route).

**Industry pages (6):** `ecommerce`, `education`, `healthcare`, `real-estate`, `financial-services`, `travel`.

**Integration pages (10):** WhatsApp Cloud API, Shopify, HubSpot, Google Sheets, Razorpay, Creem, Gemini, OpenAI, Claude, and Webhooks & REST API. These are the integrations the Customer Platform actually has.

**Blog posts (5):** `whatsapp-pricing-2026-explained`, `abandoned-cart-recovery-playbook`, `ai-agent-handoff-best-practices`, `team-inbox-sla-setup`, `cod-to-prepaid-whatsapp-playbook`.

![Feature page](/docs/omniconnect/images/website-features.webp "A feature page with stats, highlights, setup steps and FAQs")
![Pricing page](/docs/omniconnect/images/website-pricing.webp "Pricing with the monthly / yearly toggle and plan cards")

![Integrations page](/docs/omniconnect/images/website-integrations.webp "Integrations grouped by category")
![Book a demo](/docs/omniconnect/images/website-book-demo.webp "The book-a-demo form")

The feature, integration and pricing copy describes what the Customer Platform in this package does, and the pricing matches the API's `PlanCatalog`: one **Pro** plan, monthly or yearly, in USD, INR or EUR. The site has no invented customer counts, metrics, testimonials or customer stories.

:::warning Replace the company details before launch
The company name, contact details, social links, About page history, open roles, ebooks and legal text are still placeholders. Replace them with your own, and if you change prices in the API, change `content/plans.ts` too ([Editing Content](doc:web/content)).
:::

## Header, footer and menus

- **Header**: sticky, turns solid with a blur when you scroll. Desktop has mega menus for **Product**, **Solutions** and **Resources**, plus **Pricing** and **Integrations** links; on the right **Log in**, **Book a demo** and **Start free trial**. On mobile a drawer shows the same links.
- **Footer**: logo, social links, four link columns (Product, Solutions, Resources, Company), legal links (Privacy, Terms, Refunds, Cookies), a **Cookie preferences** button and the copyright line with `site.legalName`.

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
| Hosting | Firebase Hosting with SSR in Cloud Functions, or any Node.js 20.9+ server |

## Highlights

- Every feature, solution, integration, blog and legal page is generated from typed data files in `content/`, so adding a page is a data change.
- Structured data on every page: Organization and WebSite, SoftwareApplication with plan offers on the home and pricing pages, BreadcrumbList, FAQPage, BlogPosting and JobPosting.
- Accessible forms: labelled fields, inline errors, focus moves to the first invalid field.
- A cookie banner with **Accept all**, **Reject all** and **Preferences**, reopened from the footer ([Branding, SEO, Consent & Analytics](doc:web/branding-seo)).

## Related

:::cards
- [File Structure](doc:web/file-structure) Where every page, component and content file lives.
- [Editing Content](doc:web/content) Change text, features, pricing, blog posts and legal pages.
- [Lead Forms & Spam Protection](doc:web/lead-forms) How contact-sales and demo requests reach you.
- [Build & Deploy](doc:web/deployment) Environment variables, Firebase Hosting or a Node.js server.
:::
