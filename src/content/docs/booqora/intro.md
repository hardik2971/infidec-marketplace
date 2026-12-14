---
title: Introduction
description: Booqora is a ready-to-launch rental management platform with an online booking store, a Flutter mobile app and a Next.js marketing website, all running on Firebase.
---

Welcome to the **Booqora** documentation. Booqora is rental management software for businesses that rent things out: cameras and AV kit, bikes and scooters, party and event gear, tools, boats, sports equipment and more. Staff manage orders, live availability, inventory, customers, documents and payments in the **Rental Platform**. Customers book online in the **Online Store**. Owners and staff carry the business in their pocket with the **Mobile App**.

This guide takes you from the downloaded package to a live business. You create your own Firebase project, deploy the backend, publish the Rental Platform and the Marketing Website, then re-brand the Mobile App and publish it on Google Play. The Mobile App is provided for **Android only**; iOS is not included ([iOS (Not Included)](doc:app/ios)).

:::warning Mobile app: Android only
The Flutter mobile app is provided and configured **for Android only**. iOS is not set up and not supported. The package also includes the Rental Platform and Online Store (Flutter Web), the Firebase backend and the Marketing Website (Next.js).
:::

:::note Version
This guide covers **Booqora v1.0.3** (Mobile App build `1.0.3+4`). See the [Changelog](doc:changelog).
:::

## What is included

| Part | Technology | Folder | What it does |
|---|---|---|---|
| **Backend** | Firebase: Cloud Functions v2 (JavaScript, Node 22, region `asia-south1`), Firestore, Storage, Authentication | `platform/functions/`, `firestore.rules`, `storage.rules`, `firestore.indexes.json` | Online payments (Razorpay, Stripe, PayPal), SMTP e-mail, booking notifications, multi-tenant security rules |
| **Rental Platform** | Flutter Web (Flutter 3.41, Dart 3.11) on Firebase Hosting | `platform/` | The back office: dashboard, orders, calendar, customers, inventory, coupons, documents, reports, settings, team and the Bora assistant |
| **Online Store** | Part of the Rental Platform build | `platform/lib/features/storefront/` (route `/s/:slug`) | Each workspace's public booking page: browse products, pick dates, check availability, book and pay online |
| **Mobile App** | Flutter (Android only) | `mobile_app/` (`io.booqora.booqora_mobile`) | The platform on a phone: orders, inventory, calendar, native Razorpay checkout, payment links, barcode scanning, PDF share and print |
| **Marketing Website** | Next.js 16, TypeScript, Tailwind CSS 4, static export on Firebase Hosting | `website/` | Your public product site: features, industries, pricing, blog and links to sign up and log in |

## Technical requirements

| Requirement | Version |
|---|---|
| **Flutter SDK** | Flutter 3.41+ (Dart `>=3.11.1 <4.0.0`) |
| **Node.js** | Node.js 22 LTS for the Next.js website and Cloud Functions (`"engines": { "node": "22" }`) |
| **Firebase** | **Blaze (pay-as-you-go) plan**, required for Cloud Functions |
| **Firebase CLI** | 15.x |
| **Android** | compileSdk 36, targetSdk 36, minSdk 24, Java 17 |

Full list: [Requirements](doc:installation/requirements).

## Your own Firebase project

The package does **not** connect to our servers. Every configuration file ships with placeholders (`your-firebase-project-id`, `YOUR_FIREBASE_API_KEY`, `YOUR_APP_ID`, `your-platform-site`, `your-website-site`) that you replace with your own project. See [Connect the Code to Your Project](doc:installation/connect-your-project).

## Third-party services and costs

Firebase (Blaze plan usage), payment gateways (Razorpay, Stripe, PayPal) and their transaction fees, an SMTP e-mail provider, a Google Play developer account and domain names need accounts in your own name and are billed by their providers. Any Google Maps or SMS gateway you add is billed the same way.

:::warning Not included in the purchase price
External services such as Google Maps, SMS gateways and payment gateways involve **additional costs that are not covered by the purchase price**. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

## Use of AI tools

AI coding assistants were used to help write and refactor parts of the source code and this documentation, and to help lay out the preview images, which are built from real screenshots of the app. All code was reviewed, tested and integrated by the author. The in-app assistant **Bora** is rule-based: it calls no AI API and needs no AI API key.

## How Booqora is put together

Booqora has **no server for you to maintain**. Everything runs in one Firebase project that you own:

- Every business is a **workspace**. All of its data lives under `workspaces/{workspaceId}/…` in **Cloud Firestore**, and only members of that workspace can read or write it. See [Data Model](doc:api/data-model).
- The Rental Platform and the Mobile App read and write Firestore **directly**, protected by [security rules](doc:api/security-rules). Prices, totals and availability are calculated in the shared Dart file `lib/data/pricing.dart`.
- Anything that needs a secret key or must not be trusted to the browser runs in **nine Cloud Functions** in `asia-south1`: `paymentConfig`, `paymentAccount` (each business connects its own payment accounts), `createPayment`, `verifyPayment`, `sendEmail`, `onlineOrder` (prices, checks and places Online Store bookings), `storeAccount` (store customer accounts) and the `onOrderStatus` and `onOnlineOrder` triggers. SMTP keys stay in **Secret Manager**; each business's own payment keys are stored server-only in `paymentAccounts`. No secret reaches the browser. See [Cloud Functions Reference](doc:api/cloud-functions).
- Staff sign in with **e-mail and password** (Firebase Authentication). Online Store visitors can book as guests (the store starts an anonymous session at checkout so the booking can be paid for), or create a store customer account to sign in and see **My orders** ([Customer Accounts](doc:store/customer-accounts)).
- Product images, logos and avatars are stored in **Cloud Storage**.
- The Rental Platform (with the Online Store inside it) and the Marketing Website are **two Firebase Hosting sites**.

![Booqora dashboard](/docs/booqora/images/platform-dashboard.webp "The Rental Platform dashboard: revenue, orders, upcoming pickups and returns")

## Key features

- **Orders with live availability**: draft → reserved → started (picked up) → returned, with automatic rental pricing, deposits, discounts, coupons and taxes.
- **Rental calendar** showing every pickup and return.
- **Inventory**: rental, sale and service products; trackable stock items with identifiers or bulk quantities; variations; bundles; collections; **downtime** for maintenance, repair or missing items; buffer time before and after each rental.
- **Pricing**: flat or fixed prices per hour, day, week or month, or tiered **pricing structures** with a minimum charge.
- **Customers** with addresses, default discounts, deposit rules, tax profiles and custom fields.
- **Documents**: quotes, contracts, invoices and packing slips with sequential numbers, finalising, signature requests, print and e-mail; PDF share and print in the Mobile App.
- **Online Store** at `/s/<your-store>` with your brand colour, collections, cross-sell, pickup or delivery, terms acceptance, coupons, SEO and online payment (full, down payment or deposit only).
- **Payments**: record cash, card, bank or UPI payments, take **Razorpay** checkout in the page or app, and send **Stripe** or **PayPal** payment links.
- **E-mail over SMTP**: booking confirmations, payment receipts and editable templates for orders, quotes, contracts and invoices.
- **Reports**: performance, products, availability, fulfilment, customers, coupons and activity.
- **Team**: invite staff as admin or member; owner, admin and member roles.
- **Bora**, a built-in assistant that answers questions about your workspace and links you to the right page.
- **Global search** (<kbd>Ctrl</kbd> + <kbd>K</kbd>), barcode lookup, CSV export and editable translations.
- **Mobile App** with a camera barcode scanner, quick create, native Razorpay checkout and PDF share.

## The recommended path

:::steps
### Read the requirements
Check [Requirements](doc:installation/requirements) and [Third-Party Service Costs](doc:admin/third-party-costs) so every account is ready.

### Create Firebase and connect the code
[Create the Firebase project](doc:installation/firebase-project), then [connect the code to it](doc:installation/connect-your-project).

### Deploy the backend
[Secrets & Environment](doc:installation/environment-configuration) → [Deploy functions, rules and indexes](doc:installation/backend-deploy).

### Publish the platform and website
[Build & deploy to Hosting](doc:installation/hosting) → [Create your first workspace](doc:installation/first-workspace) → [Setup Guide](doc:installation/setup-guide).

### Re-brand and publish the Mobile App
[App Prerequisites](doc:app/prerequisites) → [Release Build & Keystore](doc:app/deployment) → [Google Play](doc:app/play-console).
:::

## Where to go next

:::cards
- [Platform Overview](doc:admin/overview) What the Rental Platform manages and how access works.
- [Demo Instructions](doc:admin/demo-instructions) Live demo links and a 15-minute tour.
- [Installation Overview](doc:installation/overview) The full install, step by step.
- [FAQs](doc:faqs) Quick answers to common setup questions.
:::
