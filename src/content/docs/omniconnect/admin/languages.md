---
title: Languages & Translations
description: Show the OmniConnect platform in English, Hindi or Spanish, switch language per person, and edit a translation or add a new language to the platform.
---

The OmniConnect platform (the Next.js app your team works in) can show its menus, buttons, headings, tables and messages in more than one language. Each person picks their own language; it does not change what your customers see.

| Language | Code | Shown in the menu as |
|---|---|---|
| English | `en` | English |
| Hindi | `hi` | हिन्दी |
| Spanish | `es` | Español |

English is the default and the source text. A text that has no translation stays in English, so a page never shows an empty label. Some longer texts are still in English in Hindi and Spanish.

:::note What is translated
Only the platform interface is translated. These stay as they are: the marketing website, e-mails sent by the server (invitations, invoices, reports), and the content you write yourself (templates, chatbot messages, knowledge base entries).
:::

## Switch language

There are two places to switch:

- **The language menu** in the top bar (the languages icon, on larger screens) and on the sign-in and sign-up pages. Pick a language and the page changes at once.
- **Settings → Profile → Language → Interface language** ([Profile & Security (2FA)](doc:admin/security#language)).

How the choice is kept:

1. The choice is saved in this browser, so the next visit opens in the same language.
2. When you are signed in, it is also saved to your account (`PATCH /api/v1/users/me` with `language`).
3. On a browser where you never picked a language, the platform uses the language saved on your account, otherwise English.

## Edit a translation

Translations are plain JSON files in the platform source, one per language:

```text title="omniconnect-front/src/locales"
hi.json
es.json
```

Each line maps the **exact English text** to its translation. Words in braces are filled in by the app; keep them unchanged in the translation:

```json title="omniconnect-front/src/locales/es.json"
{
  "Language": "Idioma",
  "Delete {name}?": "¿Eliminar {name}?"
}
```

:::steps
### Find the English text
Copy the English text exactly as the platform shows it, without spaces at the start or end.

### Change or add the line
Open the language file and change the translation, or add a new line for a text that is missing.

### Rebuild the platform
Run `npm run build` in `omniconnect-front` and restart it (or redeploy it) ([Frontend Hosting](doc:installation/frontend-hosting)). The language files are part of the build.
:::

:::tip Find the texts that still need a translation
Open the platform in the language you are working on, open the browser's developer console and run `globalThis.__missingTexts = new Set()`. Click through the pages, then type `__missingTexts` in the console: it lists every text that was shown in English because it has no translation yet.
:::

## Add a language

Adding a language needs a small code change in the platform and one in the API. Use a two-letter language code, for example `fr` for French.

:::steps
### Create the translation file
Copy `omniconnect-front/src/locales/es.json` to `omniconnect-front/src/locales/fr.json` and translate the values (the right-hand side). Do not change the keys.

### Register it in the platform
In `omniconnect-front/src/lib/i18n.ts`, add the language to `LANGUAGES` (its code and the name shown in the menu) and add a line to `LOADERS` that imports the new file:

```ts title="omniconnect-front/src/lib/i18n.ts"
export const LANGUAGES = { en: "English", hi: "हिन्दी", es: "Español", fr: "Français" } as const

const LOADERS = {
  hi: () => import("@/locales/hi.json"),
  es: () => import("@/locales/es.json"),
  fr: () => import("@/locales/fr.json"),
}
```

### Register it in the API
In `omniconnect-api/app/Models/User.php`, add the code to `LANGUAGES` so the API accepts it on the profile:

```php title="omniconnect-api/app/Models/User.php"
public const LANGUAGES = ['en', 'hi', 'es', 'fr'];
```

### Build and deploy
Rebuild and restart the platform, and deploy the API change. The new language appears in the language menu and in **Interface language**.
:::

:::warning Keep the two lists the same
The platform's `LANGUAGES` and the API's `User::LANGUAGES` must list the same codes. If the API does not know a code, saving it to the profile fails and the choice is only kept in that browser.
:::

## Related

:::cards
- [Profile & Security (2FA)](doc:admin/security) Your interface language and profile.
- [Frontend Hosting](doc:installation/frontend-hosting) Build and deploy the platform after a change.
:::
