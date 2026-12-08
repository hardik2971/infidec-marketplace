---
title: Secrets & Environment
description: Configure Booqora's Cloud Functions — three Secret Manager secrets for the platform e-mail (SMTP) and the non-secret functions/.env file. Payment keys are not set here; every business connects its own accounts in the platform.
---

Booqora's Cloud Functions read their configuration from two places:

| Where | What | Who can see it |
|---|---|---|
| `platform/functions/.env` | **Non-secret** values: SMTP host and port, extra return origins | Deployed with the functions; create it from `functions/.env.example` |
| **Secret Manager** | **Secrets**: the SMTP credentials used to send e-mail | Only the functions that bind them |

:::note Payment keys are not installation secrets
There are **no** platform-wide Razorpay, Stripe or PayPal keys. Every workspace (rental business) connects its **own** payment accounts in *Settings → Payment providers*, and customer payments go directly into that business's account. The keys are stored server-only in `paymentAccounts/{workspaceId}`. See [Payment Gateways](doc:admin/payment-gateways).
:::

:::danger Never put secrets in the apps or source code
The Rental Platform and the Mobile App hold **no** payment or SMTP secrets. Razorpay's public Key ID is handed to the browser by `paymentConfig` / `createPayment` only when a checkout opens. Never commit service-account JSON files, keystores or a file with real secret values.
:::

## 1. The three secrets

These names are declared with `defineSecret()` at the top of `functions/index.js`. **All three must exist** in Secret Manager before you deploy.

| Secret | Used for | Bound by |
|---|---|---|
| `MAIL_USERNAME` | SMTP login | `verifyPayment`, `sendEmail`, `onOnlineOrder` |
| `MAIL_PASSWORD` | SMTP password (for Gmail, an **app password**) | same |
| `MAIL_FROM_ADDRESS` | The address e-mails are sent from | same |

E-mails are sent with each business's own name, reply-to address and footer ([Email & SMTP](doc:admin/email-smtp)).

## 2. Create the secrets

Run each command from `platform/`. The CLI prompts for the value and enables the Secret Manager API on first use.

```bash title="Terminal"
cd platform
firebase functions:secrets:set MAIL_USERNAME
firebase functions:secrets:set MAIL_PASSWORD
firebase functions:secrets:set MAIL_FROM_ADDRESS
```

### Keeping the values in one local file

It is convenient to keep the values in one **git-ignored** file and set the secrets from it. Add a `secret/` folder at the repository root to your `.gitignore` for this:

```bash title="secret/.env (never commit this file)"
MAIL_USERNAME=bookings@yourrentals.com
MAIL_PASSWORD=<your-smtp-app-password>
MAIL_FROM_ADDRESS=bookings@yourrentals.com
```

Set one secret from a value without typing it into the prompt:

```bash title="Terminal"
printf '%s' "bookings@yourrentals.com" | firebase functions:secrets:set MAIL_USERNAME --data-file=-
```

After changing a secret, **redeploy the functions** so they pick up the new version.

## 3. Check `functions/.env`

`functions/.env` holds settings that are not secret. The package ships `functions/.env.example`; copy it to `functions/.env` (same folder) and adjust it:

```bash title="platform/functions/.env"
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587                # 465 = SSL, 587 = STARTTLS
EXTRA_RETURN_ORIGINS=        # optional, comma separated, e.g. https://app.yourrentals.com
```

| Variable | Default | Effect |
|---|---|---|
| `MAIL_HOST` | `smtp.gmail.com` | SMTP server |
| `MAIL_PORT` | `587` | Port 465 turns on implicit TLS (`secure: true`) |
| `EXTRA_RETURN_ORIGINS` | empty | Extra origins accepted as Stripe / PayPal return URLs, for example a custom domain of the Rental Platform |

The **store currency** is chosen when a workspace is created and lives in *Settings → Pricing*. Every payment provider charges in that currency.

## 4. Local testing with the emulator (optional)

If you run the Functions emulator, put local secret values in `functions/.secret.local` (same `NAME=value` format). `firebase.json` excludes this file from deploys; add it to your `.gitignore` as well. See [Localhost Setup](doc:installation/localhost-setup).

## 5. Payment providers

After the deploy, each business connects its own Razorpay, Stripe or PayPal account in the platform, switches providers on or off and chooses what customers pay at checkout (nothing, full amount, a down payment or the deposit). See [Payment Gateways](doc:admin/payment-gateways) and [Checkout & Fulfilment](doc:store/checkout).

**Next:** [Deploy Functions, Rules & Indexes →](doc:installation/backend-deploy)
