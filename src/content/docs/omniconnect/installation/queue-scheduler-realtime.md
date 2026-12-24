---
title: Queue, Scheduler & Realtime
description: Run the OmniConnect queue worker and Reverb websocket server with systemd, add the scheduler cron line, and put Reverb behind Nginx for live updates.
---

Besides PHP-FPM, the OmniConnect API needs three background processes. Without them the platform still loads, but campaigns never send, incoming messages from WhatsApp and the other channels are not processed, e-mail mailboxes are not read, and the inbox does not update live.

| Process | Command | Installed as |
|---|---|---|
| **Queue worker** | `php artisan queue:work database` | systemd unit `omniconnect-queue` |
| **Reverb websocket server** | `php artisan reverb:start` | systemd unit `omniconnect-reverb` |
| **Scheduler** | `php artisan schedule:run` every minute | cron file `/etc/cron.d/omniconnect` |

All three files are in the download under `deployment/`: `deployment/systemd/omniconnect-queue.service`, `deployment/systemd/omniconnect-reverb.service` and `deployment/omniconnect.cron`. This page shows how to install them and what each one does.

## Queue worker

OmniConnect uses Laravel's **database** queue (`QUEUE_CONNECTION=database`), so no Redis is needed. Jobs are stored in the `jobs` table and failed jobs in `failed_jobs`.

```ini title="/etc/systemd/system/omniconnect-queue.service"
[Unit]
Description=OmniConnect queue worker (database driver)
After=network.target mysql.service

[Service]
User=www-data
Group=www-data
Restart=always
RestartSec=5
WorkingDirectory=/var/www/omniconnect-api/current
ExecStart=/usr/bin/php8.3 artisan queue:work database --sleep=3 --tries=3 --max-time=3600 --memory=256
StandardOutput=append:/var/www/omniconnect-api/shared/storage/logs/queue.log
StandardError=append:/var/www/omniconnect-api/shared/storage/logs/queue.log

[Install]
WantedBy=multi-user.target
```

| Option | Meaning |
|---|---|
| `--sleep=3` | Wait 3 seconds when the queue is empty |
| `--tries=3` | Retry a failing job up to 3 times before it lands in `failed_jobs` |
| `--max-time=3600` | The worker exits after one hour; systemd (`Restart=always`) starts a fresh one |
| `--memory=256` | Restart when the worker uses more than 256 MB |

### What the queue processes

| Area | Jobs |
|---|---|
| **Inbox** | `ProcessWhatsAppWebhook` (every WhatsApp webhook event: messages, status updates, calls), `ProcessChannelEvent` (Messenger, Instagram, Telegram and SMS deliveries), `PollEmailChannel` (reads one connected mailbox). Incoming events are stored first and processed here, so the provider always gets a fast answer. |
| **Realtime** | Every live event (`message.created`, `message.status`, `conversation.updated`, `notification.created`, `call.updated`, `typing`) is a queued broadcast. If the worker is down, the inbox stops updating live. |
| **Calls** | `TranscribeCall` (call transcripts), `PlaceCampaignCall` (voice campaigns) |
| **Campaigns** | `DispatchCampaign`, `SendCampaignChunk`, `ContinueCampaignFallback` (next channel when the first did not deliver), `RunCampaignSimulationChunk`, `PublishSocialPost` |
| **Drips & sequences** | `EnrollDripCampaign`, `SendDripStep`, `SendSequenceStep` |
| **Chatbots & automation** | `ResumeBotDelayJob`, `ProcessCustomerUnresponsiveJob`, `ProcessCommentEvent` (comment to DM) |
| **AI** | `IndexKnowledgeSource` (reads files and pages added to a knowledge base) |
| **Ads** | `FetchMetaLead` (Meta Instant Form leads) |
| **Payments** | `ProcessRazorpayWebhookEvent`, `ProcessCreemWebhookEvent` |
| **Stores** | `ProcessShopifyWebhookJob`, `ProcessAbandonedCartJob`, `RegisterShopifyWebhooksJob`, `SyncShopifyOrders`, `SyncShopifyProducts`, `ProcessWooCommerceWebhook`, `SyncWooCommerceStore` |
| **Connectors** | `DeliverConnectorWebhook` (your outgoing webhooks), `SyncHubspotContact`, `ProcessHubspotWebhookEvents`, `SyncCrmContact`, `SyncCrmContacts` (Salesforce, Zoho), `PushAppointmentToCalendar` (Google Calendar) |
| **Reports** | `SendWeeklyAnalyticsReport`, `SendAccountReport` (scheduled e-mail reports) |
| **Website push** | `BroadcastLandingNotification`, `SendLandingWelcomePush` |

## Reverb websocket server

```ini title="/etc/systemd/system/omniconnect-reverb.service"
[Unit]
Description=OmniConnect Reverb websocket server
After=network.target

[Service]
User=www-data
Group=www-data
Restart=always
RestartSec=5
WorkingDirectory=/var/www/omniconnect-api/current
ExecStart=/usr/bin/php8.3 artisan reverb:start --host=127.0.0.1 --port=8090
StandardOutput=append:/var/www/omniconnect-api/shared/storage/logs/reverb.log
StandardError=append:/var/www/omniconnect-api/shared/storage/logs/reverb.log

[Install]
WantedBy=multi-user.target
```

Reverb listens only on `127.0.0.1:8090`. Browsers never reach that port directly: Nginx terminates TLS and forwards two paths to it.

| Nginx location | Used by | Purpose |
|---|---|---|
| `/app` | The Customer Platform (browser) | Websocket connections (`wss://api.yourdomain.com/app/<key>`), with `Upgrade` headers and a 1-hour read timeout |
| `/apps` | Laravel (the API itself) | Reverb's HTTP publish API: Laravel posts each broadcast here |

Both blocks are already in `deployment/nginx/omniconnect-api.conf`, shown in full on [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server#nginx-server-block).

### Reverb settings

| Where | Key | Production value |
|---|---|---|
| API `.env` | `BROADCAST_CONNECTION` | `reverb` |
| API `.env` | `REVERB_APP_ID`, `REVERB_APP_KEY`, `REVERB_APP_SECRET` | Your own random values. The key is public, the secret is not. |
| API `.env` | `REVERB_HOST` / `REVERB_PORT` / `REVERB_SCHEME` | `api.yourdomain.com` / `443` / `https` (Laravel publishes through Nginx) |
| API `.env` | `REVERB_SERVER_HOST` / `REVERB_SERVER_PORT` | `127.0.0.1` / `8090` (where the daemon binds) |
| Platform | `NEXT_PUBLIC_REVERB_APP_KEY` | The same value as `REVERB_APP_KEY`. Leave it empty to switch realtime off. |
| Platform | `NEXT_PUBLIC_REVERB_HOST` / `PORT` / `SCHEME` | `api.yourdomain.com` / `443` / `https` |

:::note Realtime is optional, but recommended
When `NEXT_PUBLIC_REVERB_APP_KEY` is empty, every realtime hook in the platform quietly does nothing. Screens then update only when they reload or refetch (a few views, such as the sidebar inbox counter and live calls, also poll). For a team inbox, set it up.
:::

### Broadcasting authorisation

All OmniConnect channels are **private**:

| Channel | Who may join |
|---|---|
| `private-business.{businessId}` | Active members of that workspace. Inbox, notification and calling events for one business. |
| `private-user.{userId}` | Only that user |

Before subscribing, the platform calls `POST https://api.yourdomain.com/broadcasting/auth` with its Sanctum bearer token (`Authorization: Bearer …`). The route uses the `auth:sanctum` guard; channel rules live in `routes/channels.php`. An equivalent route also exists at `/api/v1/broadcasting/auth`. Because the request is cross-origin, `broadcasting/auth` is included in the CORS `paths` of `config/cors.php`.

## Scheduler

```text title="/etc/cron.d/omniconnect"
# OmniConnect — Laravel scheduler (installed to /etc/cron.d/omniconnect)
* * * * * www-data cd /var/www/omniconnect-api/current && /usr/bin/php8.3 artisan schedule:run >> /dev/null 2>&1
```

Files in `/etc/cron.d/` include the user name (`www-data`) and need no `crontab -e`. The file must end with a newline and should be owned by `root` with mode `644`.

### What runs on the scheduler

From `routes/console.php`. Every entry uses `withoutOverlapping()`, so a slow run never starts twice. Times are server time.

| Command | Frequency | What it does |
|---|---|---|
| `inbox:expire-windows` | every minute | Marks conversations whose 24-hour WhatsApp window has closed as expired |
| `inbox:auto-resolve` | every 15 minutes | Solves chats that have been silent longer than the workspace's auto-solve setting (**Settings → Inbox & chatbot**). Workspaces with auto-solve off are skipped |
| `ai:prune-logs` | daily at 03:30 | Deletes AI agent history older than 90 days |
| `email:poll` | every 2 minutes | Reads new mail of each connected e-mail channel (one queued job per mailbox) |
| `model:prune` (comment events) | daily at 03:40 | Deletes comment-to-DM activity older than 90 days |
| `campaigns:dispatch-scheduled` | every minute | Starts scheduled campaigns that are due |
| `campaigns:retry-failed` | every 5 minutes | Resends campaign messages that failed for a temporary reason, in campaigns with automatic retries on |
| `campaigns:continue-fallbacks` | every minute | Sends campaign messages on the next channel when the first one did not deliver |
| `campaigns:reap-stuck` | every 15 minutes | Finalizes or re-dispatches broadcasts stuck in *sending* (idle 15 minutes) |
| `drips:reconcile` | every 15 minutes | Closes stranded drip recipients and finalizes their campaigns |
| `social:publish-scheduled` | every minute | Publishes social posts whose time has come |
| `ads:sync-leads` | every 30 minutes | Fetches new Meta Instant Form leads of the forms in use (a backstop for the lead webhook) |
| `voice:run-campaigns` | every minute | Starts due voice campaigns and places the next calls of running ones |
| `bot:process-delays` | every 15 seconds | Resumes chatbot sessions paused on a Time Delay step that are now due |
| `bot:process-timers` | every minute | Ends idle chatbot sessions and sends exit notices |
| `payments:reconcile-razorpay` | every minute | Reconciles open Razorpay payment requests and re-processes stale webhook rows |
| `payments:reconcile-creem` | every minute | The same for Creem |
| `orders:flush-gated-checkouts` | every minute | Releases catalog checkouts waiting on their confirmation delivery and captures finished chatbot addresses |
| `shopify:retention` | twice a day (03:00, 15:00) | Purges Shopify customer data past retention and stale unclaimed stores, and renews expiring Shopify tokens |
| `shopify:sync-products` | daily at 02:30 | Refreshes the products of Shopify stores whose owner copied them once |
| `subscriptions:apply-creem-switches` | every 5 minutes | Moves Creem subscriptions onto their scheduled billing cycle near period end |
| `subscriptions:apply-shopify-cancels` | every 5 minutes | Cancels Shopify-billed plans flagged to cancel at cycle end |
| `landing:prune-devices` | twice a day (03:00, 15:00) | Deletes website push devices that cannot receive push and have not visited for 13 months |
| `analytics:dispatch-due-reports` | every minute | Queues due inbox, WhatsApp-calls and account e-mail reports |
| `omniconnect:demo-data --reset` | daily at 04:00, **only when `DEMO_RESET_EMAIL` is set** | Refreshes the sample data of a public demo workspace ([Sample Data & Demo Reset](doc:installation/sample-data)) |

To see the list with the next run time on your server:

```bash title="Server"
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan schedule:list
```

## Install and start everything

:::steps
### Copy the files
```bash title="Server (in the folder you uploaded the download to)"
sudo cp deployment/systemd/omniconnect-queue.service /etc/systemd/system/
sudo cp deployment/systemd/omniconnect-reverb.service /etc/systemd/system/
sudo cp deployment/omniconnect.cron /etc/cron.d/omniconnect
sudo chmod 644 /etc/cron.d/omniconnect
```
If your PHP binary is not `/usr/bin/php8.3`, change the `ExecStart` lines and the cron line. Both services write their output to `/var/www/omniconnect-api/shared/storage/logs/`; that folder exists in the release layout of [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server#server-layout). If you installed the API straight into `current/` instead, create the folder (`sudo mkdir -p /var/www/omniconnect-api/shared/storage/logs` and give it to `www-data`) or change the two paths.

### Enable and start the services
```bash title="Server"
sudo systemctl daemon-reload
sudo systemctl enable --now omniconnect-queue omniconnect-reverb
systemctl is-active omniconnect-queue omniconnect-reverb
```

### Check the websocket from a browser
Sign in to the Customer Platform, open the **Team inbox** and the browser developer tools (**Network → WS**). You should see a connection to `wss://api.yourdomain.com/app/<your key>` with status `101`, and a successful `POST /broadcasting/auth`.
:::

## After every deploy

Long-running workers keep the old code in memory. After a new release:

```bash title="Server"
sudo systemctl restart omniconnect-queue omniconnect-reverb
cd /var/www/omniconnect-api/current && sudo -u www-data php8.3 artisan queue:restart
```

The scheduler needs no restart: cron starts a fresh PHP process every minute in the `current` folder.

## Logs

| Log | Path |
|---|---|
| Queue worker output | `/var/www/omniconnect-api/shared/storage/logs/queue.log` |
| Reverb output | `/var/www/omniconnect-api/shared/storage/logs/reverb.log` |
| Application log (daily) | `/var/www/omniconnect-api/shared/storage/logs/laravel-YYYY-MM-DD.log` |
| Nginx | `/var/log/nginx/omniconnect-api.access.log`, `/var/log/nginx/omniconnect-api.error.log` |
| systemd | `journalctl -u omniconnect-queue -n 100`, `journalctl -u omniconnect-reverb -n 100` |

```bash title="Server"
tail -f /var/www/omniconnect-api/shared/storage/logs/queue.log
cd /var/www/omniconnect-api/current
sudo -u www-data php8.3 artisan queue:failed        # list failed jobs
sudo -u www-data php8.3 artisan queue:retry all     # retry them after fixing the cause
```

:::tip Rotate the output logs
`queue.log` and `reverb.log` grow forever. Add them to `logrotate` (for example a weekly rule with `copytruncate`), or clear them now and then. The Laravel log already rotates daily (`LOG_CHANNEL=daily`).
:::

## Related

:::cards
- [Ubuntu Server Deployment (API)](doc:installation/ubuntu-server) server packages, `.env` and Nginx.
- [Realtime Events (Reverb)](doc:api/realtime) the events and payloads the platform listens to.
- [Architecture, Queues & Scheduler](doc:api/architecture) how jobs, events and services fit together.
- [Troubleshooting](doc:installation/troubleshooting) websocket, queue and scheduler problems.
:::
