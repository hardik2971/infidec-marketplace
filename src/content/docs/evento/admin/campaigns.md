---
title: Campaigns
description: The email, SMS and push campaigns hosts send to their guests — filters, the campaign drawer and cancelling a scheduled send before it goes out.
---

**Campaigns** (`/campaigns`) shows every message hosts send to their guests from the app ([Promo Codes & Campaigns](doc:guide/promos-campaigns)). All roles can read them; moderators can cancel a campaign that is still scheduled. The page is `lib/features/campaigns/campaigns_page.dart`; the backend is `adminListCampaigns` and `adminCancelCampaign`. Campaigns are stored per event in `events/<eventId>/campaigns`, so the list uses a collection-group query.

:::note How each channel is delivered
Every campaign creates an in-app notification for each recipient. **Email** campaigns are also sent as real emails over your SMTP account (`mail.js`, the *campaign* template), immediately or by the `reminders` job when a scheduled send is due; the campaign stores `delivery: 'email'` and a per-status count in `emailDelivery` (for example `sent`, `skipped-example`, `skipped-prefs`). Recipients who turned off email for events they attend are skipped. **SMS** has no gateway yet and is delivered in-app only (`delivery: 'in_app'`); add Twilio or similar in `sendCampaign` to send texts. See [Email (SMTP) & Templates](doc:admin/email-smtp).
:::

![Campaigns](/docs/evento/images/admin-campaigns.webp "Campaigns with KPIs, channel tags and status")

## Campaign list

- **KPIs**: Campaigns, Scheduled, Sent, Cancelled, Recipients reached.
- **Search**: "Search title or message" (title, subject and body).
- **Filters**: **Status** (Scheduled, Sent, Cancelled) and **Channel** (Push, Email, SMS).
- **Columns**: **Campaign** (title or subject), **Event** (flyer, title, host), **Channel**, **Recipients**, **Status**, **When** (relative time for scheduled sends, sent date otherwise).

Deep link: `/campaigns?eventId=<id>` lists one event's campaigns, with KPIs for that event only.

## Campaign drawer

Click a row to open the **Campaign** drawer:

- Title, status, channel and **Audience** tag.
- **Message**: subject (for email) and the body.
- **Delivery**: Recipients, Scheduled for, Sent, Created, Overage (extra messages beyond the host's allowance and their cost, when there are any) and Campaign ID.
- **Event & host**: open the event, or the host in Hosts & Payouts.
- A red banner "Cancelled by Evento — *reason*" on campaigns you cancelled.

## Cancel a scheduled send

Moderators and above see **Cancel scheduled send** on campaigns with status *Scheduled*.

:::steps
### Click Cancel scheduled send
"Cancel this scheduled campaign?" — "It won't be sent to the *n* recipients. The host is notified. Credits already counted for this send are not restored."

### Enter the reason
**Reason (shared with the host)** is required, for example "Misleading offer in the message".

### Click Cancel campaign
The toast reads "Campaign cancelled" and the status changes to *Cancelled*.
:::

`adminCancelCampaign` sets `status: 'cancelled'`, `cancelledAt`, `cancelledBy: 'admin'` and `cancelReason` on the campaign. The `reminders` scheduler (every 15 minutes in `triggers.js`) only sends campaigns whose status is `scheduled`, so the message never goes out. Every host of the event receives "Your campaign '*title*' was cancelled by Evento" with your reason, and the audit log records `campaign.cancel`.

Campaigns that were already sent cannot be recalled. If a sent message breaks the rules, act on the host account from [Users](doc:admin/users) or a report.

## Related

:::cards
- [Promo Codes & Campaigns](doc:guide/promos-campaigns) How hosts create campaigns in the app.
- [Push Notifications](doc:app/push-notifications) Add real push delivery.
- [Third-Party Service Costs](doc:admin/third-party-costs) Email and SMS provider costs when you go live.
:::

**Next:** [Promo Codes →](doc:admin/promo-codes)
