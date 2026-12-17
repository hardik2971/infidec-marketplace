---
title: Workspace Settings & Storage
description: Set the workspace profile and time zone, recording and transcript retention, your own S3-compatible bucket for recordings, your profile, password and sessions, extra workspaces and the audit log.
---

**Settings** (`/app/settings`, last item in the sidebar) holds the workspace profile, calling compliance, data retention and your own account security. It has eight tabs; some only appear when your role allows them.

| Tab | Who sees it | Covered in |
|---|---|---|
| **Workspace** | Everyone (editing needs `tenant.manage`) | This page |
| **Compliance** | Everyone (editing needs `compliance.manage`) | [Compliance & Do-Not-Call](doc:admin/compliance) |
| **Recording & retention** | Everyone (editing needs `compliance.manage`) | This page |
| **Storage** | `tenant.manage` | This page |
| **Profile & security** | Everyone | This page |
| **Workspaces** | Everyone | This page |
| **Roles & permissions** | `members.view` | [Team, Roles & Permissions](doc:admin/team-roles) |
| **Audit log** | `audit.view` | This page |

If your role can view a tab but not change it, the tab shows **Your role can view these settings but not change them.** and the fields are read-only. You can open a tab directly with `?tab=`, for example `/app/settings?tab=storage`.

## Workspace

![Workspace settings](/docs/voxpilot/images/platform-settings.webp "Settings → Workspace: workspace profile and low-credit alert threshold")

| Field | Used for |
|---|---|
| **Workspace name** | Shown everywhere and inserted into agent greetings with `{{company}}` |
| **Industry** | Free text, for example "Solar Energy" |
| **Timezone** | Campaign schedules and analytics buckets. Data is stored in UTC |
| **Default country** | Normalising phone numbers entered without a country code |
| **Website** | Your company website |
| **Low-credit alert threshold** | You are notified, and the `usage.threshold_reached` webhook fires, when available credits drop below this number |

The **Workspace ID** (the workspace slug) is shown at the bottom. Click **Save changes**.

## Recording & retention

| Setting | Default | What it does |
|---|---|---|
| **Record calls** | On | When off, no call audio is stored. Transcripts are still kept |
| **Require recording consent** | On | Audio is only stored when the recording disclosure was played and consent applies |
| **Recording retention (days)** | 90 | Recordings are deleted automatically after this period, unless on legal hold |
| **Transcript retention (days)** | 365 | Transcripts older than this are deleted |

Both retention fields accept 1–3,650 days. The platform administrator can set tighter minimum and maximum bounds. The maintenance job runs every 10 minutes and removes expired recordings and transcripts. Click **Save retention policy**.

Recordings are stored privately and are only reachable through short-lived, audited links.

## Storage

By default, recordings are stored by the platform (on the server disk or the platform's S3 bucket). In **Storage** you can connect your own S3-compatible bucket so new recordings are kept in your account.

![Storage settings](/docs/voxpilot/images/platform-settings-storage.webp "Settings → Storage: connect your own S3-compatible bucket")

:::steps
### Choose the provider
**Provider**: Amazon S3, Cloudflare R2, Backblaze B2, MinIO, DigitalOcean Spaces or Other S3-compatible. Enter the **Bucket** name.

### Enter the connection details
**Endpoint** (leave empty for AWS; the hint shows the format for other providers), **Region**, an optional **Key prefix** (folder inside the bucket), **Access key ID** and **Secret access key**. Turn on **Path-style URLs** for MinIO and most self-hosted endpoints.

### Test
Click **Test connection**. VoxPilot writes, reads and deletes a test object and shows the time it took, or the error.

### Enable and save
Turn on **Store new recordings in this bucket** and click **Save**. Saving runs the connection test first; nothing changes if it fails.
:::

| Example provider | Endpoint | Path-style |
|---|---|---|
| Amazon S3 | *(empty)* | Off |
| Cloudflare R2 | `https://<account-id>.r2.cloudflarestorage.com` | On |
| Backblaze B2 | `https://s3.<region>.backblazeb2.com` | Off |
| MinIO | `https://minio.example.com` | On |
| DigitalOcean Spaces | `https://<region>.digitaloceanspaces.com` | Off |

- The secret is encrypted at rest and never shown again. To keep the stored key, leave the field empty when you edit.
- Keep the bucket **private**. The endpoint must be a public address; private and internal addresses are refused.
- The **Status** card shows the number of recordings, how many are in your bucket, the last test and the progress of a migration.
- **Move existing files to my bucket** copies the workspace's older files from the server disk into your bucket in the background. Files already in the platform's own S3 bucket are not copied.
- **Remove** disconnects the bucket. New recordings use VoxPilot storage again. Files already in your bucket stay there but are no longer reachable from VoxPilot.

Playback links are short-lived and signed; VoxPilot streams the file from your bucket after checking the user's permission. Retention and legal-hold rules still apply. For the platform-wide bucket, see [Platform Settings & Storage](doc:superadmin/settings-storage).

## Profile & security

This tab is about **your own account**, in every workspace:

- **Profile**: change your **Full name**. The **Email** shows whether it is verified.
- **Change password**: enter the current password and a new one with at least 8 characters, an uppercase letter, a lowercase letter and a number, then **Update password**.
- **Active sessions**: every device signed in to your account, with browser, operating system, IP and last activity. **Sign out all devices** revokes every session, including the current one.
- **Delete account**: **Delete my account…** permanently deletes your own account. It first shows what happens to each of your workspaces, then asks for your password and the word `DELETE`. See [Delete your account](#delete-your-account).

### Delete your account

| Your situation in a workspace | What happens |
|---|---|
| Other members remain and someone else is an owner (or you are not an owner) | You leave it. The workspace and the records you created stay; they are no longer linked to you, and the other members get a notification. |
| You are the **only owner** and other members remain | Deletion is refused until you make another member an owner ([Team, Roles & Permissions](doc:admin/team-roles)) or remove the other members. |
| You are the **only member** | The workspace is **closed** at once (calls, campaigns and the website widget stop, the subscription is cancelled) and **erased with all its data and files after 30 days**. Export what you need first. |

Your sign-in, sessions and personal notifications are removed straight away and you get a confirmation e-mail. Within the 30 days the Super Admin can reopen a closed workspace ([Tenants](doc:superadmin/tenants#tenant-statuses)). The same option is in the mobile app under **Profile & settings → Delete account**, and the public page `/delete-account` explains it without signing in (use its address as the deletion link in Google Play's Data safety form). Super Admin accounts cannot be deleted here.

## Workspaces

One login can belong to several workspaces. **Your workspaces** lists them with your role in each; click **Switch** to move to another one (the workspace switcher at the top of the app does the same).

**Create a workspace** starts a new workspace on the free plan with trial credits. Each workspace has its own agents, contacts, billing and team.

## Audit log

The **Audit log** records privileged actions and access to sensitive call content in this workspace: who did it (**Actor**, or *System / API*), the **Action** (for example `numbers.purchased` or `members.removed`), the **Target**, the **IP** and the time. Recording playback, exports and role changes are logged here.

## Related

- [Compliance & Do-Not-Call](doc:admin/compliance)
- [Team, Roles & Permissions](doc:admin/team-roles)
- [Billing, Plans & Credits](doc:admin/billing-credits)
- [Updates, Backups & Monitoring](doc:installation/backups)
