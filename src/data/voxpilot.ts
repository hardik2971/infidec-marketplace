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
  price: 1999,
  oldPrice: 8999,
  theme: { from: "#120A2E", to: "#7C3AED", ink: "light" },
  icon: "mic",
  tagline: "AI Voice Calling Agents & CRM SaaS",
  chips: ["Workspace Platform", "Super Admin", "Mobile App", "Website", "Voice Widget", "REST API"],
  summary:
    "Launch your own AI calling SaaS: build human-sounding voice agents and visual call flows, run compliant outbound campaigns and inbound lines, qualify leads automatically, book appointments and manage everything in a built-in CRM — with analytics, credits billing, a Super Admin console and a Flutter app for Android and iOS.",
  version: "1.3.0",
  releaseDate: "24-11-2026",
  lastUpdate: "27-11-2026",
  platform: "Node.js 20+",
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

/** Premium product-page image (public/images/voxpilot, 1848 px wide). */
const sc = (name: string, height: number, alt: string) => ({ src: `/images/voxpilot/${name}.webp`, alt, width: 1848, height });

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
    { label: "Mobile App", sub: "Android (on request)" },
    { label: "Mobile App", sub: "iOS (on request)" },
  ],
  demoLinks: [{ label: "Website & Platform Demo", href: "https://voxpilot-infidec.web.app/" }],
  demoNote:
    "Browse the live website and sign in to the Workspace Platform. Demo logins for the workspace and the Super Admin console, and the Android demo app, are shared on request.",
  credentials: [],

  showcase: [
    {
      id: "platform",
      label: "Platform",
      title: "Your own AI calling SaaS, ready to launch",
      intro: "AI voice agents, campaigns, a lead CRM and analytics for every workspace — on the web and on your phone.",
      images: [
        sc("01-platform", 1120, "VoxPilot workspace dashboard on the web and the VoxPilot mobile app with calls, qualified leads, campaigns and appointments"),
        sc("02-ecosystem", 1500, "VoxPilot ecosystem: Workspace Platform, Super Admin console, marketing website with voice widget, Flutter mobile app and REST API on one Node.js and PostgreSQL backend"),
      ],
    },
    {
      id: "tech-stack",
      label: "Tech Stack & Workflow",
      title: "Modern stack and a clear calling workflow",
      intro: "React, Node.js, PostgreSQL with pgvector and Flutter — and how a lead travels from import to booked appointment.",
      images: [
        sc("03-tech-stack", 1900, "VoxPilot tech stack: React 19, Vite, Tailwind CSS, Node.js, Express 5, PostgreSQL with pgvector, Drizzle ORM, Flutter, Twilio, Plivo, SIP, OpenAI, ElevenLabs, Stripe, PayPal, Razorpay and WhatsApp"),
        sc("04-workflow", 1680, "VoxPilot workflow: build an agent, import contacts, launch a campaign, AI calls and qualifies, CRM and appointments, analytics"),
      ],
    },
    {
      id: "agents",
      label: "AI Agents & Flows",
      title: "AI agents and visual call flows",
      intro: "Prompt-based agents with a voice, a knowledge base and tools — or step-by-step flows built on a canvas.",
      images: [
        sc("05-agents", 1360, "VoxPilot AI agent editor with prompt, voice, knowledge base, call settings and a live test chat"),
        sc("06-flow-builder", 1500, "VoxPilot visual flow builder with message, question, condition, appointment, webhook, WhatsApp and transfer nodes"),
      ],
    },
    {
      id: "campaigns",
      label: "Campaigns & Calls",
      title: "Campaigns, live calls and AI insights",
      intro: "Compliant outbound campaigns with calling windows and retries, and AI insights on every call.",
      images: [
        sc("07-campaigns", 1360, "VoxPilot campaign live monitor with calls placed, connection rate, qualified leads, appointments and progress"),
        sc("08-call-insights", 1360, "VoxPilot call detail with AI summary, lead score, sentiment, transcript, recording player and keywords"),
      ],
    },
    {
      id: "crm",
      label: "Leads & CRM",
      title: "A built-in CRM that fills itself",
      intro: "Every call updates the contact, the lead stage and temperature — with appointments, tasks and notes in one place.",
      images: [
        sc("09-crm", 1360, "VoxPilot leads pipeline with hot, warm and cold leads, contact detail, appointments and tasks"),
        sc("10-channels", 1300, "VoxPilot channels: website voice widget, WhatsApp messaging, inbound phone lines and lead forms"),
      ],
    },
    {
      id: "mobile-app",
      label: "Mobile App",
      title: "Your calling floor, in your pocket",
      intro: "A Flutter app for Android and iOS with the dashboard, live calls, transcripts, leads and campaigns.",
      images: [sc("11-mobile-app", 1280, "VoxPilot mobile app screens: splash, onboarding, dashboard, calls, call detail, leads and campaigns")],
    },
    {
      id: "admin",
      label: "Analytics & Super Admin",
      title: "Analytics, Super Admin and developer API",
      intro: "Decide with real numbers, run the SaaS from one console and connect anything with the REST API and webhooks.",
      images: [
        sc("12-analytics", 1240, "VoxPilot analytics: call minutes, outcomes, sentiment, top agents, heatmap, keywords and PDF reports"),
        sc("13-super-admin", 1360, "VoxPilot Super Admin console: tenants, plans and credit packages, providers, phone numbers, KYC, plugins, branding and job queue"),
        sc("14-api", 1240, "VoxPilot developer platform: REST API with API keys, Swagger playground, signed webhooks and workflows"),
      ],
    },
    {
      id: "scale",
      label: "Requirements",
      title: "What you need — and what you get",
      images: [
        sc("15-requirements", 1340, "Requirements: Ubuntu VPS, Node.js 20+, PostgreSQL with pgvector, Nginx and SSL, Twilio or Plivo, OpenAI, ElevenLabs, SMTP, payment gateway, Google Play and Apple Developer accounts"),
        sc("16-what-you-get", 1200, "Everything included: workspace platform, Super Admin console, website and voice widget, REST API, Flutter mobile app, deployment scripts, documentation and updates"),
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
      a: "An Ubuntu VPS with Node.js 20+, PostgreSQL with pgvector and Nginx. The included script installs everything and is safe to run on a server that already hosts other sites. Static files can optionally be served from Firebase Hosting.",
    },
    {
      q: "Is the mobile app included for Android and iOS?",
      a: "Yes. The Flutter app builds for Android and iOS and connects to your own server. Publishing to the App Store needs a Mac and an Apple Developer account.",
    },
  ],
};
