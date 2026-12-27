# Internationalisation: one hub

All interface text lives in one place. Adding a language is one file and one configuration entry.

---

## 1. Principle

Do not keep text in several places: partly in `i18n/`, partly in inline `{ es, en }` objects inside components, partly typed into templates.

Structure:

```text
i18n/
└── locales/
    ├── es.ts      # base language
    ├── en.ts
    ├── uk.ts
    └── [code].ts  # any new language
```

A long locale is split by topic: a folder per language (`i18n/locales/es/home.ts`, `es/prices.ts`) that `es.ts` puts together. Lists such as cards, questions or slides live in the locale file whole, with all their texts, and a component reads them with `useLocaleData('home.cards')` of the Nuxt module (`CONFIG.md`, nuxt). A new card is then one record per language and no code.

---

## 2. Adding a language & Translation Workflow

1. **Base Locale:** `i18n/locales/es.ts` is the single source of truth for key structure.
2. **Translation:** When translating to a new language (`en.ts`, `uk.ts`), copy `es.ts` and translate the values while keeping all key paths identical.
3. **Parity Enforcement:** The parity check ensures every key in the base locale exists in target locales without missing placeholders or trailing commas.
4. **Registration:** Register the language in `nuxt.config.ts`:

```ts
// nuxt.config.ts
i18n: {
  strategy: 'prefix_except_default',
  defaultLocale: 'es',
  locales: [
    { code: 'es', language: 'es-ES', name: 'Español', file: 'es.ts' },
    { code: 'en', language: 'en-GB', name: 'English', file: 'en.ts' },
    { code: 'uk', language: 'uk-UA', name: 'Українська', file: 'uk.ts' },
    { code: '[code]', language: '[bcp47]', name: '[name]', file: '[code].ts' },
  ],
  langDir: '../i18n/locales',
}
```

Routes, language switcher, `hreflang` and sitemap entries for the new language are generated from this list.

5. **Fallback:** Name the base language in `i18n/i18n.config.ts`. A text or a whole list that is not translated yet is then shown in that language, and a page that reads it with `useLocaleData` still builds:

```ts
// i18n/i18n.config.ts
export default defineI18nConfig(() => ({ fallbackLocale: 'es' }));
```

---

## 2b. Order of work: one language first

Build the site in one source language and write every string in its locale file. Settle that text. Then add one language at a time with the steps of section 2.

Translating while the source text changes means translating twice, and several languages written in parallel multiply the tokens spent and the review work for the same result. The project skill `add-language` (template in `templates/skills/`) carries the procedure for agents, including the access layer and the search markup (`hreflang`).

**The language switcher appears only when the second language is ready.** While a locale is being written, list it in `i18n.ignore` of `ds7.config.json`: Gate 3 leaves it out, and `ds7 audit seo` lists every link or `hreflang` that already leads to it (advice; `i18n.switcher: "require"` makes it fail). Take it off the list when it is complete, and show the switcher.

---

## 3. Keys

- Grouped by component or section: `businessScreens.night.title`.
- Named by meaning, never by appearance (`hero.title`, not `big.red.title`).
- The same key set in every locale. Automated parity verification: run `npx @ai.all/ds7 check` (or `make check`) to cross-validate all locale files and ensure zero missing keys or empty strings. Missing translations fail in `--strict` mode.

- A text left in the source language, or a list with fewer items than there, is listed by `ds7 check` as advice (`i18n.untranslated`). Names and mottos that stay the same go to `i18n.sameAllowed`.

### Phrase dictionaries

A project may keep the source text in the code and translate it by phrase. Set `i18n.mode` to `"phrases"` and `i18n.source` to the source language. A dictionary is an object (`{ 'Hola': 'Hello' }`) or a list of pairs (`[['Hola', 'Hello']]`); the source language needs no file. Gate 3 then reports empty translations, a phrase written twice, and a phrase one language has and another lacks. It does not search the code for phrases that no dictionary holds.

---

## 5. Locale edge cases

### Plural rules

Use the locale library's plural forms; never write `items == 1 ? "item" : "items"` for every language.
Keep plural keys in the locale file and test each supported count category, including zero, one,
few and many where the locale requires them. The source locale does not decide another locale's
plural categories.

### Dates, times and numbers

Store dates and times with an explicit timezone/offset and format them only at the render boundary.
Use `Intl.DateTimeFormat`, `Intl.NumberFormat` and `Intl.RelativeTimeFormat` from the locale.
Do not format currency with a hard-coded decimal separator or use a source-language month name.
Keep the source value as ISO 8601 or a typed numeric value, never a preformatted display string.

### Missing translations

The page must have a fallback. Prefer a named base locale and `fallbackLocale` in i18n config.
Missing keys may render fallback text during development, but Gate 3 or a release check decides
whether that is acceptable. Do not silently replace a missing key with an empty string or a route
name. Whole lists and cards need the same fallback behavior as interface strings.

### RTL and layout

Set `dir="rtl"` or `dir="ltr"` from the active locale. RTL work is not only text mirroring:

- use logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`);
- test icons, arrows, ordering and time-direction;
- keep data and numeric columns aligned consistently;
- test 320 px reflow and the language switcher in both directions.

### URLs and hreflang

Each locale uses a stable route and a matching `hreflang` value.
The switcher links to real pages, includes a back-link to the current page and excludes locales
that are not ready. Sitemap entries follow the same locale list. Closed/internal pages are not
indexed or linked as public locale alternatives.

### Metadata and legal pages

Translate titles, descriptions, social text, canonical alternatives and structured-data fields.
Keep legal pages and legal company details in every applicable locale. Verify that a locale route
does not expose source-language legal text or source-language structured data as the published text.

---

## 4. UI strings versus business data

- `i18n/locales/*.ts`: interface text only. Button labels, form labels, navigation, error messages.
- `app/data/*.ts`: business data. Products, specifications, service areas, articles. Typed. Text fields that differ by language use an object keyed by locale, validated by the schema, so a missing translation breaks the build.
