/**
 * OmniConnect — omnichannel team inbox, calls, campaigns, chatbots, AI, CRM & commerce SaaS (Laravel + Next.js).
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
  upcoming: true,
  price: 1999,
  oldPrice: 8999,
  theme: { from: "#052B26", to: "#10A37F", ink: "light" },
  icon: "megaphone",
  tagline: "WhatsApp Business Automation SaaS",
  chips: ["Customer Platform", "Marketing Website", "Laravel API", "Team Inbox", "Chatbot Builder", "REST API"],
  summary:
    "Launch your own customer conversation platform: one team inbox for WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail and website chat, WhatsApp and phone calls with AI voice bots, campaigns on every channel, Meta ads and social posts, chatbots, AI agents and Copilot, CRM pipelines and bookings, in-chat commerce, integrations, analytics and subscription billing — multi-tenant and ready to sell as SaaS.",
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
  image: "/images/omniconnect-banner-v3-923x470.png",
  bannerArt: true,
};

/** Product-page image (public/images/omniconnect/details, 2340 px wide, shown at 1170 px). */
const sc = (name: string, height: number, alt: string) => ({ src: `/images/omniconnect/details/${name}.webp`, alt, width: 1170, height });

export const omniconnectContent: ProductContent = {
  docsUrl: "/docs/omniconnect",
  changelogUrl: "/docs/omniconnect/docs/changelog",

  overview: [
    "OmniConnect is a complete multi-tenant SaaS for customer conversations. Teams answer WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail and website chat from one shared inbox, take calls, send campaigns on every channel, automate replies with chatbots and AI agents, track deals in a CRM and sell inside the chat, while you run it as your own branded platform and charge monthly or yearly subscriptions.",
    "The package includes the Customer Platform (Next.js) with the team inbox, WhatsApp and phone calls, voice bots and voice campaigns, contacts, ad leads, sales pipelines, calendar and booking links, templates, campaigns, Meta ads, social posts, Comment to DM, chatbots, automation rules, drips, WhatsApp Flows, AI agents, Copilot and knowledge base, commerce, integrations, analytics, billing, support desk and settings; a Marketing Website (Next.js) with pricing, feature, solution and integration pages and lead forms; and a Laravel 12 API with queues, a scheduler, Reverb websockets, a scoped public REST API, signed outgoing webhooks and 739 automated tests.",
    "Workspaces connect WhatsApp through Meta Embedded Signup, and Instagram and Messenger with one Facebook sign-in. Calls and SMS run on Twilio or Exotel numbers. AI features run on OpenAI, Anthropic, Gemini or any OpenAI-compatible provider. Payment links and QR codes use each workspace's Razorpay or Creem account, and Shopify, WooCommerce, HubSpot, Salesforce, Zoho, Google Sheets and Google Calendar integrations keep orders, contacts and bookings in sync. Starter, Pro and Enterprise plans with limits checked on the server, ten roles, two-factor sign-in, a 14-day trial and English, Hindi and Spanish interfaces are built in.",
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
    "Sign in to the Customer Platform with the demo login, or click the demo access card on the sign-in page. The Lumen Living sample workspace has no channels connected, so messages and calls are not sent, but every module can be explored. The demo is shared by all visitors and is reset every night.",
  credentials: [{ panel: "Customer Platform (owner)", email: "demo@omniconnect.test", password: "Demo@12345" }],

  showcase: [
    {
      id: "features",
      label: "Platform",
      title: "One platform for every customer conversation",
      intro: "Seven channels, calls, CRM, campaigns, automation, AI and commerce on one live backend.",
      images: [
        sc("01-hero", 1136, "OmniConnect team inbox for WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail and website chat, with the dashboard and the official WhatsApp Cloud API"),
        sc("02-use-cases", 876, "Made for D2C and e-commerce, real estate, education, healthcare, travel, financial services, local services and agencies"),
        sc("03-ecosystem", 1330, "Customer Platform, Marketing Website and Laravel API, connected to Meta, Telegram, Twilio, Exotel, AI providers, payments, stores and CRMs"),
        sc("04-how-it-works", 1054, "From capturing a lead to engaging, automating, selling and measuring, across every channel"),
      ],
    },
    {
      id: "platform",
      label: "Customer Platform",
      title: "Everything a customer team needs",
      intro: "Every module from the live product, shown with demo data.",
      images: [
        sc("05-team-inbox", 1254, "Team inbox with assignment, tags, notes, canned responses, AI reply suggestions and the 24-hour window"),
        sc("06-omnichannel", 1239, "Seven channels in one inbox: WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail inbox and website chat widget"),
        sc("07-calls-voice", 1209, "WhatsApp calls in the browser, written-out calls, Twilio and Exotel phone numbers, AI voice bots and voice campaigns"),
        sc("08-crm-sales", 1219, "Contacts with lifecycle stages, Meta ad leads, sales pipelines and deals, calendar and booking links"),
        sc("09-campaigns-templates", 1219, "Message templates with live preview and broadcast campaigns with delivery and read stats"),
        sc("10-marketing-social", 1265, "Campaigns on every channel with a fallback channel, e-mail templates, Meta ads, social posts and Comment to DM"),
        sc("11-chatbot-builder", 1199, "Visual no-code chatbot builder with templates, AI flow generation and human handover"),
        sc("12-automation-ai", 1254, "Automation rules, drips and sequences, WhatsApp Flows and the AI knowledge base"),
        sc("13-ai-agents-copilot", 1255, "AI agents that answer from your knowledge base and a Copilot that acts only after you confirm, on OpenAI, Anthropic or Gemini"),
        sc("14-commerce-payments", 1199, "Catalog, orders, checkout, payment links and QR codes with Razorpay or Creem, and cart recovery"),
        sc("15-connectors-api", 1239, "HubSpot, Salesforce, Zoho, Shopify, WooCommerce, Google Sheets and Google Calendar integrations, API tokens and signed webhooks"),
        sc("16-analytics", 1199, "Inbox, operator and WhatsApp calls analytics with scheduled e-mail reports"),
        sc("17-settings-billing", 1219, "Starter, Pro and Enterprise plans with Razorpay or Creem, ten roles, two-factor sign-in, support desk and interface languages"),
        sc("18-website", 1199, "OmniConnect marketing website with pricing, features, integrations and book-a-demo pages"),
        sc("19-screens-1", 2000, "Inbox, calls and CRM screens: dashboard, team inbox, channels, WhatsApp calls, voice bots, contacts, contact profile and sales pipelines"),
        sc("19-screens-2", 2000, "Calendar, campaigns and chatbot screens: calendar, booking links, message templates, campaigns, campaign report, social posts, chatbots and chatbot builder"),
        sc("19-screens-3", 2000, "Automation, AI and commerce screens: automation rules, WhatsApp Flows, AI agents, Copilot, knowledge base, catalog, all orders and payment links"),
        sc("19-screens-4", 2000, "Integrations, analytics and admin screens: discount codes, integrations, webhooks, inbox analytics, plans and billing, team and roles, help tickets and security"),
      ],
    },
    {
      id: "requirements",
      label: "Tech Stack & Requirements",
      title: "Modern, typed and self-hosted",
      images: [
        sc("20-tech-stack", 1073, "OmniConnect tech stack: Laravel 12, PHP 8.2+, MySQL 8, Reverb, Next.js 16, React 19, TypeScript, Tailwind CSS 4, Node.js 22, WhatsApp, Instagram, Messenger, Telegram, Twilio, Exotel, OpenAI, Anthropic, Gemini, Razorpay, Creem, Shopify, WooCommerce, HubSpot, Salesforce, Zoho and Google"),
        sc("21-what-you-get", 867, "Everything included in the OmniConnect package and what you need to launch"),
      ],
    },
  ],

  why: [
    { title: "Seven Channels, One Inbox", text: "WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail and website chat with assignment, teams, tags, notes and realtime updates." },
    { title: "Calls & Voice Bots", text: "WhatsApp calls in the browser, written out afterwards; Twilio and Exotel numbers with AI voice bots and voice campaigns." },
    { title: "CRM Built In", text: "Lifecycle stages, Meta ad leads, sales pipelines and deals, a calendar and public booking links." },
    { title: "Marketing on Every Channel", text: "Campaigns with a fallback channel, e-mail templates, Meta ads, social posts and Comment to DM." },
    { title: "Automation & AI Agents", text: "Chatbot builder, rules, drips, WhatsApp Flows, AI agents on your knowledge base and a Copilot that acts only after you confirm." },
    { title: "SaaS-Ready From Day One", text: "Starter, Pro and Enterprise plans enforced on the server, ten roles, 2FA, Razorpay and Creem billing and a support desk." },
  ],

  problems: [
    { problem: "Customer chats scattered across phones and apps", solution: "One shared inbox for WhatsApp, Instagram, Messenger, Telegram, SMS, e-mail and website chat." },
    { problem: "Promotions sent from phones get numbers banned", solution: "Approved templates, opt-in contacts and campaign limits on the official WhatsApp Cloud API." },
    { problem: "The same questions answered all day", solution: "Chatbots, canned responses and AI agents that answer from your knowledge base." },
    { problem: "Missed calls and lost leads", solution: "Browser calls, voice bots, ad leads and sales pipelines keep every opportunity in view." },
    { problem: "Abandoned carts and unpaid orders", solution: "Cart recovery for Shopify and WooCommerce, payment links and order updates in the chat." },
    { problem: "Building a messaging SaaS from scratch is slow", solution: "Production-ready inbox, calls, CRM, campaigns, AI, billing and integrations out of the box." },
  ],

  ecosystem: [
    { title: "Customer Platform (Next.js)", text: "Inbox, calls, contacts, CRM, campaigns, chatbots, AI agents, commerce, analytics, billing and support desk" },
    { title: "Marketing Website (Next.js)", text: "Features, solutions, integrations, pricing, blog and lead forms" },
    { title: "Laravel API", text: "MySQL, Sanctum, queues, scheduler, Reverb websockets and a scoped public API" },
    { title: "Channels & Calls", text: "WhatsApp Cloud API • Instagram • Messenger • Telegram • Twilio • Exotel • SMTP/IMAP" },
    { title: "AI & Payments", text: "OpenAI • Anthropic • Gemini • OpenAI-compatible • Razorpay • Creem" },
    { title: "Integrations", text: "Shopify • WooCommerce • HubSpot • Salesforce • Zoho • Google Sheets & Calendar • Webhooks" },
  ],

  requirements: [
    { title: "Built In:", text: "Laravel 12 (PHP 8.2+), MySQL 8, Laravel Reverb, Next.js 16, React 19, TypeScript, Tailwind CSS 4, Node.js 22" },
    { title: "Server Required:", text: "Ubuntu server with Nginx, PHP-FPM (8.3 recommended), MySQL 8 and SSL for the API; Node.js 22 with PM2 and Nginx (templates included) or another Node.js host for the two web apps" },
    {
      title: "Third-Party Accounts Required:",
      text: "A Meta developer app (WhatsApp, Instagram, Messenger) and an SMTP mailbox. Optional: a Telegram bot, Twilio or Exotel, OpenAI, Anthropic, Gemini or another OpenAI-compatible provider, Razorpay or Creem, Shopify, WooCommerce, HubSpot, Salesforce, Zoho, Google Cloud and Firebase (push).",
    },
  ],

  youGet: [
    "Customer Platform (Next.js)",
    "Marketing Website (Next.js)",
    "Laravel API with Queues, Scheduler & Reverb",
    "MySQL Migrations, Seeders & 739 Automated Tests",
    "Sample-Data Command with Optional Nightly Reset",
    "Public REST API, OpenAPI & Outgoing Webhooks",
    "Nginx, PM2, systemd & Cron Templates",
    "Offline & Online Documentation",
    "Lifetime Product Updates",
  ],

  revenue: [
    { title: "Subscription Plans", text: "Sell Starter, Pro and Enterprise plans monthly or yearly with a 14-day trial, paid through Razorpay or Creem." },
    { title: "Usage Limits", text: "Cap seats, contacts, campaign messages, AI replies, automation runs, chatbots and channels per plan." },
    { title: "Done-For-You Setup", text: "Offer channel onboarding, template approval, chatbot and voice-bot building and campaign setup as services." },
    { title: "Commerce Add-ons", text: "Charge for cart recovery, order automations, payment links and store integrations." },
    { title: "White-Label & Agencies", text: "Rebrand the platform and give each client their own workspace." },
    { title: "Custom Integrations", text: "Build paid integrations on the scoped REST API and outgoing webhooks." },
  ],

  faqs: [
    {
      q: "What do I get when I buy OmniConnect?",
      a: "The complete source code of the Customer Platform and the Marketing Website (Next.js) and the Laravel API with queues, scheduler, Reverb websockets, migrations, seeders and 739 tests, plus a sample-data command, Nginx, PM2, systemd and cron templates, offline and online documentation and lifetime updates.",
    },
    {
      q: "Which channels are supported?",
      a: "WhatsApp (official Cloud API with Embedded Signup), Instagram and Messenger (one Facebook sign-in), Telegram, SMS through Twilio or Exotel, an e-mail inbox over IMAP and SMTP, and a website chat widget. All of them arrive in the same team inbox.",
    },
    {
      q: "Can my team take calls?",
      a: "Yes. WhatsApp calls are answered and placed in the browser and can be written out afterwards. Twilio and Exotel numbers add phone calls and SMS; AI voice bots and voice campaigns run on Twilio numbers.",
    },
    {
      q: "Who pays for messages and calls?",
      a: "Meta bills WhatsApp conversations and template messages to the WhatsApp Business account that sends them, and Twilio or Exotel bill SMS and call minutes. These charges are not included in the purchase price.",
    },
    {
      q: "Which AI providers are supported?",
      a: "OpenAI, Anthropic and Google Gemini, plus any OpenAI-compatible endpoint such as OpenRouter. AI agents, Copilot and the other AI features stay hidden until a key is configured.",
    },
    {
      q: "Can I sell OmniConnect as my own SaaS?",
      a: "Yes. It is multi-tenant with Starter, Pro and Enterprise plans, a 14-day trial, limits checked on the server and subscription billing through Razorpay (INR) or Creem (USD, EUR). You can rebrand the platform and the website.",
    },
    {
      q: "What server do I need?",
      a: "An Ubuntu server with Nginx, PHP 8.2+ (8.3 recommended), MySQL 8 and SSL runs the API, queue worker, scheduler and websockets. The two Next.js apps need Node.js 22; run them with PM2 and Nginx on the same server or on another Node.js host.",
    },
    {
      q: "Is a mobile app included?",
      a: "No. OmniConnect is a web platform. The API already supports Android (FCM) and iOS (APNs) push notifications if you build your own mobile app.",
    },
  ],
};
