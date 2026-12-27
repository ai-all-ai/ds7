# ds7.config.json

Every DS7 command reads its settings from `ds7.config.json` in the project root. The file is optional: without it the commands use the defaults below, which fit a Nuxt 4 site laid out as in `SPEC.md` section 2. Write only what differs from the defaults.

Three rules hold for every setting:

- **Generic.** No project name, folder or word is built into a check. Lists, paths and limits come from this file.
- **Switchable.** Every check can be turned off (`false` or `"off"`). Most of the optional ones have three levels: `false` says nothing, `"warn"` prints advice and never fails, `"deny"` or `"require"` fails.
- **Visible.** `npx ds7 doctor` lists what the file switches off and any key no command reads, so a typo does not go unnoticed.

The presence of the file also turns on Gate 5 (`layout`) of `ds7 check`.

## Choose what you use

A project needs only some of this. The lists say what each optional part is for; its exact values are in the section of the same name below.

**Advice.** Shown until you enforce or hide it; it never fails on its own.

| It helps when | Setting |
| --- | --- |
| state classes are still written `is-active` | `guard.stateClasses` |
| a theme change leaves some colours behind | `tokens.colors` |
| a style is lost because of a misspelled token | `tokens.undefined` |
| a page shows a key instead of a text | `i18n.usedKeys` |
| a translation is unfinished | `i18n.untranslated`, `i18n.switcher` |
| links say "read more" and nothing else | `seo.labels` |
| search engines should know which pages changed | `seo.lastmod` |
| keyboard users have to pass the whole menu | `a11y.skipLink` |
| the first photo appears late | `perf.backgroundKB`, `perf.doubleStylesKB`, `svg.size` |
| the server compresses files on every request | `perf.precompressed` |
| placeholder people, prices or reviews could go live | `demo` |
| the styles repeat themselves | `css.repeats`, `css.important` |
| a button or a link is cut off by the edge of a phone | `console.offscreen` |
| the project keeps scripts that DS7 replaces | `doctor.duplicates` |
| the owner corrects the same thing in every project | `doctor.recurringRules` |

**Off until you switch it on.** The settings file of a new project already holds the first two; on a finished site they tend to list more than is worth changing.

| It helps when | Setting |
| --- | --- |
| one number should change every corner of the site | `guard.radius` |
| a class of a page also restyles the inside of a component | `css.collisions` |
| pictures should be named in code and checked by the editor | `images.names` |
| a site without an address must stay out of search engines, and the sitemap should write itself | `nuxt` (the module in `nuxt.config.ts`) |
| texts are translated by phrase, not by key | `i18n.mode` |
| documents of the site should come from its pages | `pdf` |
| legal pages and registers must exist | `compliance` |
| the site should work offline | `pwa` |
| third-party scripts slow the page down | `partytown` |
| the build should be smaller | [DS](03-performance-web-vitals/DS-INTEGRATION.md) |

**Only when you call it.** No gate runs these.

| It helps when | Command |
| --- | --- |
| a large change may lose texts or pages | `ds7 compare` |
| blocks do not line up with each other | `ds7 grid` |
| the live server has to be checked | `ds7 delivery` |

## Example

```json
{
  "seo": { "site": "https://example.org", "internal": ["/ui", "/ds", "/owner"] },
  "guard": { "stateClasses": "deny" },
  "a11y": { "skipLink": "require" },
  "unused": { "ignore": ["public/images/cities/**"] },
  "check": { "gates": { "tokens": false } }
}
```

## check: the quality gates

| Key | Default | Meaning |
| --- | --- | --- |
| `check.gates` | all on | Turns a gate of `ds7 check` off by name: `guard`, `tokens`, `i18n`, `hygiene`, `layout`. Example: `{ "tokens": false }`. |

Accepted issues go to `ds7-baseline.json` with `npx ds7 check --update-baseline`; they are shown as known and do not fail `--strict`. A new issue still fails.

## guard: class names and layers (Gate 1)

| Key | Default | Meaning |
| --- | --- | --- |
| `guard.stateClasses` | `"warn"` | `is-*` state classes. `"warn"` prints advice, `"deny"` reports them like baked-in modifiers, `"allow"` says nothing. The standard is a native state, ARIA or `data-state` (`[aria-expanded='true']`, `CSS-CONVENTIONS.md` section 7). The default becomes `"deny"` in 3.0. |
| `guard.allowClasses` | `[]` | Class names never reported. |
| `guard.suffixes` | `active, big, small, large, orange, red, green, blue, dark, light, new, alt, v1…` | Words that make `card-big` a baked-in modifier. `[]` turns this rule off. |
| `guard.dirs` | `["app", "src", "components", "pages"]` | Folders searched for class names. |
| `guard.uiDir` | `"app/components/ui"` | The atoms. An atom must not use a component of an upper layer. `false` turns the rule off. |
| `guard.upperLayers` | `"auto"` | Name prefixes of the upper layers. `"auto"` takes the other folders next to `uiDir` (`sections/` gives `Sections`). Or a list: `["Home", "Site"]`. |
| `guard.pagesDir` | `"app/pages"` | Where the pages are. |
| `guard.pageStyleLines` | `40` | Most lines of `<style>` a page may hold before they belong in a component. `false`: no limit. |
| `guard.radius` | `false` (`"warn"` in a new project) | A `border-radius` written as a number instead of a token (`0` is fine). `"warn"` prints advice, `"deny"` reports it, `false` says nothing. |
| `guard.pageStyleSkip` | `["ui.vue", "ds.vue"]` | Page files left out of that limit. |

### Migrating `is-*` state classes

Keep `"warn"` while projects replace legacy state classes, and use `"deny"` after the migration.
Map each state once:

| Legacy | Project source of truth |
| --- | --- |
| `is-active` | `aria-current`, `aria-pressed` or `data-state="active"` |
| `is-open` | `aria-expanded="true"` plus native panel state |
| `is-loading` | `aria-busy="true"` plus `data-state="loading"` |
| `is-hidden` | `hidden`, `inert` or a correctly scoped ARIA state |

Use [the migration section](01-architecture/ATOMIC-DESIGN.md) before changing `guard.stateClasses`
to `"deny"`. Project-specific exceptions belong in `ds7/local/RECURRING-RULES.md`, not in the
general standard.

## tokens: custom properties (Gate 2)

| Key | Default | Meaning |
| --- | --- | --- |
| `tokens.undefined` | `"warn"` | `var(--name)` without a fallback when neither the project nor a package it depends on defines `--name`. `"warn"` prints advice, `"deny"` reports it, `false` says nothing. |
| `tokens.known` | `[]` | Names set from outside, for example by an embedded widget. `*` stands for any part: `"--widget-*"`. |
| `tokens.colors` | `"warn"` | A colour written in a style instead of a token: hex, `rgb()`, `hsl()`, `oklch()` and the like, and colour names, also inside a gradient or a shadow, in components and in global stylesheets. `"warn"` prints advice, `"deny"` reports it, `false` says nothing. |
| `tokens.themeFiles` | `[]` | Files that may hold colours. A custom property in a `:root`, `html`, `@theme` or `[data-theme]` block is the definition of a token and never reported. `*` and `**` as in other lists. |

Fine as they are: `transparent`, `currentColor`, system colours, a mask, a colour in the fallback of `var()`, one mixed into a token with `color-mix()`, and a relative colour (`oklch(from var(--a) l c h)`).

The folders are those of `guard.dirs`. A project that builds whole names in code (`` `--${name}` ``) gets no advice.

## i18n: locales (Gate 3)

| Key | Default | Meaning |
| --- | --- | --- |
| `i18n.check` | `true` | `false` turns Gate 3 off. |
| `i18n.dir` | first of `i18n/locales`, `locales`, `app/locales` | The locale folder. A locale is a file (`es.ts`, `en.json`) or a folder of files (`es/home.json` gives keys `home.*`). |
| `i18n.ignore` | `[]` | Locales left out of the comparison, for example one being written. |
| `i18n.switcher` | `"warn"` | `ds7 audit seo` looks for links and `hreflang` to a locale of `i18n.ignore`. `"require"` fails, `false` says nothing. |
| `i18n.mode` | `"keys"` | `"phrases"`: the files are dictionaries from the source text to its translation, an object or a list of pairs. |
| `i18n.usedKeys` | `"warn"` | Keys written in the code (`$t('home.title')`, `t()` from `useI18n`, `keypath`) that no locale has; works with one language too. `"warn"` prints advice, `"deny"` reports it, `false` says nothing. Keys built from parts and components with their own messages are left out. |
| `i18n.functions` | `[]` | The project's own functions that take a key. `useLocaleData` of the Nuxt module is always read. |
| `i18n.known` | `[]` | Keys that come from elsewhere, such as a module; `*` stands for any part. |
| `i18n.source` | `defaultLocale` of `nuxt.config`, else the first | The language the others are translated from. With `"phrases"` it is the language of the keys, must be set, and its own file, if any, is not compared. |
| `i18n.untranslated` | `"warn"` | Texts of several words that are the same as in the source language, and lists that are shorter than there. `"warn"` prints advice, `"deny"` reports them, `false` says nothing. |
| `i18n.sameAllowed` | `[]` | Keys that are the same in every language on purpose, such as a name or a motto; `*` stands for any part. |

Gate 3 reads `.ts` and `.js` locale files with a small tokenizer: words inside strings, templates and comments are never taken for keys, and a key written twice in one object is reported.

## layout: where files go (Gate 5, `ds7 layout`)

| Key | Default | Meaning |
| --- | --- | --- |
| `layout.rules` | the SPEC layout | Placement rules `{ "path": "<glob>", "what": "<purpose>" }`. Yours are tried before the defaults. |
| `layout.imports` | data and utils know no components, ui knows no sections | Import rules `{ "from": "<glob>", "deny": ["<glob>"], "why": "..." }`, added to the defaults. |
| `layout.required` | `docs/BRAND.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/METRICS.md` | Files that must exist. |

## graph: the code map

| Key | Default | Meaning |
| --- | --- | --- |
| `graph.check` | `"auto"` | What `ds7 doctor` runs to see if the map is current. `"auto"`: the project's own `graph:check` script when it has one that is not ds7's, else the built-in check. `"ds7"`: always the built-in one. `false`: no check. |
| `graph.pathPrefix` | `"auto"` | How components are named in templates. `"auto"` reads `nuxt.config`: with `pathPrefix: false` a component goes by its file name alone. `true` or `false` decides it. |

## docs: documents match the repository (`ds7 docs`)

| Key | Default | Meaning |
| --- | --- | --- |
| `docs.roots` | `app, docs, tools, scripts, ds7, i18n, server, public, .agents, .ai` | Folders a backticked path may point into. |
| `docs.skipIgnored` | `true` | A path git ignores exists on one machine only; it is not reported. |


## dev: the local address (`ds7 dev`)

| Key | Default | Meaning |
| --- | --- | --- |
| `dev.port` | the first free port of 3010, 3020, 3030, ... | Port of the Nuxt dev server. Init picks it and saves it here. 3000, 4000 and 4500 are never used; a port that another program holds is replaced by the next free one of the series, and the new one is saved. |
| `dev.name` | from the package name (`my-site.com` gives `my-site`) | Host label of `http://<name>.localhost:<port>`. Two sites on one machine get different names and ports. |
| `dev` | on | `false` makes `ds7 dev` run plain `nuxt dev` with its arguments. |

`ds7 dev --dry-run` prints the Nuxt command and starts nothing.

## update: `ds7 update`

| Key | Default | Meaning |
| --- | --- | --- |
| `update.patches` | `"apply"` | Legacy vendored projects: `"off"` never applies patches in `ds7/local/patches/` after an update. For a project that changed a lot, carry its difference as text in `ds7/local/CUSTOM-LAYER.md`. `ds7 update --no-patches` does the same for one run. |

A local edit of a legacy vendored file that no patch carries is always saved to `ds7/local/edited/` first, so nothing is lost either way.

## seo (`ds7 audit seo`)

| Key | Default | Meaning |
| --- | --- | --- |
| `seo.site` | from `nuxt.config.ts` | The public URL. `--site` wins over it, then `NUXT_PUBLIC_SITE_URL` in the environment. When nothing gives it, the audits read it from the sitemap line of the built `robots.txt`. |
| `seo.internal` | `["/ui", "/ds"]` | Developer pages. Every command that walks the build leaves them out, with what is under them and their copies under a locale prefix (`/en/ui`). |
| `seo.targets` | none | The primary query per page: an object `{ "/route": "query" }` or the path of a JSON file with it. |
| `seo.placeholders` | `example\.com`, `0000000`, `lorem ipsum` | Patterns of test data that must not reach structured data. |
| `seo.stopwords` | English, Spanish and a few more | Words left out when a query is compared with a title. |
| `seo.trailingSlash` | `false` | `true` when the site serves `/about/`. |
| `seo.llms` | `false` | `true` requires `llms.txt`. |
| `seo.lastmod` | `"warn"` | A sitemap without `<lastmod>`: `"warn"` notes it, `"require"` fails, `false` says nothing. |
| `seo.labels` | `"warn"` | Links and buttons named only by a generic word, and two links side by side to one address. `"require"` fails, `false` says nothing. |
| `seo.genericLabels` | "read more", "ver más", "подробнее" and others in ten languages | The generic words, compared with the whole name. Your list replaces the default. |
| `seo.socialImage` | `{ minWidth: 1200, minRatio: 1.6, maxRatio: 2.1, maxKB: 300 }` | Limits of the Open Graph image. |

## a11y (`ds7 audit a11y`)

| Key | Default | Meaning |
| --- | --- | --- |
| `a11y.css` | `"app/assets/css"` | Stylesheets read for colour contrast (needs postcss). |
| `a11y.exceptions` | `[]` | Accepted contrast exceptions: `{ "selector": ".x", "reason": "why it stays, who decided, what ends it" }`. |
| `a11y.exceptionPolicy` | `"warn"` | How strictly an exception is held: a reason of 30 characters or more, the comment `/* a11y exception: ... */` above its rule, and no entry that no longer matches a failing rule. `"warn"` notes, `"strict"` fails, `"off"` only applies the list. |
| `a11y.skipLink` | `"warn"` | The first link of a page jumps to `<main id>`. `"warn"` notes, `"require"` fails, `false` says nothing. |
| `a11y.manual.required` | `false` | When `true`, `a11y` requires a manual WCAG baseline register containing Keyboard, Focus, Reflow and Form errors evidence. |
| `a11y.manual.register` | `"docs/ACCESSIBILITY-BASELINE.md"` | Manual accessibility evidence register. |

## compliance (`ds7 audit legal`, `licenses`, `marketing`)

| Key | Default | Meaning |
| --- | --- | --- |
| `compliance.legal.required` | `[]` | Routes that must exist in the generated build, for example `/privacy`, `/terms` and `/accessibility`. The check proves presence only, not legal applicability or compliance. |
| `compliance.legal.footerLinks` | `false` | When `true`, every route in `compliance.legal.required` must also be linked inside `<footer>` on each generated HTML page. |
| `compliance.legal.companyFields` | `[]` | Strings (legal name, tax ID, address, contact email) that must appear in the visible text of at least one generated HTML page (`ds7 audit legal`). |
| `compliance.licenses.register` | `"docs/ASSETS.md"` | Project asset licence register checked by `ds7 audit licenses`. |
| `compliance.licenses.required` | `false` | When `true`, the register must exist and contain no `TODO`, `TBD`, `UNKNOWN` or `PLACEHOLDER` markers. |
| `compliance.licenses.verifyFiles` | `false` | When `true`, verifies every file in `public/images/`, `public/fonts/` and `public/media/` (or its folder) is listed in the asset licence register. |
| `compliance.licenses.allow` | `[]` | SPDX licence IDs accepted for installed dependencies. Expressions are understood: `(MIT OR GPL-3.0-only)` passes when `MIT` is listed. An empty list performs no dependency allow-list check. |
| `compliance.consent.required` | `false` | When `true`, HTML with third-party scripts/iframes or browser storage must contain one configured consent marker. |
| `compliance.consent.markers` | `cookie`, `consent`, `consentimiento`, `cookies` | Text markers accepted as static consent evidence. |
| `compliance.consent.policy` | `"docs/legal/COOKIE.md"` | Cookie/storage policy required when consent evidence is required. |
| `compliance.consent.withdrawal` | `"docs/legal/WITHDRAWAL.md"` | Withdrawal evidence required when consent evidence is required. |
| `compliance.thirdParty.register` | `"docs/THIRD-PARTY.md"` | Register of third-party origins loaded by the build. |
| `compliance.thirdParty.required` | `false` | When `true`, the register must exist and every external script, iframe, image or stylesheet origin must be listed. |
| `compliance.dataRights.register` | `"docs/DATA-RIGHTS.md"` | Register for export, deletion, request handling and retention evidence. |
| `compliance.dataRights.required` | `false` | When `true`, the register must exist and include request channel, retention, export and deletion evidence without `TBD`. |
| `compliance.marketing.register` | `"docs/MARKETING.md"` | Register for separate marketing consent, unsubscribe links and retention evidence. |
| `compliance.marketing.required` | `false` | When `true`, the register must exist and include separate consent, unsubscribe and retention evidence. |
| `compliance.marketing.unsubscribeRoute` | `null` | Optional public route that must exist in the build and expose an unsubscribe flow. |
| campaigns, in the register itself | `[]` | The `ds7:marketing` block of the register lists them. Each campaign needs `id`, `channel`, `separateConsent`, `unsubscribeEnabled` and positive `retentionDays`. |
| `compliance.ethics.register` | `"docs/ETHICS.md"` | Register for urgency, scarcity, reviews, prices, subscriptions and environmental claims. |
| `compliance.ethics.required` | `false` | When `true`, the register must exist and include every ethical review section without `TBD`. |
| `compliance.subscriptions.register` | `"docs/SUBSCRIPTIONS.md"` | Register for price, renewal and cancellation evidence. |
| `compliance.subscriptions.required` | `false` | When `true`, the subscriptions register must exist and cover price, renewal and cancellation evidence. |
| `compliance.ethics.claimWords` | `[]` | Project/locale-specific generic environmental claim words scanned in the generated HTML. |
| `compliance.ethics.claimMode` | `"warn"` | `"warn"` prints advice, `"require"` fails on a configured claim word, `"off"` silences the scan. |
| `compliance.ethics.urgencyWords` | `[]` | Project/locale-specific urgency or scarcity phrases checked in the generated HTML. |
| `compliance.ethics.urgencyMode` | `"warn"` | `"warn"` prints advice, `"require"` fails on a configured phrase, `"off"` silences the scan. |
| `compliance.aiContent.register` | `"docs/AI-CONTENT.md"` | Register for visible AI disclosure, C2PA provenance and public-interest text or chatbot disclosure evidence. |
| `compliance.aiContent.required` | `false` | When `true`, the register must exist and cover visible disclosure, provenance and public-interest disclosure. |
| `compliance.security.register` | `"docs/SECURITY-EVIDENCE.md"` | Register for ASVS review, third-party requests, incident response and error pages. |
| `compliance.security.required` | `false` | When `true`, the register must exist and include ASVS, request, incident and error evidence. |
| `compliance.children.register` | `"docs/CHILDREN.md"` | Register for children/minor audiences, guardian consent and restrictions. |
| `compliance.children.required` | `false` | When `true`, the register must exist and cover target audience, guardian consent, minimization and marketing. |
| `compliance.crossBorder.register` | `"docs/CROSS-BORDER.md"` | Register for jurisdictions, international transfers and platform duties. |
| `compliance.crossBorder.required` | `false` | When `true`, the register must cover jurisdictions, transfer basis, DSA scope and Digital Fairness review. |
| `compliance.closure.register` | `"docs/COMPLIANCE-CLOSURE.md"` | Project compliance closure checklist. |
| `compliance.closure.required` | `false` | When `true`, the closure checklist must exist and contain no `TBD` markers. |
| `compliance` | on | `false` turns the three compliance audits off. `legal: false`, `licenses: false` or `marketing: false` turns one of them off. |

## nuxt: the Nuxt module (`@ai.all/ds7/nuxt`)

`modules: ['@ai.all/ds7/nuxt']` in `nuxt.config.ts`; `npx ds7` adds it to a new project. The address and the functions for pages work in development too; the rest works during `nuxt generate` and `nuxt build`. With `@nuxtjs/i18n`, write this module before it.

The address of the site is `NUXT_PUBLIC_SITE_URL`, else `seo.site`, else `runtimeConfig.public.siteUrl` of `nuxt.config`. Code reads it from `useRuntimeConfig().public.siteUrl`.

| Key | Default | Meaning |
| --- | --- | --- |
| `nuxt.draft` | `"auto"` | A draft is closed to search engines: every page says `noindex, nofollow`, `robots.txt` closes the site and the sitemap is empty. `"auto"`: a draft while the site has no address. `true`: always. `false`: never. `DS7_DRAFT=1` makes one build a draft, for example a preview. |
| `nuxt.sitemap` | `true` | Write `sitemap.xml` from the pages that were built: without closed pages, copies whose canonical address is another page, and working pages; with language versions and the date in `article:modified_time`. |
| `nuxt.robots` | `true` | Write `robots.txt`, which names the sitemap and closes `seo.internal`. |
| `nuxt.internal` | `"dev"` | The pages of `seo.internal` exist in development only. `"keep"` builds them too, `DS7_INTERNAL=1` for one build. |
| `nuxt.composables` | `true` | Auto-imported functions for pages, listed below. `false`: none. `{ "skip": ["useSchema"] }` leaves some out. A function of the same name in the project wins. |
| `nuxt.freshTexts` | `true` | A change in any file of `i18n/` gives the texts a new address, so no cache shows the old ones. Not used when `i18n.serverRoutePrefix` is set. |
| `nuxt` | on | `false` switches the module off. |

| Function | What it does |
| --- | --- |
| `useLocaleData('home.cards')` | A list or an object of the locale file as plain strings (a computed value). Needs `@nuxtjs/i18n`. |
| `useSiteLink()` | Returns a function that puts the domain before a path: `link('/about')`. |
| `useSchema(() => node)` | A component adds its structured data to the page: one node or a list. |
| `useSchemaGraph()` | Writes them as one graph; called once, in the layout or `app.vue`. Nodes with one `@id` become one. Without a site address nothing is written. |

A `sitemap.xml` or `robots.txt` that the project makes itself (a file in `public/`, a server route, `@nuxtjs/sitemap`, `@nuxtjs/robots`) is kept. Pages that no link leads to are not prerendered by Nuxt and so are not in the sitemap: list them in `nitro.prerender.routes`.

## compare (`ds7 compare`)

`npx ds7 compare --save` remembers the build in `.ds7/build.json`; after the change and a new build, `npx ds7 compare` lists what is gone. `npx ds7 compare <folder>` compares with another build instead.

| Key | Default | Meaning |
| --- | --- | --- |
| `compare.mode` | `"warn"` | What is gone is listed as advice. `"require"` fails. |
| `compare.kinds` | `page, heading, label, caption, text, link, image` | What to compare. A label is the text or `aria-label` of a button or a menu link; a caption is a `figcaption` or `alt`. |
| `compare.allow` | `[]` | Regular expressions of what may go: `["^/news/"]`. |
| `compare` | on | `false` turns the command off. |

A thing that moved to another page is not lost. A text that was reworded on its page is counted; `--all` shows it.

## demo (`ds7 audit demo`)

| Key | Default | Meaning |
| --- | --- | --- |
| `demo.mode` | `"warn"` | Placeholder records found in the build. `"require"` fails. |
| `demo.markers` | `{ "demo": true, "real": false }` | The property and value that mark such a record. |
| `demo.attribute` | `"data-demo"` | The attribute of an element drawn from one. |
| `demo` | on | `false` turns the audit off. |

## perf (`ds7 audit perf`)

| Key | Default | Meaning |
| --- | --- | --- |
| `perf.budgets` | `js` 170 kB, `css` 50 kB, `html` 30 kB, `scripts` 30, `stylesheets` 4, `lcp800` 150 kB | Gzip budgets per page. A stylesheet that is `disabled` or for print does not count as render-blocking. |
| `perf.backgroundKB` | `100` | Advice when the CSS background pictures of a page together weigh more: they load at once and delay the first photo. `false` hides it. |
| `perf.doubleStylesKB` | `10` | Advice when a page holds the same rules in a `<style>` and in a stylesheet it loads. `false` hides it. |
| `perf.precompressed` | `"warn"` | Advice on compressible files without a `.br` or `.gz` file and on `.br`/`.gz` files that no longer match their file. `"off"` (or `false`) hides both. |

## DS CSS extensions (opt-in)

These keys belong in `ds.config.json`, not in DS7 source checks. They are off until a project
enables them and supplies the required evidence.

| Key | Default | Meaning |
| --- | --- | --- |
| `optimization.cssPurge.enabled` | `false` | Remove unused CSS selectors with PurgeCSS. |
| `optimization.cssPurge.safelist` | `[]` | Selector patterns that must remain for dynamic classes, transitions and third-party components. |
| `optimization.cssTargets.enabled` | `false` | Lower CSS with Lightning CSS for declared browsers. |
| `optimization.cssTargets.browsers` | `[]` | Browserslist queries, for example `["chrome 95", "safari 15"]`. Required when targets are enabled. |

Enable one extension at a time. Keep a before/after DOM and computed-style fixture, and compare
output size and browser behavior. The extension may keep a larger CSS file unchanged rather than
growing it.

## svg (`ds7 svg`)

| Key | Default | Meaning |
| --- | --- | --- |
| `svg.dir` | `"public"` | Directory recursively checked for `.svg` files. |
| `svg.profile` | `"balanced"` | One of `lossless`, `balanced`, `aggressive`, `network`, `performance` or `brand`. |
| `svg.backup` | `true` | `--write` stores originals and hashes in `.ds7/svg-backups/` and `.ds7/svg-manifest.json`. |
| `svg.verify` | `false` | Require browser pixel verification before `--write`; `--verify` forces it for one run. |
| `svg.widths` | `[]` | Opt-in responsive SVG widths; `--widths 400,800` generates `<name>-400.svg` and `<name>-800.svg` variants. A file counts as a variant only when its source exists and has that width. |
| `svg.manifest` | `"app/data/svg-variants.json"` | Generated responsive SVG manifest; `false` disables it. |
| `svg.size` | `"warn"` | Advice on files without `width` and `height`; when the site is built, only on those a page shows in an `<img>` that has no size either. `false` hides it. |
| `svg` | on | `false` turns the command off. |

## pwa (`ds7 pwa`)

The service worker lists the finished files, so run it after the generator and before DS post-processes the output: `npm run generate`, `ds7 pwa --write`, `ds7 ds optimize`. DS then compresses `sw.js` and records it in its manifest, and `ds7 pwa --check` and `ds7 ds verify --hashes` both pass.

| Key | Default | Meaning |
| --- | --- | --- |
| `pwa.cacheName` | `"ds7-pwa"` | Prefix of the generated service-worker cache names. |
| `pwa` | on | `false` turns PWA generation/checking off. |

## partytown (`ds7 partytown`)

| Key | Default | Meaning |
| --- | --- | --- |
| `partytown.dir` | `"public/~partytown"` | Destination of official Partytown library files copied by `--write`. |
| `partytown.forward` | `[]` | Reserved forward-event names for project integration. |
| `partytown` | on | `false` turns the command and audit off. |

## css (`ds7 css`)

| Key | Default | Meaning |
| --- | --- | --- |
| `css` | on | `false` turns the command off. |
| `css.profile` | `"existing"` (`"ds-native"` in the new init template) | `"ds-native"` enables native nesting checks for imported CSS: Sass-style `&-name`/`&__part` fails; off-scale viewport thresholds are advice. Existing and alternative CSS profiles keep their syntax. `var()` in a media condition fails in every profile. This setting does not select a renderer or a build tool. |
| `css.dir`, `css.entry` | `"app/assets/css"`, `"main.css"` | The stylesheet folder and the file that imports the others. |
| `css.sources` | `app, components, pages, layouts, src, i18n, nuxt.config.ts` | Where a class counts as used. |
| `css.orphans` | `true` | Report stylesheets the entry does not import. |
| `css.dead` | `true` | Report classes nothing uses. A dash modifier built from a prop (`-${tone}`) counts as used when the bare word is quoted somewhere. |
| `css.repeats` | `"warn"` | Selectors repeated in one context and identical declaration blocks, as advice. `"off"` hides them. |
| `css.important` | `"warn"` | Every `!important` in the stylesheets and in the `<style>` blocks of `.vue` files under `css.sources`, as advice. `"off"` hides it. |
| `css.collisions` | `"off"` (`"warn"` in a new project) | Global classes that also style a part of the same name in another component. `"warn"` prints advice, `"require"` fails, `"off"` hides it. |
| `css.packages` | `["@ai.all/ui"]` | Packages in `node_modules` whose component classes are compared too. |
| `css.allow` | `[]` | Classes that are used in a way a search cannot see. |

## unused (`ds7 unused`)

| Key | Default | Meaning |
| --- | --- | --- |
| `unused` | on | `false` turns the command off. |
| `unused.components`, `.composables`, `.data`, `.assets` | `true` | Each kind can be switched off. |
| `unused.publicDir` | `"public"` | Where the assets are. A responsive variant (`hero-800.webp`) counts as used when its base image is named. |
| `unused.sources` | the app, server, locales, tools and settings files | Where a name counts as used. |
| `unused.ignore` | `[]` | Globs of files never reported: folders filled by a dynamic path, generated files. |

## console (`ds7 console`)

| Key | Default | Meaning |
| --- | --- | --- |
| `console.widths` | `[1440, 390]` | Viewport widths. `--widths` wins. |
| `console.warnings` | `true` | Warnings fail too. `false`: errors only. |
| `console.allow` | `[]` | Regular expressions of known, explained messages. |
| `console.offscreen` | `"warn"` | Links, buttons and fields whose middle is past the edge of the screen, also when their section clips its content, and pages wider than the window. `"require"` fails, `false` says nothing. Rows that scroll sideways, endless moving text, and `aria-hidden` or `inert` parts are left out. |
| `console.offscreenSkip` | `[]` | Selectors left out of that check, for example a slider that moves by `transform`. |
| `console.consent` | `false` | Opt-in browser consent flow. Set an object with `mode: "require"` or `"warn"`, selectors `banner`, `accept`, `reject`, optional `settings` and `withdraw`, and `storage` cookie/localStorage keys that withdrawal must remove. Default selectors match both `data-ds7-consent` and `@ai.all/ui`'s `data-consent` attributes. `--consent` turns the flow on in required mode for one run. See [Browser consent flow](11-compliance/CONSENT-FLOW.md). |

## grid (`ds7 grid`)

| Key | Default | Meaning |
| --- | --- | --- |
| `grid.mode` | `"warn"` | Parts of a block that start off a column line. `"require"` fails. |
| `grid.columns`, `grid.gutter` | `12`, `"--grid-gutter"` | The grid. `gutter` is a custom property or a length (`"24px"`). |
| `grid.widths` | `[1440, 1920]` | Viewport widths. `--widths` wins. |
| `grid.container` | `"[data-dev-grid]"` | The element whose content box is the grid. When a page has none, the centred container most blocks share is used. |
| `grid.tolerance` | `1.5` | Pixels a start may be off. |
| `grid.skip` | `[]` | Selectors of blocks left out. |
| `grid` | on | `false` turns the command off. |

## doctor (`ds7 doctor`)

| Key | Default | Meaning |
| --- | --- | --- |
| `doctor.recurringRules` | `true` | The line about `ds7/local/RECURRING-RULES.md`: how many rules it holds, or that it is empty. `false` hides it. |
| `doctor.duplicates` | `true` | Local scripts and functions that do what DS7 already does. `false` hides them. |

## pdf (`ds7 pdf`)

A price list, a menu or terms have one text: the page. The PDF file is printed from it with the print styles of the site.

| Key | Default | Meaning |
| --- | --- | --- |
| `pdf.pages` | `{}` | The page and its file: `{ "/menu": "files/menu.pdf" }`. |
| `pdf.publicDir` | `"public"` | Where the files go. They are written into the current build too. |
| `pdf.format`, `pdf.margin`, `pdf.background` | `"A4"`, `"14mm"`, `true` | The sheet, its margins (one value, or `{ "top", "right", "bottom", "left" }`) and whether backgrounds are printed. An `@page` size in the CSS wins. |
| `pdf.record` | `"app/data/pdf.json"` | Address, size in bytes and number of pages of each file, for the text of the link. |
| `pdf` | on | `false` turns the command off. |

Only `<main>` is printed, without buttons fixed to the window. An element with `data-pdf-skip` is left out too: put it on the download link. Photos go in as JPEG at the size they are printed. After a change of the page build the site, run `npx ds7 pdf` and commit the files; `npx ds7 pdf --check` fails while a file is older than its page.

## images (`ds7 images`)

| Key | Default | Meaning |
| --- | --- | --- |
| `images` | on | `false` turns the command off. |
| `images.dir`, `images.publicDir` | `"public/images"`, `"public"` | Where the pictures are. |
| `images.widths`, `.minWidth`, `.quality`, `.formats` | `[400, 800, 1200]`, `900`, `72`, `["webp"]` | Responsive variants; add `"avif"` to generate AVIF beside WebP. |
| `images.manifest` | `"app/data/image-variants.json"` | The list of variants per picture. `false`: none. |
| `images.names` | none; `"app/data/images.ts"` in a new project | A TypeScript file with every picture by name: `<UiImg v-bind="image('team/anna')" alt="…" />` brings the address, the size and the variants, and a wrong name is a type error. `--check` fails when the file is out of date. |
| `images.optimize` | `{ quality: 75, alphaQuality: 90, minSaving: 0.1, minPsnr: 36, checkOverKB: 300, record: "app/data/image-optimized.json" }` | One re-encode per picture, recorded so it never runs twice; pictures under `minPsnr` dB are listed to look at. |
| `images.strip` | `{ dirs: ["public"], xmp: true, rights: true, stopwords: [...] }` | Metadata removal. With `rights` (default `true`), creator, copyright, licence, usage terms and AI source fields stay in one small XMP block, also in the WebP variants and optimized files; `false` drops them. `--strip-rights` drops them and C2PA provenance for one run. With `xmp`, a WebP in `public/` gets a title and keywords from its file name. |
| `images.dupes` | `{ distance: 4 }` | How close two perceptual hashes may be to count as the same picture. |

## icons (`ds7 icons`)

Favicon, Apple touch icon, manifest icons, the icon and social tags on every page, and the error pages (`app/error.vue`, `404.html`). Explained in `04-seo-ai-optimization/ICONS-AND-ERROR-PAGES.md`.

- `"icons": false` turns the command off.
- `"icons": { "errorPages": false }` keeps the icon checks and skips the error page checks.

## delivery (`ds7 delivery`)

How the live site is served: Brotli or Zstandard, `Vary: Accept-Encoding`, revalidated HTML, immutable `/_nuxt/` files, a real 404. The URL defaults to `seo.site`. Explained in `03-performance-web-vitals/DELIVERY-AND-CACHING.md`, section 6.

| Key | Default | Meaning |
| --- | --- | --- |
| `delivery.compression` | `"br"` | `"br"` requires Brotli or Zstandard, `"gzip"` accepts any compression, `"off"` skips the check. |
| `delivery.cache` | `true` | `false` skips the cache header checks. |
| `delivery.notFound` | `true` | `false` skips the 404 check. |

`"delivery": false` turns the command off.

## Build optimizer (`ds7 build`)

`@ai.all/ds` comes with DS7 and stays off until the project runs `npx ds7 ds init`, which writes `ds.config.json` (its own file, not a key here). See [DS-INTEGRATION.md](03-performance-web-vitals/DS-INTEGRATION.md).

## Optional packages

`postcss` (`ds7 css`, contrast in `audit a11y`), `sharp` (`ds7 images` except `strip`) and `playwright` (`ds7 console`, `ds7 grid`, `ds7 lab`) are optional. They are loaded from the project. A command that needs a missing one prints the install line and stops without failing; on CI (`CI` is set) it fails, so a missing tool never looks like a passed check. `ds7 doctor` shows which are installed.
