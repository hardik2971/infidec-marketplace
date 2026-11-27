---
title: SIP Trunks & OpenAI SIP
description: Route calls over your own carrier or PBX with custom SIP gateways and Twilio BYOC trunks, and send inbound calls straight to OpenAI with OpenAI Realtime SIP.
---

A **SIP trunk** lets VoxPilot reach callers through your own carrier, PBX or Twilio Elastic SIP Trunking instead of the public phone network, and lets agents transfer calls to `sip:` addresses. Trunks are managed in two places:

| Where | Scope | Who |
|---|---|---|
| **Super Admin → SIP Trunks** | Platform-wide trunks shared with every workspace | Super Admins (support staff can view) |
| **Phone Numbers → SIP trunks** (workspace) | Trunks that belong to one workspace | Members with the phone-number manage permission |

The whole feature is controlled by the **SIP Trunking** plugin in **Super Admin → Plugins**. When it is off, calls that would use a trunk are dialled over the PSTN and the call timeline says why.

![SIP Trunks](/docs/voxpilot/images/admin-sip-trunks.webp "Super Admin → SIP Trunks with the Add SIP trunk button and the routing explanation")

## Trunk types

| Type | Use it for | Fields |
|---|---|---|
| **Custom SIP gateway** | Any carrier or PBX (Asterisk, FreeSWITCH, a carrier SBC) | Host, transport, port, optional username and password |
| **Twilio BYOC / Elastic SIP trunk** | A Twilio Elastic SIP Trunking or BYOC setup | Same as custom |
| **OpenAI Realtime SIP** | Inbound calls from your carrier answered directly by OpenAI Realtime | OpenAI project ID only |

All types also take an optional **Caller ID override** (E.164, presented on calls over the trunk), an **Enabled** switch and **Notes**.

## Add a custom or BYOC trunk

:::steps
### Open the trunk list
Workspace: **Phone Numbers → SIP trunks**. Platform: **Super Admin → SIP Trunks**. Click **Add SIP trunk**.

### Fill in the gateway
Enter a **Name**, choose the **Type**, then the **Host** (a hostname or IP only, without `sip:` or a port). Pick the **Transport**: UDP, TCP or TLS. The **Port** switches between 5060 and 5061 when you change to or from TLS.

### Add credentials if your gateway needs them
**Username** and **Password** are used for SIP digest authentication. The password is stored encrypted and never shown again; when editing, leave it blank to keep it or tick **Remove the stored password**.

### Save and test
Save the trunk, then click **Test connection** on its card.
:::

### What the connection test checks

| Step | Check |
|---|---|
| `dns` | The host resolves |
| `address` | Every resolved address is public. Private and reserved addresses fail: gateways must be reachable from the internet |
| `tcp` / `tls` | A TCP connection or TLS handshake to the port succeeds within 5 seconds |
| `udp` | UDP has no handshake, so only DNS is verified. Place a test call to confirm signalling |

A trunk whose test fails shows **Check failed**; otherwise **Active** or **Disabled**.

## Use a trunk for calls

Outbound calls use a trunk when either of these applies:

- the agent's **Call settings → Telephony route** is **SIP trunk** and a trunk is selected;
- the campaign's caller-ID number is linked to a trunk (**Phone Numbers → Configure → SIP trunk**).

The call is placed through Twilio to `sip:+E164@host` with the stored credentials. Consent, do-not-call, calling hours and credit reservations apply exactly as for regular calls. Transfers from these calls also go over the trunk.

:::note Twilio is required for outbound SIP
SIP origination runs through Twilio Programmable Voice. If only Plivo is configured, the call falls back to the PSTN with the note *"plivo cannot originate SIP calls; dialing over the PSTN"*. A disabled or deleted trunk produces a similar note, or fails the call with `sip_trunk_unavailable`.
:::

Workspaces see platform trunks under **Provided by the platform** and can link them to their numbers. Platform trunks never expose their host or credentials to workspaces.

## OpenAI Realtime SIP

With OpenAI SIP, your carrier sends inbound calls straight to OpenAI. OpenAI notifies VoxPilot with a signed webhook, VoxPilot looks up the dialled number, accepts the call with that number's inbound agent configuration, and follows the conversation over a sideband connection to collect the transcript and run tools (hang up, transfer, booking). Audio never passes through your server. OpenAI SIP trunks are **inbound only**.

:::steps
### Create the OpenAI webhook
In the OpenAI platform open your project's **Settings → Webhooks**, create an endpoint with the URL `https://your-domain.com/api/v1/webhooks/openai/sip` and the event `realtime.call.incoming`, and copy the signing secret (`whsec_…`). Note your project ID (`proj_…`) from the project's general settings.

### Give VoxPilot the secret and project ID
Either set them in `.env` (`OPENAI_PROJECT_ID`, `OPENAI_SIP_WEBHOOK_SECRET`) or, in **Super Admin → Providers & Keys**, add or rotate the OpenAI account and fill in **Realtime SIP webhook secret** and **OpenAI project ID**. An OpenAI API key must be configured too.

### Add the trunk
Click **Add SIP trunk**, choose **OpenAI Realtime SIP** and enter the **OpenAI project ID**. VoxPilot fixes the host to `sip.api.openai.com`, port 5061, TLS.

### Point your carrier at OpenAI
In your carrier, route the numbers to `sip:proj_…@sip.api.openai.com;transport=tls`.

### Route the numbers
Each called number must exist in VoxPilot (**Phone Numbers**) with an **Inbound AI agent** assigned.
:::

The **Phone Numbers → Voice engines** tab shows the webhook URL to copy, the SIP destination and badges for *Webhook secret set*, *SIP trunking enabled* and *Realtime voice enabled*.

### Why an OpenAI SIP call is rejected

| Reason | Cause |
|---|---|
| `plugin_disabled` | The **SIP Trunking** or **Realtime Voice Engines** plugin is off |
| `number_not_routed` | The dialled number is not in VoxPilot or has no inbound agent |
| `tenant_inactive` | The workspace is suspended or closed |
| `after_hours` | The number's business hours are closed |
| `agent_inactive` / `agent_missing` | The inbound agent is paused or was deleted |

Webhooks with a bad signature, a timestamp older than 5 minutes, or a repeated `webhook-id` are refused.

## Related

- [Phone Numbers](doc:admin/phone-numbers)
- [Phone Numbers & SIP Trunks (Super Admin)](doc:superadmin/numbers-sip)
- [OpenAI](doc:providers/openai)
- [Plugins](doc:superadmin/plugins)
