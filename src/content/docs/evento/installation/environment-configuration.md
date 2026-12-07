---
title: Secrets & Environment
description: Create the service-account key for Evento's tools, store the payment gateway and SMTP secrets in Secret Manager, fill functions/.env, and set the build-time flags of the app and Admin Panel.
---

Evento keeps every secret on the server. Payment gateway keys and the SMTP login live in **Google Secret Manager**; non-secret settings (currencies, PayPal environment, mail host, payments mode) live in `functions/.env`; the scripts in `tools/` use a service-account key in `secret/`. This page covers all four kinds of settings:

| Where | What | Who can see it |
|---|---|---|
| `secret/` folder at the package root (git-ignored) | Your **service-account key**, web config and (optionally) `.env` with test keys for the scripts in `tools/` | Only your computer |
| **Secret Manager** | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RAZORPAY_KEY_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD` | Only the functions that declare them, and project owners |
| `evento_backend/functions/.env` (git-ignored) | Non-secret settings: `PAYMENTS_MODE`, currencies, `PAYPAL_CLIENT_ID`, `RAZORPAY_KEY_ID`, `MAIL_*`, `GEMINI_API_KEY` | Deployed with the functions; readable by project owners in Google Cloud |
| `--dart-define` flags at build time | `DEMO_LOGINS` for the app and the Admin Panel | Compiled into the build |

:::danger Never put secrets in the apps or in Git
The Evento app and the Admin Panel hold **no** secret keys. The service-account key gives full admin access to your project: keep it only in `secret/`, never commit it, never copy it into `evento_app/` or `evento_admin/`, and never send it to anyone (including support). The package's `.gitignore` already excludes `secret/`, `.env`, `.env.*` and `**/functions/.env*`.
:::

## 1. Create the service-account key for the tools

The scripts in `tools/` (`set_admin.js`, `seed_demo.js`, `live_test.js`, `admin_smoke.js`, `reconcile.js`, `cleanup_demo_noise.js`, `admin_cleanup.js`) use the **Firebase Admin SDK**, which needs a service-account key for **your** project.

:::steps
### Generate the key
In the Firebase console open **Project settings → Service accounts → Firebase Admin SDK** and click **Generate new private key**. A JSON file downloads.

### Save it where the scripts look for it
Create a `secret/` folder at the package root (next to `evento_app/` and `tools/`) and save the file as `secret/evento-infidec-firebase.json`. The scripts load this exact path; if you want another name, change it in `tools/*.js`.

### Add the web config
Save your web app config as `secret/web-config.json` ([Connect the Code](doc:installation/connect-your-project#5-prepare-the-tools)).

### Keep it safe
Store a copy in your password manager. If the key ever leaks, delete it in **Google Cloud Console → IAM & Admin → Service accounts → Keys** and generate a new one.
:::

```text title="Package root"
secret/                          ← create this, git-ignored
  evento-infidec-firebase.json   your service-account key
  web-config.json                your web app config
tools/
evento_app/
evento_admin/
evento_backend/
```

## 2. Secret Manager secrets

`functions/src/secrets.js` declares six secrets with `defineSecret`. The functions that charge, refund or send email list them in their options ([Secrets per function](doc:api/cloud-functions#secrets-per-function)), so **all six must exist before you deploy those functions**, even for a provider you do not use. Secret Manager needs the Blaze plan; the first `secrets:set` enables the API for you.

| Secret | Value | Needed for |
|---|---|---|
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_...` for test mode) | Stripe Checkout and refunds |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of your Stripe webhook endpoint | Verifying `paymentWebhook` calls from Stripe |
| `PAYPAL_CLIENT_SECRET` | PayPal REST app secret (sandbox or live) | PayPal orders and refunds |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret | Razorpay Payment Links and refunds |
| `MAIL_USERNAME` | SMTP login, e.g. `noreply@yourdomain.com` | Every email |
| `MAIL_PASSWORD` | SMTP password or Gmail app password | Every email |

Write each value to a temporary file and store it with `--data-file`, so it never lands in your shell history:

```bash title="Terminal"
cd evento_backend
firebase functions:secrets:set STRIPE_SECRET_KEY --data-file ./stripe_key.txt --project your-project-id
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET --data-file ./stripe_whsec.txt --project your-project-id
firebase functions:secrets:set PAYPAL_CLIENT_SECRET --data-file ./paypal_secret.txt --project your-project-id
firebase functions:secrets:set RAZORPAY_KEY_SECRET --data-file ./razorpay_secret.txt --project your-project-id
firebase functions:secrets:set MAIL_USERNAME --data-file ./mail_user.txt --project your-project-id
firebase functions:secrets:set MAIL_PASSWORD --data-file ./mail_pass.txt --project your-project-id
```

Delete the temporary files afterwards. Without `--data-file` the CLI prompts for the value instead. After changing a secret, redeploy the functions that use it: they read secrets only when an instance starts.

:::tip A provider you do not use
Store a single space or an empty line as its secret (for example a file with just a newline). The code trims every value, so a blank secret counts as **not configured** and the provider is simply not offered. PayPal needs both `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`, Razorpay both `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. A blank SMTP login means emails are logged as `not-configured` and nothing is sent.
:::

How to get each key, register the webhooks and test them: [Payment Gateways](doc:admin/payment-gateways) and [Email (SMTP) & Templates](doc:admin/email-smtp).

## 3. `functions/.env`

Copy `evento_backend/functions/.env.example` to `functions/.env` (git-ignored; only the example is committed) and fill in your values. The Firebase CLI loads it into `process.env` when it deploys the functions.

| Variable | Default | Effect |
|---|---|---|
| `PAYMENTS_MODE` | `test` | `test` keeps the simulated **Demo card** checkout next to the gateways (demos, QA scripts, seeding). `live` refuses simulated paid checkouts, so every paid order goes through a gateway |
| `STRIPE_CURRENCY` | `USD` | Currency Stripe charges in |
| `PAYPAL_CLIENT_ID` | empty | PayPal REST app client ID |
| `PAYPAL_ENV` | `sandbox` | `sandbox` or `live` (`api-m.sandbox.paypal.com` or `api-m.paypal.com`) |
| `PAYPAL_CURRENCY` | `USD` | Currency PayPal charges in |
| `RAZORPAY_KEY_ID` | empty | Razorpay key ID (`rzp_test_...` = test mode) |
| `RAZORPAY_CURRENCY` | `INR` | Currency Razorpay charges in. Evento prices are USD, so Razorpay is hidden unless this is `USD` or an FX rate is set |
| `PAYMENTS_FX_USD_INR` | unset | Optional fixed rate (e.g. `84.0`) to charge USD prices in INR through Razorpay |
| `RAZORPAY_WEBHOOK_SECRET` | unset | Optional: verifies `x-razorpay-signature` on Razorpay webhooks (the payment is re-checked with Razorpay either way) |
| `MAIL_HOST` | `smtp.gmail.com` | SMTP server |
| `MAIL_PORT` | `587` | `465` always uses implicit TLS |
| `MAIL_SCHEME` | `smtp` | `smtp`, `tls` or `starttls` = STARTTLS (587); `ssl` or `smtps` = implicit TLS (465) |
| `MAIL_FROM_ADDRESS` | empty (uses `MAIL_USERNAME`) | From address |
| `MAIL_FROM_NAME` | `Evento` | From name |
| `MAIL_LOGO_URL` | `<APP_URL>/icons/Icon-192.png` | Logo in the email header |
| `MAIL_BLOCK_DOMAINS` | `example.com`, `example.org`, `example.net`, `.test`, `.invalid`, `.example`, `.localhost` | Recipient domains that are never emailed (`skipped-example`) |
| `TEST_EMAIL_TO` | unset | Testing only: redirects **all** mail to one inbox |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | empty, `gemini-2.0-flash` | Google Gemini for the AI features (below) |

```bash title="evento_backend/functions/.env (never commit this file)"
PAYMENTS_MODE=test
STRIPE_CURRENCY=USD
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_ENV=sandbox
PAYPAL_CURRENCY=USD
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_CURRENCY=INR
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SCHEME=smtp
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME=Evento
```

### Set `GEMINI_API_KEY`

Create a key in [Google AI Studio](https://aistudio.google.com), then create `evento_backend/functions/.env`:

```bash title="evento_backend/functions/.env (never commit this file)"
GEMINI_API_KEY=<your-gemini-api-key>
GEMINI_MODEL=gemini-2.0-flash
```

Redeploy the functions that use it (or all functions):

```bash title="Terminal"
cd evento_backend
firebase deploy --only functions:generateEventDraft,functions:generateDescription,functions:askAiEvents,functions:aiIntro
```

`ai.js` reads the key once when a function instance starts, so a redeploy is always needed after changing it.

:::warning About `firebase functions:secrets:set GEMINI_API_KEY`
The project README suggests storing the Gemini key as a secret. Cloud Functions v2 only exposes a secret to a function that declares it, and `GEMINI_API_KEY` is not declared in `secrets.js`, so on its own that command does **not** reach the code. Use one of these two working options:

- **Option A (simplest):** put `GEMINI_API_KEY=...` in `evento_backend/functions/.env` as shown above (never committed) and redeploy.
- **Option B (Secret Manager):** run `firebase functions:secrets:set GEMINI_API_KEY`, add `defineSecret('GEMINI_API_KEY')` to `functions/src/secrets.js`, and pass it in the `secrets` option of the AI callables (`generateEventDraft`, `generateDescription`, `askAiEvents`, `aiIntro`), the same way the payment functions pass `S.PAY`. Then redeploy them.

See [AI Features (Gemini)](doc:app/ai-features) and the [Cloud Functions Reference](doc:api/cloud-functions).
:::

## 4. Script environment variables

| Variable | Used by | Effect |
|---|---|---|
| `EVENTO_ADMIN_PASSWORD` | `tools/set_admin.js --create` | Password for an account the script creates. Default `Evento@2026`. **Always set it** for real staff accounts |
| `BATCH` | `tools/deploy_batches.sh`, `tools/deploy_admin_functions.sh` | Functions per deploy batch (default `15`) |
| `EVENTO_BASE` | `tools/payments_smoke.js`, `docs/qa/scripts/payments_e2e.js` | App origin the test payments return to |

`tools/payments_smoke.js` and `tools/mail_test.js` also read `secret/.env`, which you create with **test** keys and SMTP settings using the same names as above. It is git-ignored with the rest of `secret/`. See [Test & Maintenance Tools](doc:api/tools).

```bash title="Terminal"
EVENTO_ADMIN_PASSWORD='<a-strong-password>' node tools/set_admin.js you@yourcompany.com super_admin --create
```

On Windows PowerShell set it first with `$env:EVENTO_ADMIN_PASSWORD = "<a-strong-password>"`.

## 5. Build-time flags (app and Admin Panel)

| Flag | Default | Effect |
|---|---|---|
| `--dart-define=DEMO_LOGINS=false` | `true` | Hides the **Try a demo account** panel on the sign-in screen. Use it for every production build of `evento_app` and `evento_admin` |

```bash title="Terminal"
flutter build web --release --dart-define=DEMO_LOGINS=false
```

## 6. Constants in code

A few settings are constants rather than variables. Change them in code when you need to:

| Constant | File | Meaning |
|---|---|---|
| `REGION` | `functions/src/common.js` | Functions region, `asia-south1` |
| `APP_URL` | `functions/src/common.js` | Your web app address: links in notifications and emails, fallback payment return URL |
| `returnOrigin` allowlist | `functions/src/payments.js` | App origins a payment may return to (`https://evento-infidec.web.app`, `https://evento-infidec.firebaseapp.com`, plus `localhost`). Replace with your Hosting domains and any custom domain |
| `_hostedAppOrigin` | `evento_app/lib/features/payments/payment_flow.dart` | Web app the payment page returns to on Android and iOS |
| Footer link text | `functions/src/mail.js` (`layout`) | The email footer shows `evento-infidec.web.app`; change it to your domain |
| `AppConfig.webUrl`, `supportEmail` | `evento_app/lib/core/config/app_config.dart` | Public links and the support e-mail |
| `AppConfig.paymentsTestMode` | same file | `true` in the package but not read by the checkout; the real mode comes from `PAYMENTS_MODE` and your keys ([Payment Gateways](doc:admin/payment-gateways)) |
| Plan prices, packs, allowances and fees | `evento_app/lib/core/config/plans.dart` **and** `functions/src/plans.js` | Change both together; the server's `quoteOrder` is the source of truth |

**Next:** [Deploy Functions, Rules & Indexes →](doc:installation/backend-deploy)
