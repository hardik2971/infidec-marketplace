---
title: Public Pages & Content
description: What each VoxPilot website page contains, where its text lives, how pricing comes from Super Admin plans, and how to edit the landing, legal, contact and sign-in pages.
---

This page goes through the public pages one by one: what they show, where the content comes from and what you should change before launch. Files are in `apps/web/src/pages/public/` unless noted.

## Landing page (`/`)

![Landing page](/docs/voxpilot/images/public-landing.webp "The landing page")

`Landing.tsx` builds the page from small section components, in this order:

| Section | Component | Content |
|---|---|---|
| Header | `PublicNav` (`components/layout/PublicLayout.tsx`) | Logo, **Features**, **How it works**, **Pricing**, **Security**, **Contact**, language picker, **Sign in**, **Start free trial** |
| Hero | `Hero` | Headline, sub-headline, **Start free trial**, **Book a demo**, a *Try the live demo* link and four feature chips. On the right, `DashboardMockup` with the phone mockup |
| Trust strip | `TrustStrip` | Five short facts (inbound & outbound, voices, signed webhooks, roles, consent & DNC) |
| AI voice agents | `AgentSection` | Four bullet points and the animated `LiveCallCard` |
| Lead generation | `Funnel` | Call → Qualify → Schedule → Convert |
| Platform (`#features`) | `Features` | Nine feature cards |
| How it works (`#how-it-works`) | `HowItWorks` | Upload contacts, Configure AI agent, Launch campaign, Track results |
| Security (`#security`) | `Security` | Six controls, with a note that they are safeguards, not legal advice |
| Use cases | `UseCases` | Five tabs (`USE_CASES`): Sales, Real estate, Healthcare reminders, Insurance renewals, Support receptionist |
| Pricing teaser | `PricingTeaser` | Live plans from Super Admin and a link to `/pricing` |
| FAQ | `Faq` | Six questions (`FAQS`) |
| Final call to action | `FinalCta` | **Start free trial** and **Open live demo** |
| Footer | `PublicFooter` | Product, Company and Legal links, language picker, copyright with your app name and tagline |

All headlines and texts are written directly in the components. Edit them in `Landing.tsx`; the header and footer labels are translation keys ([File Structure](doc:web/file-structure#text-and-translations)).

### The mockups

- **`DashboardMockup.tsx`**: a laptop-style dashboard with KPIs and a call chart, drawn in HTML and CSS.
- **`PhoneMockup.tsx`**: the mobile app's Home screen (KPIs, a live call and the Home, Calls, Leads, Campaigns, More tab bar), rebuilt in HTML/CSS so the site and the app look alike. `HeroPhone` places it over the dashboard.
- **`LiveCallCard.tsx`**: a looping conversation between the agent "Ava" and a caller, followed by sentiment, lead score and outcome. The transcript is the `TURNS` array; timings are constants at the top of the file. It animates only while visible and shows the final state for visitors who prefer reduced motion.

The figures and names in the mockups are sample data. Change them if they do not fit your market, and remove the phone mockup (`<HeroPhone />` in `DashboardMockup.tsx`) if you do not publish the [mobile app](doc:app/prerequisites).

:::warning Remove the demo login before launch
The hero's *Try the live demo* link shows the demo credentials `demo@voxpilot.test / Demo@1234`, and the final call to action has **Open live demo**. On a production server without the demo workspace these mislead visitors. Delete the link in `Hero()` and change the button in `FinalCta()` before you go live. These are written into the page and are **not** controlled by `DEMO_MODE`.
:::

## Pricing (`/pricing`)

![Pricing](/docs/voxpilot/images/public-pricing.webp "Pricing page with the Monthly/Annual switch")

Plans and credit packs are **not** written in the page. `usePublicPlans()` loads them from `GET /api/v1/public/plans`, which returns the active, public plans and active credit packages you manage in [Plans & Credit Packages](doc:superadmin/plans-packages).

| Part | Source |
|---|---|
| Plan cards (name, description, price, credits, features, trial days, featured badge) | Super Admin plans |
| **Monthly / Annual** switch | Annual shows the yearly price divided by 12 and "billed yearly" |
| "2 months free annually" badge | Hard-coded in `Pricing.tsx`; adjust it to match your yearly prices |
| **What is a credit?** | Text in `Pricing.tsx` |
| **Credit packs** | Super Admin credit packages |
| **Compare plans** | Built from plan limits |
| **Pricing FAQ** and **Talk to sales about Enterprise** | `FAQ` array and link in `Pricing.tsx` |

Each plan button links to `/register?plan=<slug>`; a plan with a monthly price of 0 shows **Start for free**.

## Legal pages

![Terms](/docs/voxpilot/images/public-terms.webp "Terms of Service")

`/terms`, `/privacy` and `/acceptable-use` share one component, `Legal.tsx`. Each document is an entry in `DOCS` with a title, an intro and numbered sections. Tabs at the top switch between the three.

:::danger Have the legal texts reviewed
The shipped texts are a starting point that matches the product's features (consent, DNC, recordings, subprocessors). They are not legal advice. Have a lawyer adapt them to your company, countries and providers, and add your company name and address.
:::

## Contact (`/contact`)

![Contact](/docs/voxpilot/images/public-contact.webp "Contact page and form")

The left column shows three cards (Sales & demos, Customer support, Partnerships) and the support e-mail. The form asks for **Full name**, **Work email**, **Company** (optional) and **How can we help?**.

On submit, the form posts to `POST /api/v1/public/contact`. The API e-mails the message to the **Support email** from Super Admin branding (or the SMTP sender address if none is set) and creates a notification for every Super Admin. E-mail delivery needs working SMTP ([Email (SMTP)](doc:superadmin/email-smtp)).

## Sign-in and sign-up

![Sign in](/docs/voxpilot/images/public-login.webp "Sign in")
![Register](/docs/voxpilot/images/public-register.webp "Start your free trial")

- **`/login`** shows *Sign in to <app name>*. When demo mode is on it also shows **Demo accounts** buttons that fill in a demo login. They come from the server setting `DEMO_MODE`: on by default in development (demo owner and Super Admin), off by default with `NODE_ENV=production`, and with `DEMO_MODE=true` in production only the demo owner is shown. See [Demo Mode & Demo Logins](doc:installation/demo-mode).
- **`/register`** asks for **Full name**, **Work email**, **Password**, **Company name**, **Country** and **Timezone**, and shows the trial credits from platform settings. When sign-ups are disabled in Super Admin, it shows *Registrations are closed*.

The purple side panel (`pages/auth/AuthShell.tsx`) uses the `auth.shell.*` translation keys for its headline, bullet points and quote.

## 404 page

![404](/docs/voxpilot/images/public-404.webp "The 404 page")

`NotFound.tsx` shows "This line seems to be disconnected" with **Back to home**, plus **Go to dashboard** for signed-in users.

## Adding a page

1. Create a component in `src/pages/public/`, starting with `<PublicNav dark={false} />` as `Pricing.tsx` does.
2. Register it in `App.tsx` inside the `<Route element={<PublicLayout />}>` block, so it gets the footer.
3. Add a link in `LINKS` or the footer columns in `PublicLayout.tsx`.
4. Add the path to **Extra sitemap paths** in Super Admin SEO settings so it appears in `sitemap.xml` ([Branding, Images & SEO](doc:web/branding-seo)).

**Next:** [Branding, Images & SEO →](doc:web/branding-seo)
