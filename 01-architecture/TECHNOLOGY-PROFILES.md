# Technology profiles

DS7 owns the standards; a project chooses its implementation. The CSS, rendering and build choices are independent. Record the choices, browser targets and exceptions in the project's `docs/DECISIONS.md` before changing its architecture. Existing projects keep their working conventions until a measured, reviewed migration is worthwhile.

## How to choose

DS7 is a set of framework-independent standards. Nuxt 4 with Vue is its reference implementation, not a requirement. Nothing below is on by default for a project: each technology is a choice the project records in `docs/DECISIONS.md`.

1. **Find your project type** and its DS mode (the same table as the DS [beginner guide](https://github.com/ai-all-ai/ds/blob/main/docs/GUIDE.md)):

| Your project | Profile | DS mode |
| --- | --- | --- |
| Astro site, Vue islands allowed | Astro SSG/islands | `astro-ssg` |
| Nuxt site that can be generated statically | Nuxt SSG | `nuxt-ssg` |
| Vue site with a render entry, no Astro or Nuxt | Vue SSG | `vue-ssg` |
| A folder of finished HTML, CSS and JS | Static HTML | `static-html` |
| Vite/Vue single-page app | Vue SPA | `vue-spa` |
| Nuxt with a server or hybrid output | Nuxt SSR/hybrid | `nuxt-build` |
| Anything else | existing/custom | `custom` |

2. **Start safe.** DS defaults are gzip/Brotli files and the output manifest; everything else is off.
3. **Switch on one option at a time** and check the result: minification, then critical CSS on listed routes, then class mangling starting in `audit` mode. Each option's ID, default, risk and test is in the catalog below.
4. **Measure** with the same content before and after, and record results in `docs/METRICS.md`. No saving is assumed.
5. **Before launch,** go through the [new project closure checklist](../11-compliance/COMPLIANCE-MATRIX.md#new-project-closure-checklist-proposal) (legal pages, cookies and consent, licences, AI content labelling, accessibility statement). It is a proposal checklist, not legal advice.

Who does what: **DS7** decides the rules and checks them; **DS** builds and optimises the output and measures it against those rules; **UI** owns components, tokens and the source gallery; **AI.ALL** routes agents to these tools.

## Status and force

These are separate axes. **AS-IS** describes observed code; **TARGET** an intended architecture; **PLANNED** scheduled work; **IMPLEMENTED** code that exists; **VERIFIED** code checked by a named, reproducible test or build; **EXPERIMENTAL** a hypothesis; **LEGACY** a supported older solution; **DEPRECATED** a solution scheduled for removal; **PROPOSED** a candidate under review; **DEFERRED** a recorded candidate that is not scheduled. A document alone cannot make a feature IMPLEMENTED or VERIFIED.

**MUST** and **MUST NOT** express requirements of the selected profile. **SHOULD** is the recommended choice with a documented reason to diverge. **MAY** is an allowed choice. Do not turn a preference for DS Native Contextual into a global ban on BEM, Tailwind, Sass or Vue scoped CSS.

## Choose three axes

| Axis | Choices | Default decision |
| --- | --- | --- |
| CSS | DS Native Contextual, plain CSS, BEM, RSCSS, CUBE, Tailwind, UnoCSS, Sass/Less, CSS Modules, Vue scoped CSS, existing/custom | Prefer DS Native Contextual for new work; respect an existing method. |
| Rendering | static HTML, HTML + vanilla JS, Astro SSG/islands, Eleventy, Vue SPA, Nuxt SSG/SSR/hybrid, Magento/Hyvä, existing/custom | Choose the least client runtime that meets the content and interaction requirements. |
| Build | native modern, compatibility, modular, optimized, experimental mangling | Start with the project's current build; change only after measuring its output. |

These names describe decisions, not a new unified CLI configuration API. `ds7.config.json` still configures the existing DS7 commands; `css.profile: "ds-native"` opts into its native CSS syntax checks, while framework-specific settings stay in their own tools. DS7's `init`, layout rules and most CLI defaults currently target Nuxt 4. Other profiles may use the documentation and applicable audits now, but must configure their own build and pass the relevant gates. Do not claim the Nuxt-specific gates validate an Astro or plain HTML project.

## Shared architecture

Semantic HTML → inheritance → reuse → compact source → minimal production → optimized delivery. Prefer CSS for layout and responsive behavior, native controls where their behavior meets the task, and progressive enhancement for optional interactions. Use JavaScript for behavior that HTML and CSS cannot provide well. Pure business logic has no Vue or DOM imports. A DOM adapter has a local root, supports multiple instances and returns cleanup; a Vue adapter owns its own state and lifecycle. They must not control the same DOM node at once.

A component contract documents only what consumers need: semantic structure, root and local CSS classes, modifiers, public tokens, state and accessibility, props/slots/events when present, SSR behavior, and import paths that actually exist. A simple static component needs no adapter or formal contract file. If several renderers share markup, compare them with fixtures or contract tests.

## Rendering guidance

- **Static HTML:** use local CSS and build-time templates for repeated site chrome. Core content remains in the generated HTML; browser delivery needs no Node, npm or Vue.
- **HTML + vanilla JS:** add a module only for required interaction. Importing it has no DOM or `window` side effect; initialize against a root after the DOM exists and remove listeners, timers and observers on cleanup.
- **Astro:** static components render HTML without a `client:*` directive. Hydrate only an interactive island, at a time that preserves usability. `client:only` has no server-rendered component HTML. Verify actual generated HTML and JavaScript before claiming zero hydration.
- **Nuxt:** SSG, SSR and hybrid are supported profiles. Server-rendered HTML may still hydrate Vue on the client. `noScripts`, islands and route rules require checks against the installed Nuxt version and the generated output. Static hosting does not supply server functions.
- **Vue SPA / Magento / Hyvä / legacy:** retain the working stack, its accessibility and SEO requirements, and its established CSS method unless the project chooses a scoped migration.

## Build and evidence

An npm dependency is not proof of browser payload. Inspect emitted HTML, routes, manifest, CSS and JS chunks, then network requests. Dev-only routes, gallery handlers and overlays must be excluded by the build, not just hidden by a runtime `v-if`. Compare raw, minified, gzip and Brotli sizes of equivalent HTML + CSS + JS, with the same content and assets. Record tool versions, browser targets, commands and results in `docs/METRICS.md`. Class mangling, adaptive CSS and a custom compiler remain EXPERIMENTAL and disabled by default.

## Package ownership (AS-IS and TARGET)

- **DS7 — AS-IS:** canonical rules, templates, agent pack and CLI checks. Its current installer also depends on AI.ALL and UI and scaffolds a Nuxt project. That installer behavior is not a requirement to use Nuxt or Vue in every project.
- **AI.ALL — AS-IS:** synchronizes entrypoints and delivers the DS7 pack. DS7 is the source of the rules; AI.ALL does not maintain another CSS standard.
- **UI — AS-IS:** the package contains Vue components, CSS foundation, a development Brandbook, overlay and asset gallery. Their existence is verified from source; production isolation and consumer output need separate build verification. The gallery is a development tool, not a public photo gallery.
- **DS Core — TARGET:** a separate, framework-independent CSS implementation of DS7 standards. No standalone DS Core dependency or the proposed subpath exports are part of the current DS7 contract.

Official references: [CSS Nesting](https://www.w3.org/TR/css-nesting-1/), [Media Queries 4](https://www.w3.org/TR/mediaqueries-4/), [Astro islands](https://docs.astro.build/en/concepts/islands/), [Nuxt rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering), [Vue SSR](https://vuejs.org/guide/scaling-up/ssr.html).

## Technology catalog — revision 2026-12-09

IDs are permanent. **Requirement** is the force of the entry: `approved` (a rule for projects that select the technology), `proposed` (under review, not a rule), `deferred` (recorded, not scheduled). **Implementation** uses the states defined above and moves to IMPLEMENTED or VERIFIED only with the test named in the last table; a requirement never implies an implementation. All entries are optional for existing projects. Version ranges are the ones declared in `@ai.all/ds` `package.json`; "tested" versions come from the DS [test results](https://github.com/ai-all-ai/ds/blob/main/docs/TEST-RESULTS.md).

### Rendering, build and delivery (owner: DS)

Default "on" means DS does it unless the project switches it off; "off" means the project must opt in.

| ID | Requirement | Implementation | Default | Use when / not when | Alternatives | Versions and docs | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RENDER-ASTRO-01 | approved | VERIFIED | project choice | Content sites with a few interactive parts. Not for apps that are interactive on every page. | Nuxt SSG, Eleventy, static HTML | `astro` and `@astrojs/vue` from the project; [Astro islands](https://docs.astro.build/en/concepts/islands/), [Astro Vue](https://docs.astro.build/en/guides/integrations-guide/vue/) | Pages without islands load no Vue runtime. Components must be SSR-compatible; `client:only` has no server HTML. |
| BUILD-NUXT-01 | approved | VERIFIED | project choice | Nuxt sites (SSG via `nuxt-ssg`, or server output via `nuxt-build`). Not a way to make server routes static. | Astro, Vue SSG | `nuxt` ^4.0.0, optional peer; [Nuxt rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering) | DS works on generated output; runtime APIs and server routes stay server-side. |
| BUILD-ASSETS-01 | approved | IMPLEMENTED | off | The generator does not already minify standalone CSS/JS. Not needed when Vite or Nuxt already minify. | framework minifier | `esbuild` ^0.28.2; [esbuild](https://esbuild.github.io/), [Vite build](https://vite.dev/guide/build) | Framework owns tree shaking, splitting and hashes; DS keeps references and cascade. Files with source maps are skipped. |
| BUILD-HTML-MINIFY-01 | approved | IMPLEMENTED | off | Large pages where hydration and text can be checked. | HTMLNano | `html-minifier-terser` ^7.2.0; [html-minifier-terser](https://github.com/terser/html-minifier-terser) | Check interactive parts and whitespace-sensitive text after enabling. |
| BUILD-CRITICAL-CSS-01 | approved | IMPLEMENTED | off | Large CSS and a known list of key routes. Not for pages behind a strict CSP without a check. | none (full stylesheet) | `beasties` ^0.5.7; [Beasties](https://github.com/danielroe/beasties) | Needs `routes`; keeps the full stylesheet. Gains on large pages are not measured yet. |
| CSS-MANGLE-01 | approved | VERIFIED | off | Smallest HTML/CSS when classes use a private prefix. Not for public selectors, CMS or third-party class contracts. | standard minification only | `postcss` ^8.5.34, `postcss-selector-parser` ^7.2.1, `acorn` ^8.19.0; [PostCSS](https://postcss.org/) | Start in `audit` mode. Public tokens, IDs and dynamic selectors are kept; mapping is deterministic; compare computed styles. |
| DELIVERY-COMPRESS-01 | approved | IMPLEMENTED | on | The server or CDN can serve `.gz`/`.br` files. Switch off when the host compresses on the fly. | host-side compression | `node:zlib`; [Content-Encoding](https://developer.mozilla.org/docs/Web/HTTP/Headers/Content-Encoding) | Originals are kept. The host must negotiate `Content-Encoding` and send `Vary: Accept-Encoding`; `ds7 delivery` checks the live server. |
| BUILD-MANIFEST-01 | approved | VERIFIED | on | Checking output before upload or in CI. Switch off if the extra file is unwanted. | none | Node `>=20.19.0`; [DS REFERENCE](https://github.com/ai-all-ai/ds/blob/main/docs/REFERENCE.md) | `ds verify --hashes` fails on changed, missing or extra files. No secrets or absolute local paths. |
| PERF-BUDGET-01 | approved | IMPLEMENTED | off (no limit) | The project has agreed size limits. | Lighthouse budgets | DS `budgets.javascriptGzipKb`, `cssGzipKb`; [Web Vitals](https://web.dev/articles/vitals) | DS7 owns the policy and numbers; DS measures gzip totals and fails the build, keeping the previous output. No universal limit. |
| BUILD-CACHE-01 | approved | VERIFIED | off | Frequent rebuilds with many assets. | full rebuild | Node `>=20.19.0`; [DS CONFIG](https://github.com/ai-all-ai/ds/blob/main/docs/CONFIG.md) | Caches post-processing per file (step, settings, tool version, input bytes). The generator still runs in full: not an incremental build. |
| DELIVERY-HOSTING-01 | approved | IMPLEMENTED | off | Hosting on `netlify`, `github-pages`, `vercel`, `nginx` or `apache`. | hand-written host config | [DS DELIVERY](https://github.com/ai-all-ai/ds/blob/main/docs/DELIVERY.md); [nginx gzip_static](https://nginx.org/en/docs/http/ngx_http_gzip_static_module.html) | Writes config files only; never deploys. `nginx` is checked on a fixture, the others by unit tests. |
| DEV-PREVIEW-01 | approved | VERIFIED | command | Local check of built output with base path and 404. Not a production server. | any static server | Node `>=20.19.0`; [DS REFERENCE](https://github.com/ai-all-ai/ds/blob/main/docs/REFERENCE.md) | Listens on localhost only. |

### Shared policy (owner: DS7, measured by DS)

| ID | Requirement | Implementation | Versions | Docs | Alternatives | Limits |
| --- | --- | --- | --- | --- | --- | --- |
| QUALITY-SEO-A11Y-01 | approved | IMPLEMENTED in DS7 | `ds7 audit`, `ds7 lab`, `ds7 console` | [Google Search Central](https://developers.google.com/search/docs), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Lighthouse](https://developer.chrome.com/docs/lighthouse) | axe-core | SEO, accessibility and Lighthouse checks stay in DS7. DS produces the build that DS7 checks; DS adds no second QA framework. |
| COMPLIANCE-01 | approved | IMPLEMENTED in evidence mode | `ds7.config.json compliance`, `ds7 audit legal`, `ds7 audit licenses`, `ds7 audit marketing` | [Compliance rules](../11-compliance/COMPLIANCE-RULES.md), [Compliance matrix](../11-compliance/COMPLIANCE-MATRIX.md) | `test/compliance.test.mjs` | Stage 1 and stage 2 are done; stage 3 evidence checks are opt-in and do not prove legal compliance. `UiConsent` ships in `@ai.all/ui` (1.3.0+; withdrawal in 1.6.0) and opt-in browser consent verification runs via `ds7 console --consent`. |

### Owned by UI and AI.ALL

| ID | Requirement | Implementation | Versions | Docs | Alternatives | Limits |
| --- | --- | --- | --- | --- | --- | --- |
| UI-CONTRACT-01 | approved | AS-IS | `@ai.all/ui` | [UI README](https://github.com/ai-all-ai/ui#readme) | — | Public components, tokens, selectors and media APIs remain owned by UI. Build transforms consume their public contract and preserve it by default. |
| MEDIA-OPTIMIZE-01 | approved | AS-IS | `@ai.all/ui`, optional `sharp` peer | [UI gallery](https://github.com/ai-all-ai/ui/blob/main/docs/GALLERY.md) | `ds7 images` for responsive WebP variants | UI owns the interactive source gallery (including optional `<image>.rights.json` sidecar viewing in 1.6.0), DS7 the command-line processing of `public/` (`ds7 images`, `ds7 svg`, `ds7 media`). The gallery trims, removes flat backgrounds and recompresses PNG, JPEG, WebP and AVIF. It skips SVG files; `ds7 svg` handles them (`MEDIA-SVG-01`). DS has no image engine. |
| MEDIA-SVG-01 | proposed | IMPLEMENTED in DS7 baseline | `ds7 svg`, optional `svgo`/Playwright/pixelmatch peers | [SVG optimization (S.C.A.L.E.)](../03-performance-web-vitals/SVG-OPTIMIZATION.md) | `test/svg.test.mjs` | DS7 provides safe SVGO profiles, rights-preserving metadata, responsive variants, backup, and opt-in pixel verification. Advanced geometry normalization remains target work. |
| AGENT-ORCHESTRATE-01 | approved | AS-IS | `@ai.all/aiall` | [AI.ALL README](https://github.com/ai-all-ai/aiall#readme) | — | Agents invoke DS through its CLI/API. Rendering and CSS transforms remain in DS. |

### Roadmap candidates (not rules)

| ID | Requirement | Implementation | Candidates | Docs | Limits |
| --- | --- | --- | --- | --- | --- |
| CSS-TARGETS-01 | proposed | IMPLEMENTED opt-in | Lightning CSS, Browserslist | [Lightning CSS](https://lightningcss.dev/), [Browserslist](https://github.com/browserslist/browserslist) | Owner: DS. `optimization.cssTargets` lowers modern CSS for explicit Browserslist queries. Default: off. |
| BUILD-MINIFIER-01 | proposed | PROPOSED | Oxc, Terser | [Oxc](https://oxc.rs/), [Terser](https://terser.org/) | Owner: DS, which minifies with esbuild today (`BUILD-ASSETS-01`). Another engine only if it is measurably better. |
| CSS-PURGE-01 | proposed | IMPLEMENTED opt-in | PurgeCSS | [PurgeCSS](https://purgecss.com/) | `optimization.cssPurge` removes unused selectors only when enabled. `safelist` protects dynamic classes, CSS variables, transitions and third-party components. Default: off. |
| BUILD-MULTI-TARGET-01 | deferred | DEFERRED | explicit DS adapters and profiles | — | Builds only compatible entry points. |
| DELIVERY-PWA-01 | proposed | IMPLEMENTED opt-in | built-in service worker generator, optional Workbox migration | [Workbox](https://developer.chrome.com/docs/workbox) | `ds7 pwa --write` creates a cache-safe precache worker; `ds7 pwa --check` detects stale assets. Offline/updates need browser verification. |
| DELIVERY-PARTYTOWN-01 | proposed | IMPLEMENTED opt-in | Partytown | [Partytown](https://partytown.qwik.dev/) | `ds7 partytown --write` copies official assets; `--check` finds external scripts not marked `text/partytown`. Compatibility and consent remain project decisions. |

Select native framework capabilities first. Lightning CSS and PostCSS plugins are alternative or complementary stages only where a measured requirement calls for them. Class mangling is a DS compiler feature with explicit production opt-in.

### Where each requirement is implemented and tested

| ID | Implemented in `@ai.all/ds` | Test | State |
| --- | --- | --- | --- |
| RENDER-ASTRO-01 | `src/adapters/astro.mjs` | browser check of islands; tarball install | VERIFIED |
| CSS-MANGLE-01 | `src/mangle/` | `test/mangle.test.mjs`, `test/mangle-generic.test.mjs`; computed styles in Chrome | VERIFIED |
| BUILD-ASSETS-01 | `src/optimize.mjs` | `test/optimize.test.mjs` | IMPLEMENTED |
| BUILD-HTML-MINIFY-01 | `src/optimize.mjs` | `test/optimize.test.mjs` | IMPLEMENTED |
| BUILD-CRITICAL-CSS-01 | `src/optimize.mjs` | `test/optimize.test.mjs`, `test/cli.test.mjs` | IMPLEMENTED |
| BUILD-CACHE-01 | `src/cache.mjs` | `test/cache.test.mjs`; cold/warm fixture build | VERIFIED |
| BUILD-MANIFEST-01 | `src/manifest.mjs` | `test/manifest.test.mjs`; `ds verify --hashes` on a fixture | VERIFIED |
| DELIVERY-COMPRESS-01 | `src/optimize.mjs` | `test/optimize.test.mjs` | IMPLEMENTED |
| DELIVERY-HOSTING-01 | `src/deploy.mjs` | `test/deploy.test.mjs`; `nginx` on a fixture | IMPLEMENTED |
| DEV-PREVIEW-01 | `src/preview.mjs` | `test/preview.test.mjs`; island check in Chrome | VERIFIED |
| BUILD-NUXT-01 | `nuxt/module.mjs`, `src/nuxt-options.mjs`, `src/adapters/nuxt.mjs` | `test/nuxt-options.test.mjs`; generated Nuxt 4 site, link and tarball | VERIFIED |
| PERF-BUDGET-01 | `src/optimize.mjs`, `src/config.mjs` | `test/budgets.test.mjs` | IMPLEMENTED |
| CSS-PURGE-01 | `src/optimize.mjs`, `src/config.mjs` | `test/optimize.test.mjs` | IMPLEMENTED |
| CSS-TARGETS-01 | `src/optimize.mjs`, `src/config.mjs` | `test/optimize.test.mjs` | IMPLEMENTED |

VERIFIED means a unit test plus a fixture or browser check listed in the DS test results; IMPLEMENTED means unit tests only. Fixtures are small: no size saving is claimed for large sites.
