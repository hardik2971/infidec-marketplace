/**
 * OmniConnect — WhatsApp Business automation, team inbox, campaigns, chatbots & commerce SaaS (Laravel + Next.js).
 * Product card data + product-page content. Documentation: /docs/omniconnect
 */
import type { Product } from "./products";
import type { ProductContent } from "./product-content";

export const OMNICONNECT_SLUG = "omniconnect-whatsapp-business-automation-saas";

export const omniconnectProduct: Product = {
  slug: OMNICONNECT_SLUG,
  name: "OmniConnect",
  title: "OmniConnect - WhatsApp Business Automation SaaS: Team Inbox, Campaigns, Chatbots, AI & Commerce (Laravel + Next.js)",
  type: "app",
  category: "business-service",
  featured: true,
  isNew: true,
  price: 1999,
  oldPrice: 8999,
  theme: { from: "#052B26", to: "#10A37F", ink: "light" },
  icon: "megaphone",
  tagline: "WhatsApp Business Automation SaaS",
  chips: ["Customer Platform", "Marketing Website", "Laravel API", "Team Inbox", "Chatbot Builder", "REST API"],
  summary:
    "Launch your own WhatsApp Business platform: a shared team inbox, broadcast campaigns with approved templates, a visual chatbot builder, automation rules, drips, WhatsApp Flows, browser calling, an AI assistant, in-chat commerce and payments, HubSpot, Google Sheets and Shopify connectors, analytics and subscription billing — multi-tenant and ready to sell as SaaS.",
  version: "1.0.0",
  releaseDate: "08-12-2026",
  lastUpdate: "24-12-2026",
  platform: "PHP 8.2+ & Node.js 22",
  techStack: ["Laravel 12", "MySQL 8", "Laravel Reverb", "Next.js 16", "React 19", "Tailwind CSS 4"],
  integrations: [
    "WhatsApp Cloud API & Embedded Signup",
    "WhatsApp Business Calling (WebRTC)",
    "Instagram, Messenger, Telegram, SMS, E-mail & Website Chat",
    "Twilio & Exotel Calls and SMS, Voice Bots",
    "Meta Ads, Social Posts & Comment to DM",
    "Gemini, OpenAI & Claude AI",
    "Razorpay & Creem Payments",
    "Shopify, WooCommerce, HubSpot, Salesforce, Zoho & Google",
    "Scoped REST API & Outgoing Webhooks",
    "SMTP, Web Push, FCM & APNs",
  ],
  image: "/images/omniconnect-banner-v2-923x470.png",
  bannerArt: true,
};

/** Product-page image (public/images/omniconnect/details, 2340 px wide, shown at 1170 px). */
const sc = (name: string, height: number, alt: string) => ({ src: `/images/omniconnect/details/${name}.webp`, alt, width: 1170, height });

export const omniconnectContent: ProductContent = {
  docsUrl: "/docs/omniconnect",
  changelogUrl: "/docs/omniconnect/docs/changelog",

  overview: [
    "OmniConnect is a complete multi-tenant SaaS for running WhatsApp Business at scale. Teams answer every customer from one shared inbox, send approved broadcast campaigns, automate replies with a no-code chatbot builder and rules, take calls in the browser and sell inside the chat — while you run it as your own branded platform and charge monthly or annual subscriptions.",
    "The package includes the Customer Platform (Next.js) with the team inbox, contacts and segments, message templates, campaigns, chatbots, automation rules, drips and sequences, WhatsApp Flows, groups, calling, AI assistant and knowledge base, commerce, connectors, analytics, billing and settings; a Marketing Website (Next.js) with pricing, feature, solution and integration pages and lead forms; and a Laravel 12 API with queues, a scheduler, Reverb websockets, a scoped public REST API and signed outgoing webhooks.",
    "Workspaces connect their own WhatsApp number through Meta Embedded Signup. AI features run on Google Gemini, OpenAI or Claude. Payment links and QR codes use each workspace's Razorpay or Creem account, and Shopify, HubSpot and Google Sheets connectors keep orders and contacts in sync. Ten granular roles, teams, two-factor sign-in, plan limits and a 14-day trial are built in.",
  ],

  demos: [
    { label: "Website", sub: "Web Demo" },
    { label: "Customer Platform", sub: "Web Demo" },
  ],
  demoLinks: [
    { label: "Website Demo", href: "https://omniconnect-infidec.web.app/" },
    { label: "Customer Platform Demo", href: "https://omniconnect-infidec-platform.web.app/signin" },
  ],
  demoNote:
    "Sign in to the Customer Platform with the demo login, or click the demo access card on the sign-in page. The demo workspace has no WhatsApp number connected, so messages are not sent, but every module can be explored.",
  credentials: [{ panel: "Customer Platform (owner)", email: "demo@omniconnect.app", password: "Demo@12345" }],

  showcase: [
    {
      id: "features",
      label: "Platform",
      title: "One platform for every WhatsApp conversation",
      intro: "Inbox, campaigns, automation, AI and commerce on one live backend.",
      images: [
        sc("01-hero", 1221, "OmniConnect customer platform with the team inbox, dashboard, campaigns, chatbots, AI assistant and commerce"),
        sc("02-use-cases", 876, "Made for D2C and e-commerce, real estate, education, healthcare, travel, financial services, local services and agencies"),
        sc("03-ecosystem", 1685, "Customer Platform, Marketing Website, Laravel API with Reverb and the WhatsApp Cloud API with AI, payments and connectors"),
        sc("04-how-it-works", 1078, "From capturing a lead to engaging, automating, selling and measuring on WhatsApp"),
      ],
    },
    {
      id: "platform",
      label: "Customer Platform",
      title: "Everything a WhatsApp team needs",
      intro: "Every module from the live product, shown with demo data.",
      images: [
        sc("05-team-inbox", 1319, "Team inbox with assignment, tags, notes, canned responses, AI reply suggestions and the 24-hour window"),
        sc("06-campaigns-templates", 1319, "Message templates with live preview and broadcast campaigns with delivery and read stats"),
        sc("07-chatbot-builder", 1300, "Visual no-code chatbot builder with templates, AI flow generation and human handover"),
        sc("08-automation-ai", 1300, "Automation rules, drips and sequences, WhatsApp Flows and the AI knowledge base"),
        sc("09-commerce-payments", 1256, "Catalog, orders, checkout, payment links and QR codes with Razorpay or Creem, and Shopify cart recovery"),
        sc("10-connectors-api", 1235, "HubSpot, Google Sheets and Shopify connectors, scoped API tokens and signed outgoing webhooks"),
        sc("11-analytics", 1236, "Inbox, operator and WhatsApp calls analytics with scheduled e-mail reports"),
        sc("12-settings-billing", 1235, "WhatsApp channel, team and roles, two-factor security, plans, usage and billing"),
        sc("13-website", 1236, "OmniConnect marketing website with pricing, features, integrations and book-a-demo pages"),
        sc("14-all-platform-screens", 2559, "All OmniConnect customer platform screens"),
      ],
    },
    {
      id: "requirements",
      label: "Tech Stack & Requirements",
      title: "Modern, typed and self-hosted",
      images: [
        sc("15-tech-stack", 1238, "OmniConnect tech stack: Laravel 12, PHP, MySQL 8, Reverb, Sanctum, Next.js 16, React 19, Tailwind CSS 4, WhatsApp Cloud API, Gemini, OpenAI, Claude, Razorpay, Creem, Shopify, HubSpot and Google"),
        sc("16-what-you-get", 768, "Everything included in the OmniConnect package and what you need to launch"),
      ],
    },
  ],

  why: [
    { title: "One Shared WhatsApp Inbox", text: "Assignment, teams, tags, notes, canned responses and realtime updates so no customer waits." },
    { title: "Campaigns That Convert", text: "Approved templates, segments, scheduling and per-recipient delivery and read reports." },
    { title: "No-Code Automation", text: "A visual chatbot builder, rules, drips, sequences and WhatsApp Flows with human handover." },
    { title: "AI Built In", text: "Reply suggestions, conversation summaries, copywriting, compliance checks and a knowledge base on Gemini, OpenAI or Claude." },
    { title: "Sell Inside the Chat", text: "Catalog with WhatsApp catalog sync, orders, checkout, payment links and QR codes, order updates and Shopify cart recovery." },
    { title: "SaaS-Ready From Day One", text: "Multi-tenant workspaces, ten roles, plans, usage limits, trials and subscription billing." },
  ],

  problems: [
    { problem: "Customer chats scattered across personal phones", solution: "One shared inbox on the official WhatsApp Cloud API with assignment and teams." },
    { problem: "Promotions sent from phones get numbers banned", solution: "Approved templates, opt-in contacts and campaign limits keep sending compliant." },
    { problem: "The same questions answered all day", solution: "Chatbots, canned responses and AI reply suggestions from your knowledge base." },
    { problem: "Abandoned carts and unpaid orders", solution: "Automatic reminders, payment links and order status updates on WhatsApp." },
    { problem: "No view of team performance", solution: "Inbox, operator and calls analytics with scheduled e-mail reports." },
    { problem: "Building a WhatsApp SaaS from scratch is slow", solution: "Production-ready inbox, campaigns, automation, billing and connectors out of the box." },
  ],

  ecosystem: [
    { title: "Customer Platform (Next.js)", text: "Inbox, contacts, campaigns, chatbots, automation, AI, commerce, analytics and billing" },
    { title: "Marketing Website (Next.js)", text: "Features, solutions, integrations, pricing, blog and lead forms" },
    { title: "Laravel API", text: "MySQL, Sanctum, queues, scheduler, Reverb websockets and a scoped public API" },
    { title: "WhatsApp Cloud API", text: "Embedded Signup, templates, Flows, groups, catalog and Business Calling" },
    { title: "AI & Payments", text: "Gemini • OpenAI • Claude • Razorpay • Creem" },
    { title: "Connectors", text: "Shopify • HubSpot • Google Sheets • Webhooks" },
  ],

  requirements: [
    { title: "Built In:", text: "Laravel 12 (PHP 8.2+), MySQL 8, Laravel Reverb, Next.js 16, React 19, TypeScript, Tailwind CSS 4" },
    { title: "Server Required:", text: "Ubuntu server with Nginx, PHP-FPM, MySQL 8 and SSL for the API; Firebase Hosting or Node.js for the two web apps" },
    {
      title: "Third-Party Accounts Required:",
      text: "A Meta developer app with the WhatsApp Cloud API and an SMTP mailbox. Optional: Google Gemini, OpenAI or Anthropic, Razorpay or Creem, Google Cloud, HubSpot, Shopify Partners and Firebase.",
    },
  ],

  youGet: [
    "Customer Platform (Next.js)",
    "Marketing Website (Next.js)",
    "Laravel API with Queues, Scheduler & Reverb",
    "MySQL Migrations, Seeders & Demo Account Command",
    "Public REST API, OpenAPI & Outgoing Webhooks",
    "Ubuntu Deploy Script, Nginx, systemd & Firebase Configs",
    "Complete Online Documentation",
    "Lifetime Product Updates",
  ],

  revenue: [
    { title: "Subscription Plans", text: "Sell monthly or annual plans with a free trial, paid through Razorpay or Creem." },
    { title: "Usage Limits", text: "Cap seats, contacts, campaigns, segments, chatbots, webhooks and API access per plan." },
    { title: "Done-For-You Setup", text: "Offer number onboarding, template approval, chatbot building and campaign setup as services." },
    { title: "Commerce Add-ons", text: "Charge for Shopify cart recovery, order automations and payment links." },
    { title: "White-Label & Agencies", text: "Rebrand the platform and give each client their own workspace." },
    { title: "Custom Integrations", text: "Build paid integrations on the scoped REST API and outgoing webhooks." },
  ],

  faqs: [
    {
      q: "What do I get when I buy OmniConnect?",
      a: "The complete source code of the Customer Platform and the Marketing Website (Next.js), the Laravel API with queues, scheduler, Reverb websockets, migrations, seeders and tests, plus deploy scripts, Nginx, systemd and Firebase configs, online documentation and lifetime updates.",
    },
    {
      q: "Does it use the official WhatsApp API?",
      a: "Yes. OmniConnect uses the official WhatsApp Cloud API from Meta. Each workspace connects its own number with Embedded Signup, and webhooks are verified with your app secret.",
    },
    {
      q: "Who pays for WhatsApp messages?",
      a: "Meta bills conversations and template messages to the WhatsApp Business account that sends them. These charges are not included in the purchase price.",
    },
    {
      q: "Which AI providers are supported?",
      a: "Google Gemini (with a free tier), OpenAI or any OpenAI-compatible endpoint, and Anthropic Claude. AI features stay hidden until a key is configured.",
    },
    {
      q: "Can I sell OmniConnect as my own SaaS?",
      a: "Yes. It is multi-tenant with plans, a free trial, usage limits and subscription billing through Razorpay or Creem. You can rebrand the platform and the website.",
    },
    {
      q: "What server do I need?",
      a: "An Ubuntu server with Nginx, PHP 8.2+ (8.3 recommended), MySQL 8 and SSL runs the API, queue worker, scheduler and websockets. The two Next.js apps run on Firebase Hosting or any Node.js server.",
    },
    {
      q: "Is a mobile app included?",
      a: "No. OmniConnect is a web platform. The API already supports Android (FCM) and iOS (APNs) push notifications if you build your own mobile app.",
    },
  ],
};
