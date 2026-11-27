---
title: Platform Settings & Storage
description: Maintenance mode, sign-up, feature flags, credit pricing, AI models, cost estimates, concurrency limits, retention, banned-word moderation, S3 object storage and support sessions in Platform Settings.
---

**Platform Settings** (`/admin/settings`) holds the global configuration for every workspace. It has seven tabs: **Configuration**, **Branding**, **SEO**, **Moderation**, **Storage**, **Support sessions** and **Email outbox**. Branding and SEO are covered in [Branding, SEO & Languages](doc:superadmin/branding-translations), and the outbox in [Email (SMTP)](doc:superadmin/email-smtp).

![Platform Settings](/docs/voxpilot/images/admin-settings.webp "The Configuration tab with maintenance mode, sign-up, feature flags, credit pricing and AI models")

Settings are saved per card with its own **Save** button (enabled once you change something). Values are stored in the database, take effect within a few seconds and every save is audited as `admin.settings_updated`. Support staff see the same cards read-only.

## Configuration

| Card | Field | Default | Effect |
|---|---|---|---|
| **Maintenance mode** | Enabled, Message | Off | Tenants get HTTP 503 with your message. Platform admins, sign-in, public pages and provider webhooks keep working |
| **Sign-up** | Enabled | On | Self-service registration |
| | Default plan for new workspaces | Starter | Plan given to new workspaces |
| | Trial credits on sign-up | 100 | Credits granted to new workspaces |
| **Feature flags** | Workflows, Public API & API keys, Inbound calling, Plivo, Knowledge URL ingestion | All on except Plivo | Platform capabilities for every tenant |
| **Credit pricing** | Credits per billable minute | 1 | Charged per started minute |
| | Phone number rental (credits / month) | 50 | Charged monthly per assigned number |
| | Minimum reserved minutes per call | 2 | Credits reserved before a call starts |
| **AI models** | Default LLM model | GPT-4o mini | Platform default LLM for AI replies |
| | Summary / extraction model | GPT-4o mini | Post-call summaries and extraction |
| | Max knowledge chunks per turn | 4 | Knowledge base context per reply |
| **Provider cost estimates** | Twilio, Plivo, ElevenLabs, OpenAI, Simulator per minute | 14, 10, 10, 1, 0 | Minor currency units per minute, used in [Usage & Costs](doc:superadmin/usage-queue-audit#usage-costs) |
| **Concurrency & rate limits** | Global max concurrent calls | 200 | Platform-wide cap |
| | Per-number max concurrent calls | 1 | Calls at once on one number |
| | Provider max calls per second | 1 | Dialling rate |
| **Retention bounds** | Minimum and maximum recording days | 7 and 3650 | Range workspaces can choose for recording retention |

:::warning Maintenance mode
When it is on, the card is outlined in amber with "Maintenance is ON — tenants receive HTTP 503 with this message." The website voice widget also stops answering. Announce the window first in [Announcements](doc:superadmin/announcements).
:::

:::tip Credit pricing and margins
Credits per minute times your package price per credit is what customers pay per minute. Compare it with the provider cost estimates before changing prices. See [Plans & Credit Packages](doc:superadmin/plans-packages).
:::

## Moderation (banned words)

The **Moderation** tab keeps a platform-wide list of words and phrases that are not allowed. "Whole-word, case-insensitive matching on agent prompts, greetings, templates and outbound text. Phrases match across any spacing."

| Enforcement mode | Effect |
|---|---|
| **Block saves** | Saving an agent whose name, description, objective, system prompt, greeting, closing or fallback response contains a banned word fails with "Content contains words that are not allowed on this platform: …" |
| `Mask with ***` | Agent saves are allowed |

In **both** modes, banned words are replaced with `***` in generated website widget replies and opening lines, and in outgoing WhatsApp messages and template variables.

- **Add a word or phrase** (2–60 characters) or **Bulk paste** a comma- or newline-separated list. Maximum 1,000 entries; duplicates are removed and the list is sorted on save.
- Matching is whole-word: "ass" does not match "class". Symbols are matched literally, so `c++` or `$$$` work.
- **Test text** checks any sample against the list, including unsaved changes, and shows the matches and the masked output. Support staff can use it too.

## Storage

The **Storage** tab shows where recordings, knowledge files and other private objects are kept.

![Storage](/docs/voxpilot/images/admin-storage.webp "Object storage driver, workspace buckets and recordings by location with the migration button")

| Driver | When | Configured with |
|---|---|---|
| **Local disk** | Default | `STORAGE_DIR` (default `./data/storage`, never served statically) |
| **S3-compatible bucket** | Bucket, access key and secret key are all set | `OBJECT_STORAGE_*` variables |

The S3 client is built into VoxPilot (`apps/api/src/lib/s3.ts`, AWS Signature Version 4, no SDK) and works with AWS S3, Cloudflare R2, Backblaze B2, MinIO and DigitalOcean Spaces.

```bash title=".env"
OBJECT_STORAGE_ENDPOINT=                 # empty for AWS; e.g. https://<account>.r2.cloudflarestorage.com
OBJECT_STORAGE_REGION=us-east-1          # "auto" for Cloudflare R2
OBJECT_STORAGE_BUCKET=voxpilot-files
OBJECT_STORAGE_ACCESS_KEY=...
OBJECT_STORAGE_SECRET_KEY=...
OBJECT_STORAGE_PREFIX=voxpilot/          # optional
OBJECT_STORAGE_FORCE_PATH_STYLE=         # true for MinIO and most self-hosted endpoints
OBJECT_STORAGE_DOWNLOAD_MODE=proxy       # or redirect
```

With `proxy` (default) the API streams files after checking the signed link; with `redirect` it answers with a 302 to a short-lived presigned bucket URL. If only some variables are set, the tab shows "Incomplete configuration" and local disk is used. Restart the API after changing them.

The card also shows **Workspace buckets**: workspaces can bring their own bucket from their settings ([Workspace Settings & Storage](doc:admin/settings)).

:::steps
### Test connection
Checks the active driver and shows the latency, for example "Storage OK (s3, 84 ms)".

### Migrate local files
Queues a background job that moves files written to local disk into the configured bucket(s). Files with no bucket to go to stay local.

### Read the result
**Recordings by location** counts recordings on local disk, in the platform bucket and in workspace buckets. The last migration shows scanned, moved, kept local and failed counts.
:::

## Support sessions

Lists the last 50 read-only support sessions with tenant, admin, reason, status (**Active · ends …**, **Ended** or **Expired**) and start time. **End** closes one of your own active sessions early. Start a session from a tenant's detail page ([Tenants](doc:superadmin/tenants#support-sessions-instead-of-impersonation)).

## Related

- [Super Admin Overview](doc:superadmin/overview)
- [Environment Configuration](doc:installation/environment-configuration)
- [Updates, Backups & Monitoring](doc:installation/backups)
- [Email (SMTP)](doc:superadmin/email-smtp)
