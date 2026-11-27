---
title: Domain, Nginx & SSL
description: Point your domain at the server, understand the VoxPilot Nginx site, rate limits, WebSocket and webhook locations, and how the Let's Encrypt certificate is issued and renewed.
---

VoxPilot runs behind **Nginx**, which terminates HTTPS and forwards every request to the API on `127.0.0.1`. The API serves the web app, the REST API, provider webhooks and realtime media streams on that one port. The Ubuntu script sets all of this up; this page explains what it creates and how to change it.

## Point your domain at the server

Create a DNS record at your registrar or DNS host **before** running the install script:

| Type | Name | Value |
|---|---|---|
| `A` | `app` (for `app.your-domain.com`) or `@` (for the bare domain) | Your server's public IPv4 address |
| `AAAA` | Same name | Your server's IPv6 address, only if it has one and port 80/443 are open on it |

Check it from your computer with `nslookup app.your-domain.com`. Let's Encrypt can only issue the certificate once the name resolves to the server and port 80 is reachable.

:::tip Use a sub-domain
A sub-domain such as `app.your-domain.com` keeps your main website free for other uses. VoxPilot's own Marketing Website, sign-in, workspace app and Super Admin console all live on whichever single domain you choose.
:::

## Files the script installs

| File | Source | Purpose |
|---|---|---|
| `/etc/nginx/sites-available/voxpilot` (linked in `sites-enabled`) | `infrastructure/nginx/voxpilot.conf` with your domain and API port filled in | The VoxPilot site |
| `/etc/nginx/snippets/voxpilot-proxy.conf` | `infrastructure/nginx/voxpilot-proxy.conf` | Shared proxy headers, including WebSocket upgrade headers |
| `/etc/letsencrypt/live/your-domain.com/` | Certbot | Certificate and private key |
| `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh` | The script | Reloads Nginx after every renewal |
| `/var/www/certbot` | The script | Webroot for the Let's Encrypt HTTP challenge |

No other Nginx site is changed, and the default site is not removed.

## What the Nginx site does

| Location | Behaviour |
|---|---|
| Port **80** | Answers `/.well-known/acme-challenge/` for certificate renewals and redirects everything else to HTTPS |
| Port **443** | HTTP/2 with TLS 1.2 and 1.3, HSTS, `X-Content-Type-Options` and `Referrer-Policy` headers, gzip, and uploads up to **16 MB** (`client_max_body_size 16m`) |
| `/api/v1/auth/` | **Rate limited** to 10 requests per minute per visitor, with a burst of 20, on top of the API's own limits |
| `/api/v1/webhooks/` | Passed through **unchanged**, with a 30-second read timeout. Provider signatures include the exact public URL, so these paths must never be rewritten. |
| `/media/` | Long-lived **WebSocket** connections for realtime voice (Twilio and Plivo media streams), with buffering off and timeouts of 3,700 seconds |
| `/` | Everything else: the web app, the REST API and `widget.js` |

The rate-limit key is the visitor IP. Behind the optional [Firebase Hosting](doc:installation/firebase-hosting) proxy it uses the visitor IP that the proxy forwards instead.

:::warning Keep the `/media/` block
If you write your own Nginx or load-balancer configuration, it **must** pass WebSocket upgrades on `/media/` with long timeouts. Without that, calls using OpenAI Realtime or ElevenLabs Conversational AI connect and then go silent.
:::

## Certificate issue and renewal

On the first run the script:

1. writes a temporary HTTP-only site that serves the ACME challenge;
2. runs `certbot certonly --webroot -w /var/www/certbot -d your-domain.com`;
3. replaces the temporary site with the full HTTPS site.

Certbot's own timer renews the certificate automatically before it expires, and the deploy hook reloads Nginx. Test renewal at any time:

```bash title="Server"
sudo certbot renew --dry-run
```

## Manual Nginx setup

For a manual install, do what the script does:

```bash title="Server"
sudo cp infrastructure/nginx/voxpilot-proxy.conf /etc/nginx/snippets/voxpilot-proxy.conf
sudo cp infrastructure/nginx/voxpilot.conf /etc/nginx/sites-available/voxpilot
sudo sed -i 's/your-domain.com/app.your-domain.com/g' /etc/nginx/sites-available/voxpilot
sudo ln -s /etc/nginx/sites-available/voxpilot /etc/nginx/sites-enabled/voxpilot
```

If the API does not listen on port 4000, replace `127.0.0.1:4000` as well. Issue the certificate first (the HTTPS server block needs the certificate files to exist), then test and reload:

```bash title="Server"
sudo nginx -t && sudo systemctl reload nginx
```

## Changing the domain later

:::steps
### Point the new domain at the server
Add the DNS record and wait until it resolves.

### Update `.env`
Set `APP_URL`, `API_URL` and `PUBLIC_WEBHOOK_BASE_URL` to `https://new-domain.com`. The script keeps existing `https://` values for `APP_URL` and `API_URL`, so change them yourself.

### Re-run the install script
`bash infrastructure/deployment/deploy-ubuntu.sh new-domain.com you@your-domain.com`. It issues a certificate for the new name, rewrites the VoxPilot Nginx site and restarts the processes. Your data, secrets and API port are kept.

### Update every provider
Change the webhook URLs in Twilio, Plivo, OpenAI, Meta, Google and your payment gateways. See [Provider Webhooks](doc:installation/provider-webhooks).

### Update the Mobile App
Point the app at the new address. See [Connect to Your Server](doc:app/server-address).
:::

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `502 Bad Gateway` | The API is not running or uses another port. Check `vpm2 status` and the port in the Nginx site. |
| Certbot: *connection refused* or *timeout* | Port 80 blocked by a cloud firewall, or DNS not pointing at this server yet. |
| Twilio or Stripe signature errors | `PUBLIC_WEBHOOK_BASE_URL` does not exactly match the public address, or a proxy rewrites the webhook path. |
| Uploads fail with `413` | The file is larger than 16 MB. Raise `client_max_body_size` if you really need larger uploads. |
| Realtime calls drop after connecting | WebSocket upgrades are not reaching `/media/`. |

**Next:** [Provider Webhooks →](doc:installation/provider-webhooks)
