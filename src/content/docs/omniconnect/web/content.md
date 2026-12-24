---
title: Editing Content
description: Edit the Marketing Website text in content/ (features, solutions, pricing, integrations, blog posts, use cases, legal pages, menus, site settings) and add pages.
---

Almost all the text on the Marketing Website lives in typed TypeScript files in `website/content/`, and the company details live in `lib/site.ts`. Pages read these files at build time, so changing a feature, a price, a blog post or a menu link is a **data change**, not a code change. This page is for whoever maintains the website: a developer, or a marketer comfortable editing a text file.

Run the site locally while you edit; the browser refreshes on save:

```bash title="Terminal"
cd website
npm install
cp .env.example .env.local
npm run dev
# → http://localhost:3000
```

TypeScript checks every entry. If you leave out a required field or misspell a key, the dev server shows the error and `npm run build` stops with the file and line. Run `npm run typecheck` for a full check (on a fresh copy run `npx next typegen` once first).

:::warning Review the sample copy before launch
The product copy describes what the Customer Platform does, and the prices match the API's default Pro prices. The company details are **placeholders**: `legalName` is "Your Company Name", the e-mails are `hello@example.com` and `sales@example.com`, the address is "Your company address", the phone is empty, the social links point at the networks' home pages, the ebooks are sample cards and the legal text names "Your Company Name" and "Your City, Your State". Replace them with your own. If you add results or quotes, use only ones you can stand behind.
:::

## Content files at a glance

| File | Controls |
|---|---|
| `lib/site.ts` | Site name, legal name, tagline, description, contact and sales e-mail, phone, address, social links, last-updated date |
| `content/home.ts` | Home product facts, the four-stage journey, team use cases, home FAQs |
| `content/channels.ts` | The eight channels (WhatsApp, Instagram, Messenger, Telegram, SMS, Email, Website chat, Phone) on the home channel hub and in the mock-ups |
| `content/features.ts` | `/features` (groups and the "Also included" list), every `/features/<slug>` page, the feature cards on the home page |
| `content/solutions.ts` | `/solutions`, team pages and industry pages |
| `content/plans.ts` | The Pro plan card (home and `/pricing`), prices per currency, the "Everything included" table, pricing FAQs, Offer JSON-LD |
| `content/integrations.ts` | `/integrations`, the library, each integration page, the "works with" marquee |
| `content/blog.ts` | `/resources/blog` and every post |
| `content/resources.ts` | Use cases by industry, chatbot library, ebooks, About values and product pillars |
| `content/legal.ts` | `/legal/privacy`, `/legal/terms`, `/legal/refund`, `/legal/cookies` |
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
| `contactEmail`, `salesEmail`, `phone`, `address` | Shown on the contact pages and in JSON-LD. An empty `phone` (the default in the download) hides the phone line on `/contact-sales` and `/book-a-demo` |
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
| `visual` | The animated mock UI in the hero: `inbox`, `campaign`, `ai-agent`, `flow`, `api`, `calling`, `automation`, `commerce`, `analytics`, `omnichannel`, `copilot`, `comment-dm`, `ads`, `voice`, `crm`, `email`, `bookings` or `security` |
| `stats` | Three short capability highlights under the hero (`value`, `label`), for example "One number" / "shared by your whole team". Keep them non-numeric unless you can back the number up |
| `highlights` | Cards with `title`, `body` and `icon` |
| `steps` | "How to get live" sequence |
| `benefits` | Tick list |
| `requires` | Optional. The accounts the customer brings (for example a Twilio or Exotel account, a Meta ad account), shown plainly on the page |
| `faqs` | Questions on the page, also output as FAQPage JSON-LD |
| `related` | Slugs of other features shown at the bottom |

Two more exports shape the `/features` page: `featureGroups` puts the slugs into four groups (Talk to customers, AI and automation, Grow and sell, Run the business), and `alsoIncluded` is the list of smaller capabilities without a page. A new feature must be added to one of the groups to appear on the index.

Features listed in `dedicatedFeatureSlugs` (at the end of the file) have their own folder under `app/(marketing)/features/` with an extra section from `components/marketing/feature-extras.tsx`. Any other feature is served by the shared `features/[slug]` route automatically.

## Solutions — `content/solutions.ts`

| Field | Used for |
|---|---|
| `slug`, `kind` | `kind: "industry"` pages are served by `/solutions/<slug>` automatically. `kind: "team"` pages (`marketing`, `sales`, `support`) have their own folders |
| `name`, `icon`, `blurb` | Menu and card |
| `metaTitle`, `metaDescription`, `title`, `subtitle` | Metadata and hero |
| `pains` | "What hurts today" list |
| `plays` | Cards with `title`, `body` and `feature` (a feature slug the card links to) |
| `outcomes` | Short, non-numeric outcomes (`value`, `label`), for example "Leads in chat" / "instead of abandoned forms" |
| `faqs` | Page FAQs and FAQPage JSON-LD |

New industries also need a link in `content/nav.ts` and, if you like, `content/footer.ts`.

## Pricing — `content/plans.ts`

The website shows one plan, **Pro**, billed monthly or yearly, with a 14-day free trial and no card required. The pricing card on the home page and `/pricing`, the "Everything included" table, the pricing FAQ and the Offer JSON-LD all read this file.

| Export | Used for |
|---|---|
| `plan` | The one plan: `id` (`pro`, sent as `plan=pro` on the sign-up link), `name`, `blurb`, `seats`, `features` (the tick list on the card) and `cta.label` |
| `plan.prices` | Amount charged **per billing cycle** in each currency: `INR` 1,000 / 10,000, `USD` 10.99 / 109, `EUR` 9.99 / 99 (monthly / yearly, before tax) |
| `currencies` | The **USD / INR / EUR** toggle on the card: symbol, number format and the tax note under the price |
| `included` | The "Everything included" table on `/pricing`, in groups of rows. A row's `value` is `true` (tick) or a string such as "Unlimited" or "1,000 a month" |
| `pricingFaqs` | `{ q, a }` pairs, also output as FAQPage JSON-LD |
| `planOffers` | One JSON-LD `Offer` per currency and cycle, built from `plan.prices` |

The card opens on **yearly** and **USD**; visitors switch with the two toggles, and the sign-up button sends `plan=pro` with the chosen `cycle` ([Website Overview](doc:web/overview#plan-and-source-parameters-on-sign-up-links)). The **Talk to sales** card next to it links to `/contact-sales`. The "Meta messaging charges" table is the `metaRates` array at the top of `app/(marketing)/pricing/page.tsx`, and the ROI calculator uses the INR monthly price.

:::note Keep the website and billing in step
The amounts mirror the default Pro prices in the API (`api/config/plans.php`, overridden by the `PLAN_PRO_*` values in the API `.env`), which is what workspaces are actually charged under **Billing** ([Billing, Plans & Limits](doc:admin/billing)). The API also defines **Starter** and **Enterprise** tiers; they have no price until you set one, and the website does not show them. The website does not read prices from the API, so if you change a price there, change `plan.prices` here too. The home FAQ in `content/home.ts` and the pricing FAQ quote the prices in words; update them as well.
:::

## Integrations — `content/integrations.ts`

| Field | Used for |
|---|---|
| `slug`, `name` | URL `/integrations/<slug>` and tile title |
| `category` | One of `Channels`, `Voice & SMS`, `E-commerce`, `CRM`, `Payments`, `Advertising`, `Productivity`, `AI`, `Developer` (filters on the library page) |
| `blurb`, `description`, `capabilities` | Tile text, page lead, capability list |
| `color` | Background of the monogram tile (no third-party logos are used) |
| `popular` | Shows the integration under **Most popular** |
| `headline` | Optional page headline; defaults to "<name> and OmniConnect, working together" |
| `requires` | Optional. What the customer needs to bring, said plainly |
| `setup` | Optional. Three setup steps as `[title, body]` pairs; a generic sign-in flow is shown when left out |

The file lists the 21 integrations the Customer Platform has: the channels **WhatsApp Cloud API**, **Instagram**, **Facebook Messenger**, **Telegram** and **Email (IMAP and SMTP)**; **Twilio** and **Exotel** for voice and SMS; **Shopify** and **WooCommerce**; **HubSpot**, **Salesforce** and **Zoho CRM**; **Razorpay** and **Creem**; **Meta Ads**; **Google Sheets** and **Google Calendar**; the AI providers **OpenAI**, **Claude** and **Gemini**; and **Webhooks & REST API** ([Integrations](doc:admin/integrations)). Only add an entry for something the platform really connects to. If you remove one, add a redirect for its old URL in `next.config.ts`.

:::warning Check the redirects in next.config.ts
`next.config.ts` still redirects `/integrations/woocommerce`, `salesforce`, `zoho-crm`, `google-calendar`, `meta-ads` and `instagram` to `/integrations/library`, so those six pages cannot be opened. Remove those slugs from `redirects()` to publish them ([Website Overview](doc:web/overview#links-from-the-platform-back-to-the-website)).
:::

`marqueeBrands` is the list of names scrolling on the home page; they are rendered as text wordmarks.

## Blog posts — `content/blog.ts`

A post has `slug`, `title`, `category` (`Playbooks`, `Product` or `WhatsApp API`), `date` (ISO, for example `2026-11-24`), `readTime`, `excerpt`, `author` (`name`, `role`) and `body`. The body is a list of blocks:

| Block | Renders |
|---|---|
| `{ t: "p", text: "…" }` | Paragraph |
| `{ t: "h2", text: "…" }`, `{ t: "h3", text: "…" }` | Headings |
| `{ t: "ul", items: ["…"] }`, `{ t: "ol", items: [...] }` | Bullet or numbered list |
| `{ t: "quote", text: "…" }` | Pull quote |
| `{ t: "callout", text: "…" }` | Highlighted tip box |

Every post needs a cover image at `public/blog/<slug>.svg` (the index card and the post header both load it). The category filter on `/resources/blog` is built from the categories in use.

:::note One cover is missing
The post `cod-to-prepaid-whatsapp-playbook` has no `public/blog/cod-to-prepaid-whatsapp-playbook.svg`, so its cover shows as a broken image. Add an SVG with that name. `public/blog/` also holds two covers that no post uses (`click-to-whatsapp-ads-guide.svg`, `loomcraft-whatsapp-commerce-story.svg`); you can delete them.
:::

## Home, use cases and company pages

| What | Where |
|---|---|
| Home product facts (four short `value` / `label` pairs) and FAQs | `homeStats`, `homeFaqs` in `content/home.ts` |
| "What teams use OmniConnect for" cards on the home page (`team`, `title`, `body`) | `teamUseCases` in `content/home.ts` |
| **Use cases** page `/resources/customers` (`industry`, `headline`, `summary`, `builtWith`, `color`) | `industryUseCases` in `content/resources.ts` |
| Chatbot library cards (`name`, `category`, `description`, `blocks`, `icon`) | `chatbotTemplates` in `content/resources.ts` |
| Ebooks | `ebooks` in `content/resources.ts` (cards link to `/contact-sales`) |
| About page values and product pillars (Inbox, Engage, Automate, Sell) | `companyValues`, `productPillars` in `content/resources.ts` |

:::tip Adding a careers page
The package has no careers page, and `/careers` redirects to `/about`. If you are hiring, add a page under `app/(marketing)/careers`, remove the redirect in `next.config.ts`, and add it to `content/nav.ts`, `content/footer.ts` and `app/sitemap.ts`. Publish `JobPosting` structured data only for real open roles.
:::

## Legal pages — `content/legal.ts`

Each document has `slug`, `title`, `summary` and `sections`; each section has a `heading`, `paragraphs` and an optional `list`. The four documents are `privacy`, `terms`, `refund` and `cookies`, served at `/legal/<slug>`. They are **template text**: in the download they name "Your Company Name", `support@example.com` and "Your City, Your State" as the courts, and the terms are governed by the laws of India. Replace the company name, address, contact e-mail, governing law and policies with your own and have them reviewed by a lawyer. Keep the cookie policy in line with the consent banner ([Branding, SEO, Consent & Analytics](doc:web/branding-seo#cookie-consent)).

## Navigation and footer

- **`content/nav.ts`** — `navItems` is the header. An item is either a plain link (`label`, `href`) or a mega menu with `columns` (each with a `heading` and `links`) and an optional `promo` card. Links can carry a `description` and a `lucide-react` `icon`. `companyLinks` adds About and Contact sales.
- **`content/footer.ts`** — `footerColumns` (Product, Grow and run, Solutions, Resources, Company) and `legalLinks`.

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
- [Rebranding the Platform & Website](doc:web/rebranding) Rename and restyle both apps.
- [Build & Deploy](doc:web/deployment) Publish your changes.
:::
