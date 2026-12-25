/**
 * Evento — event discovery, ticketing & professional networking platform (Flutter + Firebase).
 * Product card data + product-page content. Documentation: /docs/evento
 */
import type { Product } from "./products";
import type { ProductContent } from "./product-content";

export const EVENTO_SLUG = "evento-event-ticketing-networking-app";

export const eventoProduct: Product = {
  slug: EVENTO_SLUG,
  name: "Evento",
  title: "Evento - Event Discovery, Ticketing & Networking App with Flutter, Firebase & Admin Panel",
  type: "app",
  category: "business-service",
  featured: true,
  isNew: true,
  upcoming: true,
  price: 1799,
  oldPrice: 8299,
  theme: { from: "#1E1A2E", to: "#7B5CFA", ink: "light" },
  icon: "calendar",
  tagline: "Event Discovery, Ticketing & Networking App",
  chips: ["Mobile App", "Web App", "Admin Panel", "QR Tickets", "AI Matching", "Firebase"],
  summary:
    "Launch your own event platform: attendees discover events, buy QR tickets and network with AI matching and chats, hosts create events with AI, sell ticket tiers and check guests in, and your team runs everything from a role-based Admin Panel — on a serverless Firebase backend.",
  version: "1.0.1",
  releaseDate: "06-12-2026",
  lastUpdate: "06-12-2026",
  platform: "Flutter 3.41",
  techStack: ["Flutter", "Dart", "Riverpod", "Firebase", "Cloud Functions (Node 22)", "Cloud Firestore"],
  integrations: [
    "Stripe Checkout",
    "PayPal",
    "Razorpay (UPI & Cards)",
    "SMTP Email (Nodemailer)",
    "Google Gemini (optional AI)",
    "Google, Apple & Phone Sign-in",
    "OpenStreetMap",
  ],
  image: "/images/evento-banner-v12-923x470.webp",
  bannerArt: true,
};

/** Product-page image (public/images/evento/details, 1170 px wide at 2x). Same images as EventoDetails. */
const sc = (name: string, height: number, alt: string) => ({ src: `/images/evento/details/${name}.webp`, alt, width: 1170, height });

export const eventoContent: ProductContent = {
  docsUrl: "/docs/evento",
  changelogUrl: "/docs/evento/docs/changelog",

  overview: [
    "Evento is a complete event discovery, ticketing and professional networking platform. Attendees find events near them, RSVP or buy tickets, keep a QR ticket on their phone, connect with the people they meet, get AI-matched with others at the same event and chat in direct, group and event chats.",
    "Hosts create events by hand or with AI, sell paid ticket tiers with promo codes, approve guests for private events, check people in by QR code, send email and SMS campaigns and sell their own subscription plans. Your operations team runs the platform from a separate Admin Panel with 19 modules, four staff roles and a full audit log.",
    "Everything runs on one Firebase project you own: Cloud Functions own money, tickets and counters, payments go through Stripe, PayPal or Razorpay hosted pages, and emails are sent over your own SMTP account. The same Flutter code builds the app for Android, iOS and the Web.",
  ],

  demos: [
    { label: "Evento App", sub: "Web Demo" },
    { label: "Admin Panel", sub: "Web Demo" },
  ],
  demoLinks: [
    { label: "Evento App Demo", href: "https://evento-infidec.web.app" },
    { label: "Admin Panel Demo", href: "https://evento-infidec-admin.web.app" },
  ],
  demoNote:
    "Both sign-in screens show a “Try a demo account” panel that fills in the form for you. Payments run in test mode (Stripe test card 4242 4242 4242 4242), so no money is charged. The demo is shared by all visitors, so please do not enter real personal data.",
  credentials: [
    { panel: "Evento App (host)", email: "ava.host@example.com", password: "Evento@2026" },
    { panel: "Evento App (attendee)", email: "leo.demo@example.com", password: "Evento@2026" },
    { panel: "Admin Panel (super admin)", email: "admin.ops@example.com", password: "Evento@2026" },
  ],

  showcase: [
    {
      id: "features",
      label: "Platform",
      title: "Discover events, sell tickets, meet the right people",
      intro: "An attendee and host app, an Admin Panel and a Firebase backend.",
      images: [
        sc("01-hero", 1479, "Evento app and Admin Panel: discover events, QR tickets, create with AI, AI matching, messages"),
        sc("02-made-for", 1011, "Made for tech meetups, conferences, workshops, nightlife, private dinners, fundraisers, communities and virtual events"),
        sc("03-ecosystem", 1459, "Evento app, Admin Panel and Firebase backend with Cloud Functions, Firestore, Auth, Storage and Hosting"),
      ],
    },
    {
      id: "mobile-app",
      label: "Mobile App",
      title: "One Flutter app for attendees and hosts",
      intro: "Android, iOS and the Web from the same code.",
      images: [
        sc("04-attendee-journey", 967, "Attendee journey: discover, choose, book, QR ticket and AI matching"),
        sc("05-host-journey", 967, "Host journey: create with AI, add tickets, sell, check in and recap"),
        sc("06-discover", 920, "Home with your next event, Near Me map and search with Ask AI"),
        sc("07-event-pages", 920, "Event pages with paid tiers, free RSVPs, private events and fundraisers"),
        sc("08-tickets-payments", 1142, "Checkout with Stripe, PayPal or Razorpay, QR tickets and automatic refunds"),
        sc("09-networking", 1374, "AI matching, AI intros, connections, Network Syncs and QR business cards"),
        sc("10-messages-community", 930, "Direct, group and event chats, community feed and notifications"),
        sc("11-host-tools", 1241, "Manage Event: guest list, promo codes, campaigns, co-hosts and requests"),
        sc("12-monetize", 1409, "Ticket platform fee, attendee and host plans, credit packs, host subscriptions and fundraisers"),
        sc("13-profile-orgs", 920, "Profiles with achievements and insights, and organization accounts"),
        sc("14-all-app-screens", 2232, "All Evento mobile app screens"),
      ],
    },
    {
      id: "admin",
      label: "Admin Panel",
      title: "Run the whole platform from one console",
      intro: "19 modules, four staff roles and a full audit log.",
      images: [
        sc("15-admin-dashboard", 1237, "Admin Panel dashboard with GMV, revenue, orders, tickets, check-ins and refunds"),
        sc("16-admin-operations", 1280, "Users, events, orders and tickets in the Admin Panel"),
        sc("17-admin-business", 1014, "Hosts, organizations, plans, campaigns, promo codes and broadcasts"),
        sc("18-admin-trust", 1280, "Community moderation, reports, team roles and the audit log"),
        sc("19-emails", 1261, "Booking, receipt, welcome, refund and donation emails"),
      ],
    },
    {
      id: "requirements",
      label: "Tech Stack & Requirements",
      title: "Built on Flutter and Firebase",
      images: [
        sc("20-tech-stack", 849, "Evento tech stack: Flutter, Dart, Firebase, Node.js, Stripe, PayPal, Razorpay, Google Gemini, OpenStreetMap and SMTP"),
        sc("21-what-you-get", 839, "Everything included in the Evento package and what you need to go live"),
      ],
    },
  ],

  why: [
    { title: "Events, Tickets & Networking", text: "Discovery, QR ticketing and AI-powered networking in one app instead of three tools." },
    { title: "Create Events With AI", text: "Hosts type one line and get a full event draft with title, description, tickets and schedule." },
    { title: "Real Payments Built In", text: "Stripe, PayPal and Razorpay hosted checkout with server-side pricing, webhooks and refunds." },
    { title: "Every Event Format", text: "Paid tiers, free RSVPs, private events with approval, multi-day agendas, recurring, virtual and fundraisers." },
    { title: "Serverless Firebase Backend", text: "No server to maintain: Cloud Functions, Firestore, Auth, Storage and Hosting on your own project." },
    { title: "Admin Panel With Audit Log", text: "19 modules, four staff roles and a before/after record of every staff change." },
  ],

  problems: [
    { problem: "Attendees can't find events worth going to", solution: "A personal Home, city pages, a Near Me map and search with Ask AI." },
    { problem: "Selling tickets needs a separate tool", solution: "Ticket tiers, promo codes, hosted checkout and QR tickets built in." },
    { problem: "Queues and paper lists at the door", solution: "QR check-in from the host's phone with live attendance." },
    { problem: "People leave without meeting anyone", solution: "AI matching, AI intros, QR business cards and Network Syncs." },
    { problem: "The community fades after the event", solution: "Chats, a community feed, organizations and host subscription plans." },
    { problem: "No way to run and moderate the platform", solution: "An Admin Panel with roles, moderation, broadcasts and an audit log." },
  ],

  ecosystem: [
    { title: "Evento App (Flutter)", text: "Attendee and host app for Android, iOS and the Web" },
    { title: "Admin Panel (Flutter Web)", text: "19 modules, four staff roles, broadcasts and audit log" },
    { title: "Cloud Functions (Node 22)", text: "72 app callables, 43 admin callables, triggers and a scheduler" },
    { title: "Cloud Firestore & Storage", text: "Data, security rules, indexes and media" },
    { title: "Payments & Email", text: "Stripe • PayPal • Razorpay • SMTP" },
    { title: "Tools & Demo Data", text: "Seed, end-to-end tests, data repair and deploy scripts" },
  ],

  requirements: [
    { title: "Built In:", text: "Flutter 3.41 (Dart 3.11), Riverpod, go_router, Firebase Cloud Functions (Node 22)" },
    { title: "Server Required:", text: "No server: a Firebase project on the Blaze (pay-as-you-go) plan runs the backend and hosts the web app and Admin Panel" },
    {
      title: "Third-Party Accounts Required:",
      text: "Firebase (Blaze plan), a payment gateway (Stripe, PayPal or Razorpay) and an SMTP mailbox. Optional: Google Gemini API key, Google Play Console and Apple Developer.",
    },
  ],

  youGet: [
    "Evento App Source (Flutter — Android, iOS & Web)",
    "Admin Panel Source (Flutter Web)",
    "Firebase Backend: Cloud Functions, Rules & Indexes",
    "Stripe, PayPal & Razorpay Payment Integration",
    "SMTP Email Templates & Campaigns",
    "Demo Data, Test & Admin Scripts",
    "Dusk Design System, Logo & Illustrations",
    "Complete Online Documentation",
    "Lifetime Product Updates",
  ],

  revenue: [
    { title: "Ticket Platform Fee", text: "Earn a fee on every paid ticket, lower for paying members." },
    { title: "Attendee Plans", text: "Sell Evento Member and Founder Pass plans with unlimited connections and more swipes." },
    { title: "Host Plans", text: "Growth and Enterprise plans unlock paid tickets, recurring events and campaigns." },
    { title: "Credit Packs", text: "Sell AI intro credits, extra swipes and bulk SMS or email credits." },
    { title: "Host Subscriptions", text: "Hosts sell their own membership plans to their community through your platform." },
    { title: "Fundraisers", text: "Collect donations for causes through the same secure checkout." },
  ],

  faqs: [
    {
      q: "What do I get when I buy Evento?",
      a: "The complete source code of the Evento app (Flutter for Android, iOS and the Web), the Admin Panel (Flutter Web) and the Firebase backend (Cloud Functions, Firestore rules and indexes, Storage rules), plus Node.js tools for demo data, tests and data repair, the design assets, online documentation and lifetime updates.",
    },
    {
      q: "Do I need my own server?",
      a: "No. Evento runs entirely on a Firebase project you own on the Blaze (pay-as-you-go) plan: Cloud Functions, Firestore, Authentication, Storage and two Hosting sites for the web app and the Admin Panel.",
    },
    {
      q: "Which payment gateways are supported?",
      a: "Stripe Checkout, PayPal and Razorpay (UPI and cards) through hosted payment pages. The server prices every order, verifies the payment by webhook and refunds cancellations to the original payment method. Test mode also offers a simulated demo card.",
    },
    {
      q: "Do the AI features need an API key?",
      a: "No. Create with AI, descriptions, intros and Ask AI work with a built-in template generator out of the box. Add your own Google Gemini API key to switch them to real AI.",
    },
    {
      q: "Can I use Evento for paid and free events?",
      a: "Yes. Hosts can sell paid ticket tiers with promo codes or offer free RSVPs, and can run private events with approval, multi-day events with an agenda, recurring, virtual and fundraising events.",
    },
    {
      q: "What can the Admin Panel do?",
      a: "It has 19 modules — from the dashboard, users, events, orders and tickets to hosts, organizations, plans, campaigns, promo codes, moderation, broadcasts, settings and the audit log — with four staff roles: support, moderator, admin and super admin.",
    },
    {
      q: "Can I rebrand the app and publish it to the stores?",
      a: "Yes. The documentation shows how to change the package name, app name, logo and colours, sign the Android release and publish to Google Play and the App Store. Publishing to the App Store needs a Mac and an Apple Developer account.",
    },
  ],
};
