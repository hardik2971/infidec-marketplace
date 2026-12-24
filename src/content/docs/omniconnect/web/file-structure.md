---
title: File Structure
description: Where everything lives in the website/ folder, covering the App Router pages, API routes, components, content files, lib helpers and public assets.
---

The Marketing Website is a single Next.js project in the `website/` folder of the download. Pages live in `app/`, reusable UI in `components/`, **all editable copy** in `content/` and configuration and server helpers in `lib/`. The `@/` import alias points to the project root.

```text title="website/"
app/
  layout.tsx                    <html>, fonts (Bricolage Grotesque, Instrument Sans), default metadata,
                                theme colour, MotionProvider, ConsentManager
  globals.css                   Tailwind v4 theme: brand colours, fonts, radius, animations, utilities
  not-found.tsx                 404 page ("This page left the chat.")
  opengraph-image.tsx           1200 × 630 Open Graph card, generated with next/og
  twitter-image.tsx             Twitter / X card
  sitemap.ts                    /sitemap.xml (static routes + every data-driven page)
  robots.ts                     /robots.txt (allows all, blocks /api/)
  api/
    contact-sales/route.ts      POST handler for the contact-sales form
    book-demo/route.ts          POST handler for the book-a-demo form (also rejects past dates)
  (marketing)/                  route group: every public page shares the header and footer
    layout.tsx                  Header, Footer, Organization + WebSite JSON-LD
    template.tsx                CSS page-enter transition on every navigation
    page.tsx                    home (/)
    features/page.tsx           /features
    features/<slug>/page.tsx    6 dedicated feature pages (team-inbox, campaigns, whatsapp-chatbot,
                                no-code-chatbots, whatsapp-business-api, whatsapp-business-calling)
    features/[slug]/page.tsx    the other 13 features in content/features.ts
    solutions/page.tsx          /solutions
    solutions/marketing|sales|support/page.tsx   team pages
    solutions/[slug]/page.tsx   industry pages (kind: "industry")
    pricing/page.tsx            Pro plan card, "Everything included" table, Meta rates (metaRates), pricing FAQ
    integrations/page.tsx       /integrations
    integrations/library/       filterable directory
    integrations/overview/      native integrations, AI models, REST API and webhooks
    integrations/[slug]/        one page per integration (21)
    resources/blog/             index + [slug] posts (BlogPosting JSON-LD)
    resources/customers/        Use cases by industry
    resources/chatbot-library/  chatbot templates
    resources/ebooks/           ebook cards
    roi-calculator/page.tsx     /roi-calculator
    about/page.tsx              /about (values and product pillars)
    contact-sales/page.tsx      contact-sales form page
    book-a-demo/page.tsx        book-a-demo form page
    book-demo/page.tsx          permanent redirect to /book-a-demo
    legal/[doc]/page.tsx        /legal/privacy, /legal/terms, /legal/refund, /legal/cookies
components/
  layout/header.tsx             sticky header, mega menus, mobile drawer, Log in / Book a demo / Start free trial
  layout/footer.tsx             link columns, social links, legal links, Cookie preferences button
  consent/consent-manager.tsx   cookie banner and preferences, consent-gated GA4 / Clarity, CTA tracking
  forms/contact-form.tsx        contact-sales form
  forms/book-demo-form.tsx      book-a-demo form (date, time slot, goals)
  forms/lead-guard.tsx          honeypot, fill-time stamp, Cloudflare Turnstile widget
  forms/fields.tsx              Field, Input, Select, Textarea primitives
  forms/form-success.tsx        success card shown after sending
  marketing/                    page templates and sections: FeaturePage, SolutionPage, PageHero, PricingCards,
                                ComparisonTable ("Everything included"), Faq, CtaBand, UseCases, BlogCard,
                                IntegrationTile, IntegrationsDirectory, RoiCalculator,
                                feature-extras (demos on feature pages)
  visuals/                      HeroPlatform (home hero), ChannelHub, HeroChat, FlowBuilder, LogoMarquee,
                                Frame, feature mock UIs (feature-visuals, more-visuals)
  ui/                           Button, Container, Section, Reveal, JsonLd, CheckList, MotionProvider,
                                icons (Logo, LogoMark, DoubleTick, social and WhatsApp icons)
content/                        ALL editable copy, typed
  home.ts                       home product facts, journey, team use cases, home FAQs
  channels.ts                   the 8 channels (WhatsApp, Instagram, Messenger, Telegram, SMS, Email,
                                Website chat, Phone) shown on the home page and in the visuals
  features.ts                   19 features, featureGroups, alsoIncluded, dedicatedFeatureSlugs
  solutions.ts                  3 team + 6 industry solutions
  plans.ts                      the Pro plan, prices in USD / INR / EUR, "Everything included", pricing FAQs
  integrations.ts               21 integrations in 9 categories, marquee brand names
  blog.ts                       5 posts
  resources.ts                  industry use cases, chatbot templates, ebooks, values, product pillars
  legal.ts                      privacy, terms, refund and cookie policies
  nav.ts                        header menus and company links
  footer.ts                     footer columns and legal links
lib/
  site.ts                       site name, legal name, URLs, contact details, social links, getSignupUrl()
  seo.ts                        buildMetadata() and JSON-LD builders
  schemas.ts                    zod schemas for both forms (shared by browser and server)
  leads.ts                      shared lead handler: rate limit, spam checks, validation, delivery
  lead-delivery.ts              webhook delivery with HMAC signature, rate limiter, Turnstile verification
  attribution.ts                keeps UTM parameters and the referrer for the lead
  consent.ts                    oc_consent cookie read / write
  analytics.ts                  GA4 / Clarity IDs, track() events, cookie clean-up
  utils.ts                      cn() class-name helper, formatINR() (ROI calculator)
public/
  logo.svg                      logo file used as favicon and in JSON-LD
  blog/<post-slug>.svg          blog cover illustrations (one per post slug)
.env.example                    every environment variable with comments
next.config.ts                  Cache Components, partial prefetching, Tailwind Turbopack loader,
                                permanent redirects (/terms, /privacy, /contact, retired pages)
package.json                    scripts: dev, build, start, lint, typecheck; engines: node 22
eslint.config.mjs, tsconfig.json, next-env.d.ts
```

`node_modules/`, `.next/` (the build) and your `.env.local` / `.env.production.local` files are created locally and are ignored by Git.

:::note No hosting files inside the app
`website/` contains no `firebase.json` or PM2 file. The server templates for both Next.js apps are in the `deployment/` folder of the download: `ecosystem.config.cjs` (PM2) and `nginx/omniconnect-web.conf` ([Build & Deploy](doc:web/deployment)).
:::

## Where to change common things

| To change… | Edit |
|---|---|
| Brand colours, fonts, radius, animations | `app/globals.css` (`@theme`) |
| Font families | `app/layout.tsx` (`Bricolage_Grotesque`, `Instrument_Sans`) |
| Logo | `LogoMark` and `Logo` in `components/ui/icons.tsx`, and `public/logo.svg` ([Rebranding the Platform & Website](doc:web/rebranding)) |
| Site name, legal name, contact e-mails, phone, address, social links | `lib/site.ts` |
| Platform login / sign-up address | `NEXT_PUBLIC_APP_URL` ([Build & Deploy](doc:web/deployment#environment-variables)) |
| Default title, description, keywords | `metadata` in `app/layout.tsx` |
| Open Graph image | `app/opengraph-image.tsx`, `app/twitter-image.tsx` |
| Feature, solution, integration, blog, legal text | `content/*.ts` ([Editing Content](doc:web/content)) |
| Prices, the plan card and the "Everything included" table | `content/plans.ts` (keep in step with the Pro prices in `api/config/plans.php` and the `PLAN_PRO_*` values in the API `.env`) |
| Redirects of old or retired URLs | `redirects()` in `next.config.ts` |
| Meta per-message rates on the pricing page | `metaRates` in `app/(marketing)/pricing/page.tsx` |
| Header menus | `content/nav.ts` |
| Footer columns and legal links | `content/footer.ts` |
| Home page sections | `app/(marketing)/page.tsx`, `content/home.ts` and `content/channels.ts` |
| Form fields, options and validation messages | `lib/schemas.ts` and `components/forms/*` |
| Lead delivery, spam rules | `lib/leads.ts`, `lib/lead-delivery.ts` ([Lead Forms & Spam Protection](doc:web/lead-forms)) |
| Cookie banner text | `components/consent/consent-manager.tsx` |
| Sitemap priorities | `app/sitemap.ts` |

## Related

:::cards
- [Website Overview](doc:web/overview) All routes and how the website links to the platform.
- [Editing Content](doc:web/content) Edit the typed content files and add pages.
- [Branding, SEO, Consent & Analytics](doc:web/branding-seo) Colours, fonts, logo, metadata and analytics.
- [Rebranding the Platform & Website](doc:web/rebranding) Rename and restyle both apps and the API e-mails.
:::
