---
title: Troubleshooting
description: Fix the most common OmniConnect installation problems, from CORS and websocket errors to deploy failures, webhook verification and messages that do not send.
---

This page collects real problems seen when installing and running OmniConnect, with their cause and fix. Most of them come down to one of three things: a URL that still points at `localhost` or an old domain, a background service that is not running, or a value baked into a Next.js build before it was changed.

Start with the quick checks, then find your symptom below.

## Quick checks

```bash title="Server"
curl -s https://api.yourdomain.com/api/v1/health                 # {"success":true,...,"data":{"status":"ok"}}
systemctl is-active omniconnect-queue omniconnect-reverb php8.3-fpm nginx mysql
tail -n 50 /var/www/omniconnect-api/shared/storage/logs/laravel-$(date +%F).log
grep -E '^(APP_URL|FRONTEND_URL|WEBSITE_URL|REVERB_HOST|REVERB_PORT|REVERB_SCHEME)=' /var/www/omniconnect-api/shared/.env
```

In the browser, open the developer tools on the platform: the **Console** shows CORS and websocket errors, **Network** shows which URL the platform is really calling.

## CORS errors

**Symptom:** the browser console shows *blocked by CORS policy: No 'Access-Control-Allow-Origin' header* and sign-in or every request fails.

**Cause:** the API only allows the two origins in `FRONTEND_URL` and `WEBSITE_URL` (`config/cors.php`):

```php title="api/config/cors.php"
'paths' => ['api/*', 'sanctum/csrf-cookie', 'broadcasting/auth'],
'allowed_origins' => array_filter([env('FRONTEND_URL', 'http://localhost:3001'), env('WEBSITE_URL', 'http://localhost:3000')]),
```

**Fix:**

1. Set the exact origins, with `https://`, no trailing slash and no path:
   ```ini title="shared/.env"
   FRONTEND_URL=https://app.yourdomain.com
   WEBSITE_URL=https://www.yourdomain.com
   ```
2. Refresh the cached configuration: `sudo -u www-data php8.3 artisan optimize` in `/var/www/omniconnect-api/current`.
3. If you serve the platform from two addresses (for example the `.web.app` address and a custom domain), only the one in `FRONTEND_URL` works. Use the custom domain everywhere.
4. A CORS error can also hide a server error: a `500` page has no CORS headers. Check the Laravel log.

## Websocket not connecting

**Symptom:** the inbox does not update live; the console shows *WebSocket connection to 'wss://…/app/…' failed*, or the platform tries `ws://localhost:8080`.

| Check | Fix |
|---|---|
| Is Reverb running? | `systemctl status omniconnect-reverb`, and `tail /var/www/omniconnect-api/shared/storage/logs/reverb.log` |
| Does Nginx proxy `/app`? | The `location /app` block with `Upgrade` / `Connection "Upgrade"` headers must be in the API site, proxying to `127.0.0.1:8090`. Test with `curl -i https://api.yourdomain.com/app/your-reverb-app-key` → a `4xx` from Reverb is fine, a Laravel `404` page means the block is missing. |
| Platform values | `NEXT_PUBLIC_REVERB_APP_KEY` must equal `REVERB_APP_KEY`; `NEXT_PUBLIC_REVERB_HOST=api.yourdomain.com`, `PORT=443`, `SCHEME=https`. Rebuild after changing them (delete `.next`). |
| API values | `REVERB_HOST=api.yourdomain.com`, `REVERB_PORT=443`, `REVERB_SCHEME=https` (Laravel publishes through Nginx at `/apps`), `REVERB_SERVER_HOST=127.0.0.1`, `REVERB_SERVER_PORT=8090` (must match the systemd unit and Nginx). |
| Is the queue running? | Broadcasts are queued. If `omniconnect-queue` is stopped, the socket connects but no events arrive. |
| Firewall or CDN | Port `8090` must **not** be opened publicly; everything goes through `443`. A proxy in front of Nginx must allow websockets. |

## 403 on `/broadcasting/auth`

**Symptom:** the websocket connects, but subscribing fails; the Network tab shows `POST https://api.yourdomain.com/broadcasting/auth` with `403` (or `401`).

| Cause | Fix |
|---|---|
| The user is not an active member of the business whose channel is requested | Expected for removed or deactivated members. Sign out and back in to refresh the workspace. |
| The bearer token is missing or expired (`401`) | Sign out and sign in again. The platform sends `Authorization: Bearer <token>` with the auth request. |
| CORS blocks the request | `broadcasting/auth` must stay in the CORS `paths` of `config/cors.php`, and `FRONTEND_URL` must match the platform origin. |
| Wrong host | The platform builds the auth URL from `NEXT_PUBLIC_API_URL` without `/api/v1`. If that variable points at another host, the request goes there. |

## Redirect loop to `/signin` on Firebase

**Symptom:** sign-in succeeds, but every page bounces back to `/signin` (or the page refreshes endlessly) on Firebase Hosting, while it works locally.

**Cause:** Firebase Hosting forwards **only** the cookie named `__session` to the server-side function. The platform's edge guard reads the sign-in state from `__session`. If that cookie is missing, renamed or blocked, the server thinks you are signed out.

**Fix:**

- Do not rename the `__session` cookie in `src/lib/auth-token.ts` or `src/proxy.ts`.
- Clear the site's cookies and sign in again, so the cookie is written fresh.
- Use HTTPS: on `https://` the cookies are written with `Secure`, and mixing `http://` and `https://` addresses loses them.
- Make sure you deployed the current build: an older build may not write `__session`.

## The platform calls `localhost`

**Symptom:** the deployed platform sends requests to `http://localhost:8000/api/v1` (visible in the Network tab), or the website links to `http://localhost:3001`.

**Cause:** `NEXT_PUBLIC_*` values are written into the JavaScript at **build time**. A production build loads `.env.local` too, and a cached `.next` folder can keep old values.

**Fix:**

1. Put the production values in **`.env.production.local`** in the app folder. It outranks `.env.local`.
2. Delete the build cache: `rm -rf platform/.next website/.next`.
3. Build and deploy again.

The platform falls back to `http://localhost:8000/api/v1` when `NEXT_PUBLIC_API_URL` is not set at all.

## "User code failed to load" on Firebase deploy

**Symptom:** `firebase deploy --only hosting` stops with *User code failed to load. Cannot determine backend specification. Timeout after 10000.*

**Cause:** the CLI loads the built Next.js server to discover its function, and a Next.js 16 app can take longer than the default timeout.

**Fix:** deploy with a longer discovery timeout:

```bash title="Terminal"
FUNCTIONS_DISCOVERY_TIMEOUT=120 firebase deploy --only hosting
```

On Windows PowerShell: `$env:FUNCTIONS_DISCOVERY_TIMEOUT=120; firebase deploy --only hosting`. Also check that `firebase experiments:enable webframeworks` was run on this computer.

## Cloud Functions API disabled or bucket `409` on a new project

**Symptom:** the first deploy to a brand-new Firebase project fails with *Cloud Functions API has not been used in project … or it is disabled*, *Permission denied to enable service*, or an HTTP `409` about a storage bucket.

**Cause:** the first deploy turns on Cloud Functions, Cloud Build, Artifact Registry and Cloud Run and creates their buckets. Google needs a moment before they are usable.

**Fix:**

1. Confirm the project is on the **Blaze** plan.
2. Wait one or two minutes and run the same deploy command again. It usually succeeds on the second try.
3. If it keeps failing, enable the four APIs by hand in Google Cloud console → **APIs & Services → Library**, then retry.

## Webhook verification fails

**Symptom:** Meta's **Verify and save** on the WhatsApp webhook fails, or messages sent to your number never reach the inbox.

| Response / log | Cause | Fix |
|---|---|---|
| `503` *Webhook verify token is not configured (WHATSAPP_WEBHOOK_VERIFY_TOKEN)* | The token is empty in the API `.env` | Set `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, run `artisan optimize`, verify again |
| `403` *Webhook verification failed.* | The token typed in Meta differs from the `.env` value | Copy the exact value (no spaces or quotes) into Meta |
| `401` *Invalid webhook signature.*, log *WhatsApp webhook rejected: bad signature* | `META_APP_SECRET` does not belong to the Meta app sending the webhook | Copy the **App secret** from Meta app → **App settings → Basic** |
| `503` *Webhook signature verification is not configured (META_APP_SECRET).* | Production requires the app secret | Set `META_APP_SECRET` |
| Meta cannot reach the URL | DNS, certificate or firewall | The callback URL must be `https://api.yourdomain.com/api/v1/webhooks/whatsapp` with a valid certificate |
| Verified, but no messages arrive | Webhook fields not subscribed, or the queue is stopped | Subscribe to the `messages` field in Meta, and check `systemctl status omniconnect-queue`: incoming events are stored first and processed by the queue |

Full setup: [WhatsApp Webhook](doc:providers/whatsapp-webhook).

## Messages are not sending

| Error shown | Cause | Fix |
|---|---|---|
| *Your WhatsApp number is not connected. Connect it from Settings → Channel first.* | No number connected to the workspace (always the case in the demo workspace) | Connect a number in **Settings → WhatsApp channel** |
| *The 24-hour customer service window is closed. Send an approved template message to re-open the conversation.* | The customer has not written to you in the last 24 hours, so WhatsApp only accepts templates | Send an approved template from the inbox; free text works again once the customer replies |
| Template messages fail or a template cannot be chosen | The template is still pending or was rejected by Meta | Check its status in **Campaigns → Your templates**; edit and resubmit rejected templates |
| Campaign stays in *sending* | The queue worker is stopped | Start `omniconnect-queue`. `campaigns:reap-stuck` re-dispatches stuck campaigns every 15 minutes. |
| Failed campaign messages are not retried automatically | The scheduler is not running, the campaign's automatic retries are off, or the failure is permanent (wrong number, rejected template) | Check the cron line and run `php artisan campaigns:retry-failed` once. Use **Retry** on the campaign report for permanent failures after fixing the cause ([Automatic retries](doc:admin/campaigns#automatic-retries)) |
| The AI agent stopped answering | The monthly AI replies are used up, or the trial or subscription has ended | Check usage in **Billing**. Chats handed to the team stay there until a rule or chatbot starts the agent again ([The monthly reply limit](doc:admin/ai-assistant#the-monthly-reply-limit)) |
| Messages fail with a Meta error (token, permissions) | The access token expired or lacks permissions | Use a permanent system-user token with `whatsapp_business_messaging` and `whatsapp_business_management` |

:::note The 24-hour window
WhatsApp lets businesses send free-form messages only within 24 hours of the customer's last message. OmniConnect marks expired conversations every minute (`inbox:expire-windows`). This is a Meta rule and cannot be turned off.
:::

## Queue not processing

**Symptoms:** incoming messages appear late or never, campaigns do not start, outgoing webhooks and e-mail reports are not delivered, realtime updates stop.

```bash title="Server"
systemctl status omniconnect-queue --no-pager
tail -n 50 /var/www/omniconnect-api/shared/storage/logs/queue.log
cd /var/www/omniconnect-api/current && sudo -u www-data php8.3 artisan queue:failed
```

| Cause | Fix |
|---|---|
| Service stopped or crashing | `sudo systemctl restart omniconnect-queue`; read `queue.log` for the error |
| `QUEUE_CONNECTION` is not `database` | Set `QUEUE_CONNECTION=database`, run `artisan optimize`, restart the worker |
| Worker runs old code after a deploy | `sudo systemctl restart omniconnect-queue` and `artisan queue:restart` |
| Permission errors on `storage/` | `sudo chown -R www-data:www-data /var/www/omniconnect-api/shared` |
| Jobs in `failed_jobs` | Fix the cause shown by `queue:failed`, then `artisan queue:retry all` |

## Scheduler not running

**Symptoms:** scheduled campaigns, social posts and voice campaigns never start, e-mail channels are not read, conversations are never marked expired or auto-solved, chatbot delays never resume, scheduled reports are not sent, payment statuses are not reconciled.

```bash title="Server"
cat /etc/cron.d/omniconnect
grep CRON /var/log/syslog | grep omniconnect | tail
cd /var/www/omniconnect-api/current && sudo -u www-data php8.3 artisan schedule:list
```

| Cause | Fix |
|---|---|
| Cron file missing | Copy `deployment/omniconnect.cron` to `/etc/cron.d/omniconnect` |
| Wrong owner, mode or name | Owner `root`, mode `644`, and no dot in the file name (cron ignores `omniconnect.cron` inside `/etc/cron.d`) |
| Missing newline at the end | Cron ignores a last line without a newline; add one |
| Wrong PHP path | Check `which php8.3` and fix `/usr/bin/php8.3` in the cron line |
| A task seems stuck | Tasks use `withoutOverlapping()`. After a crash, clear the lock with `sudo -u www-data php8.3 artisan cache:clear` |

## AI features not working

**Symptoms:** the AI actions are missing: no reply suggestions or summary in the inbox, no AI copy or compliance check in the template editor and campaign wizard, no AI flow generation for chatbots.

**Cause:** no AI key is set in the API `.env`, and the workspace has not added its own key under **Settings → AI providers**. The platform asks the API which AI features work (`features.ai_enabled` on `GET /api/v1/auth/me` and `GET /api/v1/auth/config`, and `GET /api/v1/ai/status`) and hides the ones that would fail. A direct API call without a key answers `501` *AI is not configured on the server.*

**Fix:** set a provider and key, then run `artisan optimize`:

```ini title="shared/.env"
# Anthropic
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-key

# or any OpenAI-compatible provider (OpenAI, Google Gemini, Groq, OpenRouter …)
AI_PROVIDER=openai
OPENAI_API_KEY=your-key
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
OPENAI_MODEL=your-model-name
```

Leave `OPENAI_BASE_URL` empty for OpenAI itself. Image generation uses its own keys (`NVIDIA_API_KEY`, `NVIDIA_IMAGE_MODEL`). See [AI Providers (Gemini, OpenAI, Claude)](doc:providers/ai).

## Plan limit and subscription errors

| Code | HTTP | Meaning | What to do |
|---|---|---|---|
| `SUBSCRIPTION_REQUIRED` | `402` | The trial ended and there is no active subscription | Choose a plan in **Billing → Switch plan** |
| `PLAN_UPGRADE_REQUIRED` | `403` | The feature (for example a chatbot node type or WhatsApp Flows) is not in the current plan | Upgrade to a plan that includes it |
| `PLAN_LIMIT_REACHED` | `403` | A count limit is reached (contacts, segments, campaigns per month, AI replies, seats, chatbots …). The response includes `limit` and `used`. | Remove unused items or upgrade |
| `IP_NOT_ALLOWED` | `403` | An API token was used from an address outside its **Allowed IPs** | Find the address in **Connectors → API logs** and add it to the token. If the logs show your proxy's or CDN's address for every caller, restore the real client IP in Nginx (`set_real_ip_from` and `real_ip_header`), because the API uses the address Nginx sees |

Plans and their limits come from the seeded subscription plans. If every workspace hits limits right after install, run `sudo -u www-data php8.3 artisan db:seed --force` so the plans exist. For a demo workspace, `php artisan omniconnect:demo-account` extends the trial. Details: [Billing, Plans & Limits](doc:admin/billing).

## Other problems

| Symptom | Fix |
|---|---|
| No e-mails (codes, invitations, reports) | `MAIL_MAILER=log` writes them to the log only. Configure SMTP; see [E-mail (SMTP)](doc:providers/email-smtp). Look for *OTP mail failed* in the log. |
| Sign-up asks for a code that never arrives | The sign-up code step is on (`SIGNUP_EMAIL_OTP=true`, or empty with a real mailer) but mail is not delivered. Fix SMTP, or set `SIGNUP_EMAIL_OTP=false` and run `artisan optimize`. |
| No Google, Facebook or Apple button on `/signin` | The platform's `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_FACEBOOK_APP_ID` or `NEXT_PUBLIC_APPLE_CLIENT_ID` is empty in the build. Set it and rebuild. See [Environment Configuration](doc:installation/environment-configuration#customer-platform-platform). |
| Google sign-in popup says the origin is not allowed | Add the platform address (for example `https://app.yourdomain.com`) to **Authorised JavaScript origins** of the Google OAuth client. See [Google Sign-In & Sheets](doc:providers/google). |
| Facebook sign-in shows *URL blocked* | Add `https://app.yourdomain.com/signin` to **Valid OAuth Redirect URIs** under Facebook Login in your Meta app. See [Meta App & WhatsApp Cloud API](doc:providers/meta-app). |
| `500` after a deploy with *No application encryption key* | `APP_KEY` is empty. Restore the original key from your `.env` backup. Never generate a new one on a live installation. |
| Uploaded images return `404` | The `public/storage` link is missing in the active release: `sudo ln -sfn ../storage/app/public /var/www/omniconnect-api/current/public/storage` |
| `413 Request Entity Too Large` on uploads | Nginx allows `client_max_body_size 32m`. Raise it, and PHP's `upload_max_filesize` / `post_max_size`, for bigger files. |
| Nginx will not reload after adding the site | Run `sudo nginx -t` to see the error. On a shared server, remove the OmniConnect link from `sites-enabled` first so the other sites keep working. |
| Certificate request fails | The A record must point at the server and port `80` must be reachable; the `/.well-known/acme-challenge/` location must serve `/var/www/certbot`. |
| A feature uses an odd value after you blanked a key in `.env` (for example phone numbers without a country code) | In Laravel an empty `KEY=` can replace a built-in default. Delete the whole line instead of leaving it empty, then run `artisan optimize`. See [Environment Configuration](doc:installation/environment-configuration#how-to-read-the-tables). |
| Every page of the platform says *Network error* | `NEXT_PUBLIC_API_URL` must include `/api/v1` and the API must be reachable from the browser over HTTPS. Rebuild the platform after fixing it. |
| The two Next.js apps are down after a reboot | Run `pm2 save` and the command printed by `pm2 startup` once. Check with `pm2 status`. |
| Checkout says *This plan is not available for Razorpay checkout yet.* or that the plan is not on sale | The tier needs both a price (`PLAN_*`) and a gateway ID (`RAZORPAY_PLAN_*` or `CREEM_PRODUCT_*`), followed by `config:cache` and the plan seeder. See [Environment Configuration](doc:installation/environment-configuration#plan-prices-and-gateway-ids). |
| E-mail channel receives nothing | The scheduler runs `email:poll` every 2 minutes and the queue worker reads each mailbox: both must run. Mail servers on private addresses are refused unless `EMAIL_CHANNEL_ALLOW_PRIVATE_HOSTS=true` (local testing only). |
| `omniconnect:demo-data` stops with *already has contacts* | Sample data is only added to an empty workspace. Use `--reset` on a workspace the command filled before, or a new demo login. See [Sample Data & Demo Reset](doc:installation/sample-data). |
| The demo dashboard is empty or the sample campaign shows *failed* | The sample data has aged. Run `php artisan omniconnect:demo-data --reset`, or set `DEMO_RESET_EMAIL` for a nightly reset. |

## Related

:::cards
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) server setup, `.env` and Nginx.
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) the background services.
- [Deploy the Platform & Website](doc:installation/frontend-hosting) PM2, Nginx and other Node.js hosts.
- [Support](doc:support) how to get help from the OmniConnect team.
:::
