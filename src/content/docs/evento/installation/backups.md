---
title: Testing, Backups & Monitoring
description: Test your Evento installation end to end with the included scripts, protect Firestore with backups, and monitor functions, the audit log and costs.
---

All of Evento's data lives in **Cloud Firestore**: users, events, orders, tickets, RSVPs, chats, posts, plans, organizations and the admin audit log. Media lives in **Cloud Storage**. This page covers the automated checks that ship with Evento, how to back the data up, and what to watch once you are live.

## Automated tests

The scripts in `tools/` run against your **deployed** project, signed in through the Auth REST API, so the real security rules and functions are exercised. They need `secret/evento-infidec-firebase.json` and `secret/web-config.json` for your project ([Secrets & Environment](doc:installation/environment-configuration)). Full details are in [Test & Maintenance Tools](doc:api/tools).

| Script | What it checks | Needs first |
|---|---|---|
| `node tools/live_test.js` | About 40 end-to-end checks: security rules, pricing and promo codes, a paid booking, idempotent checkout, check-in, cancel and refund, create + publish + RSVP ("Evento Live Test Meetup"), connections, chat, feed triggers, plans and AI. Results go to `tools/live_test_results.json` | The `tools/seed.js` accounts |
| `node tools/live_test.js --clean` | Removes the live test event and everything tagged `liveTest: true` | – |
| `node tools/plans_test.js` | 12 checks of prepaid plans: limits after the end date, AI intro allowances, renewal, reminder, downgrade and subscription expiry. Results go to `tools/plans_test_results.json` | `PAYMENTS_MODE=test` |
| `node tools/admin_smoke.js` | Calls every admin callable as a super admin, and checks that a normal user and a support user get *permission denied*. Only changes data it creates (throwaway `admin.smoke.*` accounts, "Admin Smoke Test Event", fixtures tagged `adminSmoke`) and removes it at the end. Results go to `tools/admin_smoke_results.json` | The `tools/seed.js` accounts (it creates and deletes its own throwaway super admin) |
| `node tools/admin_cleanup.js [--apply]` | Removes leftovers of an interrupted `admin_smoke.js` or `admin_tour.js` run (dry run without `--apply`) | – |
| `node tools/reconcile.js --dry` | Reports drift in denormalised counters (event stats, profile stats, points, duplicate badges). Run without `--dry` to fix | – |

```bash title="Terminal"
node tools/seed.js                                                       # test accounts (once)
node tools/live_test.js
node tools/plans_test.js
node tools/admin_smoke.js
node tools/reconcile.js --dry
```

:::warning Run the tests on a staging project
The tests create and then delete real documents and `@example.com` accounts with the demo password. Run them on a staging or demo project. On production, remove the test accounts afterwards (`node tools/seed.js --clean`; `node tools/admin_cleanup.js --apply` if a run was interrupted).
:::

## Option 1: Firestore scheduled backups (recommended)

Firestore can take daily or weekly backups of the whole database itself, with no code and no bucket to manage.

```bash title="Terminal"
# Daily backup, kept for 14 days
gcloud firestore backups schedules create \
  --database="(default)" \
  --recurrence=daily \
  --retention=14d \
  --project=your-firebase-project-id

# List schedules and existing backups
gcloud firestore backups schedules list --database="(default)" --project=your-firebase-project-id
gcloud firestore backups list --project=your-firebase-project-id
```

To recover, restore a backup into a **new** database ID with `gcloud firestore databases restore`, check it, then copy what you need back. You can also manage schedules in the Google Cloud Console under **Firestore → Disaster recovery**. Backups are billed by storage size.

## Option 2: Manual export to Cloud Storage

An export is a snapshot you can keep as long as you like, download, or import into another project.

```bash title="Terminal"
# Export everything
gcloud firestore export gs://your-firebase-project-id.firebasestorage.app/backups/$(date +%F) \
  --project=your-firebase-project-id

# Export only money-related collections
gcloud firestore export gs://your-firebase-project-id.firebasestorage.app/backups/orders-$(date +%F) \
  --collection-ids=orders,tickets,subscriptions,hostPlans \
  --project=your-firebase-project-id

# Import an export (overwrites documents with the same IDs)
gcloud firestore import gs://your-firebase-project-id.firebasestorage.app/backups/2027-01-01 \
  --project=your-firebase-project-id
```

Add an **Object Lifecycle** rule on the `backups/` prefix to delete old exports automatically.

:::warning Storage files are not in a Firestore export
Photos, post media and chat media are in Cloud Storage under `users/`, `posts/`, `events/`, `chats/` and `orgs/`. To back them up, copy the bucket to a second bucket on a schedule (for example with a Storage Transfer Service job), or turn on **object versioning** for the bucket. Authentication accounts are not in Firestore either; export them with `firebase auth:export users.json --project your-firebase-project-id` and keep the file private.
:::

## Point-in-time recovery

Turn on **Point-in-time recovery (PITR)** in **Firestore → Disaster recovery** to read or recover data as it was at any minute in the last 7 days. It is the best protection against a mistaken bulk delete (for example running a `--clean` script on the wrong project). It adds storage cost.

## What else to keep safe

| Item | Where it lives | How to back it up |
|---|---|---|
| Source code with your changes | Your Git repository | Push to GitHub or another remote |
| Service-account key | `secret/` on your computer | Password manager; rotate if it leaks |
| Payment gateway keys, webhook signing secrets, SMTP login | Secret Manager (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD`) | Password manager; rotate in the provider dashboard if one leaks, then `secrets:set` again and redeploy |
| `functions/.env` (`PAYMENTS_MODE`, client IDs, currencies, `MAIL_*`, `GEMINI_API_KEY`) | Your computer (git-ignored) | Password manager or a private copy |
| Android upload keystore and `key.properties` | Your computer | Store offline and in a password manager; see [Android Release & Keystore](doc:app/deployment) |
| iOS signing certificates | Your Apple Developer account and Mac | Keychain export; see [iOS Build & App Store](doc:app/ios) |
| Hosting releases | Firebase Hosting | Kept automatically; roll back in **Release history** |

## Monitoring

### Cloud Functions

```bash title="Terminal"
firebase functions:log --project your-firebase-project-id
```

Or open **Functions → Logs** in the console. Unexpected errors inside a callable are logged with `console.error` and returned to the user as *"Something went wrong."* (or the error message); failed in-app notifications are logged as `notify failed`, failed emails as `mail failed` (with a masked address; every attempt is also in the `mailLog` collection), payment provider errors as `createPayment provider error`, `verify provider error`, `refund failed` or `auto-refund failed`, webhook errors as `paymentWebhook`, and Gemini errors as `gemini failed` (the template generator then answers instead). Watch `refund failed` closely: it means a customer has not been refunded yet. In Google Cloud Console → **Logging → Log-based alerts**, create an alert on `severity>=ERROR` for the functions so you hear about problems by e-mail.

### The scheduler

`reminders` runs every 15 minutes. If event reminders, Network Sync reminders or scheduled campaigns stop arriving, check its runs in **Cloud Scheduler** and its logs.

### Admin activity

Every Admin Panel action, and every role change made with `tools/set_admin.js`, is written to `adminAudit` and shown in the **Audit Log** module with a before/after diff. Review it regularly, especially refunds, role changes and broadcasts. See [Audit Log](doc:admin/audit-log).

### Data consistency

Run `node tools/reconcile.js --dry` now and then. After normal use it should report **0 change(s)**; drift points to an interrupted trigger or a manual edit in the console.

### Usage and cost

- **Firebase console → Usage and billing** shows Firestore reads and writes, function invocations and storage per day.
- Keep the **budget alert** from [Create the Firebase Project](doc:installation/firebase-project#2-upgrade-to-the-blaze-plan) in place.
- **Hosting → Usage** shows bandwidth for the web app and the Admin Panel.

**Next:** [Sign-in & Navigation →](doc:admin/sign-in-navigation)
