/**
 * VoxPilot — AI voice calling agents, lead generation & CRM SaaS platform (Node.js + PostgreSQL backend).
 * Product card data + product-page content. Documentation: /docs/voxpilot
 */
import type { Product } from "./products";
import type { ProductContent } from "./product-content";

export const VOXPILOT_SLUG = "voxpilot-ai-voice-calling-agents-crm-saas";

export const voxpilotProduct: Product = {
  slug: VOXPILOT_SLUG,
  name: "VoxPilot",
  title: "VoxPilot - AI Voice Calling Agents, Lead Generation & CRM SaaS Platform with Web, Android & iOS Apps",
  type: "app",
  category: "business-service",
  featured: true,
  isNew: true,
  upcoming: true,
  price: 1999,
  oldPrice: 8999,
  theme: { from: "#120A2E", to: "#7C3AED", ink: "light" },
  icon: "mic",
  tagline: "AI Voice Calling Agents & CRM SaaS",
  chips: ["Workspace Platform", "Super Admin", "Mobile App", "Website", "Voice Widget", "REST API"],
  summary:
    "Launch your own AI calling SaaS: build human-sounding voice agents and visual call flows, run compliant outbound campaigns and inbound lines, qualify leads automatically, book appointments and manage everything in a built-in CRM — with analytics, credits billing, a Super Admin console and a Flutter app for Android and iOS.",
  version: "1.4.3",
  releaseDate: "24-11-2026",
  lastUpdate: "25-12-2026",
  platform: "Node.js 22+",
  techStack: ["React 19", "Node.js", "Express 5", "PostgreSQL + pgvector", "Drizzle ORM", "Flutter"],
  integrations: [
    "Twilio, Plivo & SIP Trunks",
    "OpenAI (GPT, Realtime & SIP)",
    "ElevenLabs Voices & Conversational AI",
    "Stripe, PayPal & Razorpay",
    "WhatsApp Cloud API",
    "Google Calendar & Sheets",
    "SMTP Email & Signed Webhooks",
  ],
  image: "/images/voxpilot-banner-923x470.webp",
  bannerArt: true,
};

/** Product-page image (public/images/voxpilot/details, 1170 px wide at 2x). Same images as VoxPilotDetails. */
const sc = (name: string, height: number, alt: string) => ({ src: `/images/voxpilot/details/${name}.webp`, alt, width: 1170, height });

export const voxpilotContent: ProductContent = {
  docsUrl: "/docs/voxpilot",
  changelogUrl: "/docs/voxpilot/docs/changelog",

  overview: [
    "VoxPilot is a complete multi-tenant SaaS for AI voice calling. Businesses build AI voice agents that sound human, call their leads or answer their phone lines, qualify every conversation automatically and book appointments — then follow up from a built-in CRM. You run it as your own branded platform and sell plans and calling credits to your customers.",
    "The package includes the Workspace Platform (React) where teams build agents and visual call flows, import contacts, launch campaigns, watch calls live and work the lead pipeline; a Super Admin console to run the SaaS — tenants, plans, credit packages, providers, phone numbers, KYC, plugins, branding and languages; a marketing website with an embeddable website voice widget; a hardened REST API with API keys, Swagger and signed webhooks; and a Flutter mobile app for Android and iOS.",
    "Calls run on Twilio, Plivo or your own SIP trunk with three voice engines — a low-cost STT → LLM → TTS pipeline, OpenAI Realtime and ElevenLabs Conversational AI. After every call, AI writes a summary, scores the lead, sets sentiment and disposition and pulls out keywords. Without any provider keys VoxPilot still works end to end with its call simulator, demo voices and sandbox payments, so you can explore every feature on day one.",
  ],

  demos: [
    { label: "Website", sub: "Web Demo" },
    { label: "Workspace Platform", sub: "Web Demo" },
    { label: "Android App", sub: "Google Play" },
    { label: "Super Admin", sub: "On request" },
  ],
  demoLinks: [
    { label: "Website Demo", href: "https://voxpilot-infidec.web.app/" },
    { label: "Workspace Platform Demo", href: "https://voxpilot-infidec.web.app/login" },
    { label: "Android App (Google Play)", href: "https://play.google.com/store/apps/details?id=com.infidec.voxpilot" },
  ],
  demoNote:
    "Sign in to the Workspace Platform with the demo login (or click the demo account on the sign-in page) and use the same login in the mobile app. The demo phone numbers use the built-in call simulator and payments run in sandbox mode. Install the Android app from Google Play. A Super Admin demo login is shared on request.",
  credentials: [{ panel: "Workspace Platform & Mobile App (owner)", email: "demo@voxpilot.test", password: "Demo@1234" }],

  showcase: [
    {
      id: "features",
      label: "Platform",
      title: "One platform for AI calling, leads and CRM",
      intro: "Five connected products on one self-hosted backend.",
      images: [
        sc("01-hero", 1334, "VoxPilot workspace platform and mobile app with AI agents, flow builder, campaigns, leads and CRM, WhatsApp and analytics"),
        sc("02-industries", 935, "Made for solar, real estate, clinics, insurance, education, home services, automotive and agencies"),
        sc("03-ecosystem", 1484, "Workspace Platform, Super Admin console, website and voice widget, mobile app and Node.js API on one PostgreSQL backend"),
        sc("04-how-it-works", 1290, "From contact import and campaign to AI call, booked appointment, AI insights and CRM follow-up"),
      ],
    },
    {
      id: "mobile-app",
      label: "Mobile App",
      title: "Your AI call centre, in your pocket",
      intro: "A Flutter app for Android and iOS with the same live workspace.",
      images: [
        sc("05-mobile-app", 897, "VoxPilot mobile app home dashboard, leads pipeline and more menu"),
        sc("06-mobile-calls", 1094, "Calls, call details with AI insights and notifications on mobile"),
        sc("07-mobile-crm", 966, "Leads pipeline, appointments, tasks and contacts on mobile"),
        sc("08-mobile-campaigns", 966, "Campaigns, campaign detail, AI agents and agent detail on mobile"),
        sc("09-mobile-more", 966, "Knowledge base, website widget, analytics and billing on mobile"),
        sc("10-all-mobile-screens", 4242, "All VoxPilot mobile app screens"),
      ],
    },
    {
      id: "platform",
      label: "Workspace Platform",
      title: "Everything a calling team needs",
      intro: "Agents, flows, campaigns, leads, calls and analytics in one web platform.",
      images: [
        sc("11-platform-dashboard", 816, "Workspace dashboard and analytics with KPIs, call performance and lead status"),
        sc("12-ai-agents", 1622, "AI agent editor with identity, prompt, voice, knowledge and the test console"),
        sc("13-agent-templates", 1111, "Create an AI agent from conversational and flow templates"),
        sc("14-flow-builder", 1344, "Visual flow builder with message, question, condition, appointment, form, webhook, transfer, delay and audio nodes"),
        sc("15-voice-library", 897, "Voice library with previews and voice cloning with consent"),
        sc("16-knowledge-forms", 1250, "Knowledge base with test retrieval and structured forms"),
        sc("17-website-widget", 816, "Website voice widget setup with allowed websites and embed snippet"),
        sc("18-campaigns", 1512, "Outbound campaigns with schedules, concurrency, retries and compliance gates"),
        sc("19-contacts-leads", 1287, "Leads pipeline and contacts with consent, do-not-call status and lead scores"),
        sc("20-appointments-tasks", 1032, "Appointments booked by AI and follow-up tasks"),
        sc("21-calls", 1304, "Calls and conversations with transcripts, recordings and AI summaries"),
        sc("22-whatsapp", 1009, "WhatsApp inbox and message templates"),
        sc("23-analytics", 837, "Analytics with call volume, outcomes and CSV or PDF export"),
        sc("24-numbers-engines", 1026, "Phone numbers, SIP trunks and three voice engines"),
        sc("25-verification-integrations-billing", 964, "Business verification, integrations and billing and credits"),
        sc("26-super-admin", 1773, "Super Admin console: tenants, plans, providers, plugins, languages and KYC reviews"),
        sc("27-website", 1111, "VoxPilot marketing website and sign-in page with demo logins"),
        sc("28-all-platform-screens", 6286, "All VoxPilot workspace platform screens"),
      ],
    },
    {
      id: "requirements",
      label: "Tech Stack & Requirements",
      title: "Modern, typed and self-hosted",
      images: [
        sc("29-tech-stack", 1037, "VoxPilot tech stack: React, Node.js, Express, PostgreSQL with pgvector, Drizzle, Flutter, Twilio, Plivo, OpenAI, ElevenLabs, Stripe, PayPal, Razorpay, Nginx, PM2 and Docker"),
        sc("30-what-you-get", 809, "Everything included in the VoxPilot package and what you need to launch"),
      ],
    },
  ],

  why: [
    { title: "Human-Sounding AI Agents", text: "Prompt agents and visual flows with natural voices, knowledge bases and tools to book, transfer and follow up." },
    { title: "Leads Qualified Automatically", text: "AI summary, score, temperature, sentiment, disposition and keywords on every call — straight into the CRM." },
    { title: "SaaS-Ready From Day One", text: "Multi-tenant workspaces, plans, credit packages, Stripe, PayPal and Razorpay billing and a full Super Admin console." },
    { title: "Choose Your Telephony", text: "Twilio, Plivo or your own SIP trunk, with three voice engines to balance cost and latency." },
    { title: "Compliant Calling", text: "Calling windows, consent, do-not-call lists, retries, recording access controls and business verification (KYC)." },
    { title: "Works Without Keys", text: "Call simulator, demo voices and sandbox payments let you explore and demo every feature before going live." },
  ],

  problems: [
    { problem: "Sales teams can't call every lead fast enough", solution: "AI agents call new leads within minutes, around the clock, inside your calling window." },
    { problem: "Missed inbound calls and after-hours enquiries", solution: "Incoming agents answer every line and the website widget talks to visitors." },
    { problem: "Notes and outcomes lost after the call", solution: "Transcripts, recordings and AI insights update the CRM automatically." },
    { problem: "Hot leads go cold in spreadsheets", solution: "A lead pipeline with scores, temperature, tasks and appointments." },
    { problem: "Building voice AI from scratch is slow", solution: "Production-ready agents, flows, telephony and billing out of the box." },
    { problem: "Hard to turn it into a business", solution: "Plans, credits, white-label branding and a Super Admin console to sell it as SaaS." },
  ],

  ecosystem: [
    { title: "Workspace Platform (React)", text: "Agents, flows, campaigns, contacts, CRM, calls, analytics and billing" },
    { title: "Super Admin Console", text: "Tenants, plans, providers, numbers, KYC, plugins and branding" },
    { title: "Website & Voice Widget", text: "Marketing site plus an embeddable voice agent for any website" },
    { title: "Mobile App (Flutter)", text: "Android & iOS app for workspace users" },
    { title: "Node.js API & Worker", text: "Express 5, PostgreSQL + pgvector, durable job queue and call engine" },
    { title: "Telephony & AI Providers", text: "Twilio • Plivo • SIP • OpenAI • ElevenLabs" },
  ],

  requirements: [
    { title: "Built In:", text: "React 19, Node.js (Express 5, TypeScript), PostgreSQL with pgvector, Flutter" },
    { title: "Server Required:", text: "Ubuntu VPS (2 vCPU / 4 GB RAM or more) with Nginx and SSL — an install script is included" },
    {
      title: "Third-Party Accounts Required:",
      text: "Twilio or Plivo (or a SIP trunk), OpenAI, ElevenLabs, an SMTP mailbox and a payment gateway (Stripe, PayPal or Razorpay). Optional: WhatsApp Cloud API, Google Cloud, Google Play Console and Apple Developer.",
    },
  ],

  youGet: [
    "Workspace Platform (React)",
    "Super Admin Console",
    "Marketing Website & Website Voice Widget",
    "Node.js API, Worker & Call Engine",
    "PostgreSQL Schema, Migrations & Demo Data",
    "Flutter Mobile App (Android & iOS)",
    "Ubuntu Install & Update Scripts, Nginx & Docker",
    "Complete Online Documentation",
    "Lifetime Product Updates",
  ],

  revenue: [
    { title: "Subscription Plans", text: "Sell monthly or yearly plans with included credits, agent, number and seat limits." },
    { title: "Account Deletion", text: "Users delete their own account on the web or in the app, as Google Play requires; a workspace left with no members is erased after 30 days." },
    { title: "Calling Credits", text: "Sell credit packages — 1 credit ≈ 1 call minute — with your own margin on telephony and AI." },
    { title: "Phone Numbers", text: "Resell local and toll-free numbers to workspaces." },
    { title: "Done-For-You Agents", text: "Offer agent building, flows and campaign setup as a service." },
    { title: "White-Label & Agencies", text: "Rebrand the platform and give each client their own workspace." },
    { title: "Premium Features", text: "Switch modules such as WhatsApp, forms, Google sync and voice cloning on or off with plugins, and set limits per plan." },
  ],

  faqs: [
    {
      q: "What do I get when I buy VoxPilot?",
      a: "The complete source code of the Workspace Platform, the Super Admin console, the marketing website with the website voice widget, the Node.js API, worker and call engine, the PostgreSQL schema with migrations and demo data, and the Flutter mobile app for Android and iOS — plus Ubuntu install scripts, Nginx and Docker configs, online documentation and lifetime updates.",
    },
    {
      q: "Do I need Twilio, OpenAI and ElevenLabs keys to try it?",
      a: "No. Without keys VoxPilot runs on a built-in call simulator, demo voices, offline AI and a sandbox payment gateway, so every screen and flow works for demos and testing. Add real provider keys when you are ready to make live calls.",
    },
    {
      q: "Which telephony providers are supported?",
      a: "Twilio and Plivo out of the box, plus your own SIP trunk and OpenAI SIP. Numbers can be bought or connected per workspace from the Super Admin console.",
    },
    {
      q: "Which voice engines can an agent use?",
      a: "A cost-efficient pipeline (speech-to-text → LLM → ElevenLabs or OpenAI text-to-speech), OpenAI Realtime and ElevenLabs Conversational AI. You choose the engine per agent.",
    },
    {
      q: "Can I sell VoxPilot as my own SaaS?",
      a: "Yes. It is multi-tenant: create plans and credit packages, take payments with Stripe, PayPal or Razorpay, rebrand the platform, translate it and manage every workspace from the Super Admin console.",
    },
    {
      q: "What server do I need?",
      a: "An Ubuntu VPS with Node.js 22 LTS, PostgreSQL with pgvector and Nginx. The included script installs everything and is safe to run on a server that already hosts other sites. Static files can optionally be served from Firebase Hosting.",
    },
    {
      q: "Is the mobile app included for Android and iOS?",
      a: "Yes. The Flutter app builds for Android and iOS and connects to your own server. Publishing to the App Store needs a Mac and an Apple Developer account.",
    },
  ],
};
