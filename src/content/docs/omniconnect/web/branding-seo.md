---
title: Branding, SEO, Consent & Analytics
description: Change the Marketing Website logo, colours and fonts, and understand its metadata, sharing images, sitemap, JSON-LD, cookie consent, Google Analytics 4 and Clarity.
---

The Marketing Website ships with the OmniConnect brand: emerald green `#10A37F` (very close to the Customer Platform's `#0E9F7E`) on deep lagoon `#052B26` surfaces, with a violet accent for automation and AI. This page covers the **website**: every place to touch to make it yours, how search engines and social networks see it, and how the cookie banner controls analytics. To rename and restyle the Customer Platform and the API e-mails and invoices as well, see [Rebranding the Platform & Website](doc:web/rebranding).

## Colours

Colours are Tailwind CSS v4 theme tokens in the `@theme` block at the top of `app/globals.css`. Every utility class such as `bg-brand-500` or `text-lagoon-900` reads them, so changing a token re-colours the whole site.

| Token | Default | Used for |
|---|---|---|
| `--color-brand-500` | `#10a37f` | Primary buttons, links, ticks, switches |
| `--color-brand-600` | `#0b8a68` | Hover states, link text, logo gradient end |
| `--color-brand-400`, `-300`, `-100`, `-50` | `#2fc596`, `#74e3bf`, `#d5f5e9`, `#edfaf4` | Lighter greens, logo gradient start, badges, soft backgrounds |
| `--color-lagoon-900` | `#052b26` | Dark hero and footer surfaces (`.lagoon`), browser theme colour |
| `--color-lagoon-950`, `-800`, `-700` | `#021a17`, `#083c35`, `#0c5246` | Darker and lighter lagoon shades |
| `--color-volt-500` (and `-600`, `-400`, `-100`) | `#6d4aff` | Violet accent for bots, automation and AI |
| `--color-tick`, `--color-bubble-out` | `#53bdeb`, `#d9fdd3` | Read-receipt ticks and outgoing chat bubbles in the mock UIs |
| `--color-paper`, `--color-ink`, `--color-muted`, `--color-line` | `#f5f9f7`, `#0c1d19`, `#4b5f59`, `#d9e4df` | Page background, body text, secondary text, borders |

A few colours are written outside the theme. Update them too:

- `themeColor: "#052b26"` in `viewport` in `app/layout.tsx` (browser UI colour on mobile).
- The gradient `#10a37f` → `#052b26` in `app/opengraph-image.tsx` and `app/twitter-image.tsx`.
- The connector stroke `#10a37f` in `components/visuals/flow-builder.tsx`.
- The gradient stops `#2fc596` / `#0b8a68` and the violet dot `#8f74ff` of `LogoMark` in `components/ui/icons.tsx`.
- The channel tints (`color`) in `content/channels.ts` and the integration tile colours in `content/integrations.ts`.

:::tip Keep the platform and the website in step
The Customer Platform defines its own colours in `platform/src/app/globals.css` (`--primary` for light and dark mode). If you change the primary colour, change it in both apps so visitors recognise the product after they sign up ([Rebranding the Platform & Website](doc:web/rebranding)).
:::

## Fonts

Fonts are loaded in `app/layout.tsx` with `next/font/google`, which downloads them at build time and serves them from your own domain (no request to Google from the visitor's browser):

| Font | Variable | Used for |
|---|---|---|
| **Bricolage Grotesque** | `--font-bricolage` → `--font-display` | Headings `h1`–`h4` and display text |
| **Instrument Sans** | `--font-instrument` → `--font-sans` | Body text, buttons, forms |

To change a font, import another Google font in `layout.tsx` and give it the same `variable` name, or point `--font-display` / `--font-sans` in `globals.css` at a new variable.

## Logo and icons

| File | Used for |
|---|---|
| `LogoMark` in `components/ui/icons.tsx` | The chat-bubble mark (inline SVG) in the header, footer and mobile menu |
| `Logo` in `components/ui/icons.tsx` | The mark plus the word "OmniConnect" as text in the display font |
| `public/logo.svg` | Favicon (`icons.icon` in `app/layout.tsx`) and the logo URL in Organization and BlogPosting JSON-LD |

To rebrand, replace the SVG paths in `LogoMark`, change the word in `Logo` and replace `public/logo.svg`. If you prefer an image file, render it with `next/image` inside `Logo`.

## Metadata

`app/layout.tsx` sets the defaults for every page:

| Setting | Default |
|---|---|
| `metadataBase` | `site.url` (from `NEXT_PUBLIC_SITE_URL`) |
| Title | Home: "OmniConnect: WhatsApp Business platform for sales, marketing and support"; other pages: `%s \| OmniConnect` |
| Description | `site.description` |
| Keywords | WhatsApp Business API, WhatsApp team inbox, WhatsApp chatbot, WhatsApp marketing, WhatsApp Business calling, WhatsApp broadcast, WhatsApp CRM |
| Open Graph | Site name, `type: website`, `locale: en_IN` |
| Twitter | `summary_large_image` card |
| Language | `<html lang="en-IN">` |

Each page then calls `buildMetadata()` from `lib/seo.ts` with its own title, description and path. That adds the **canonical URL** (`site.url` + path), Open Graph and Twitter titles and descriptions, and `noindex` where needed (the 404 page and unknown slugs). Feature, solution, integration, blog and legal pages build theirs from the content files.

### Sharing images

`app/opengraph-image.tsx` and `app/twitter-image.tsx` draw a 1200 × 630 PNG at build time with `next/og`: the logo mark, the name, the headline "Sell, support and grow in the chat your customers already open." and a subline. Edit the text, colours and shape in those files. Next.js adds the `og:image` and `twitter:image` tags automatically.

## Structured data (JSON-LD)

| Where | Types |
|---|---|
| Every page (`app/(marketing)/layout.tsx`) | `Organization` (name, legal name, URL, logo, e-mail, social profiles) and `WebSite` |
| Home and pricing | `SoftwareApplication` with an `Offer` for the Pro plan per currency (USD, INR, EUR) and billing cycle (monthly, yearly) |
| Feature pages | `SoftwareApplication` with the feature name and a `featureList` |
| Inner pages with breadcrumbs (`PageHero`) | `BreadcrumbList` |
| Pages with an FAQ (home, pricing, features, solutions) | `FAQPage` |
| Blog posts | `BlogPosting` with author, date, publisher logo and image |

The builders are in `lib/seo.ts`; `JsonLd` in `components/ui/json-ld.tsx` escapes the output safely. Test pages with Google's Rich Results Test after you deploy.

## Sitemap and robots.txt

Both are generated by Next.js route files, so they are always in step with the content:

- **`app/sitemap.ts`** → `/sitemap.xml`. Static pages with fixed priorities (home `1.0`, features and pricing `0.9`, solutions, integrations, blog and book-a-demo `0.8`, and so on), then every feature, solution, integration, blog post and legal page from `content/`. `lastModified` is `site.lastUpdated`, or the post date for blog posts.
- **`app/robots.ts`** → `/robots.txt`. Allows all crawlers, disallows `/api/`, and points to `<site URL>/sitemap.xml`.

Both use `NEXT_PUBLIC_SITE_URL`, so set it to your live domain before you build ([Build & Deploy](doc:web/deployment#environment-variables)). Submit `https://www.your-domain.com/sitemap.xml` in Google Search Console once the site is live.

## Cookie consent

The consent manager (`components/consent/consent-manager.tsx`) is mounted once in the root layout. On the first visit it shows a small panel in the bottom-left corner:

| View | Buttons |
|---|---|
| **Cookies, your call** | **Reject all**, **Accept all**, **Preferences** |
| **Cookie preferences** | **Necessary** (always on), **Analytics** switch, **Reject all**, **Accept all**, **Save my choices** |

![Marketing website home](/docs/omniconnect/images/website-home.webp "The home page; the cookie panel appears in the bottom-left corner on the first visit")

- The choice is stored in a first-party cookie `oc_consent` (JSON with `v`, `necessary`, `analytics`, `updatedAt`) for **180 days**, with `SameSite=Lax` and `Secure` on HTTPS.
- The **Cookie preferences** button in the footer reopens the panel at any time. <kbd>Esc</kbd> closes it once a choice exists.
- When a visitor **withdraws** analytics consent, the site deletes Google Analytics and Clarity cookies (`_ga*`, `_gid`, `_gat`, `_clck`, `_clsk`, `CLID`, `ANONCHK`, `MR`, `MUID`, `SM`) and reloads the page so the scripts are gone.
- The **Analytics** row names the tools that are actually configured ("Google Analytics and Microsoft Clarity…"); with no IDs set it says that no analytics tools are active.
- The panel text links to `/legal/cookies`. Keep that policy in line with the tools you enable ([Editing Content](doc:web/content#legal-pages-contentlegalts)).

To change the banner text, edit `ConsentPanel` in the same file. To force everyone to choose again after you add a new tool, raise `VERSION` in `lib/consent.ts`; older cookies are then ignored.

## Analytics

Two tools are supported. Both are **optional** and load **only after** the visitor turns analytics on:

| Variable | Tool | Script loaded |
|---|---|---|
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 (`G-XXXXXXXXXX`) | `googletagmanager.com/gtag/js`, configured with `anonymize_ip: true` |
| `NEXT_PUBLIC_CLARITY_ID` | Microsoft Clarity project ID | `clarity.ms/tag/<id>`, then `clarity("consent")` |

:::steps
### Create the properties
In Google Analytics create a GA4 web data stream for your domain and copy the **Measurement ID**. In Microsoft Clarity create a project and copy the **Project ID** from its settings.

### Set the IDs
```bash title="website/.env.production.local"
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_CLARITY_ID=your-clarity-project-id
```

### Rebuild
These are `NEXT_PUBLIC_*` values, read at build time. Delete `.next`, build and deploy again ([Build & Deploy](doc:web/deployment)).

### Check
Open the site in a private window: no request goes to Google or Clarity. Click **Accept all** and the scripts load. In GA4 **Realtime** you should see your visit.
:::

### Events

`track()` in `lib/analytics.ts` sends events to GA4 (`gtag("event", …)`) and Clarity, and does nothing without consent:

| Event | Parameters | When |
|---|---|---|
| `cta_click` | `label`, `href`, `location` | A click on a link to the platform sign-up or login, to `/book-a-demo`, `/contact-sales` or `/pricing`, or on any link with a `data-cta` attribute |
| `generate_lead` | `form`: `contact-sales` or `book-demo` | A lead form was accepted by the server ([Lead Forms & Spam Protection](doc:web/lead-forms)) |

`location` is taken from `data-cta-location`, else the `ref` parameter of the sign-up link (for example `pricing` or `home-hero`), else the page path plus the header, footer or section ID. Add `data-cta="Label"` to any link you want to track.

## Rebranding checklist

- [ ] `lib/site.ts`: name, legal name, tagline, description, e-mails, phone, address, social links
- [ ] Colour tokens in `app/globals.css` and the hard-coded colours listed above
- [ ] `LogoMark`, `Logo` and `public/logo.svg`
- [ ] Fonts in `app/layout.tsx` (optional)
- [ ] Title, description and keywords in `app/layout.tsx`
- [ ] Sharing images in `app/opengraph-image.tsx` and `app/twitter-image.tsx`
- [ ] Legal pages in `content/legal.ts`, including the cookie policy
- [ ] `NEXT_PUBLIC_SITE_URL` set to the live domain, then rebuild

For the Customer Platform and the API, follow the checklist in [Rebranding the Platform & Website](doc:web/rebranding).

## Related

:::cards
- [Rebranding the Platform & Website](doc:web/rebranding) Name, logo and colours in every app.
- [Editing Content](doc:web/content) Text, pricing, blog and legal pages.
- [Lead Forms & Spam Protection](doc:web/lead-forms) The `generate_lead` event and lead delivery.
- [Build & Deploy](doc:web/deployment) Where to set the IDs and rebuild.
:::
