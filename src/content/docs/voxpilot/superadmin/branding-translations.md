---
title: Branding, SEO & Languages
description: White-label VoxPilot with your app name, colours, logo and favicon, set meta tags, robots.txt and the sitemap, and add languages and translate every UI key from the console.
---

You can rebrand and localise VoxPilot entirely from the Super Admin console, with no rebuild:

- **Platform Settings → Branding**: app name, tagline, colours, logo, favicon and support e-mail.
- **Platform Settings → SEO**: meta tags, social image, robots.txt and sitemap.
- **Languages** (`/admin/translations`): the languages offered and the translation of every UI string.

Changes apply to the workspace app, the Super Admin console, the public website and the login pages. To change the website's built-in text and images in code, see [Branding, Images & SEO](doc:web/branding-seo).

## Branding

Open **Platform Settings** and choose the **Branding** tab: "White-label the tenant app, admin console, public site, login and emails."

| Field | Notes | Default |
|---|---|---|
| App name | Required, up to 60 characters. Replaces "VoxPilot" in the interface and meta tags | `VoxPilot` |
| Tagline | Up to 120 characters | `AI Voice & Lead Intelligence` |
| Primary colour | 6-digit hex. "Generates the full 50–950 brand scale" | `#6D28D9` |
| Accent colour | 6-digit hex | `#A855F7` |
| Support email | Must be a valid address. Contact-form messages from the website are sent here | empty |
| Logo mark | Square PNG, SVG or WebP, max 1 MB | built-in logo |
| Favicon | PNG, SVG, ICO or WebP, max 1 MB | built-in icon |

A **Live preview** shows the sidebar, buttons and colour scale as you edit, with "Unsaved changes" until you save. Logo and favicon upload immediately; the other fields need **Save**.

Uploaded images are type-checked, SVGs are sanitised, and files are stored privately and served with cache-busting URLs. Leaving the default colours keeps the original VoxPilot palette exactly.

:::warning E-mail template
The HTML e-mail layout in `apps/api/src/services/email.ts` still prints "VoxPilot" in its header and footer, and the sender name comes from `MAIL_FROM_NAME` / `SMTP_FROM_NAME`. Edit that file to finish white-labelling e-mails. See [Email (SMTP)](doc:superadmin/email-smtp).
:::

## SEO

The **SEO** tab ("Search & social") controls the meta tags injected into every public page, `robots.txt` and `sitemap.xml`.

| Field | Notes |
|---|---|
| Site title | Up to 120 characters; a counter warns above 60 |
| Meta description | Up to 300 characters; a counter warns above 160 |
| Keywords | Comma-separated |
| Social share image | A path such as `/social-card.png` or an `https://` URL, 1200×630 |
| Canonical site URL | Absolute `http(s)` URL. "Defaults to APP_URL when empty" |
| Allow search engines to index the public site | Off: robots.txt disallows everything, pages get `noindex, nofollow` and the sitemap is empty |
| Extra robots.txt rules | One directive per line, for example `Disallow: /beta` |
| Extra sitemap paths | One path per line, for example `/blog` |

The right side shows a **Search result preview** and **Crawler files**: the saved `robots.txt` and `sitemap.xml` exactly as served at the site root. The API injects the title, description, keywords, Open Graph and Twitter tags and the brand `theme-color` into the page HTML when it serves the web app.

:::tip Staging servers
Switch off indexing on staging and demo installs so search engines do not list them next to your real site.
:::

## Languages and translations

**Languages** (sidebar, `/admin/translations`) is titled **Languages & Translations**. It has two parts.

![Languages & Translations](/docs/voxpilot/images/admin-translations.webp "The language list with completion bars, and the translation key editor")

### The language list

"Enabled languages appear in every language switcher. English is the fallback for any untranslated key." Each language shows a completion bar (green from 95%, amber from 50%) and translated / total keys.

:::steps
### Add language
Enter a **Language code** (`de`, `pt-BR`, `ar`), a **Display name** shown in switchers (`Deutsch`) and switch on **Right-to-left script** for Arabic, Hebrew or Urdu (sets `dir=rtl`).

### Enable it and choose the default
Use **Enabled**, **RTL** and **Make default** on each row. The default language is what new visitors see.

### Save the list
Nothing changes until you click **Save**.
:::

Rules enforced on save: each code may appear once, English must stay enabled ("English is the fallback language and must stay enabled") and the default must be an enabled language. **Removing** a language hides it from switchers but keeps its translations; they return if you add the code again.

### Translating keys

Below the list, **Translation keys** shows every UI key with its English base text and an input for the selected language.

- Search keys or text, and tick **Missing only** to see untranslated keys.
- Edit values and click **Save (n)**. Clearing a value removes the override, so English is used again.
- **Export** downloads `translations-<locale>.json`.
- **Import** loads a JSON file (max 2 MB, up to 2,000 strings). Tick **Import replaces all** to remove overrides that are not in the file.

You can also translate **English** itself: an English override changes the wording everywhere without touching code, for example renaming "Campaigns". Every save and import is audited (`admin.translations_updated`, `admin.translations_imported`).

## Related

- [Platform Settings & Storage](doc:superadmin/settings-storage)
- [Branding, Images & SEO](doc:web/branding-seo)
- [Public Pages & Content](doc:web/public-pages)
- [Change Logo & App Icon](doc:app/change-app-logo) (mobile app)
