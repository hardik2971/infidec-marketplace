/* eslint-disable @next/next/no-img-element -- images are hosted on i.ibb.co and served as-is, like the source HTML */
import Link from "next/link";
import "./qwikmart-details.css";

/**
 * QwikMart product page description, converted from qwikmart-html.html.
 * Replaces the generic overview / demo / showcase sections on /products/qwikmart-…
 * Anchors used by the page tabs: #overview, #features, #support.
 */

const AndroidIcon = ({ size }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.87 3.23a11.4 11.4 0 0 0-9.82 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

const ArrowUpRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

const quickLinks = [
  { href: "/contact-us", src: "https://i.ibb.co/ymGFNJxW/get-Supports.gif", alt: "Get Support" },
  { href: "/docs/qwikmart", src: "https://i.ibb.co/0VCC02FB/Documents.gif", alt: "Documentation" },
  {
    href: "https://wa.me/918866993323?text=Hi%2C%20I%20have%20a%20pre-sales%20question%20about%20QwikMart.",
    src: "https://i.ibb.co/gZBcGf91/Pre-Sales.gif",
    alt: "Pre-Sales Questions",
  },
  {
    href: "https://wa.me/918866993323?text=Hi%2C%20I%20would%20like%20to%20hire%20you%20for%20QwikMart%20setup%20or%20customization.",
    src: "https://i.ibb.co/Hf9qJh2t/Hire-Us.gif",
    alt: "Hire Us",
  },
];

const whyChoose: [string, string][] = [
  ["Two ways to sell, one app:", "Quick and eCommerce modes, each with its own categories, home screen layout and delivery rules."],
  ["Delivery zones on a map:", "draw each zone, attach stores, and set delivery charges, delivery time, peak-hour surge pricing and extra zone charges."],
  ["Multi-store from day one:", "every store gets its own login, stock, store-specific prices, commission rate and staff with role-based permissions."],
  ["Automatic rider assignment:", "new orders can be assigned to the nearest online rider automatically, or assigned by hand from the order screen."],
  ["Live tracking with a secure hand-over:", "customers watch the rider on the map, and every delivery is confirmed with a one-time delivery code."],
  ["Design without code:", "a drag-and-drop Home Builder for each zone, mode and category tab, with a live phone preview and draft/publish workflow."],
  ["Pay your way:", "Cash on Delivery, an in-app Wallet and 8 online gateways (Razorpay, Stripe, PayPal, Cashfree, PhonePe, Paystack, PayTabs and Midtrans)."],
  ["Server-side and secure:", "prices, coupons, wallet, refunds, stock and order status are calculated in Cloud Functions behind strict Firestore security rules. Payment keys never ship inside the apps."],
  ["Serverless scaling:", "you pay Google only for what you use, and there's no server to maintain."],
  ["Clear documentation:", "a step-by-step User Guide (PDF + HTML) written for non-technical owners, plus a helper that creates your first Super Admin account."],
];

type Panel = { src: string; alt: string };
type Section = { id: string; eyebrow: string; title: string; lead?: string; panels: Panel[] };

const sections: Section[] = [
  {
    id: "features",
    eyebrow: "Platform",
    title: "Quick commerce & eCommerce — one platform",
    lead: "One catalogue, one checkout and one admin panel power 10-minute delivery and a full online store.",
    panels: [
      { src: "https://i.ibb.co/rfpQzCsq/preview-2.png", alt: "Why run two systems when QwikMart does both? Save cost, one platform, scale faster, better experience" },
      { src: "https://i.ibb.co/1tFCDpHj/preview-3.png", alt: "One ecosystem, six apps and panels: website, customer app, admin, store and rider panels, delivery boy app" },
    ],
  },
  {
    id: "tech-stack",
    eyebrow: "Tech Stack & Workflow",
    title: "Serverless tech stack and realtime order workflow",
    lead: "Flutter apps, Next.js web and a Firebase backend — and how an order flows from tap to doorstep.",
    panels: [
      { src: "https://i.ibb.co/0yW5155n/preview-4.png", alt: "Modern serverless tech stack: Flutter, Next.js, Firebase, payment gateways, integrations and security" },
      { src: "https://i.ibb.co/KpPnqWkj/preview-5.png", alt: "How an order flows: customer orders, store packs, rider assigned, live tracking, OTP delivery" },
    ],
  },
  {
    id: "customer-app",
    eyebrow: "Customer App & Website",
    title: "Customer App & Website",
    lead: "A fast shopping experience on Android and the web — sharing one cart, wallet and order history.",
    panels: [
      { src: "https://i.ibb.co/SwtnfXZ4/preview-6.png", alt: "Quick commerce and eCommerce in one tap on the website and app" },
      { src: "https://i.ibb.co/JRxryZnd/preview-7.png", alt: "Product search in the customer app" },
      { src: "https://i.ibb.co/RG3ZmXFK/preview-9.png", alt: "Live order tracking with the rider on the map" },
      { src: "https://i.ibb.co/mr47bpkG/preview-8.png", alt: "Secure delivery with a 6-digit OTP" },
      { src: "https://i.ibb.co/99yVMKZD/preview-10.png", alt: "Wallet, cashback and Refer & Earn" },
    ],
  },
  {
    id: "delivery-boy",
    eyebrow: "Delivery Boy App",
    title: "Delivery Boy App & Panel",
    lead: "Riders register, go online and follow a guided pickup-to-delivery workflow with earnings and COD cash tracking.",
    panels: [
      { src: "https://i.ibb.co/vxzjMh7x/preview-11.png", alt: "Delivery Boy App: register, go online, deliver" },
      { src: "https://i.ibb.co/kgcsY8ZF/preview-12.png", alt: "Earnings, COD cash and withdrawals for riders" },
    ],
  },
  {
    id: "admin-panel",
    eyebrow: "Admin & Store Panel",
    title: "Admin Panel & Store Panel",
    lead: "Run the whole business from one realtime, role-based panel — and give every store its own.",
    panels: [
      { src: "https://i.ibb.co/ksp3vq2x/preview-13.png", alt: "Live dashboard and business analytics" },
      { src: "https://i.ibb.co/4wK2LCv6/preview-14.png", alt: "Unified order management with rider assignment, live map and invoice PDF" },
      { src: "https://i.ibb.co/BHrTfVGV/preview-15.png", alt: "Delivery zones and flexible pricing drawn on the map" },
      { src: "https://i.ibb.co/v6q5VC2n/preview-16.png", alt: "Home screen builder per zone" },
      { src: "https://i.ibb.co/WvB87g54/preview-17.png", alt: "Catalogue management: categories, products, brands and stock" },
      { src: "https://i.ibb.co/fV8pTwYp/preview-19.png", alt: "Role-based access for admin and store staff" },
      { src: "https://i.ibb.co/R4Dw48y1/preview-20.png", alt: "Configure everything from System Settings" },
    ],
  },
  {
    id: "requirements",
    eyebrow: "Requirements",
    title: "Built to scale — and what you need to launch",
    panels: [
      { src: "https://i.ibb.co/9kTcGJ8F/preview-23.png", alt: "Built to scale: multi-store, multi-country, multi-language with RTL" },
      { src: "https://i.ibb.co/G31Qt89c/preview-21.png", alt: "What you need to launch: Firebase, Flutter, Play Console, payment gateway, SMTP and SMS, maps" },
      { src: "https://i.ibb.co/Hfty9dj3/preview-22.png", alt: "Everything you get in the package: apps, website, panels, Firebase backend, docs and updates" },
    ],
  },
];

/** Live demo logins (same values as the credentials image below them). */
const demoLogins = [
  { panel: "Super Admin", url: "https://qwikmart-admin.web.app/admin/login", path: "/admin/login", email: "admin@gmail.com", password: "123456" },
  { panel: "Store Panel", url: "https://qwikmart-admin.web.app/store/login", path: "/store/login", email: "mumbai@store.com", password: "Mumbai@1" },
  { panel: "Delivery Boy Panel & App", url: "https://qwikmart-admin.web.app/delivery/login", path: "/delivery/login", email: "alex@gmail.com", password: "Alex@1234" },
  { panel: "Customer Website & App", url: "https://qwikmart-infidec.web.app", path: "Login screen", email: "customer@gmail.com", password: "123456" },
];

/** Technical requirements (Envato: stated in the item description). */
const techRequirements: [string, string][] = [
  ["Flutter:", "3.41 or newer, stable channel (Dart >=3.11.1 <4.0.0)."],
  ["Node.js:", "22 LTS — for the Next.js website, the Next.js Admin Panel and the Cloud Functions."],
  ["Android:", "compileSdk / targetSdk 36, minSdk 24 (Android 7.0+); Java 21 and Android Studio to build."],
  ["Firebase:", "a project on the Blaze (pay-as-you-go) plan — Cloud Functions, Firestore, Authentication, Storage, Hosting and Cloud Messaging."],
  ["Accounts:", "Google Play Console to publish the apps; optional payment gateway, SMTP, SMS gateway and Gemini API key."],
];

const external = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

export function QwikmartDetails() {
  return (
    <div className="qm-details">
      {/* Quick links (Support / Documentation / Pre-Sales / Hire Us) */}

      {/* Intro / product overview */}
      <section
        id="overview"
        className="intro container scroll-mt-24"
        aria-labelledby="qm-intro-title"
      >
        <div className="intro__card">
          <h2 id="qm-intro-title" className="intro__title">
            QwikMart | Quick Commerce and Grocery Delivery App With Flutter,
            Next.js, Firebase and Admin Panel
          </h2>
          <div className="platform-notice" role="note">
            <p>
              <strong>Please note:</strong> the Customer App and the Delivery
              Partner App are provided for <strong>Android only</strong>. iOS is
              not set up in this package. The website and the web panels work in
              any modern browser.
            </p>
            <p>
              Third-party services (Google Maps, SMS and payment gateways, etc.)
              involve additional costs not covered by the purchase price.
            </p>
          </div>
          <p>
            <strong>QwikMart</strong> is a ready-to-launch platform for grocery
            and everyday-essentials delivery, with full source code. One
            purchase includes a <strong>customer app</strong> and a{" "}
            <strong>delivery partner app</strong> built in Flutter for Android, a{" "}
            <strong>customer website</strong> built in Next.js, and one web
            dashboard with three panels: <strong>Super Admin</strong>,{" "}
            <strong>Store</strong> and <strong>Delivery Partner</strong>.
            Everything runs on <strong>Google Firebase</strong>, so there is no
            PHP, no SQL database, no cron job and no VPS to rent, patch or scale.
          </p>
          <p>
            Customers choose between <strong>Quick</strong> delivery, in minutes
            from the nearest store, and <strong>eCommerce</strong> delivery, a
            wider catalogue shipped in 1–4 days. Both live in the same app,
            behind one switch. QwikMart suits hyperlocal grocery startups,
            supermarket chains, pharmacies, bakeries and any retailer with
            several stores or dark stores.
          </p>

          <h3 className="intro__subtitle">Why businesses choose QwikMart</h3>
          <ul className="intro__list">
            {whyChoose.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong> {text}
              </li>
            ))}
          </ul>

          <h3 className="intro__subtitle">Technical requirements</h3>
          <ul className="intro__list">
            {techRequirements.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong> {text}
              </li>
            ))}
          </ul>

          <h3 className="intro__subtitle">AI disclosure</h3>
          <p>
            AI coding assistants were used to help write and refactor parts of
            the source code and documentation. All code was reviewed, tested and
            integrated by the author.
          </p>
        </div>
      </section>
      <nav
        id="support"
        className="quick-links container scroll-mt-24"
        aria-label="Quick links"
      >
        {quickLinks.map((q) => (
          <a
            key={q.alt}
            className="quick-links__item"
            href={q.href}
            {...external(q.href)}
          >
            <img src={q.src} alt={q.alt} width={293} height={234} />
          </a>
        ))}
      </nav>

      {/* Try the demo apps */}
      <section className="demo container" aria-labelledby="qm-demo-title">
        <div className="live-demo">
          <div className="live-demo__head">
            <p className="live-demo__eyebrow">Try it before you buy</p>
            <h2 className="live-demo__title" id="qm-demo-title">
              See everything running in a <span>live demo</span>
            </h2>
            <p className="live-demo__lead">
              Install the demo apps on your phone, or open the website and the
              panels in your browser.
            </p>
          </div>

          <div className="scan-card">
            <h3 className="scan-card__title">Scan to try the apps</h3>
            <p className="scan-card__lead">
              Point your phone camera at a code to install the demo.
            </p>

            <div className="scan-layout">
              <div className="scan-grid">
                <span />
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <path d="M3 6h18" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                  </span>
                  Customer App
                </span>
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="5.5" cy="17.5" r="3" />
                      <circle cx="18.5" cy="17.5" r="3" />
                      <path d="M15 6h2l3 11.5" />
                      <path d="M5.5 17.5 9 10h6l-3 7.5h6.5" />
                    </svg>
                  </span>
                  Delivery App
                </span>

                <span className="scan-grid__platform">
                  <span className="scan-grid__platform-name">
                    <AndroidIcon size={16} />
                    Android
                  </span>
                  <a
                    href="https://play.google.com/store/apps/details?id=com.qwikmartapp.customer"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Play Store live
                  </a>
                </span>
                <a
                  className="qr"
                  href="https://play.google.com/store/apps/details?id=com.qwikmartapp.customer"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Customer App on Google Play - scan QR code"
                >
                  <span className="qr__crop">
                    <img
                      src="https://i.ibb.co/jPDHVzKB/customer-android-card-1.png"
                      alt="Customer App QR code"
                      loading="lazy"
                    />
                  </span>
                  <span className="qr__badge">
                    <AndroidIcon />
                  </span>
                </a>
                <a
                  className="qr"
                  href="https://play.google.com/store/apps/details?id=com.qwikmartapp.delivery"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Delivery App on Google Play - scan QR code"
                >
                  <span className="qr__crop">
                    <img
                      src="https://i.ibb.co/hFTcK3bn/delivery-android-card-1.png"
                      alt="Delivery App QR code"
                      loading="lazy"
                    />
                  </span>
                  <span className="qr__badge">
                    <AndroidIcon />
                  </span>
                </a>
              </div>

              {/* Website + Admin Panel live demos */}
              <div className="web-grid">
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M3 12h18" />
                      <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
                    </svg>
                  </span>
                  Customer Website
                </span>
                <span className="scan-grid__app">
                  <span className="scan-grid__app-icon">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="7" height="9" rx="1" />
                      <rect x="14" y="3" width="7" height="5" rx="1" />
                      <rect x="14" y="12" width="7" height="9" rx="1" />
                      <rect x="3" y="16" width="7" height="5" rx="1" />
                    </svg>
                  </span>
                  Admin Panel
                </span>

                {[
                  {
                    href: "https://qwikmart-infidec.web.app/",
                    img: "https://i.ibb.co/SwtnfXZ4/preview-6.png",
                    meta: "Shop as a customer",
                    label: "Customer Website",
                  },
                  {
                    href: "https://qwikmart-admin.web.app",
                    img: "https://i.ibb.co/ksp3vq2x/preview-13.png",
                    meta: "Run the whole business",
                    label: "Admin Panel",
                  },
                ].map((w) => (
                  <a
                    key={w.href}
                    className="web-card"
                    href={w.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open the ${w.label} live demo`}
                  >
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
          Open the live website and the panels above with the logins below.
          Customers can also sign in with phone <strong>+91 9876543210</strong>{" "}
          and OTP <strong>123456</strong>. The demo is shared by everyone, so
          some actions may be limited. You can also run the complete platform on
          your own computer with the fictitious sample data included in the
          package — see{" "}
          <Link href="/docs/qwikmart/docs/admin/demo-instructions" className="note__link">
            Demo Instructions
          </Link>
          .
        </p>

        <h3 className="demo__heading">Demo credentials</h3>
        <div className="credentials">
          <table>
            <thead>
              <tr>
                <th scope="col">Panel / app</th>
                <th scope="col">Login</th>
                <th scope="col">Email</th>
                <th scope="col">Password</th>
              </tr>
            </thead>
            <tbody>
              {demoLogins.map((d) => (
                <tr key={d.panel}>
                  <th scope="row">{d.panel}</th>
                  <td>
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="note__link">
                      {d.path}
                    </a>
                  </td>
                  <td>
                    <code>{d.email}</code>
                  </td>
                  <td>
                    <code>{d.password}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <figure className="demo__credentials">
          <img
            src="https://i.ibb.co/Gv9t7QG8/preview-1.png"
            alt="Demo login credentials for Admin Panel, Store Panel, Delivery Boy Panel, Customer Website, Customer App and Delivery Boy App"
            loading="lazy"
          />
        </figure>
      </section>

      {/* Feature sections */}
      {sections.map((s) => (
        <section
          key={s.id}
          id={s.id}
          className="section container scroll-mt-24"
          aria-labelledby={`qm-${s.id}-title`}
        >
          <p className="section__eyebrow">{s.eyebrow}</p>
          <h2 id={`qm-${s.id}-title`} className="section__title">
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
