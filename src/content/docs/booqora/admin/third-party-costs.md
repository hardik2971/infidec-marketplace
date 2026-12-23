---
title: Third-Party Service Costs
description: Booqora is a one-time purchase. The external services it connects to (Firebase, payment gateways, SMTP, app stores, a domain) are billed by their providers, directly to you.
---

Booqora is a one-time purchase. The **external services it connects to are not included** and their costs are **not covered by the purchase price**. Their providers bill you directly. Nothing on this page is charged by Infidec: you open every account in your own name, with your own billing details, so you keep full control.

:::note Prices change
The figures below are typical list prices at the time of writing and are only a guide. Always check the provider's current pricing page for your country and currency before you launch.
:::

## What is required and what is optional

| Service | Needed for | Can you launch without it? |
|---|---|---|
| **Firebase (Blaze plan)** | Backend, database, logins, file storage, hosting, Cloud Functions | **No**, Booqora runs on Firebase |
| **Payment gateway** (Razorpay, Stripe, PayPal) | Online payments in the Online Store, the platform and the app | Yes, staff can still record cash, card, bank and UPI payments by hand |
| **Stripe or Razorpay for plan fees** | Only if you switch on [Subscription Plans](doc:admin/subscription-plans) and charge rental businesses | Yes, plans are off in the package |
| **SMTP e-mail** (e.g. Gmail / Google Workspace) | Booking confirmations, payment receipts, sending documents | Technically yes, but no e-mails are sent |
| **Domain name** | Your own platform, store and website addresses | Yes, the free `*.web.app` addresses work, but a domain is recommended |
| **Google Play developer account** | Publishing the Android app | Only if you skip Android |
| **Google Maps, SMS gateway or other add-ons** | Only if you add such an integration yourself | Yes, Booqora does not need them |

## Firebase

Booqora needs the **Blaze (pay-as-you-go)** plan because it uses Cloud Functions and Secret Manager, and the functions call external services (Razorpay, Stripe, PayPal, your SMTP server). Blaze still includes the free quota; you pay only above it.

| Product | Free quota (approx.) | What drives the bill |
|---|---|---|
| **Cloud Firestore** | 50,000 reads and 20,000 writes per day, 1 GiB stored | Opening lists and dashboards, Online Store visits, orders and activity logs |
| **Cloud Functions** | 2 million invocations per month | Payment configuration, checkout, verification, e-mails and the online-booking trigger |
| **Secret Manager** | A small number of active secret versions free, then a few cents each per month | Booqora binds **3 secrets** (SMTP) |
| **Authentication** | E-mail/password and anonymous sign-in are free for normal volumes | – |
| **Cloud Storage** | About 5 GB stored on the default bucket | Product images, logos, avatars |
| **Hosting** | 10 GB stored, about 360 MB per day of transfer | The Rental Platform (Flutter Web) and the Marketing Website |

Cloud Functions also use **Cloud Build** and **Artifact Registry** when you deploy. The cost is usually a few cents, but old container images can build up; Firebase offers to set a clean-up policy during the first deploy.

:::warning Set a budget alert on day one
In Google Cloud Console → **Billing → Budgets & alerts**, create a monthly budget with alerts at 50 %, 90 % and 100 %. Alerts do not stop spending, but they warn you quickly if something is wrong.
:::

Booqora keeps Firestore reads low by design: queries use a single `orderBy` or a single equality filter and the rest is filtered in the browser, and the platform enables the Firestore offline cache. A small rental business usually stays inside the free quota.

## Payment gateways

Gateways charge **per successful transaction**, not per month. Typical rates:

| Gateway | Typical fee | Notes |
|---|---|---|
| **Razorpay** | Around 2 % per domestic transaction in India; higher for international cards, Amex and some methods | Charged to the business that connects its own Razorpay account; charges in the store currency |
| **Stripe** | A percentage plus a small fixed fee per card payment; varies by country | Stripe Checkout charges in the store's own currency |
| **PayPal** | A percentage plus a fixed fee, higher for cross-border payments | Charged to the business that connects its own PayPal account; charges in the store currency when PayPal supports it |

Booqora itself adds no fee. See [Payment Gateways](doc:admin/payment-gateways).

If you switch on [Subscription Plans](doc:admin/subscription-plans), Stripe or Razorpay also charge their usual fee on every plan payment, paid from the platform owner's account.

## SMTP e-mail

Booqora sends e-mail through any SMTP server (`MAIL_HOST`, default `smtp.gmail.com`, port 587). A **Gmail** or **Google Workspace** mailbox with an app password works. Google Workspace is billed per user per month. Free Gmail accounts have daily sending limits, so a busy business should use Workspace or a transactional e-mail provider that offers SMTP. See [Email (SMTP) & Templates](doc:admin/email-smtp).

## Google Play

A one-time **US$25** registration fee per developer account. New personal accounts must run a closed test with a minimum number of testers for a set period before production access; check the current rule in the Play Console. See [Google Play Listing & Review](doc:app/play-console).

## iOS

The package does not include an iOS app ([iOS (Not Included)](doc:app/ios)). If you decide to configure iOS yourself, the Apple Developer Program membership (yearly fee) and a Mac are additional costs.

## Domain name

A `.com` domain typically costs roughly US$10–20 per year from any registrar. Firebase Hosting provides the **SSL certificate free** for custom domains. See [Custom Domains & SSL](doc:installation/domains).

**Next:** [Installation Overview →](doc:installation/overview)
