/* eslint-disable @next/next/no-img-element -- panels are pre-sized WebP files served as-is, like the QwikMart page */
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
  { href: "/contact-us?product=booqora", src: "https://i.ibb.co/ymGFNJxW/get-Supports.gif", alt: "Get Support" },
  { href: "/docs/booqora", src: "https://i.ibb.co/0VCC02FB/Documents.gif", alt: "Documentation" },
  {
    href: "https://wa.me/918866993323?text=Hi%2C%20I%20have%20a%20pre-sales%20question%20about%20Booqora.",
    src: "https://i.ibb.co/gZBcGf91/Pre-Sales.gif",
    alt: "Pre-Sales Questions",
  },
  {
    href: "https://wa.me/918866993323?text=Hi%2C%20I%20would%20like%20to%20hire%20you%20for%20Booqora%20setup%20or%20customization.",
    src: "https://i.ibb.co/Hf9qJh2t/Hire-Us.gif",
    alt: "Hire Us",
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
    lead: "Bookings, inventory, payments, documents and an online booking store — on the web and in your pocket.",
    panels: [
      { src: `${IMG}/01-overview.webp`, alt: "Booqora rental platform dashboard on the web and the Android app with orders, inventory, payments, invoices, online store and reports" },
      { src: `${IMG}/02-ecosystem.webp`, alt: "Four connected products — Rental Platform, Online Store, Android App and Marketing Website — on one serverless Firebase backend" },
    ],
  },
  {
    id: "tech-stack",
    eyebrow: "Tech Stack & Workflow",
    title: "Serverless tech stack and a clear rental workflow",
    lead: "Flutter for the platform and the app, Next.js for marketing, Firebase behind it all — and how a booking travels from reservation to return.",
    panels: [
      { src: "/images/booqora/03-tech-stack.webp", alt: "Booqora tech stack: Flutter, Flutter Web, Next.js, Firebase Authentication, Firestore, Cloud Functions, Storage, Hosting, Razorpay, Stripe and PayPal" },
      { src: "/images/booqora/04-workflow.webp", alt: "Booqora order workflow: customer books, reserved, picked up, returned, invoiced and paid, reported" },
    ],
  },
  {
    id: "mobile-app",
    eyebrow: "Android App",
    title: "Your rental counter, in your pocket",
    lead: "The Flutter app has the same live data as the platform: orders, customers, invoices, inventory, reports and Bora.",
    panels: [
      { src: `${IMG}/03-mobile-app.webp`, alt: "Booqora Android app: home dashboard, orders, inventory and all modules" },
      { src: `${IMG}/04-mobile-orders.webp`, alt: "Web order, customer profile and invoice PDF in the Booqora Android app" },
      { src: `${IMG}/05-mobile-reports.webp`, alt: "Company performance, product performance, availability and customer reports in the Booqora Android app" },
      { src: `${IMG}/06-mobile-more.webp`, alt: "Product page with live stock, Ask Bora assistant, setup guide and the customer online store on mobile" },
    ],
  },
  {
    id: "platform",
    eyebrow: "Rental Platform",
    title: "Rental Platform for your team",
    lead: "A realtime, role-based web platform: dashboard, orders, calendar, inventory, customers, coupons and documents.",
    panels: [
      { src: `${IMG}/07-platform-dashboard.webp`, alt: "Booqora platform dashboard with revenue, active rentals, going out and coming back, plus the orders list" },
      { src: `${IMG}/08-platform-orders-calendar.webp`, alt: "New order with automatic rental pricing and the rental calendar timeline per product" },
      { src: `${IMG}/09-platform-catalog.webp`, alt: "Inventory with stock value, coupons and customers in the Booqora platform" },
      { src: `${IMG}/10-platform-documents.webp`, alt: "Invoice INV-0001 with tax, payment and amount due, plus the documents list" },
    ],
  },
  {
    id: "online-store",
    eyebrow: "Online Store & Payments",
    title: "Online store, payments and insights",
    lead: "Customers book and pay 24/7 on your branded store; you get reports, Bora and a guided setup.",
    panels: [
      { src: `${IMG}/11-platform-store.webp`, alt: "Booqora online store settings, app integrations and the customer booking page" },
      { src: "/images/booqora/09-payments.webp", alt: "Native Razorpay checkout, Stripe and PayPal payment links and offline payment records" },
      { src: `${IMG}/12-platform-insights.webp`, alt: "Reports, Ask Bora assistant and the setup guide in the Booqora platform" },
    ],
  },
  {
    id: "requirements",
    eyebrow: "Requirements",
    title: "What you need — and what you get",
    panels: [
      { src: "/images/booqora/15-requirements.webp", alt: "Requirements: Firebase Blaze plan, Flutter SDK, Node.js 22 and Firebase CLI, payment gateway, SMTP mailbox, Google Play Console" },
      { src: "/images/booqora/16-what-you-get.webp", alt: "Everything included: rental platform, online store, Android app, marketing website, Cloud Functions, security rules, docs and updates" },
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

const Phone = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="6" y="2" width="12" height="20" rx="2.5" />
    <path d="M11 18h2" />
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
      <nav id="support" className="quick-links container scroll-mt-24" aria-label="Quick links">
        {quickLinks.map((q) => (
          <a key={q.alt} className="quick-links__item" href={q.href} {...external(q.href)}>
            <img src={q.src} alt={q.alt} width={293} height={234} />
          </a>
        ))}
      </nav>

      {/* Try the demo */}
      <section className="demo container" aria-labelledby="bq-demo-title">
        <div className="live-demo">
          <div className="live-demo__head">
            <p className="live-demo__eyebrow">Try it before you buy</p>
            <h2 className="live-demo__title" id="bq-demo-title">
              See Booqora running in a <span>live demo</span>
            </h2>
            <p className="live-demo__lead">Install the Android app, book as a customer in the online store, or open the platform and the website in your browser.</p>
          </div>

          <div className="scan-card">
            <h3 className="scan-card__title">Scan to try it on your phone</h3>
            <p className="scan-card__lead">Point your phone camera at a code.</p>

            <div className="scan-layout">
              <div className="scan-grid">
                <span />
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <Phone />
                  </span>
                  Android App
                </span>
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <StoreIcon size={14} />
                  </span>
                  Online Store
                </span>

                <span className="scan-grid__platform">
                  <span className="scan-grid__platform-name">
                    <AndroidIcon size={16} />
                    Android
                  </span>
                  <a href={PLAY} target="_blank" rel="noopener noreferrer">
                    Google Play
                  </a>
                  <span className="scan-grid__platform-name" style={{ marginTop: 8 }}>
                    <StoreIcon size={16} className="store" />
                    Web
                  </span>
                  <a href={STORE} target="_blank" rel="noopener noreferrer">
                    Book online
                  </a>
                </span>
                <a className="qr" href={PLAY} target="_blank" rel="noopener noreferrer" aria-label="Booqora Android app on Google Play - scan QR code">
                  <span className="qr__crop">
                    <img src={`${IMG}/qr-android.png`} alt="Booqora Android app QR code" loading="lazy" />
                  </span>
                  <span className="qr__badge">
                    <AndroidIcon />
                  </span>
                </a>
                <a className="qr" href={STORE} target="_blank" rel="noopener noreferrer" aria-label="Booqora demo online store - scan QR code">
                  <span className="qr__crop">
                    <img src={`${IMG}/qr-store.png`} alt="Booqora online store QR code" loading="lazy" />
                  </span>
                  <span className="qr__badge">
                    <StoreIcon />
                  </span>
                </a>
              </div>

              {/* Rental Platform + Website live demos */}
              <div className="web-grid">
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <Dashboard />
                  </span>
                  Rental Platform
                </span>
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <Globe />
                  </span>
                  Website
                </span>

                {[
                  { href: PLATFORM, img: "/docs/booqora/images/platform-dashboard.webp", meta: "Create a free workspace", label: "Rental Platform" },
                  { href: WEBSITE, img: "/docs/booqora/images/website-home.webp", meta: "See the marketing site", label: "Website" },
                ].map((w) => (
                  <a key={w.href} className="web-card" href={w.href} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${w.label} live demo`}>
                    <span className="web-card__thumb">
                      <img src={w.img} alt="" loading="lazy" />
                      <span className="web-card__pill">Live demo</span>
                    </span>
                    <span className="web-card__body">
                      <span className="web-card__meta">{w.meta}</span>
                      <span className="web-card__go">
                        <ArrowUpRight />
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
            <div className="scan-spacer" />
          </div>
        </div>

        <p className="note">
          Open the Rental Platform and create your own workspace — it starts a 14-day trial, no card needed — then try the Android app with
          the same login. Book as a customer in the demo online store (try coupon WELCOME10). Payments run in test mode. Demo workspace logins
          with sample data are shared on request, and you can run the complete platform on your own Firebase project with the steps in the
          documentation.
        </p>

        <figure className="demo__credentials">
          <img
            src={`${IMG}/00-demo-access.webp`}
            alt="Booqora live demo access: Rental Platform, customer Online Store, Marketing Website and Android app on Google Play, with QR codes"
            loading="lazy"
          />
        </figure>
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
