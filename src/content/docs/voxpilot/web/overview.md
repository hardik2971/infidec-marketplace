---
title: Website Overview
description: The VoxPilot marketing website is part of the React web app: landing, pricing, legal, contact and sign-in pages, served by the API or Firebase Hosting from one build.
---

The VoxPilot website is the public face of the platform. It explains the product, lists the live plans and sends visitors to sign up or sign in. Unlike many products, it is **not a separate project**: the marketing pages, the workspace app (`/app`) and the Super Admin console (`/admin`) are one **React 19 + Vite** single-page app in `apps/web/`, styled with **Tailwind CSS 4**.

The live demo runs at `https://voxpilot-infidec.web.app`. When you install VoxPilot, the website runs on **your** domain from the same build as the rest of the web app.

![Landing page](/docs/voxpilot/images/public-landing.webp "The landing page with the hero, dashboard and phone mockups, and the live call card")

## Why one app

- **One build, one deploy.** `npm run build` produces `apps/web/dist`, which contains the website and the app.
- **Live data.** The pricing page and the landing page pricing section read the plans and credit packages you create in Super Admin, so prices are never out of date.
- **Shared branding.** The app name, colours, logo and favicon set under **Super Admin → Platform Settings → Branding** apply to the website, the workspace app and the admin console together.
- **SEO from the server.** When the API serves the web app, it injects your SEO title, description and social image into every page and serves `robots.txt` and `sitemap.xml` ([Branding, Images & SEO](doc:web/branding-seo)).

## Pages

| Route | Page | Content source |
|---|---|---|
| `/` | Landing: hero, trust strip, AI agents, lead funnel, features, how it works, security, use cases, pricing teaser, FAQ, final call to action | `src/pages/public/Landing.tsx` |
| `/pricing` | Plans with a Monthly/Annual switch, credit packs, plan comparison, pricing FAQ | `Pricing.tsx`, plans from `GET /api/v1/public/plans` |
| `/terms`, `/privacy`, `/acceptable-use` | Terms of Service, Privacy Policy, Acceptable Use Policy | `Legal.tsx` |
| `/contact` | Contact cards and a contact form | `Contact.tsx`, posts to `POST /api/v1/public/contact` |
| `/login`, `/register` | Sign-in and free-trial sign-up | `src/pages/auth/Login.tsx`, `Register.tsx` |
| `/forgot-password`, `/reset-password`, `/verify-email`, `/invite/:token` | Account flows | `src/pages/auth/` |
| any other URL | 404 page "This line seems to be disconnected" | `NotFound.tsx` |

See [Public Pages & Content](doc:web/public-pages) for what each page contains and how to edit it.

## How visitors move through the site

| Button | Goes to |
|---|---|
| **Start free trial** (header, hero, final call to action) | `/register` |
| **Choose <plan>** / **Start for free** on pricing | `/register?plan=<slug>` |
| **Sign in** | `/login` |
| **Book a demo** | `/contact` |
| **Open dashboard** (when signed in) | `/app` for workspace users, `/admin` for Super Admins |
| **API docs** (footer) | `/api/v1/openapi.json` |

## Tech stack

| Area | Technology |
|---|---|
| Framework | React 19, React Router 7, TypeScript |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`), design tokens in `src/styles.css` |
| Data | TanStack Query against the VoxPilot REST API |
| Icons and charts | `lucide-react`, `recharts` |
| Fonts | Plus Jakarta Sans (headings) and Inter (body), bundled with `@fontsource-variable` |
| Translations | UI strings from `GET /api/v1/public/i18n/:locale`, language picker in the header and footer |
| Hosting | The API process (`SERVE_WEB=true`) behind Nginx, or Firebase Hosting with a proxy function |

## Highlights

- **Product mockups in code.** The hero shows a dashboard and a phone mockup of the mobile app built in HTML and CSS (`DashboardMockup.tsx`, `PhoneMockup.tsx`), and an animated live call card (`LiveCallCard.tsx`). No screenshots to keep up to date.
- **Multi-language.** Visitors pick a language from the header; translations are managed in Super Admin ([Branding, SEO & Languages](doc:superadmin/branding-translations)).
- **Responsive.** A slide-down menu on phones, full navigation on desktop.
- **Sign-up switch.** If the Super Admin closes registrations, `/register` shows *Registrations are closed*.

![Pricing](/docs/voxpilot/images/public-pricing.webp "Pricing with live plans from Super Admin")
![Contact](/docs/voxpilot/images/public-contact.webp "The contact page")

**Next:** [File Structure →](doc:web/file-structure)
