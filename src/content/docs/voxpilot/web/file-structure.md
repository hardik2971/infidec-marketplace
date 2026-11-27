---
title: File Structure
description: Where the VoxPilot website lives in the monorepo, from apps/web/src/pages/public and the layout components to brand assets, index.html, Vite config and the API's SEO module.
---

The website is part of `apps/web`, the React app that also contains the workspace app and the Super Admin console. A few website features (SEO tags, `robots.txt`, `sitemap.xml`, the contact form) live in the API. This page maps the files you are most likely to edit.

## apps/web

```text title="apps/web/"
index.html                 Static <head>: title, description, Open Graph, favicons
vite.config.ts             Dev server (port 5173), dev proxy to the API, build chunks
package.json               Scripts: dev, build, preview, typecheck
public/                    Copied as-is into dist/: favicons, logos, social-card.png
dist/                      Build output (created by npm run build)
src/
  main.tsx                 Providers: React Query, router, auth, branding, i18n
  App.tsx                  All routes: public, auth, /app, /admin
  styles.css               Tailwind 4 theme: fonts, brand-* / ink-* colours, shadows
  components/
    layout/
      PublicLayout.tsx     Website header (PublicNav) and footer (PublicFooter)
      AppLayout.tsx        Workspace app shell
      AdminLayout.tsx      Super Admin shell
    ui/                    Buttons, cards, tables, charts, Logo, LogoMark, Waveform
  lib/
    api.ts                 REST client for /api/v1
    auth.tsx               Session and current workspace
    branding.tsx           Branding colours, <head> meta sync, plugin flags
    i18n.tsx               Translations and the language picker
  pages/
    public/                The marketing website (see below)
    auth/                  Login, Register, ForgotPassword, ResetPassword,
                           VerifyEmail, AcceptInvite, AuthShell
    app/                   Workspace pages (/app)
    admin/                 Super Admin pages (/admin)
```

## pages/public

| File | What it is |
|---|---|
| `Landing.tsx` | The home page and all its sections, the FAQ list (`FAQS`) and use cases (`USE_CASES`) |
| `DashboardMockup.tsx` | The laptop dashboard mockup in the hero |
| `PhoneMockup.tsx` | The phone mockup of the mobile app (`HeroPhone`), placed over the dashboard |
| `LiveCallCard.tsx` | The animated live call with transcript, sentiment, lead score and outcome |
| `Pricing.tsx` | Pricing page: plans, credit packs, comparison table, pricing FAQ |
| `publicData.ts` | `usePublicPlans()`: loads plans and packages from `/api/v1/public/plans` |
| `Legal.tsx` | Terms of Service, Privacy Policy and Acceptable Use Policy texts |
| `Contact.tsx` | Contact page and form |
| `NotFound.tsx` | The 404 page |
| `SandboxCheckout.tsx` | Test checkout used by the sandbox payment gateway (not linked from the site) |

The sign-in and sign-up pages are in `pages/auth/`. `AuthShell.tsx` is the split layout with the purple panel and quote shown beside the forms.

## Brand assets

| Folder | Contents |
|---|---|
| `brand/` (project root) | Source artwork: `logo-mark.svg`, `app-icon.svg`, `logo-horizontal-light.svg`, `logo-horizontal-dark.svg`, and the PNGs rendered from them (`logo-mark-512.png`, `app-icon-512.png`, `apple-touch-icon.png`, `favicon-32.png`, `social-card.png`, horizontal logos) |
| `apps/web/public/` | The files the browser loads: `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `social-card.png`, `logo-mark.svg`, `logo-mark-512.png`, `app-icon.svg`, horizontal logo SVGs |
| `scripts/build-brand.mjs` | `npm run brand`: renders the SVGs in `brand/` to PNG and copies the web icons into `apps/web/public/` |

The logo inside the pages is drawn as inline SVG by `LogoMark` in `components/ui/brand.tsx`, unless a logo is uploaded in Super Admin ([Branding, Images & SEO](doc:web/branding-seo)).

## Text and translations

Most marketing copy (headlines, sections, FAQs, legal texts) is written directly in the `.tsx` files. Navigation, footer and sign-in labels use translation keys such as `public.features` or `auth.login.title`. Their English defaults are in `packages/shared/src/i18n-base.ts`, and Super Admins can override or translate them in the console ([Branding, SEO & Languages](doc:superadmin/branding-translations)).

## In the API

| File | Website feature |
|---|---|
| `apps/api/src/modules/seo.ts` | `robots.txt`, `sitemap.xml` and SEO/branding tags injected into `index.html` |
| `apps/api/src/modules/public.ts` | `/public/config`, `/public/plans`, `/public/contact` |
| `apps/api/src/app.ts` | Serves `apps/web/dist` when `SERVE_WEB=true` |
| `packages/shared/src/platform.ts` | Defaults for branding and SEO settings |

## Hosting files

| File | Purpose |
|---|---|
| `infrastructure/nginx/voxpilot.conf` | Nginx site: HTTPS and proxy to the API on port 4000 |
| `firebase.json` and `.firebaserc` | Optional Firebase Hosting of `apps/web/dist` |
| `infrastructure/firebase/functions/` | The `voxpilotProxy` Cloud Function that forwards non-static requests to your server |

**Next:** [Public Pages & Content →](doc:web/public-pages)
