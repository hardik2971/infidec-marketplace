---
title: Requirements
description: Software to install on your computer and the accounts you need before installing QwikMart.
---

Install these tools on the computer you use to set up QwikMart (Windows, macOS or Linux). You do **not** need a server.

:::warning Android only
The Customer App and the Delivery Boy App are provided **for Android only**. iOS is not set up in this package, so you do not need a Mac, Xcode or an Apple Developer account.
:::

## Technical requirements (summary)

| Requirement | Version |
|---|---|
| **Flutter SDK** | 3.41+ stable (Dart `>=3.11.1 <4.0.0`) |
| **Node.js** | **22 LTS** — required by the Next.js website, the Next.js Admin Panel and the Cloud Functions runtime (`nodejs22`) |
| **Next.js** | 15 (installed with `npm install`, no global install) |
| **Java JDK** | 21 |
| **Android SDK** | API 36 (`compileSdk` / `targetSdk` 36), `minSdk` 24 |
| **Firebase plan** | Blaze (pay-as-you-go) — needed for Cloud Functions and outbound calls |

## Software

| Tool | Version | Used for | Check with |
|---|---|---|---|
| **Node.js** | 22 LTS | Backend build, Admin Panel, Web Portal, Firebase CLI | `node -v` |
| **npm** | 10+ (comes with Node.js) | Installing packages | `npm -v` |
| **Firebase CLI** | 14+ (included in `firebase/` as a dev dependency) | Deploying functions, rules, indexes and Hosting | `npx firebase --version` |
| **Java JDK** | 21 (LTS) | Firebase Emulator Suite (local testing) and Android builds | `java -version` |
| **Git** | Latest (optional) | Version control for your own changes | `git --version` |
| **Flutter SDK** | 3.41+ (stable) | Customer and Delivery Boy apps | `flutter --version` |
| **Android Studio** | Latest stable, with Android SDK Platform 36 | Android SDK, emulator, signing | — |
| **Code editor** | VS Code or Android Studio | Editing configuration | — |

:::tip Windows users
Android Studio ships a Java runtime. Add it to your `PATH` so the emulators and Gradle can use it, for example `C:\Program Files\Android\Android Studio\jbr\bin`. Use **Git Bash** or PowerShell for the commands in these docs.
:::

## Verify the tools

```bash
node -v            # v22.x
java -version      # 21.x
flutter doctor -v  # all Android checks green
```

## Accounts

| Account | Why | Cost |
|---|---|---|
| **Google account** + **Google Cloud billing account** | Firebase project on the Blaze plan | Pay as you go, see [costs](doc:admin/third-party-costs) |
| **GitHub** (or GitLab) | Optional: keep your customised copy under version control | Free |
| **Google Play Console** | Publish the Android apps | US$25 once |
| **Razorpay** or another gateway (optional) | Online payments | Per transaction |
| **SMTP provider** (optional) | Transactional e-mail | Usually free for low volume |

## Firebase services used

You will enable these in the next step. QwikMart uses only Google-managed services:

- **Authentication** — Email/Password, Phone and Anonymous providers
- **Cloud Firestore** — Native mode database
- **Cloud Functions** (2nd gen, Node.js 22) — requires the Blaze plan
- **Cloud Storage** — images and documents
- **Cloud Messaging** — push notifications
- **Hosting** — Admin Panel and Web Portal (Next.js web frameworks support; the server part runs on Cloud Functions in `asia-south1`)

## Choose a region

All Cloud Functions run in **`asia-south1` (Mumbai)** by default, which is ideal for India. If your customers are elsewhere, choose the Firestore location closest to them when you create the database, and change the functions region in `firebase/functions/src/shared/firebase.ts` (`REGION`) **and** in every client (see [Environment Configuration](doc:installation/environment-configuration)).

:::warning The Firestore location cannot be changed later
Pick it carefully when you create the database — it is permanent for the project.
:::

:::note Costs not covered by the purchase price
Firebase usage above the free tier, SMS / OTP, payment gateway fees, e-mail providers, paid maps or location services, domains and app store accounts are billed by those providers directly to you. See [Third-Party Service Costs](doc:admin/third-party-costs).
:::

**Next:** [Create the Firebase Project →](doc:installation/firebase-project)
