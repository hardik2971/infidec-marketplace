---
title: Credits & Licenses
description: Third-party libraries, fonts, icons and images used by the OmniConnect API, Customer Platform and Marketing Website, with their licenses.
---

OmniConnect is built on open-source software. Every library, font and icon set below has a license that allows commercial use and redistribution inside your product. No package is modified. The download lists every package with its exact version and license in `documentation/THIRD-PARTY-LICENSES.md`. The full license text of each package is installed with it (`api/vendor/` by `composer install`, `node_modules/` in `platform/` and `website/` by `npm install`), and `composer.lock` and `package-lock.json` pin the versions. You do not need to buy anything extra to use them.

## Images and brand assets

| Asset | Where | License |
|---|---|---|
| OmniConnect logo mark and wordmark | Website: `LogoMark` / `Logo` in `website/components/ui/icons.tsx`, `website/public/logo.svg`. Platform: `platform/src/components/layout/brand.tsx` | Made for OmniConnect, included in your item license. Replace them when you rebrand ([Rebranding the Platform & Website](doc:web/rebranding)) |
| Platform favicon | `platform/src/app/icon.svg` | Made for OmniConnect, included in your item license |
| Open Graph and Twitter sharing images | `website/app/opengraph-image.tsx`, `twitter-image.tsx` | Drawn in code for OmniConnect, included in your item license |
| Blog cover illustrations | `website/public/blog/*.svg` | Made for OmniConnect, included in your item license |
| Product mock-ups on the website (hero chat, flow builder, inbox, campaign and other visuals) | `website/components/visuals/` | Built in HTML and CSS for OmniConnect; names, numbers and messages in them are fictional |
| Screenshots in this documentation | `/docs/omniconnect/images/*.webp` | Screenshots of OmniConnect itself with fictional sample data |

OmniConnect includes no third-party logos apart from the sign-in buttons: the optional Facebook and Apple buttons on the Customer Platform use those brands' marks as their sign-in guidelines require, and the Google button is drawn by Google itself. Channel and integration screens in the platform use neutral icons, integration tiles on the website use coloured monograms, and the "works with" strip shows brand names as plain text. WhatsApp, Meta, Facebook, Messenger, Instagram, Telegram, Twilio, Exotel, Shopify, WooCommerce, HubSpot, Salesforce, Zoho, Google, Razorpay, Creem, OpenAI, Anthropic, NVIDIA and the other services are mentioned by name only, to say what a feature connects to; their names and trademarks belong to their owners. OmniConnect is not affiliated with or endorsed by any of them. The website footer states that WhatsApp is a trademark of Meta Platforms, Inc.

:::note Sample data
The records created by the sample-data command ([Sample Data & Demo Reset](doc:installation/sample-data)) and the names in the website mock-ups are fictional, with `@example.com` addresses. The Marketing Website contains no testimonials or customer quotes; add your own real, approved content if you want them ([Editing Content](doc:web/content)).
:::

## Fonts

| Font | Used in | License |
|---|---|---|
| Bricolage Grotesque | Headings: Customer Platform and Marketing Website | SIL Open Font License 1.1 |
| Instrument Sans | Body text: Marketing Website | SIL Open Font License 1.1 |
| Geist | Body text: Customer Platform | SIL Open Font License 1.1 |
| Geist Mono | Monospaced text: Customer Platform | SIL Open Font License 1.1 |

Both apps load the fonts with `next/font/google`, which downloads them at build time and serves them from your own domain. No font files are stored in the source.

## Icons

| Icon set | Used in | License |
|---|---|---|
| Lucide (`lucide-react`) | Customer Platform, Marketing Website | ISC |
| Hand-drawn SVG icons (logo mark, read-receipt double tick) | Marketing Website (`components/ui/icons.tsx`) | Made for OmniConnect, included in your item license |
| Social and WhatsApp glyphs (LinkedIn, X, YouTube, Instagram, WhatsApp) | Marketing Website (`components/ui/icons.tsx`) | Simple inline SVG brand glyphs; the brands are trademarks of their owners and are used only to link to or name the service |

## API (Laravel)

| Package | License |
|---|---|
| `laravel/framework` (Laravel 12) | MIT |
| `laravel/sanctum` (API tokens) | MIT |
| `laravel/reverb` (websockets) | MIT |
| `laravel/tinker` | MIT |
| `dompdf/dompdf` (PDF invoices) | LGPL-2.1 |
| `smalot/pdfparser` (reads PDF files added to a knowledge base) | LGPL-3.0 |
| `webklex/php-imap` (reads the mailbox of an e-mail channel) | MIT |
| Main dependencies installed with them: Symfony components, `guzzlehttp/guzzle`, `nesbot/carbon`, `monolog/monolog`, `league/flysystem`, `pusher/pusher-php-server`, `react/socket` | MIT |

Development and testing only (not needed on the server with `composer install --no-dev`):

| Package | License |
|---|---|
| `fakerphp/faker`, `laravel/pail`, `laravel/pint`, `laravel/sail`, `nunomaduro/collision` | MIT |
| `phpunit/phpunit`, `mockery/mockery` | BSD 3-Clause |

`dompdf/dompdf` and `smalot/pdfparser` are LGPL libraries. They are used unmodified, as separate packages installed by Composer, and you may replace them with another version of the same library. The API's QR-code generator for payment QR posters is written for OmniConnect and has no external dependency.

The Customer Platform reads Excel (.xlsx) files for contact import with its own small reader built on browser features, so no spreadsheet library is shipped.

## Customer Platform (Next.js)

| Package | Purpose | License |
|---|---|---|
| `next`, `react`, `react-dom` | Framework | MIT |
| `tailwindcss`, `@tailwindcss/turbopack`, `clsx`, `tailwind-merge` | Styling | MIT |
| `framer-motion` | Animation | MIT |
| `@tanstack/react-query` | Server data and caching | MIT |
| `zustand` | Client state | MIT |
| `@xyflow/react` | Visual chatbot builder canvas | MIT |
| `laravel-echo`, `pusher-js` | Realtime events from Reverb | MIT |
| `axios` | HTTP client | MIT |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation | MIT |
| `recharts` | Charts | MIT |
| `sonner` | Toast notifications | MIT |
| `next-themes` | Light and dark theme | MIT |
| `lucide-react` | Icons | ISC |

## Marketing Website (Next.js)

| Package | Purpose | License |
|---|---|---|
| `next`, `react`, `react-dom` | Framework | MIT |
| `tailwindcss`, `@tailwindcss/turbopack`, `clsx`, `tailwind-merge` | Styling | MIT |
| `framer-motion` | Animation | MIT |
| `zod` | Form validation | MIT |
| `lucide-react` | Icons | ISC |

## Build tools (both Next.js apps)

| Package | License |
|---|---|
| `typescript` | Apache License 2.0 |
| `eslint`, `eslint-config-next` | MIT |
| `@types/node`, `@types/react`, `@types/react-dom` | MIT |

## External services

Meta (WhatsApp Cloud API, Messenger, Instagram, Facebook Login, Meta ads and lead forms), Telegram, Twilio, Exotel, your AI provider (OpenAI, Google Gemini or Anthropic), NVIDIA (optional image generation), Razorpay, Creem, HubSpot, Salesforce, Zoho CRM, Google (Sheets, Calendar, Google Identity Services sign-in), Sign in with Apple, Shopify, WooCommerce, Cloudflare Turnstile, Google Analytics, Microsoft Clarity, Firebase, Firebase Cloud Messaging, Apple Push Notification service and your SMTP provider are external services. You use them under their own terms, and their costs are **not included** in the purchase price. See [Third-Party Service Costs](doc:admin/third-party-costs).

## Use of AI tools

AI coding assistants helped write and refactor parts of the source code and this documentation. The author reviewed, tested and integrated all of it, and the API ships with an automated test suite (739 tests). No images, illustrations, screenshots or other media in the product were generated by AI. The AI features inside OmniConnect (AI agents, reply suggestions, summaries, copywriter, compliance check, flow generation, knowledge base answers) call the AI provider **you** configure with your own API key; without a key the platform hides them ([AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai)).

## Related

:::cards
- [Introduction](doc:intro) What is in the package.
- [Third-Party Service Costs](doc:admin/third-party-costs) What external services cost.
- [Rebranding the Platform & Website](doc:web/rebranding) Replace the logo, name, colours and favicon.
:::
