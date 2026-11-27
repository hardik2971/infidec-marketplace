---
title: Phone Numbers & SIP Trunks
description: Run the platform phone number pool in Phone Inventory, assign or return numbers to workspaces, track carrier cost, and manage platform-wide SIP trunks and OpenAI Realtime SIP.
---

Two Super Admin pages under **Operations** control the telephony side of the business:

- **Phone Inventory** (`/admin/numbers`): every phone number on the platform, the system pool and which workspace each number is assigned to.
- **SIP Trunks** (`/admin/sip-trunks`): platform-wide carrier and PBX trunks shared with every workspace, plus OpenAI Realtime SIP.

Workspaces can also buy their own numbers and add their own trunks. That side is covered in [Phone Numbers](doc:admin/phone-numbers).

## Phone Inventory

![Phone Inventory](/docs/voxpilot/images/admin-numbers.webp "Phone Inventory with totals, assigned and available numbers and monthly carrier cost")

The KPI cards show **Total numbers**, **Assigned**, **Available in pool** and **Monthly carrier cost** (all numbers that are not released). Filter by **All**, **Assigned**, **Available** or **Released**, or search by number.

| Column | Shows |
|---|---|
| Number | E.164 number and friendly name |
| Provider | Twilio, Plivo or Simulator |
| Country, Capabilities | Two-letter country, Voice and/or SMS |
| Status | `assigned`, `available` or `released` |
| Tenant | The workspace, or **System pool** |
| Monthly | Your carrier cost per month |
| Assigned | Date of assignment |

### Add a system number

Use this for numbers you already own at the provider and want to hand out to customers.

:::steps
### Click Add system number
"Register a number you already own at the provider into the platform pool."

### Fill in the number
**Number (E.164)** such as `+14155550123`, **Country** (2 letters), **Provider** (Twilio, Plivo or Simulator), **Monthly cost (USD)** and an optional **Friendly name**.

### Add number
The number joins the pool with status `available`. Adding the same number twice fails with "Number already in inventory".
:::

Adding a number here does **not** buy it from the carrier and does not change its webhook settings at Twilio or Plivo. Buy the number at the provider first and point it at the webhook URLs listed in [Providers & API Keys](doc:superadmin/providers#webhook-urls).

### Assign, reassign or return a number

:::steps
### Click Assign (or Reassign)
On any number that is not released.

### Find the tenant
Search by name and click the workspace.

### Give a reason
At least 3 characters, for example "Customer requested a local Austin caller ID".

### Assign or Return to pool
**Return to pool** removes the workspace and sets the number back to `available`.
:::

"Reassignment clears any inbound agent mapping and is audited." The new workspace must link the number to an inbound agent again. The audit log records `admin.number_assigned` or `admin.number_unassigned` with the old and new tenant and your reason.

:::note Number rental in credits
Workspaces pay for numbers in credits: **Phone number rental (credits / month)** in [Platform Settings](doc:superadmin/settings-storage#configuration), charged by the maintenance job. The **Monthly** column here is only your own carrier cost, for margin tracking.
:::

## SIP Trunks

![SIP Trunks](/docs/voxpilot/images/admin-sip-trunks.webp "Platform-wide SIP trunks shared with every workspace")

Platform trunks are available to every workspace. Super Admins can add, edit, test and delete them; Support staff can view them.

| Type | Use it for |
|---|---|
| Custom SIP gateway | Your own carrier or PBX |
| Twilio BYOC / Elastic SIP trunk | Bring-your-own-carrier through Twilio |
| OpenAI Realtime SIP | Calls answered directly by OpenAI Realtime |

For a gateway trunk, enter **Name**, **Host** ("Hostname or IP only — no sip: prefix or port"), **Transport** (UDP, TCP or TLS), **Port** (default 5060), optional **Username** and **Password** (stored encrypted and never shown again), an optional **Caller ID override** and the **Enabled** switch ("Disabled trunks are never used for calls"). Click **Test connection** to check that the gateway is reachable.

Outbound calls over a trunk are placed to `sip:+E164@host` with the stored credentials. Compliance checks, calling hours and credit reservations apply exactly as for regular calls.

For **OpenAI Realtime SIP**, enter the **OpenAI project ID** (`proj_…`). Point your carrier's SIP trunk at `sip:<project-id>@sip.api.openai.com;transport=tls`. As the platform administrator you also store the **Realtime SIP webhook secret** on the OpenAI account in [Providers & API Keys](doc:superadmin/providers).

:::warning Plugins control SIP
Adding or editing trunks needs the **SIP Trunking** plugin. While it is disabled, outbound calls dial over the normal network (PSTN) instead, and OpenAI SIP calls are rejected unless both **SIP Trunking** and **Realtime Voice Engines** are enabled. See [Plugins](doc:superadmin/plugins).
:::

## Related

- [SIP Trunks & OpenAI SIP](doc:providers/sip-trunks)
- [Twilio](doc:providers/twilio) and [Plivo](doc:providers/plivo)
- [KYC Review](doc:superadmin/kyc) (needed before numbers in regulated countries)
- [Phone Numbers](doc:admin/phone-numbers)
