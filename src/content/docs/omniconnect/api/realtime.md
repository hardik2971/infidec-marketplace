---
title: Realtime Events (Reverb)
description: Subscribe to OmniConnect live updates over Laravel Reverb: private channels, bearer-token channel auth, every event with its payload and a laravel-echo client.
---

The team inbox, notifications and WhatsApp calls in the Customer Platform update live without polling. The API publishes events through **Laravel Reverb**, a websocket server that speaks the **Pusher protocol**, so any Pusher-compatible client (`laravel-echo` with `pusher-js`, or a native Pusher SDK in a mobile app) can listen.

![Team inbox](/docs/omniconnect/images/platform-inbox.webp "The team inbox receives new messages, status ticks and conversation changes live through Reverb")

This page is for developers who build a custom client or a mobile app. To install and run Reverb on the server, see [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime).

## How it fits together

```text
 API (service raises event) ──queue──► worker ──HTTP publish (/apps)──► Reverb
                                                                         │ websocket (/app)
 Browser / app ── POST /broadcasting/auth (Bearer token) ──► API         ▼
        └────────────────────── subscribe private-business.{id} ◄────── events
```

- Events implement `ShouldBroadcast`, so they go through the **queue** first. The queue worker must be running for realtime to work.
- `App\Support\Realtime::emit()` never lets a broadcast failure break the request; failures are only logged.
- If the Customer Platform has no `NEXT_PUBLIC_REVERB_APP_KEY`, its realtime hooks quietly do nothing and the screens still work by refreshing data.

## Configuration

| Side | Variables |
|---|---|
| API (`omniconnect-api/.env`) | `BROADCAST_CONNECTION=reverb`, `REVERB_APP_ID`, `REVERB_APP_KEY`, `REVERB_APP_SECRET`, and `REVERB_HOST`, `REVERB_PORT`, `REVERB_SCHEME` (where Laravel publishes events). The server's own bind address is `REVERB_SERVER_HOST` / `REVERB_SERVER_PORT` (default `0.0.0.0:8080`) or the `--host` / `--port` flags of `reverb:start` |
| Customer Platform | `NEXT_PUBLIC_REVERB_APP_KEY` (same value as `REVERB_APP_KEY`), `NEXT_PUBLIC_REVERB_HOST`, `NEXT_PUBLIC_REVERB_PORT`, `NEXT_PUBLIC_REVERB_SCHEME` |

With the included deploy configuration Reverb runs on `127.0.0.1:8090`, and Nginx on the API domain proxies `/app` (client websockets) and `/apps` (the publish API) to it. Clients then connect to `wss://api.yourdomain.com:443`:

```dotenv title="Production values (example)"
# omniconnect-api/.env
REVERB_HOST=api.yourdomain.com
REVERB_PORT=443
REVERB_SCHEME=https

# omniconnect-front/.env.production.local
NEXT_PUBLIC_REVERB_APP_KEY=<same as REVERB_APP_KEY>
NEXT_PUBLIC_REVERB_HOST=api.yourdomain.com
NEXT_PUBLIC_REVERB_PORT=443
NEXT_PUBLIC_REVERB_SCHEME=https
```

`REVERB_APP_SECRET` stays on the server. Only the app key is public.

## Channels

Both channels are **private**. Clients subscribe to them with the `private-` prefix (`private-business.{id}`), which `laravel-echo` adds for you.

| Channel | Who may join | Carries |
|---|---|---|
| `business.{businessId}` | Users with an **active** membership in that business | Every inbox, notification and calling event of the workspace |
| `user.{userId}` | Only that user | Reserved for per-user events (the channel is authorised; current events are sent on the business channel) |

The rules are in `routes/channels.php`.

## Channel authorisation

Private channels are authorised by the API with the user's **Sanctum bearer token**, not a cookie:

| Endpoint | Notes |
|---|---|
| `POST https://api.yourdomain.com/broadcasting/auth` | Registered with `auth:sanctum`; this is what the Customer Platform uses |
| `POST https://api.yourdomain.com/api/v1/broadcasting/auth` | Same check under the API prefix, throttled to 120 requests per minute |

The client sends the Pusher form fields `socket_id` and `channel_name` with `Authorization: Bearer <token>` and `Accept: application/json`. A missing token returns `401`, a channel of another business or user returns `403`. CORS allows `broadcasting/auth` from `FRONTEND_URL` and `WEBSITE_URL`.

## Events

Events are sent with a custom name (`broadcastAs`), so listen with a leading dot in `laravel-echo` (`.message.created`). All of them go to `private-business.{businessId}`.

| Event | Sent when | Payload |
|---|---|---|
| `conversation.updated` | A conversation changes: new message, assignment, status, tags, read state, window expiry | The formatted conversation, or a partial `{ id, … }` (for example `{ id, is_expired: true, window_state: "expired", expired_at }` from the window expiry job) |
| `message.created` | An inbound or outbound message is stored (inbox or group) | `{ conversation_id, message }` for chats, `{ group_id, message }` for WhatsApp groups |
| `message.status` | A delivery status or reaction changes | `{ conversation_id, message_id, wamid, status, error, at }` for statuses (`error` = `{ code, message }` or null); `{ conversation_id, message_id, reactions, message }` for reactions; `{ group_id, message_id, status }` for groups |
| `notification.created` | A notification is created for a member or for everyone | `{ id, user_id, type, event, title, body, description, link, conversation_id, message_id, data, is_read, read_at, created_at }` |
| `call.updated` | A WhatsApp call changes state, or a call permission reply arrives | `{ call: {…}, sdp?, sdp_type?, sdp_omitted? }` or `{ type: "permission", contact_id, response, expires_at }` |
| `typing` | A teammate starts or stops typing in a conversation | `{ conversation_id, user_id, user_name, is_typing }` |

Payloads are the same JSON shapes the REST endpoints return, so a client can merge them into its cache. The Customer Platform simply invalidates the matching TanStack Query caches (`conversations`, `conversation`, `inbox-summary`, `notifications`, `calls`) and shows a toast for `notification.created`.

`notification.created` is broadcast to the whole workspace. A notification with a `user_id` is meant for that member only, so filter on `user_id` (null means everyone) before showing it. The member's notification preferences are applied on the server for the notification list (`GET /notifications`) and for push: with the bell turned off (`in_app_enabled: false`) workspace-wide notifications are left out, and muted types (`muted_types`) reach neither the list nor the member's devices. A live client should apply the same two settings to `notification.created` events. Notification links to a chat have the form `/inbox?c=<conversation id>`.

New inbound calls ring only members who can answer calls (owner, administrator, operator) and have **Available to take calls** turned on in their notification preferences; a call already assigned to a member rings only that member.

### call.updated and SDP

The `call` object contains `id`, `conversation_id`, `contact_id`, `direction` (`inbound` / `outbound`), `status`, `meta_call_id`, `contact { id, name, phone }`, `agent { id, name }`, `offer_sdp`, `answer_sdp`, `duration_seconds`, `started_at`, `answered_at`, `ended_at`, `error` and `created_at`.

- `offer_sdp` is the caller's WebRTC offer for an **inbound** call; it is present only while the call is ringing.
- `answer_sdp` is Meta's answer to your offer for an **outbound** call; it is present while the call is active.
- When Meta answers an outbound call, the event also carries `sdp` and `sdp_type: "answer"`.
- SDPs are cleared from the database when the call ends.

:::warning Large SDPs
If the JSON payload would exceed **8 KB** (Reverb's default maximum message size is 10,000 bytes), the API removes `offer_sdp`, `answer_sdp` and `sdp` and sets `sdp_omitted: true`. When you see that flag, fetch the full call with `GET /api/v1/calling/calls/{id}`.
:::

## Client example (laravel-echo)

```ts title="echo.ts"
import Echo from "laravel-echo"
import Pusher from "pusher-js"

;(window as any).Pusher = Pusher

const token = "<sanctum token from /auth/login>"
const businessId = "<business uuid from /auth/me>"

const echo = new Echo({
  broadcaster: "reverb",
  key: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
  wsHost: process.env.NEXT_PUBLIC_REVERB_HOST,
  wsPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT),
  wssPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT),
  forceTLS: process.env.NEXT_PUBLIC_REVERB_SCHEME === "https",
  enabledTransports: ["ws", "wss"],
  authEndpoint: "https://api.yourdomain.com/broadcasting/auth",
  auth: { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } },
})

const channel = echo.private(`business.${businessId}`)

channel.listen(".message.created", (e: { conversation_id?: string; message: unknown }) => {
  console.log("new message", e)
})

channel.listen(".call.updated", async (e: { call?: { id: string }; sdp_omitted?: boolean }) => {
  if (e.sdp_omitted && e.call) {
    // fetch GET /api/v1/calling/calls/{id} for the full SDP
  }
})

// on sign-out or workspace switch
echo.leave(`business.${businessId}`)
```

When the user switches workspace (`POST /auth/select-account`), the token changes: disconnect Echo, create it again with the new token and join the new business channel. The Customer Platform does the same through `disconnectEcho()` on sign-out.

## Troubleshooting

| Symptom | Check |
|---|---|
| Nothing updates live | The queue worker is running (`queue:work`); `BROADCAST_CONNECTION=reverb`; Reverb is running |
| Socket connects but subscription fails with `401` / `403` | The token is sent in `auth.headers`; the user is an active member of that business; the auth URL has no `/api/v1` when you use `/broadcasting/auth` |
| Socket cannot connect in production | Nginx proxies `/app` with the `Upgrade` headers; `NEXT_PUBLIC_REVERB_*` match the public host and port 443; delete `.next` and rebuild after changing `NEXT_PUBLIC_*` values |
| Events reach Reverb only sometimes | `REVERB_HOST` / `REVERB_PORT` / `REVERB_SCHEME` on the API point to a URL that reaches Reverb's publish API (`/apps`) |

## Related

:::cards
- [Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime) Run Reverb and the worker as services.
- [WhatsApp Business Calling](doc:providers/calling) How browser calls use the SDP fields.
- [REST API Conventions](doc:api/rest-api) Tokens and workspace selection.
- [Architecture, Queues & Scheduler](doc:api/architecture) Where events are raised.
:::
