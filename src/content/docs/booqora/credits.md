---
title: Credits & Licenses
description: Third-party libraries, fonts, icons and images used by Booqora, with their licenses.
---

Booqora is built on open-source software. Every library, font and icon set below has a license that allows commercial use and redistribution inside your product. The full license text of each package is installed with it (`pubspec.lock` and `package-lock.json` pin the exact versions). You do not need to buy anything extra to use them.

## Images and brand assets

| Asset | Where | License |
|---|---|---|
| Booqora logo, app icon, splash images, favicons | `platform/assets/brand`, `mobile_app/assets/brand`, `website/public`, `*/web/icons` | Made for Booqora, included in your item license. Replace them when you rebrand ([Branding & Rebranding](doc:web/branding-seo)). |
| Industry images | `website/public/industries/*.webp` | Neutral placeholders made for Booqora. Replace them with your own photos. The live demo website uses the same placeholders. |
| Screenshots in this guide and on the website | `documentation/images`, `website/public/shots` | Screenshots of Booqora itself with fictitious demo data. |

Booqora does not include third-party logos. Payment and app integrations (Razorpay, Stripe, PayPal, Google Analytics and others) are mentioned by name only, to say which service a setting connects to. Their names and trademarks belong to their owners.

## Fonts

| Font | Used in | License |
|---|---|---|
| Plus Jakarta Sans | Headings: platform, app, website | SIL Open Font License 1.1 |
| Inter | Body text: platform, app, website | SIL Open Font License 1.1 |
| Noto Sans | PDF documents (invoices, quotes, contracts) | SIL Open Font License 1.1 |
| Dancing Script | Signature style on contracts | SIL Open Font License 1.1 |

The Flutter apps load these fonts with the `google_fonts` package and the website with `next/font/google`. Both serve them from Google Fonts, so no font files are bundled.

## Icons

| Icon set | Used in | License |
|---|---|---|
| Material Icons (Flutter SDK) | Rental Platform, Mobile App | Apache License 2.0 |
| Cupertino Icons (`cupertino_icons`) | Rental Platform, Mobile App | MIT |
| Lucide (`lucide-react`) | Marketing Website | ISC |

## Rental Platform and Online Store (Flutter Web)

| Package | License |
|---|---|
| Flutter SDK, `flutter_web_plugins`, `intl`, `web`, `go_router`, `url_launcher`, `google_fonts` | BSD 3-Clause |
| `firebase_core`, `firebase_auth`, `cloud_firestore`, `firebase_storage`, `cloud_functions` | BSD 3-Clause |
| `provider`, `fl_chart`, `file_picker`, `cupertino_icons` | MIT |
| `flutter_animate` | BSD 3-Clause |

## Mobile App (Flutter, Android)

| Package | License |
|---|---|
| Flutter SDK, `intl`, `go_router`, `url_launcher`, `google_fonts`, `animations`, `image_picker`, `share_plus`, `shared_preferences` | BSD 3-Clause |
| `firebase_core`, `firebase_auth`, `cloud_firestore`, `firebase_storage`, `cloud_functions` | BSD 3-Clause |
| `flutter_animate`, `mobile_scanner` | BSD 3-Clause |
| `provider`, `fl_chart`, `smooth_page_indicator`, `image`, `razorpay_flutter`, `cupertino_icons` | MIT |
| `pdf`, `printing` | Apache License 2.0 |

## Cloud Functions (Node.js 22)

| Package | License |
|---|---|
| `firebase-functions` | MIT |
| `firebase-admin` | Apache License 2.0 |
| `stripe` | MIT |
| `nodemailer` | MIT-0 |

## Marketing Website (Next.js)

| Package | License |
|---|---|
| `next`, `react`, `react-dom` | MIT |
| `@base-ui/react`, `shadcn`, `motion`, `tw-animate-css`, `tailwindcss`, `cn` | MIT |
| `lucide-react` | ISC |
| `class-variance-authority`, `typescript` | Apache License 2.0 |

## External services

Firebase, Razorpay, Stripe, PayPal, your SMTP provider and Google Play are external services. You use them under their own terms, and their costs are **not included** in the purchase price. See [Third-Party Service Costs](doc:admin/third-party-costs).

## Use of AI tools

AI coding assistants helped write and refactor parts of the source code and this documentation, and helped lay out the preview images, which are built from real screenshots of the app. The author reviewed, tested and integrated all of the code. Booqora itself does not call any paid AI API: **Ask Bora**, the built-in assistant, is rule-based and answers from your own workspace data in the app; it needs no AI API key. See [Introduction](doc:intro#use-of-ai-tools).
