# ds7.config.json

Every DS7 command reads its settings from `ds7.config.json` in the project root. The file is optional: without it the commands use the defaults below, which fit a Nuxt 4 site laid out as in `SPEC.md` section 2. Write only what differs from the defaults.

Three rules hold for every setting:

- **Generic.** No project name, folder or word is built into a check. Lists, paths and limits come from this file.
- **Switchable.** Every check can be turned off (`false` or `"off"`), and most new ones can be turned down to advice (`"warn"`), which prints a line and never fails.
- **Visible.** `npx ds7 doctor` lists what the file switches off and any key no command reads, so a typo does not go unnoticed.

The presence of the file also turns on Gate 5 (`layout`) of `ds7 check`.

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
| `guard.pageStyleSkip` | `["ui.vue", "ds.vue"]` | Page files left out of that limit. |

## i18n: locales (Gate 3)

| Key | Default | Meaning |
| --- | --- | --- |
| `i18n.check` | `true` | `false` turns Gate 3 off. |
| `i18n.dir` | first of `i18n/locales`, `locales`, `app/locales` | The locale folder. A locale is a file (`es.ts`, `en.json`) or a folder of files (`es/home.json` gives keys `home.*`). |
| `i18n.ignore` | `[]` | Locales left out of the comparison, for example one being written. |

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

## docs: documents match the repository (`ds7 docs`)

| Key | Default | Meaning |
| --- | --- | --- |
| `docs.roots` | `app, docs, tools, scripts, ds7, i18n, server, public, .agents, .ai` | Folders a backticked path may point into. |
| `docs.skipIgnored` | `true` | A path git ignores exists on one machine only; it is not reported. |


## dev: the local address (`ds7 dev`)

| Key | Default | Meaning |
| --- | --- | --- |
| `dev.port` | the first free port of 3010, 3020, 3030, ... | Port of the Nuxt dev server. Init picks it and saves it here. 3000, 4000 and 4500 are never used; a port that another program holds is replaced by the next free one of the series, and the new one is saved. |
| `dev.name` | from the package name (`velo.es` gives `velo`) | Host label of `http://<name>.localhost:<port>`. Two sites on one machine get different names and ports. |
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
| `seo.site` | from `nuxt.config.ts` | The public URL. `--site` wins over it. |
| `seo.internal` | `["/ui", "/ds"]` | Developer pages. Every command that walks the build leaves them out, with what is under them and their copies under a locale prefix (`/en/ui`). |
| `seo.targets` | none | The primary query per page: an object `{ "/route": "query" }` or the path of a JSON file with it. |
| `seo.placeholders` | `example\.com`, `0000000`, `lorem ipsum` | Patterns of test data that must not reach structured data. |
| `seo.stopwords` | English, Spanish and a few more | Words left out when a query is compared with a title. |
| `seo.trailingSlash` | `false` | `true` when the site serves `/about/`. |
| `seo.llms` | `false` | `true` requires `llms.txt`. |
| `seo.lastmod` | `"warn"` | A sitemap without `<lastmod>`: `"warn"` notes it, `"require"` fails, `false` says nothing. |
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
| `compliance.licenses.register` | `"docs/ASSETS.md"` | Project asset licence register checked by `ds7 audit licenses`. |
| `compliance.licenses.required` | `false` | When `true`, the register must exist and contain no `TODO`, `TBD`, `UNKNOWN` or `PLACEHOLDER` markers. |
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

## perf (`ds7 audit perf`)

| Key | Default | Meaning |
| --- | --- | --- |
| `perf.budgets` | `js` 170 kB, `css` 50 kB, `html` 30 kB, `scripts` 30, `stylesheets` 4, `lcp800` 150 kB | Gzip budgets per page. A stylesheet that is `disabled` or for print does not count as render-blocking. |
| `perf.precompressed` | `"warn"` | Advice on compressible files without a `.br` or `.gz` file and on `.br`/`.gz` files that no longer match their file. `"off"` (or `false`) hides both. |

## svg (`ds7 svg`)

| Key | Default | Meaning |
| --- | --- | --- |
| `svg.dir` | `"public"` | Directory recursively checked for `.svg` files. |
| `svg.profile` | `"balanced"` | One of `lossless`, `balanced`, `aggressive`, `network`, `performance` or `brand`. |
| `svg.backup` | `true` | `--write` stores originals and hashes in `.ds7/svg-backups/` and `.ds7/svg-manifest.json`. |
| `svg.verify` | `false` | Require browser pixel verification before `--write`; `--verify` forces it for one run. |
| `svg.widths` | `[]` | Opt-in responsive SVG widths; `--widths 400,800` generates `<name>-400.svg` and `<name>-800.svg` variants. |
| `svg.manifest` | `"app/data/svg-variants.json"` | Generated responsive SVG manifest; `false` disables it. |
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

## images (`ds7 images`)

| Key | Default | Meaning |
| --- | --- | --- |
| `images` | on | `false` turns the command off. |
| `images.dir`, `images.publicDir` | `"public/images"`, `"public"` | Where the pictures are. |
| `images.widths`, `.minWidth`, `.quality`, `.formats` | `[400, 800, 1200]`, `900`, `72`, `["webp"]` | Responsive variants; add `"avif"` to generate AVIF beside WebP. |
| `images.manifest` | `"app/data/image-variants.json"` | The list of variants per picture. `false`: none. |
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

`@ai.all/ds` comes with DS7 and stays off until the project runs `npx ds7 ds init`, which writes `ds.config.json` (its own file, not a key here). Every DS transform is switched on there; see `03-performance-web-vitals/DS-INTEGRATION.md`. `ds7 doctor` shows whether it is off, on, or blocked by an old Node.js.

## Optional packages

`postcss` (`ds7 css`, contrast in `audit a11y`), `sharp` (`ds7 images` except `strip`) and `playwright` (`ds7 console`, `ds7 lab`) are optional. They are loaded from the project. A command that needs a missing one prints the install line and stops without failing; on CI (`CI` is set) it fails, so a missing tool never looks like a passed check. `ds7 doctor` shows which are installed.
