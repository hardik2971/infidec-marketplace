/* eslint-disable @next/next/no-img-element -- panels are pre-sized WebP files served as-is, like the QwikMart page */
import { BookOpenText, CircleHelp, Handshake, MessagesSquare } from "lucide-react";
import "./booqora-details.css";

/**
 * Booqora product page description (same structure as the QwikMart page).
 * Replaces the generic overview / demo / showcase sections on /products/booqora-…
 * Anchors used by the page tabs: #overview, #features, #support.
 */

const PLAY = "https://play.google.com/store/apps/details?id=io.booqora.booqora_mobile";
const PLATFORM = "https://booqora-platform.web.app/";
const WEBSITE = "https://booqora-infidec.web.app/";
const STORE = "https://booqora-platform.web.app/s/infidec";
const IMG = "/images/booqora/details";

const AndroidIcon = ({ size }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.87 3.23a11.4 11.4 0 0 0-9.82 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

const StoreIcon = ({ size, className }: { size?: number; className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M4 9v11h16V9" />
    <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
  </svg>
);

const ArrowUpRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

const quickLinks = [
  { key: "support", href: "/contact-us?product=booqora", title: "Get Support", text: "Talk to the team that built Booqora.", cta: "Open a ticket", Icon: MessagesSquare },
  { key: "docs", href: "/docs/booqora", title: "Documentation", text: "72 step-by-step pages, install to launch.", cta: "Read the docs", Icon: BookOpenText },
  {
    key: "presales",
    href: "https://wa.me/918866993323?text=Hi%2C%20I%20have%20a%20pre-sales%20question%20about%20Booqora.",
    title: "Pre-Sales Questions",
    text: "Ask anything before you buy.",
    cta: "Chat on WhatsApp",
    Icon: CircleHelp,
  },
  {
    key: "hire",
    href: "https://wa.me/918866993323?text=Hi%2C%20I%20would%20like%20to%20hire%20you%20for%20Booqora%20setup%20or%20customization.",
    title: "Hire Us",
    text: "Setup, branding and custom features.",
    cta: "Get a quote",
    Icon: Handshake,
  },
];

const whyChoose: [string, string][] = [
  ["Built for rentals, not retail:", "pickup and return times, rental periods, security deposits, late returns and shortages are first-class, not workarounds."],
  ["No double bookings:", "availability is calculated for the exact period from your stock and every reserved and picked-up order; late returns keep holding stock and maintenance downtime is excluded."],
  ["Prices you can trust:", "online bookings are priced, taxed, discounted and stock-checked in Cloud Functions, so customers see tax and coupons before they book and nobody can change a price in the browser."],
  ["A booking store for every workspace:", "customers choose dates, fill a cart, apply a coupon, pay online and track their bookings in their own account with “My orders”."],
  ["Paperwork done for you:", "quotes, contracts, invoices and packing slips are generated from the order with automatic numbering, tax and payment status."],
  ["Get paid your way:", "Razorpay (UPI, cards, netbanking, wallets) with native checkout in the app, Stripe and PayPal payment links, plus cash, bank and UPI records."],
  ["Web and Android in sync:", "the Flutter Web platform and the Flutter app share one workspace and update in real time — barcode scanning and PDF sharing included in the app."],
  ["Serverless and secure:", "Firebase Authentication, Firestore security rules, Cloud Functions and Hosting — no VPS, PHP or MySQL, and payment keys never ship to the browser or app."],
  ["Ready to sell:", "a Next.js marketing website with SEO-ready feature, industry, pricing and guide pages, and a Play Store listing kit are part of the package."],
  ["Clear documentation:", "72 step-by-step pages covering installation, every module, the mobile app, the website and the backend."],
];

type Panel = { src: string; alt: string };
type Section = { id: string; eyebrow: string; title: string; lead?: string; panels: Panel[] };

const sections: Section[] = [
  {
    id: "features",
    eyebrow: "Platform",
    title: "One platform for the whole rental business",
    lead: "Bookings, inventory, payments, documents and a customer booking store — for every kind of rental business.",
    panels: [
      { src: `${IMG}/01-hero.webp`, alt: "Booqora rental platform with the Android app: bookings, inventory, payments, invoices, online store and reports" },
      { src: `${IMG}/03-industries.webp`, alt: "Made for camera and AV, party and events, bikes, tools, outdoor gear and furniture rental" },
      { src: `${IMG}/04-ecosystem.webp`, alt: "Rental Platform, Online Store, Android App and Marketing Website on one Firebase backend" },
      { src: `${IMG}/05-workflow.webp`, alt: "Order workflow from booking to reserved, picked up, returned, invoiced and reported" },
    ],
  },
  {
    id: "mobile-app",
    eyebrow: "Android App",
    title: "Your rental counter, in your pocket",
    lead: "A Flutter app with the same live workspace as the web platform.",
    panels: [
      { src: `${IMG}/06-mobile-app.webp`, alt: "Booqora Android app home dashboard, inventory and modules" },
      { src: `${IMG}/07-mobile-bookings.webp`, alt: "Web order, customer profile and invoice PDF on mobile" },
      { src: `${IMG}/08-mobile-payments.webp`, alt: "Native Razorpay checkout, Stripe payment link and collect payment on mobile" },
      { src: `${IMG}/09-mobile-reports.webp`, alt: "Company performance, product performance, availability and customer reports on mobile" },
      { src: `${IMG}/10-mobile-more.webp`, alt: "Product page, Ask Bora, setup guide and online store on mobile" },
      { src: `${IMG}/11-all-mobile-screens.webp`, alt: "All Booqora Android app screens" },
    ],
  },
  {
    id: "platform",
    eyebrow: "Rental Platform",
    title: "Rental Platform for your team",
    lead: "A realtime web platform: dashboard, orders, calendar, inventory, customers, documents and the online store.",
    panels: [
      { src: `${IMG}/12-platform-dashboard.webp`, alt: "Booqora platform dashboard with revenue, rentals and activity" },
      { src: `${IMG}/13-platform-orders.webp`, alt: "New order with automatic pricing and the rental calendar" },
      { src: `${IMG}/14a-inventory.webp`, alt: "Inventory with products, bundles, collections, stock value and filters" },
      { src: `${IMG}/14b-customers.webp`, alt: "Customers with balances, order history, discounts and import or export" },
      { src: `${IMG}/14c-coupons.webp`, alt: "Coupons with percentage or fixed discounts, validity and usage limits" },
      { src: `${IMG}/14d-orders.webp`, alt: "Orders with statuses, payment status, late and shortage tabs and metrics" },
      { src: `${IMG}/15-platform-documents.webp`, alt: "Invoice and documents with payments and amount due" },
      { src: `${IMG}/16-online-store.webp`, alt: "Online store settings, app integrations and the customer booking page" },
      { src: `${IMG}/17-platform-insights.webp`, alt: "Reports, Ask Bora and the setup guide" },
      { src: `${IMG}/18-all-platform-screens.webp`, alt: "All Booqora Rental Platform screens" },
    ],
  },
  {
    id: "requirements",
    eyebrow: "Tech Stack & Requirements",
    title: "Serverless, and ready to launch",
    panels: [
      { src: `${IMG}/19-tech-stack.webp`, alt: "Booqora tech stack: Flutter, Next.js, Firebase, Razorpay, Stripe, PayPal and GitHub Actions" },
      { src: `${IMG}/20-what-you-get.webp`, alt: "Everything included in the package and what you need to launch" },
    ],
  },
];

const external = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

const Globe = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
  </svg>
);

const Dashboard = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
);

export function BooqoraDetails() {
  return (
    <div className="bq-details">
      {/* Intro / product overview */}
      <section id="overview" className="intro container scroll-mt-24" aria-labelledby="bq-intro-title">
        <div className="intro__card">
          <h2 id="bq-intro-title" className="intro__title">
            Booqora – Rental Management, Online Booking &amp; Invoicing Platform with Flutter, Next.js &amp; Firebase
          </h2>
          <p>
            <strong>Booqora</strong> is a ready-to-launch rental management platform with full source code. One purchase includes the{" "}
            <strong>Rental Platform</strong> (Flutter Web) for your team, a branded <strong>customer Online Store</strong> with customer
            accounts, an <strong>Android app</strong> built in Flutter with the same live data, and a <strong>marketing website</strong> built
            in Next.js. Everything runs on <strong>Google Firebase</strong>, so there is no PHP, no MySQL and no VPS to rent, patch or scale.
          </p>
          <p>
            Take bookings at the counter, in the app or online; Booqora prices them, checks availability for the exact rental period, tracks
            deposits and payments, and turns every order into a quote, contract or invoice. It suits camera and AV rental, party and event
            hire, bike and scooter rental, tool and equipment hire, outdoor gear and furniture rental.
          </p>

          <h3 className="intro__subtitle">Why rental businesses choose Booqora</h3>
          <ul className="intro__list">
            {whyChoose.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong> {text}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <nav id="support" className="qlx container scroll-mt-24" aria-label="Support and services">
        {quickLinks.map(({ key, href, title, text, cta, Icon }) => (
          <a key={key} className={`qlx__card qlx__card--${key}`} href={href} {...external(href)}>
            <span className="qlx__art" aria-hidden="true">
              <span className="qlx__ring" />
              <span className="qlx__icon">
                <Icon size={30} strokeWidth={2} />
              </span>
              <span className="qlx__spark qlx__spark--a" />
              <span className="qlx__spark qlx__spark--b" />
            </span>
            <span className="qlx__title">{title}</span>
            <span className="qlx__text">{text}</span>
            <span className="qlx__cta">
              {cta} <ArrowUpRight />
            </span>
          </a>
        ))}
      </nav>

      {/* Try the demo */}
      <section className="demo2 container" aria-labelledby="bq-demo-title">
        <div className="demo2__head">
          <p className="demo2__eyebrow">Try it before you buy</p>
          <h2 className="demo2__title" id="bq-demo-title">
            See Booqora running in a <span>live demo</span>
          </h2>
          <p className="demo2__lead">Everything in the package is live. Scan a code with your phone or open the platform and the website in your browser.</p>
        </div>

        <div className="demo2__grid">
          {[
            { href: PLAY, kind: "qr", img: `${IMG}/qr-android.png`, title: "Android App", sub: "Google Play", cta: "Get it on Google Play", icon: <AndroidIcon size={18} />, badge: <AndroidIcon /> },
            { href: STORE, kind: "qr", img: `${IMG}/qr-store.png`, title: "Online Store", sub: "Book as a customer", cta: "Open the booking page", icon: <StoreIcon size={18} />, badge: <StoreIcon /> },
            { href: PLATFORM, kind: "shot", img: "/docs/booqora/images/platform-dashboard.webp", title: "Rental Platform", sub: "For your team", cta: "Create a free workspace", icon: <Dashboard />, badge: null },
            { href: WEBSITE, kind: "shot", img: "/docs/booqora/images/website-home.webp", title: "Website", sub: "Next.js marketing site", cta: "Visit the website", icon: <Globe />, badge: null },
          ].map((d) => (
            <a key={d.title} className="dcard" href={d.href} target="_blank" rel="noopener noreferrer" aria-label={`${d.title}: ${d.cta}`}>
              <span className="dcard__top">
                <span className="dcard__icon">{d.icon}</span>
                <span>
                  <span className="dcard__title">{d.title}</span>
                  <span className="dcard__sub">{d.sub}</span>
                </span>
              </span>
              <span className={`dcard__media dcard__media--${d.kind}`}>
                <img src={d.img} alt="" loading="lazy" />
                {d.badge && <span className="dcard__badge">{d.badge}</span>}
                {d.kind === "shot" && <span className="dcard__live">Live demo</span>}
              </span>
              <span className="dcard__cta">
                {d.cta}
                <span className="dcard__go">
                  <ArrowUpRight />
                </span>
              </span>
            </a>
          ))}
        </div>

        <ol className="demo2__steps">
          <li><b>1</b><span>Create a free workspace on the Rental Platform — 14-day trial, no card.</span></li>
          <li><b>2</b><span>Sign in to the Android app with the same login.</span></li>
          <li><b>3</b><span>Book as a customer in the online store with coupon <strong>WELCOME10</strong>.</span></li>
        </ol>
        <p className="demo2__note">Payments run in test mode — no real money is charged. Demo workspace logins with sample data are shared on request.</p>
      </section>

      {/* Feature sections */}
      {sections.map((s) => (
        <section key={s.id} id={s.id} className="section container scroll-mt-24" aria-labelledby={`bq-${s.id}-title`}>
          <p className="section__eyebrow">{s.eyebrow}</p>
          <h2 id={`bq-${s.id}-title`} className="section__title">
            {s.title}
          </h2>
          {s.lead && <p className="section__lead">{s.lead}</p>}
          <div className="panels">
            {s.panels.map((pn) => (
              <figure key={pn.src} className="panel">
                <img src={pn.src} alt={pn.alt} loading="lazy" />
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
