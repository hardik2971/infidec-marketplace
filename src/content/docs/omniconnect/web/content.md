---
title: Editing Content
description: Edit the Marketing Website text in content/ — features, solutions, pricing, blog posts, testimonials, legal pages, menus and site settings — and add pages and images.
---

Almost all the text on the Marketing Website lives in typed TypeScript files in `omniconnect-website/content/`, and the company details live in `lib/site.ts`. Pages read these files at build time, so changing a feature, a price, a blog post or a menu link is a **data change**, not a code change. This page is for whoever maintains the website: a developer, or a marketer comfortable editing a text file.

Run the site locally while you edit; the browser refreshes on save:

```bash title="Terminal"
cd omniconnect-website
npm install
cp .env.example .env.local
npm run dev
# → http://localhost:3000
```

TypeScript checks every entry. If you leave out a required field or misspell a key, the dev server shows the error and `npm run build` stops with the file and line. Run `npm run typecheck` for a full check (on a fresh copy run `npx next typegen` once first).

:::warning Review the sample copy before launch
The website ships with **sample** content: the company name "OmniConnect Technologies Pvt. Ltd.", example e-mails and phone number, placeholder metrics ("3,000+ businesses"), testimonials, customer stories, open roles, ebooks, prices and legal text. Several pages also promise features that the Customer Platform in this package does not include (Instagram automation, Click-to-WhatsApp ad management, mobile apps, a prepaid Meta wallet, Zapier, Make, WooCommerce, Salesforce, Zoho CRM, Stripe, Freshdesk, Zendesk, Google Calendar). Edit or remove anything you do not offer, and use only results and quotes you can stand behind.
:::

## Content files at a glance

| File | Controls |
|---|---|
| `lib/site.ts` | Site name, legal name, tagline, description, contact and sales e-mail, phone, address, social links, last-updated date |
| `content/home.ts` | Home stats, the four-stage journey, testimonials, home FAQs |
| `content/features.ts` | `/features`, every `/features/<slug>` page, the feature cards on the home page |
| `content/solutions.ts` | `/solutions`, team pages and industry pages |
| `content/plans.ts` | Pricing cards (home and `/pricing`), comparison table, pricing FAQs, Offer JSON-LD |
| `content/integrations.ts` | `/integrations`, the library, each integration page, the "works with" marquee |
| `content/blog.ts` | `/resources/blog` and every post |
| `content/resources.ts` | Customer stories, chatbot library, ebooks, careers, values, milestones |
| `content/legal.ts` | `/legal/privacy`, `/terms`, `/refund`, `/cookies` |
| `content/nav.ts` | Header mega menus |
| `content/footer.ts` | Footer columns and legal links |

## Site settings — `lib/site.ts`

| Key | What it does |
|---|---|
| `name` | Product name in titles (`%s \| OmniConnect`), JSON-LD and the Open Graph title |
| `legalName` | Footer copyright line and Organization JSON-LD |
| `tagline`, `description` | Default home title suffix and meta description |
| `url`, `appUrl` | Come from `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_APP_URL`; do not hard-code them |
| `app.login`, `app.signup` | `<appUrl>/signin` and `<appUrl>/signup` |
| `contactEmail`, `salesEmail`, `phone`, `address` | Shown on the contact pages and in JSON-LD |
| `social` | LinkedIn, X, YouTube and Instagram links in the footer and `sameAs` JSON-LD |
| `lastUpdated` | Date (`YYYY-MM-DD`) used for sitemap entries, legal pages and the copyright year |

The product name also appears in copy across `content/` and in a few components. If you rename the product, search the whole project for "OmniConnect".

## Features — `content/features.ts`

Each object in the `features` array is one feature page:

| Field | Used for |
|---|---|
| `slug` | URL `/features/<slug>` and `related` links |
| `name`, `icon`, `blurb` | Card and menu title, `lucide-react` icon (import it at the top of the file), one-line description |
| `metaTitle`, `metaDescription` | Page `<title>`, meta description, Open Graph and Twitter tags |
| `title`, `subtitle` | Hero heading and lead |
| `visual` | The animated mock UI in the hero: `inbox`, `campaign`, `ai-agent`, `flow`, `api`, `calling`, `ctwa`, `instagram`, `automation`, `commerce` or `analytics` |
| `stats` | Count-up numbers (`value`, optional `prefix` / `suffix`, `label`) |
| `highlights` | Cards with `title`, `body` and `icon` |
| `steps` | "How to get live" sequence |
| `benefits` | Tick list |
| `faqs` | Questions on the page, also output as FAQPage JSON-LD |
| `related` | Slugs of other features shown at the bottom |

Features listed in `dedicatedFeatureSlugs` (at the end of the file) have their own folder under `app/(marketing)/features/` with an extra section from `components/marketing/feature-extras.tsx`. Any other feature is served by the shared `features/[slug]` route automatically.

## Solutions — `content/solutions.ts`

| Field | Used for |
|---|---|
| `slug`, `kind` | `kind: "industry"` pages are served by `/solutions/<slug>` automatically. `kind: "team"` pages (`marketing`, `sales`, `support`) have their own folders |
| `name`, `icon`, `blurb` | Menu and card |
| `metaTitle`, `metaDescription`, `title`, `subtitle` | Metadata and hero |
| `pains` | "What hurts today" list |
| `plays` | Cards with `title`, `body` and `feature` (a feature slug the card links to) |
| `outcomes` | Count-up numbers |
| `quote` | Testimonial: `text`, `name`, `role`, `company` |
| `faqs` | Page FAQs and FAQPage JSON-LD |

New industries also need a link in `content/nav.ts` and, if you like, `content/footer.ts`.

## Pricing — `content/plans.ts`

The pricing cards on the home page and `/pricing`, the comparison table and the pricing FAQ all read this file.

| Field | Used for |
|---|---|
| `id` | `starter`, `growth`, `pro` or `enterprise`. Sent as `plan=<id>` on the sign-up link |
| `name`, `blurb`, `seats`, `features` | Card text |
| `monthly`, `yearly` | Price **per month** in INR when billed monthly / yearly. `null` shows custom pricing (Enterprise) |
| `highlight` | Marks the featured card |
| `cta` | `{ label, type }` — `"signup"` links to the platform sign-up with `plan` and `cycle`; `"sales"` links to `/contact-sales` |

- **`comparison`** — groups of rows; each row has a `label` and exactly four `values` (one per plan, in card order). `true` / `false` show a tick or a dash; a string is shown as text.
- **`pricingFaqs`** — `{ q, a }` pairs, also output as FAQPage JSON-LD.
- **Meta rates** — the "Meta messaging charges" table is the `metaRates` array at the top of `app/(marketing)/pricing/page.tsx`.

:::note Website prices are not connected to billing
The website's plans are marketing copy. What a workspace actually pays is defined by the subscription plans in the API and charged in the Customer Platform under **Billing** ([Billing, Plans & Limits](doc:admin/billing)). When you change prices, update both so visitors see the same offer they will be charged. Prices are rendered in INR; change the `₹` symbol and `formatINR()` in `components/marketing/pricing-cards.tsx` (and `lib/utils.ts`) and `priceCurrency` in `lib/seo.ts` if you sell in another currency.
:::

## Integrations — `content/integrations.ts`

| Field | Used for |
|---|---|
| `slug`, `name` | URL `/integrations/<slug>` and tile title |
| `category` | One of `E-commerce`, `CRM`, `Payments`, `Productivity`, `Automation`, `Marketing`, `Support`, `Developer` (filters on the library page) |
| `blurb`, `description`, `capabilities` | Tile text, page lead, capability list |
| `color` | Background of the monogram tile (no third-party logos are used) |
| `popular` | Shows the integration under **Most popular** |

`marqueeBrands` is the list of names scrolling on the home page; they are rendered as text wordmarks. The native integrations of the Customer Platform are HubSpot, Google Sheets, Shopify, Razorpay and Creem, plus the public REST API and outgoing webhooks ([Integrations](doc:admin/integrations)).

## Blog posts — `content/blog.ts`

A post has `slug`, `title`, `category` (`Playbooks`, `Product`, `WhatsApp API` or `Customer stories`), `date` (ISO, for example `2026-11-24`), `readTime`, `excerpt`, `author` (`name`, `role`) and `body`. The body is a list of blocks:

| Block | Renders |
|---|---|
| `{ t: "p", text: "…" }` | Paragraph |
| `{ t: "h2", text: "…" }`, `{ t: "h3", text: "…" }` | Headings |
| `{ t: "ul", items: ["…"] }`, `{ t: "ol", items: [...] }` | Bullet or numbered list |
| `{ t: "quote", text: "…" }` | Pull quote |
| `{ t: "callout", text: "…" }` | Highlighted tip box |

Every post needs a cover image at `public/blog/<slug>.svg` (the index card and the post header both load it). The category filter on `/resources/blog` is built from the categories in use.

## Testimonials, stories and company pages

| What | Where |
|---|---|
| Home testimonials (`quote`, `name`, `role`) | `testimonials` in `content/home.ts` |
| Home stats and FAQs | `homeStats`, `homeFaqs` in `content/home.ts` |
| Solution quotes | `quote` on each entry in `content/solutions.ts` |
| Customer stories (`company`, `industry`, `headline`, `summary`, `metrics`, `quote`, `person`, `role`, `color`) | `customerStories` in `content/resources.ts` |
| Chatbot library cards (`name`, `category`, `description`, `blocks`, `icon`) | `chatbotTemplates` in `content/resources.ts` |
| Ebooks | `ebooks` in `content/resources.ts` (cards link to `/contact-sales`) |
| Careers | `openRoles`, `careerPerks` in `content/resources.ts` |
| About page values and history | `companyValues`, `milestones` in `content/resources.ts` |

:::tip Careers and JSON-LD
`/careers` publishes a **JobPosting** structured-data entry for every item in `openRoles`. Search engines treat these as real job ads, so empty the array (or remove the page from the menus and sitemap) if you are not hiring.
:::

## Legal pages — `content/legal.ts`

Each document has `slug`, `title`, `summary` and `sections`; each section has a `heading`, `paragraphs` and an optional `list`. The four documents are `privacy`, `terms`, `refund` and `cookies`, served at `/legal/<slug>`. They are **template text**: replace the company name, address and policies with your own and have them reviewed by a lawyer. Keep the cookie policy in line with the consent banner ([Branding, SEO, Consent & Analytics](doc:web/branding-seo#cookie-consent)).

## Navigation and footer

- **`content/nav.ts`** — `navItems` is the header. An item is either a plain link (`label`, `href`) or a mega menu with `columns` (each with a `heading` and `links`) and an optional `promo` card. Links can carry a `description` and a `lucide-react` `icon`. `companyLinks` adds About, Careers and Contact sales.
- **`content/footer.ts`** — `footerColumns` (Product, Solutions, Resources, Company) and `legalLinks`.

Menus are not generated from the content files: when you add a feature, solution or integration page, add its link here too.

## Add a new page

:::steps
### Add the entry
Copy an existing object in `features.ts`, `solutions.ts` (with `kind: "industry"`), `integrations.ts` or `blog.ts`, paste it where you want it in the array and give it a new lower-case, hyphenated `slug`.

### Write the copy
Fill in every field. Keep `metaDescription` (or a post's `excerpt`) to about 150–160 characters for search results.

### Add images
For a blog post, add `public/blog/<slug>.svg`. Features and solutions use the built-in animated visuals (`visual`), so no image file is needed.

### Link it
Add the page to `content/nav.ts` and `content/footer.ts`, and to other features' `related` if it fits.

### Check and build
Open the new URL in `npm run dev`, then run `npm run build`. The page is pre-rendered by `generateStaticParams` and added to `sitemap.xml` automatically.
:::

## Images

| File | Used for |
|---|---|
| `public/logo.svg` | Favicon and the logo URL in JSON-LD |
| `public/blog/<slug>.svg` | Blog covers |
| `app/opengraph-image.tsx`, `app/twitter-image.tsx` | Social sharing cards, drawn in code at build time |

Product mock-ups on the website (the hero chat, flow builder, inbox and campaign visuals) are built from HTML and CSS in `components/visuals/`, not screenshots, so they stay sharp and follow your brand colours. Edit their sample names and messages in those files. If you prefer real screenshots, add them to `public/` and render them with `next/image`.

## Related

:::cards
- [Website Overview](doc:web/overview) All routes and how sign-up links work.
- [File Structure](doc:web/file-structure) Where each file lives.
- [Branding, SEO, Consent & Analytics](doc:web/branding-seo) Colours, fonts, logo and metadata.
- [Build & Deploy](doc:web/deployment) Publish your changes.
:::
