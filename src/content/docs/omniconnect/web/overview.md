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
| **Contact sales** (Enterprise plan, footer, 404 page) | `/contact-sales` on the website |

### Plan and source parameters on sign-up links

`getSignupUrl()` adds up to three query parameters to the sign-up URL:

| Parameter | Value | Set by |
|---|---|---|
| `plan` | `starter`, `growth`, `pro` (the plan `id` in `content/plans.ts`) | Pricing cards, ROI calculator (`growth`) |
| `cycle` | `monthly` or `yearly` | Pricing cards (follows the monthly / yearly toggle) |
| `ref` | Where the button is, for example `header`, `home-hero`, `pricing-cta`, `feature-team-inbox`, `integration-shopify` | Every sign-up button |

For example, the Growth card with yearly billing links to `https://app.yourdomain.com/signup?plan=growth&cycle=yearly&ref=pricing`.

:::note What the platform does with them
In version 1.0.0 the Customer Platform's sign-up page opens the normal **Create your workspace** form and ignores these parameters. Every new workspace starts on the 14-day trial and the owner picks a plan later in **Billing** ([Billing, Plans & Limits](doc:admin/billing)). The parameters still show up in your analytics (`cta_click` events record the `ref`), and you can read them in `omniconnect-front/src/components/auth/signup-view.tsx` if you want to pre-select a plan.
:::

### Links from the platform back to the website

The platform reads `NEXT_PUBLIC_WEBSITE_URL` (in `omniconnect-front`). Its sign-up page links to `<website>/terms` and `<website>/privacy`, and the Help page falls back to `<website>/contact` when no support e-mail is set. The website serves those pages at `/legal/terms`, `/legal/privacy` and `/contact-sales`, so add redirects in the website's `next.config.ts`:

```ts title="omniconnect-website/next.config.ts"
const nextConfig: NextConfig = {
  // …existing options
  async redirects() {
    return [
      { source: "/terms", destination: "/legal/terms", permanent: true },
      { source: "/privacy", destination: "/legal/privacy", permanent: true },
      { source: "/contact", destination: "/contact-sales", permanent: true },
    ];
  },
};
```

The API also lists `WEBSITE_URL` in its CORS origins and uses it as the default link of "visit website" template buttons ([Environment Configuration](doc:installation/environment-configuration)).

## Pages

| Route | Page | Content source |
|---|---|---|
| `/` | Home: live chat hero, stats, conversation journey, flow builder, feature grid, teams and industries, testimonials, pricing cards, integrations, FAQ | `app/(marketing)/page.tsx`, `content/home.ts` |
| `/features` | All features | `content/features.ts` |
| `/features/<slug>` | 11 feature pages (below) | `content/features.ts` |
| `/solutions` | Solutions by team and by industry | `content/solutions.ts` |
| `/solutions/marketing`, `/sales`, `/support` | Team solution pages | `content/solutions.ts` (`kind: "team"`) |
| `/solutions/<slug>` | 6 industry pages (below) | `content/solutions.ts` (`kind: "industry"`) |
| `/pricing` | Plan cards with a monthly / yearly toggle, comparison table, Meta messaging charges, pricing FAQ | `content/plans.ts`, `metaRates` in `pricing/page.tsx` |
| `/integrations` | Popular integrations and integrations by category | `content/integrations.ts` |
| `/integrations/library` | Filterable, searchable integration directory | `content/integrations.ts` |
| `/integrations/overview` | Native integrations, Zapier / Make and the REST API | `integrations/overview/page.tsx` |
| `/integrations/<slug>` | 16 integration pages | `content/integrations.ts` |
| `/resources/blog` | Blog index with category filter | `content/blog.ts` |
| `/resources/blog/<slug>` | 6 blog posts | `content/blog.ts`, cover `public/blog/<slug>.svg` |
| `/resources/customers` | Customer stories with metrics and quotes | `content/resources.ts` (`customerStories`) |
| `/resources/chatbot-library` | Chatbot templates with "use this template" sign-up links | `content/resources.ts` (`chatbotTemplates`) |
| `/resources/ebooks` | Ebook cards (link to contact sales) | `content/resources.ts` (`ebooks`) |
| `/roi-calculator` | Interactive ROI calculator (leads, conversion, deal value, agents, agent cost) | `components/marketing/roi-calculator.tsx` |
| `/about` | Story, values, milestones | `content/resources.ts` (`companyValues`, `milestones`) |
| `/careers` | Perks and open roles | `content/resources.ts` (`careerPerks`, `openRoles`) |
| `/contact-sales` | Contact-sales form | `components/forms/contact-form.tsx` |
| `/book-a-demo` | Book-a-demo form | `components/forms/book-demo-form.tsx` |
| `/book-demo` | Permanent redirect to `/book-a-demo` | `book-demo/page.tsx` |
| `/legal/privacy`, `/terms`, `/refund`, `/cookies` | Legal pages | `content/legal.ts` |
| `/sitemap.xml`, `/robots.txt` | Generated | `app/sitemap.ts`, `app/robots.ts` |
| any other URL | 404 page "This page left the chat." | `app/not-found.tsx` |

**Feature pages (11):** `team-inbox`, `campaigns`, `whatsapp-chatbot`, `no-code-chatbots`, `whatsapp-business-api`, `whatsapp-business-calling`, `click-to-whatsapp-ads`, `instagram-automation` (each has its own folder with an extra interactive demo) and `automation`, `commerce-payments`, `analytics` (served by the shared `features/[slug]` route).

**Industry pages (6):** `ecommerce`, `education`, `healthcare`, `real-estate`, `financial-services`, `travel`.

**Blog posts (6):** `whatsapp-pricing-2026-explained`, `abandoned-cart-recovery-playbook`, `click-to-whatsapp-ads-guide`, `ai-agent-handoff-best-practices`, `team-inbox-sla-setup`, `loomcraft-whatsapp-commerce-story`.

![Feature page](/docs/omniconnect/images/website-features.webp "A feature page with stats, highlights, setup steps and FAQs")
![Pricing page](/docs/omniconnect/images/website-pricing.webp "Pricing with the monthly / yearly toggle and plan cards")

![Integrations page](/docs/omniconnect/images/website-integrations.webp "Integrations grouped by category")
![Book a demo](/docs/omniconnect/images/website-book-demo.webp "The book-a-demo form")

:::warning The website copy is sample marketing content
The pages ship with placeholder company details, metrics, testimonials, customer stories, open roles, prices and legal text. Some pages describe channels and integrations that the Customer Platform in this package does **not** include, such as Instagram automation, Click-to-WhatsApp ad management, Zapier, Make, WooCommerce, Salesforce, Zoho CRM, Stripe, Freshdesk, Zendesk and Google Calendar. Before you go live, edit or remove anything you do not offer, and align the prices with the plans you sell in the platform ([Editing Content](doc:web/content)).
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
