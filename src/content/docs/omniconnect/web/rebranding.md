---
title: Rebranding the Platform & Website
description: Put your own product name, logo, favicon, colours, fonts and company details on the OmniConnect Customer Platform, the Marketing Website and the API e-mails and invoices, then rebuild.
---

OmniConnect ships with its own name, logo and colours in three places: the **Customer Platform** (`platform/`), the **Marketing Website** (`website/`) and the **API** (`api/`), which sends e-mails and draws the PDF invoices. This page lists every place to change, app by app, so your customers see only your brand.

Make the changes on your computer, check them with `npm run dev`, then build and deploy. The website details (SEO, sharing images, cookie banner) are on [Branding, SEO, Consent & Analytics](doc:web/branding-seo).

:::note Keep the OmniConnect licence terms in mind
Rebranding changes what your customers see. It does not change your item licence or the licences of the open-source parts listed on [Credits & Licenses](doc:credits).
:::

## What to change, at a glance

| What | Customer Platform (`platform/`) | Marketing Website (`website/`) | API (`api/`) |
|---|---|---|---|
| Product name | `src/app/layout.tsx` (tab title and description), the word mark in `src/components/layout/brand.tsx`, copy in `src/` | `name` in `lib/site.ts`, copy in `content/` | `APP_NAME` in `.env` |
| Logo | `BrandMark` in `src/components/layout/brand.tsx` | `LogoMark` and `Logo` in `components/ui/icons.tsx`, `public/logo.svg` | — |
| Favicon / tab icon | `src/app/icon.svg` | `public/logo.svg` | — |
| Colours | `src/app/globals.css` (`--primary` and the other tokens, light and dark) | `app/globals.css` (`@theme` tokens) | E-mail headers in `resources/views/mail/*.blade.php` |
| Fonts | `src/app/layout.tsx` (Geist, Geist Mono, Bricolage Grotesque) | `app/layout.tsx` (Bricolage Grotesque, Instrument Sans) | — |
| Company details | Support address `NEXT_PUBLIC_SUPPORT_EMAIL` | `lib/site.ts`, `content/legal.ts` | `COMPANY_*` and `GST_*` in `.env` (invoices), `SUPPORT_*` |
| Sharing images | — (the platform is not indexed) | `app/opengraph-image.tsx`, `app/twitter-image.tsx` | — |

## Customer Platform

### Name

| Place | What it holds |
|---|---|
| `src/app/layout.tsx` | `title: { default: "OmniConnect", template: "%s \| OmniConnect" }` and the `description`. Every page sets only its own title, so changing the template renames every browser tab |
| `src/components/layout/brand.tsx` | `BrandWordmark`: the word "OmniConnect" next to the mark in the sidebar and on the sign-in pages |
| `public/sw.js` | The service worker that shows browser push notifications. It uses "OmniConnect" as the fallback notification title |
| Other text | The name appears in about 30 files under `src/` (for example the sign-in, onboarding, Help guides in `src/components/help/docs-content.ts`, security and backup screens). Search `src/` for "OmniConnect" and replace it where visitors see it |

:::warning Translations use the English text as the key
The platform's Hindi and Spanish texts are in `src/locales/hi.json` and `src/locales/es.json`, keyed by the **English** sentence. When you change an English text that contains the product name, change the same key in both files (and its translation), or that text falls back to English in those languages. See [Interface Languages](doc:admin/languages).
:::

### Logo and favicon

- **`BrandMark`** in `src/components/layout/brand.tsx` is the logo: an inline 40 × 40 SVG with a rounded square in a gradient (`#2fe0b3` → `#0e9f7e`), a white ring with a chat tail and a violet dot (`#7c5cff`). Replace the SVG with your own mark, or render an image there.
- **`src/app/icon.svg`** is the browser tab icon (favicon). Next.js serves it automatically. It is the same drawing as `BrandMark`; replace the file with your own SVG of the same name. The service worker also uses `/icon.svg` as the icon of push notifications.

### Colours

All platform colours are CSS variables in `src/app/globals.css`, with one set for the light theme and one for the dark theme:

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--primary` | `#0e9f7e` | `#1fc39b` | Buttons, links, active menu items, the flow builder's selected edges and handles |
| `--primary-strong` | `#0a7f65` | `#3fdcb4` | Hover and pressed states |
| `--primary-soft` | `#dcf5ee` | `#0d3a30` | Soft backgrounds and badges |
| `--primary-fg` | `#ffffff` | `#03201a` | Text on primary buttons |

The other tokens in the same file set surfaces, text, borders and status colours. The browser UI colour on mobile is `themeColor` in `src/app/layout.tsx` (`#f3f7f6` light, `#051311` dark). Keep enough contrast between `--primary` and `--primary-fg`, in both themes.

### Fonts

`src/app/layout.tsx` loads **Geist** (body), **Geist Mono** (code) and **Bricolage Grotesque** (headings) with `next/font/google`, and `globals.css` maps them to `--font-sans`, `--font-mono` and `--font-display`. To change a font, import another Google font with the same `variable` name, or point those three variables at a new one.

## Marketing Website

| Place | What to change |
|---|---|
| `lib/site.ts` | `name`, `legalName`, `tagline`, `description`, `contactEmail`, `salesEmail`, `phone`, `address`, `social` links and `lastUpdated`. In the download they are placeholders (Your Company Name, `hello@example.com`, `sales@example.com`, Your company address, an empty phone that hides the phone line) |
| `content/legal.ts` | Privacy, terms, refund and cookie policies. They name "Your Company Name", `support@example.com` and "Your City, Your State" as the courts; replace them and have the text reviewed for your country |
| `content/` | All page copy: features, solutions, pricing, integrations, blog, use cases, menus and footer ([Editing Content](doc:web/content)) |
| `components/ui/icons.tsx`, `public/logo.svg` | The logo mark, the word mark and the favicon ([Branding, SEO, Consent & Analytics](doc:web/branding-seo#logo-and-icons)) |
| `app/globals.css` | Colour, font and radius tokens ([Branding, SEO, Consent & Analytics](doc:web/branding-seo#colours)) |
| `app/layout.tsx` | Default title, description and keywords, fonts, browser theme colour |
| `app/opengraph-image.tsx`, `app/twitter-image.tsx` | The social sharing card (logo shape, name, headline and colours) |
| `components/visuals/` | The product mock-ups. Their sample names and messages are fictional; change them if they mention the old name |

The name "OmniConnect" also appears in copy across `content/` and in a few components. Search the whole `website/` folder for it.

## API: e-mails, invoices and support

| Setting | Where | What it changes |
|---|---|---|
| `APP_NAME` | `api/.env` | The product name in e-mail subjects and headers (sign-in and verification codes, invitations, invoices, reports), the default sender name (`MAIL_FROM_NAME="${APP_NAME}"`), the fallback title of push notifications, the authenticator app label for two-step verification and the brand name on invoices |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | `api/.env` | The sender of every e-mail ([E-mail (SMTP)](doc:providers/email-smtp)) |
| `COMPANY_LEGAL_NAME`, `COMPANY_ADDRESS_LINE1`, `COMPANY_ADDRESS_LINE2`, `COMPANY_CITY`, `COMPANY_STATE`, `COMPANY_ZIP`, `COMPANY_COUNTRY`, `COMPANY_EMAIL`, `COMPANY_PHONE`, `COMPANY_WEBSITE` | `api/.env` | The issuer block on subscription invoices. Without `COMPANY_LEGAL_NAME` the invoice shows `APP_NAME`. `COMPANY_COUNTRY` defaults to India |
| `COMPANY_GSTIN`, `GST_RATE`, `GST_SAC_CODE`, `GST_INCLUSIVE` | `api/.env` | GST details on invoices (defaults: rate 18, SAC code 9973, prices include GST) |
| `SUPPORT_EMAIL`, `SUPPORT_AGENTS` | `api/.env` | Where new support tickets are e-mailed and who answers them ([Support Desk & Help Tickets](doc:admin/support-desk)) |
| `resources/views/mail/otp.blade.php`, `email-changed.blade.php` | `api/` | The green header gradient (`#064e3b` → `#0d9488`) of the code and e-mail-changed messages |
| `resources/views/emails/reports/layout.blade.php` | `api/` | Layout of the scheduled report e-mails |

A few texts are written in the API code rather than taken from `APP_NAME`: the test delivery message of outgoing webhooks ("This is a test delivery from OmniConnect."), the default agent name "OmniConnect support" on ticket answers, the in-app AI Copilot's instructions and the webhook headers (`X-OmniConnect-Signature`, `X-OmniConnect-Event` and so on). Keep the header names unless you also update every system that checks them.

After you change the API `.env`, run `php artisan optimize` and restart the queue worker so e-mails sent by queued jobs use the new values ([Environment Configuration](doc:installation/environment-configuration)).

## Rebuild and restart

Both Next.js apps build the brand into their files, so rebuild after every change:

```bash title="Server"
cd /var/www/omniconnect/platform && rm -rf .next && npm run build
cd /var/www/omniconnect/website && rm -rf .next && npm run build
pm2 restart all
```

```bash title="Server (API)"
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan optimize
sudo systemctl restart omniconnect-queue
```

The paths are the ones used by the templates in `deployment/`; use yours if they differ ([Build & Deploy](doc:web/deployment)). Browsers cache favicons, so open the site in a private window to see a new icon.

## Rebranding checklist

- [ ] Platform: name in `src/app/layout.tsx` and `brand.tsx`, `BrandMark`, `src/app/icon.svg`, colours in `globals.css`, other "OmniConnect" texts in `src/` and the matching keys in `hi.json` and `es.json`
- [ ] Platform: `NEXT_PUBLIC_SUPPORT_EMAIL` set to your support address
- [ ] Website: `lib/site.ts`, `content/legal.ts`, logo, colours, sharing images and copy
- [ ] API: `APP_NAME`, `MAIL_FROM_*`, `COMPANY_*`, `GST_*` and `SUPPORT_*` in `.env`
- [ ] Both Next.js apps rebuilt and restarted, `php artisan optimize` run and the queue worker restarted
- [ ] A test e-mail (for example a sign-in code) and a test invoice show your name

## Related

:::cards
- [Branding, SEO, Consent & Analytics](doc:web/branding-seo) Website colours, fonts, metadata and analytics.
- [Editing Content](doc:web/content) Change the website text, pricing and legal pages.
- [Environment Configuration](doc:installation/environment-configuration) Every API and app setting.
- [Build & Deploy](doc:web/deployment) Rebuild and publish the website.
:::
