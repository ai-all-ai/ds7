# Changelog

All notable changes to DS7 are recorded here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [Semantic Versioning](https://semver.org/).

## [2.22.3] — 2026-12-30

### Changed
- `CONFIG.md` links to the DS configuration guide for `optimization.cssPurge` and `optimization.cssTargets` instead of duplicating the table.
- `docs/RELEASE.md` links to the shared AI.ALL Graphify guide instead of repeating tracked artifact rules.
- `docs/PROJECT-STATUS.md` links to `docs/ECOSYSTEM.md` for package boundaries instead of repeating them.

## [2.22.2] — 2026-12-27

### Added
- Opt-in `compliance.licenses.verifyFiles` checks that files in `public/images/`, `public/fonts/` and `public/media/` are listed in the asset licence register (`ds7 audit licenses`).
- Opt-in `compliance.legal.footerLinks` checks that required legal pages are linked inside every page `<footer>` (`ds7 audit legal`).
- Opt-in `compliance.legal.companyFields` checks that configured company details (legal name, tax ID, address, contact) appear in the visible text of the build (`ds7 audit legal`).
- Optional commented `axe` job in `templates/workflows/ds7.yml`.

### Fixed
- `ds7 doctor --json` no longer truncates JS/TS locale lines containing `https://` URLs when stripping comments, tracks nested key paths (`hero.title`, `footer.title`), and reports `100` consistently for single-locale JSON or JS/TS projects.
- `ds7 audit legal` now matches non-default ports accurately when validating third-party origins against the register.
- Added regression tests for Unicode word boundaries, `<script>`/`<style>` stripping, `data-checked="false"`, lookalike third-party hostnames, `verifyFiles` and `footerLinks` in `test/compliance.test.mjs`.

### Changed
- `ROADMAP.md` fixes the broken `#candidate-evaluation-criteria` anchor link.
- `01-architecture/TECHNOLOGY-PROFILES.md` lists `CSS-PURGE-01` and `CSS-TARGETS-01` in the implementation/test table.
- `11-compliance/CONSENT-FLOW.md` documents the `console.consent.settings` selector.
- `README.md` links to the shared AI.ALL Graphify guide instead of repeating Graphify commands.

## [2.22.1] — 2026-12-27

### Fixed
- `ds7 doctor --json` calculates i18n coverage from JSON key parity or TS/JS locale object property parity instead of guessing from locale count.
- Consent withdrawal checks can open configured settings before the withdrawal control.
- Legal evidence ignores script/style text and matches third-party origins by exact hostname.

## [2.22.0] — 2026-12-27

### Added
- DS CSS extensions are documented as opt-in `optimization.cssPurge` and `optimization.cssTargets` in `ds.config.json`; they stay off without explicit project enablement.
- Graphify Makefile checks now verify the graph, report and wiki index exist before comparing Git diffs.
- Added `docs/PROJECT-STATUS.md` as a sectioned implementation-status index with verification and ownership guidance.
- `ds7 build --quick` is a documented compatibility alias for `ds7 build`; it strips the alias-only flag and keeps existing DS options unchanged.
- Graphify automation in project templates: selective generated artifacts, Makefile refresh/check targets and README/release usage guidance.
- Added a minimal `examples/hello-world` static starter with one page, base tokens, one component and a small DS7 config.
- `ds7 doctor --json` includes optional project metadata for component count, token definitions, i18n coverage, compliance gap count/list, Graphify counts and actionable recommendations without changing existing fields; text Doctor notes missing Graphify report/wiki files.
- `ds7 doctor --json` includes a transparent health score based on todo, ok and info rows.
- `ds7 console --consent` provides an opt-in browser consent flow for banner and choice controls, reject-side third-party script requests and configured withdrawal storage. Default selectors match both `[data-ds7-consent="..."]` and `@ai.all/ui`'s `[data-consent="..."]` attributes.
- `examples/static-html` includes a consent banner, accept/reject/withdraw flow and cookie/withdrawal evidence documents.
- `ds7 lab --axe` adds browser reflow and hidden keyboard-focus checks alongside axe-core violations.
- `ds7 lab --axe` checks that invalid form errors use an announced status/live region.
- `ds7 audit legal` reports pre-ticked consent, marketing, newsletter or tracking controls.
- `ds7 audit legal` can scan configurable project/locale generic environmental claim words in `"warn"` or `"require"` mode.
- `ds7 audit legal` can scan configurable urgency and scarcity phrases in `"warn"` or `"require"` mode.
- `ds7 audit legal` accepts an opt-in subscription transparency register for price, renewal and cancellation evidence.
- `ds7 audit seo` rejects `AggregateRating` nodes that omit a review source or identifier.
- `ds7 audit a11y` checks that `aria-invalid="true"` fields reference an existing error description.
- Withdrawal and asset licence templates provide two-step evidence fields, durable acknowledgement fields, C2PA/provenance and AI asset status.

### Changed
- Synchronized the technology profile and project status: CSS-PURGE-01 and CSS-TARGETS-01 are now documented as opt-in DS implementations that remain off by default.
- Added measurable stop/go criteria for deferred CSS-PURGE-01 and proposed CSS-TARGETS-01 roadmap candidates.
- Added i18n edge-case guidance for plural rules, locale formatting, fallback, RTL, hreflang/URLs and localized metadata/legal pages.
- Documented performance budget guidance by project type and kept the default budgets as configurable starting points.
- Documented a staged migration from `is-*` state classes to native, ARIA and `data-state` mechanisms in Atomic Design and configuration guidance.
- Compliance matrix and rules link to a dedicated browser consent guide instead of repeating implementation status.
- Agent rules include a release-review checklist for consent, third-party origins, withdrawal, demo records and AI assets.
- Release workflow verifies `README.md` before publication and README metadata after publication.

## [2.21.1] — 2026-12-27

Documentation only: the commands and checks work as in 2.21.0.

### Changed
- `README.md` links to "Choose what you use" in `CONFIG.md`: what each optional check and function is good for and how to switch it.

## [2.21.0] — 2026-12-26

2.20.0 was prepared but not published: its changes ship in this release.

Two things: a new site starts with less manual work, and corrections owners kept repeating from project to project are now rules, defaults and checks. No new check fails on its own: it advises or is off, and `CONFIG.md` ("Choose what you use") says what each is good for and how to change it.

### Added
- Nuxt module `@ai.all/ds7/nuxt`: a site without an address is built as a draft closed to search engines; with an address the build writes `sitemap.xml` and `robots.txt` from its pages, language versions included, and leaves working pages out. Settings in `nuxt`.
- `npx ds7` writes a working `nuxt.config.ts` into a Nuxt project that has none or only the starter one.
- `ds7 compare`: pages, headings, texts, labels, captions, links and pictures the last build had and this one does not. Settings in `compare`.
- `ds7 check` lists colours written in a style instead of a token: colour functions, colour names, gradients and global stylesheets, which Gate 2 did not see (`tokens.colors`, `tokens.themeFiles`). Advice by default.
- The Nuxt module gives pages four functions: `useLocaleData` (lists of the locale file as plain strings), `useSchema`, `useSchemaGraph` and `useSiteLink` (structured data put together from parts). `nuxt.composables` switches them off.
- The Nuxt module gives changed texts of `@nuxtjs/i18n` a new address. A locale put together from several files kept its old one, and pages mixed new and old texts (`nuxt.freshTexts`).
- `ds7 check` lists texts left in the source language and lists shorter than there (`i18n.untranslated`, `i18n.sameAllowed`).
- `ds7 images` writes a TypeScript file that gives every picture by name with its size and variants (`images.names`).
- `ds7 pdf`: PDF files printed from pages of the site, so a document has one text. Settings in `pdf`.
- `ds7 audit perf` advises about heavy background pictures (`perf.backgroundKB`) and rules loaded twice (`perf.doubleStylesKB`); `ds7 svg` about files without a size (`svg.size`).
- `ds7 doctor` shows whether the site has an address, and which local scripts and functions do what DS7 already does (`doctor.duplicates`).
- Rule: content that changes does not move the page (`CSS-CONVENTIONS.md`).
- CI packs DS7, sets up an empty Nuxt project with it, builds it and runs every check (`scripts/new-project.mjs`).
- `ds7 grid`: parts of a block that start off the 12 column lines of the content container, measured in a browser over the build or a running site (`--url`), and headings whose letters start before the content does. Settings in `grid`.
- `ds7 audit demo`: placeholder records (`demo: true`, `real: false`, `data-demo`) in the pages, payloads and scripts of the build. Settings in `demo`.
- `ds7 guard` lists `border-radius` values without a token (`guard.radius`). Off by default, on in a new project.
- `ds7 css` lists global classes that also style a part of the same name in another component of the site or of `@ai.all/ui` (`css.collisions`, `css.packages`). Off by default, on in a new project.
- `ds7 audit seo` notes links and buttons named by a generic word, two links side by side to one address (`seo.labels`, `seo.genericLabels`), and links to a language that is still being written (`i18n.switcher`).
- Gate 3 mode for projects that translate by phrase: `i18n.mode: "phrases"` with `i18n.source`.
- `ds7 check` lists custom properties that are read and defined nowhere (`tokens.undefined`, `tokens.known`) and text keys in the code that no locale has, on a site with one language too (`i18n.usedKeys`, `i18n.functions`, `i18n.known`).
- `ds7 console` lists links, buttons and fields past the edge of the screen, also inside a section that clips them, and pages wider than the window (`console.offscreen`, `console.offscreenSkip`).
- `ds7 doctor` shows how many recurring rules of the owner are written down, or that the file is empty (`doctor.recurringRules`).
- Rules: content grid and `--cols-n`, shared baseline, text effects, moving content, accidental cropping, names of inner parts (`CSS-CONVENTIONS.md`); variants and a component checklist (`BRANDBOOK-SANDBOX.md`); mockups (`PROJECT-ONBOARDING.md`); "new does not delete old" and "a correction holds everywhere" (`ALL.md`); few colours and borders (`TOKENS-SPEC.md`, `BRAND.md`); words on buttons (`CONTEXTUAL-LEADS.md`); placeholder data (`COMPLIANCE-RULES.md`); when the language switcher appears (`I18N-ARCHITECTURE.md`).

### Changed
- `CONFIG.md` starts with "Choose what you use": what each optional check and function is good for, whether it is on, and where to change it. Other documents no longer repeat the defaults.
- `DS-INTEGRATION.md` describes only what DS7 adds around the optimizer and links to the documentation of DS for the rest.
- The theme template and `TOKENS-SPEC.md` derive every corner from one `--radius-base`, with `--radius-round` for shapes that are round by meaning, and define `--grid-gutter` and `--cols-2` to `--cols-8`.
- `ds7 audit seo` passes on a closed draft and says so.
- The site address is also read from `NUXT_PUBLIC_SITE_URL` and from `robots.txt` of the build.
- `ds7 audit a11y` asks for a `prefers-reduced-motion` rule only when the styles move something. `ds7 audit seo` no longer asks a site of one page for links from two others.
- Files by topic in `i18n/locales/**` are in their place for `ds7 layout`.

### Fixed
- A language that lacks a text shows it in the base language instead of an error page: `templates/nuxt.config.ts` and `I18N-ARCHITECTURE.md` say how.
- `ds7 graph --uses` and `ds7 layout` find components registered with `pathPrefix: false`; they were shown as used by nothing. `graph.pathPrefix` overrides what `nuxt.config` says.
- `ds7 svg` and `ds7 media` no longer rename ids, remove hidden or empty elements, drop CSS rules that a script uses later, delete `role`, or change the dashes of a scaled line. Two optimized diagrams inlined on one page took each other's colours, and hidden steps disappeared.
- `ds7 svg` checks files whose own name ends in a number (`lesson-10.svg`); it took them for responsive variants and skipped them. Drawings with a `viewBox` under 16 units keep more decimals.
- The error page template shows its colours in a project without `--color-text` and `--color-bg`: it falls back to the names of `@ai.all/ui`, then to the colours of the browser.
- `ds7 init` and `ds7 update` add `generate:optimized` only when `ds.config.json` exists; without it the script stopped with an error.
- Docs name all eight audits, the `--routes` option and the element the grid overlay of `@ai.all/ui` 1.3.0 measures. The compliance documents, `ALL.md` and `SVG-OPTIMIZATION.md` describe what exists: the `compliance` block and its audits, `UiConsent` in `@ai.all/ui`, and DS7 as the owner of the files in `public/`.
- `ds7 svg` no longer lists a file that would not become smaller.

### Compatibility
- The minimum versions of `@ai.all/aiall`, `@ai.all/ui` and `@ai.all/ds` stay as they were.
- Nothing to do: no new check fails `check`, `audit` or CI until a project sets it to do so.
- Nothing changes in an existing project until it adds the module to `nuxt.config`. A project with its own sitemap or robots.txt keeps them.
- The package now has `exports`. Every file stays reachable by its path (`@ai.all/ds7/templates/theme.css`).
- With `pathPrefix: false`, run `ds7 graph` once: component names in `docs/SITE-GRAPH.md` change. `ds7 layout` can report imports across layers it did not see before; fix them or accept them with `--update-baseline`.
- SVG files that `ds7 svg --write` or `ds7 media --write` of 2.19.0 already changed keep the short ids. Restore the ones used inline from `.ds7/svg-backups/` or git and run the command again.
- A `generate:optimized` script that is already in `package.json` stays. Remove it when the project has no `ds.config.json`.
- An existing theme keeps its corner values. To steer them with one number, copy the `--radius-*` lines of `templates/theme.css`.

## [2.19.0] — 2026-12-25

2.18.0 was prepared but not published: its changes, listed below, ship in this release.

### Added
- `ds7 audit marketing` and campaign-level machine-readable marketing evidence in `docs/MARKETING.md`.
- Compliance evidence audits and init templates for consent, licences, third parties, data rights, marketing, ethics, AI-generated content, security, minors, cross-border duties and closure.
- `ds7 svg` and `ds7 media`: safe SVGO profiles, rights-preserving metadata, browser pixel verification, responsive SVG variants, AVIF/WebP variants and backup manifests.
- `ds7 images strip` keeps creator, copyright, credit, licence, usage terms and the IPTC digital source type in one small XMP block, and `ds7 images` and `ds7 images optimize` copy them into the WebP files they write. `images.strip.rights: false` switches this off. After the update `strip --check` can list pictures that carry these fields once: run `ds7 images strip`.
- `ds7 pwa --write|--check|--verify`: generated service worker, stale precache checks and Playwright cache activation verification.
- `ds7 partytown --write|--check`: official assets and third-party-main-thread script audit.
- Nuxt integration fixture, dedicated browser/image CI job, action SHA pinning and mandatory coverage thresholds.
- Init/update/migrate lifecycle modules, replacing init/update/migrate copies in the monolithic CLI entrypoint.

### Changed
- `audit` now includes `legal`, `licenses` and `marketing` named audits and JSON reporting.
- `templates/ds7.config.json` and `CONFIG.md` document the full compliance, SVG, PWA and Partytown opt-in profiles.
- Roadmap and technology profiles now distinguish implemented baseline behavior from deferred CSS, PWA, Partytown and build-tool candidates.
- README, contributing and release guides follow the common AI.ALL documentation format: the same section order, sentence-case headings, full `npm install --save-dev` commands and `npx ds7` for an installed package.
- Release workflows and templates use immutable action SHAs, keep human-readable major-version comments and enforce AI-attribution-free commit hooks.

### Fixed
- `ds7 pwa` hashes file contents and leaves `ds-manifest.json` out, so its check stays valid after `ds7 ds optimize`.
- PWA stale precache and browser verification now use the current build hash and service-worker activation evidence.
- Marketing metadata now validates raw JSON separately from uppercase text checks.
- Responsive SVG variants are excluded from source SVG scanning.
- Windows: `ds7 docs` and `ds7 adopt` read files saved with Windows line endings.
- `ds7 svg --verify`, `ds7 pwa --verify` and `ds7 lab` say `npx playwright install chromium` when Playwright is installed without a browser, instead of a stack trace or a finding.
- Doctor recognizes `compliance`, `svg`, `pwa`, `partytown` and delivery switches.

## [2.18.0] — 2026-12-24

### Added
- `ds7 delivery [URL]` checks how the live site is served: Brotli or Zstandard on the home page and one CSS or JS file, `Vary: Accept-Encoding`, revalidated HTML, immutable `/_nuxt/` files and a real 404. Settings in `delivery` of `ds7.config.json` (`compression: "br" | "gzip" | "off"`, `cache`, `notFound`, or `false`).
- `templates/nginx-brotli.conf`: Brotli for nginx, pre-compressed `.br` first and on the fly at level 5 for the rest.
- `ds7 audit perf` advises on `.br` and `.gz` files that no longer decompress to their file (`stale-precompressed`); `perf.precompressed: "off"` hides this and the missing-file advice.
- `ds7 doctor` shows the build optimizer: off without `ds.config.json`, on with it, blocked on Node.js older than 20.19, and a Nuxt config that loads `@ai.all/ds/nuxt` the project cannot resolve. It also knows the `delivery` key.
- The DS integration guide lists every DS command (`doctor`, `generate`, `verify`, `preview`, `clean` included) and links to the DS configuration guide for the keys, so each key is described once.
- `templates/workflows/ds7.yml` runs `ds7 build` when the project has `ds.config.json`, `npm run generate` otherwise; `templates/nuxt.config.ts` lists `@ai.all/ds/nuxt` commented out.

### Changed
- `templates/Dockerfile` serves the site with Ubuntu's nginx and its Brotli modules instead of `nginx:alpine`, so the container sends Brotli, not only gzip.
- `templates/nginx.conf` loads Brotli from `/etc/nginx/ds7/brotli*.conf` when that file is installed and keeps working with gzip only when it is not.
- Require the current fixes of the companion packages: `@ai.all/aiall` `^1.4.1`, `@ai.all/ds` `^1.0.1`, `@ai.all/ui` `^1.1.1`; development tools PostCSS 8.5.35 and Prettier 3.10.3.
- Workflow templates: `ds7.yml` runs with read-only permissions, `pages.yml` publishes the optimized build when the project has `ds.config.json`, and all jobs, the reusable `site.yml` included, stop after 30 minutes. Existing projects can copy these lines into their own workflows.
- `docs/RELEASE.md` puts DS in the release order, lists every place that names the version and explains Homebrew's one-day wait for new npm dependencies.
- Delivery guide: which host compresses what (Docker, nginx, Caddy, GitHub Pages, CDNs), Zstandard, and the new check.

### Fixed
- `ds7 images strip` preserves C2PA provenance metadata by default (`C2PA` in WebP, `caBX` in PNG, JUMBF segments in JPEG, `<c2pa:manifest>`, `xmlns:c2pa` and `c2pa` comments in SVG); pass `--strip-rights` to remove it and the rights fields. Editing a signed file still breaks its signature; `ASSETS-PIPELINE.md` section 5 says what to do.
- `ds7 images strip` keeps the Adobe marker of a JPEG, without which CMYK and RGB JPEGs show wrong colours.
- A failed `npm publish` now stops the release workflow instead of going on to the GitHub release and Homebrew.
- `ds7 build` shows the generator's warnings while it runs and no longer stops with `ENOBUFS` when they exceed 1 MB.
- Documents that still called DS experimental, said that `images strip` removes C2PA, named SVGO 3 or an old `site.yml` version. Tests now cover the contrast check and the `site.yml` examples.

## [2.17.0] — 2026-12-20

### Added
- `03-performance-web-vitals/SVG-OPTIMIZATION.md`: canonical S.C.A.L.E. reference for SVG optimization, coordinate normalization, 6 profiles (`lossless`, `balanced`, `aggressive`, `network`, `performance`, `brand`), tooling, SVGO plugin matrix, verification workflow and package boundaries (`MEDIA-SVG-01`). Status: `PROPOSED` / `TARGET` (not yet implemented in `@ai.all/ui`).
- `templates/skills/svg/SKILL.md`: single shared starter skill routing SVG work to `SVG-OPTIMIZATION.md` and `ASSETS-PIPELINE.md`.
- `ds7.svg` and `ds7.compliance` directives in `packManifest` (`bin/ds7.js`) so AI.ALL routes agents directly to `SVG-OPTIMIZATION.md` and `COMPLIANCE-RULES.md`.

### Fixed
- Include `11-compliance/` in `DS7_DIRS` (`bin/ds7.js`) so legacy vendored installs and updates ship `COMPLIANCE-RULES.md` and `COMPLIANCE-MATRIX.md`.

### Changed
- Update `ROADMAP.md`, `03-performance-web-vitals/DS-INTEGRATION.md`, `README.md` and `COMPLIANCE-01` in `01-architecture/TECHNOLOGY-PROFILES.md` to reflect `@ai.all/ds` `1.x` as stable and compliance stage 2 as documented.
- Update `11-compliance/COMPLIANCE-MATRIX.md` closure checklist status to `PLANNED (stage 3)` instead of `PLANNED for 2.15.0`.
- Add `docs/ASSETS.md` to the directory layout in `SPEC.md`.

## [2.16.0] — 2026-12-10

### Added
- A Node.js/Nuxt, TypeScript, Vitest and Playwright `.gitignore` starter for new projects. `ds7 init` uses it when no `.gitignore` exists; `ds7 update` preserves existing files and adds missing managed paths before the project-specific section. Existing projects can merge the starter to adopt its full set of shared defaults.

### Changed
- Remove npm `next` badges and make GitHub release badges stable-only in ecosystem documentation.

## [2.15.0] — 2026-12-09

### Added
- `11-compliance/COMPLIANCE-RULES.md`: rules for agents and projects on the compliance profile, legal pages and company details, privacy policy, terms and the withdrawal function, accessibility statement, cookie and storage register, consent banner, script gating, consent records and withdrawal, a consent-flow test, the third-party and field registers, data subject requests and retention, children, marketing e-mail, fair design (choices, prices, reviews, urgency, subscriptions, claims including the 2024/825 environmental-claim bans) and AI content labelling. Each rule names whether it comes from law, regulator guidance, a standard or DS7. Not legal advice; no command checks these rules yet.
- `ALL.md` section 8.1 summarises those rules for agents; section 0.1 routes to them.
- Asset licence register (`docs/ASSETS.md`) and the handling of rights and C2PA metadata in `03-performance-web-vitals/ASSETS-PIPELINE.md` section 5; font licences in the font checklist.
- Licence review procedure with `npm sbom` in `10-operations/DEPENDENCIES-AND-CHANGES.md`; Subresource Integrity and OWASP ASVS 5.0 in `09-security-errors/SECURITY-AND-ERRORS.md`.
- Manual WCAG 2.2 checks for non-text contrast, form errors, status messages, pause controls, heading order, accessible authentication, the cookie banner and the screen reader pass in `04-seo-ai-optimization/SEO-CHECKLIST.md` section 4; three agent tasks on personal data, fake urgency and generated images in `07-testing/TESTING-STRATEGY.md`.
- Stage 2 status, coverage and the list of what is still not described in `11-compliance/COMPLIANCE-MATRIX.md`.

### Changed
- Depend on `@ai.all/ds` `^1.0.0` (first stable release).
- `07-testing/VALIDATORS-AND-GUARDS.md` names WCAG 2.2 instead of 2.1 and no longer claims an overflow check that no command performs; it points to the SEO checklist.
- `ALL.md` section 8 points to the SEO checklist, the file that holds the accessibility checks, and adds form, target size and reflow rules; section 6 states the consent rules in short.
- The dependency licence allow-list lives only in `10-operations/DEPENDENCIES-AND-CHANGES.md`; the security document points to it.

## [2.14.0] — 2026-12-09

### Added
- The static build optimizer `@ai.all/ds` is built in as a dependency: `ds7 build` runs the generator and optimizes its output, `ds7 ds init|optimize|analyze` run the other DS commands. A project's own `@ai.all/ds` takes precedence. The DS commands need Node.js 20.19+; the rest of DS7 still runs on Node.js 18.
- The DS integration guide covers commands, configuration, the Nuxt module, CI and common errors.
- Technology catalog in `01-architecture/TECHNOLOGY-PROFILES.md` with 24 permanent IDs, among them `RENDER-ASTRO-01`, `CSS-MANGLE-01`, `BUILD-ASSETS-01`, `DELIVERY-COMPRESS-01`, `BUILD-CRITICAL-CSS-01`, `BUILD-CACHE-01`, `PERF-BUDGET-01`, `UI-CONTRACT-01`, `MEDIA-OPTIMIZE-01` and `AGENT-ORCHESTRATE-01`. Each entry has a requirement state, an implementation state, its default, when it applies and when not, alternatives, version ranges, documentation and limits; a closing table maps each DS requirement to its source and test. Roadmap items (Lightning CSS, minifier choice, PurgeCSS, multi-target builds, PWA, Partytown) are proposed or deferred, not rules. Requirements do not imply that the current DS beta implements them.
- A short "How to choose" section in the technology profiles: project type, DS mode and which options to switch on, matching the DS beginner guide, and who decides (DS7), builds and measures (DS), owns components and media (UI) and routes agents (AIALL).
- README: `ds7 build`, `ds7 ds` and `ds7 icons` in the command list, and links to the technology catalog and the compliance matrix.
- New project closure checklist (`NPC-01` to `NPC-17`) in `11-compliance/COMPLIANCE-MATRIX.md`: privacy policy, company details, cookie policy and banner, consent records and withdrawal, third-party register, terms, refund and withdrawal function, data subject rights, retention, e-mail unsubscribe, licences, AI content labelling with rights metadata, accessibility statement and baseline, legal texts per locale. Each row gives its level, when it applies, the legal basis checked in the matrix, the evidence in the project and who checks it. A proposal checklist, not a rule and not legal advice; README, SPEC.md and the technology profiles link it. Automated checks and `UiConsent` are planned for 2.15.0.
- `11-compliance/COMPLIANCE-MATRIX.md`: a stage 1 audit of legal, privacy, ethics, accessibility and licensing requirements across the four packages. Findings and proposals only, not rules and not legal advice, until the owner approves stage 2. `ROADMAP.md` links it.

### Changed
- `init` adds `generate:optimized: "ds7 build"` whenever a `generate` script exists, without requiring a separate DS install.
- The DS integration guide links the Astro/Vue Islands profile and the DS test results, lists which DS options are opt-in, points to the DS beginner guide for choosing them, and describes opt-in CSS/JS minification correctly.
- `@ai.all/ds` accepts `^0.1.0-beta.1 || ^0.2.0-beta.0`, so DS 0.2 betas install once published; the test suite passes with DS 0.1.0-beta.1 and 0.2.0-beta.0.

## [2.13.0] — 2026-12-03

### Changed
- Depend on the current AI.ALL and UI releases: `@ai.all/aiall` `^1.3.0` and `@ai.all/ui` `^1.1.0`. New Nuxt projects scaffold UI `^1.1.0`; the UI 0.4 beta range is dropped.
- Update the development dependency PostCSS to 8.5.34 and refresh the lock file.
- Move every workflow to the current GitHub Actions majors: `actions/checkout@v7`, `actions/setup-node@v7`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5`, including the reusable `site.yml` and the `ds7.yml` and `pages.yml` project templates.
- The release workflow is named `publish.yml`, matching the npm trusted publisher setting (repository `ai-all-ai/ds7`, workflow `publish.yml`, environment `npm`). CI runs on `main` and pull requests only.

## [2.12.0] — 2026-12-03

### Added
- Document the experimental DS static-build optimizer and add `generate:optimized` to initialized projects only when DS and a `generate` script are already present.
- Document the DS package's tested beta release workflow, which lives in its own repository; DS7 releases stay stable-only.

### Changed
- Allow the Nuxt scaffold to resolve the existing UI beta or stable UI 1.x during the transition (`@ai.all/ui` `^0.4.0-beta.4 || ^1.0.0`).
- DS7 releases are final stable versions only: the release workflow rejects prerelease tags and always publishes to npm `latest`. CI runs Node 18, 20, 22 and 24 on Linux plus Node 22 on Windows for `main` and stable tags; macOS is a manual check. `docs/RELEASE.md` describes the tag-driven publish.

## [2.11.0] — 2026-12-02

### Added
- A shared generated ecosystem summary and brand assets, with version sources distinguished by local manifest, npm dist-tag, GitHub release and tested package.

### Changed
- Add a task-oriented guide index to the README and remove its duplicated file map.
- Remove the obsolete DS5 media-library guide and route development-time source-media work to UI; keep production asset standards in DS7.
- Clarify that DS7 owns standards and QA, UI owns current components and Media Engine workflows, and the future DS product owns production optimization.
- Include release documentation in the npm tarball and update the package's public description, dependency range and formatter version.
- Clarify DS Native Contextual CSS conventions: concise role-based class names, child-boundary selectors for owned markup, nesting that follows DOM structure, and compact declarations when readable. Caller-owned slots and nested components remain style boundaries.
- Clarify documentation ownership: DS7 is the source for general rules; project files hold only local facts and deltas. Record dependency-resolved docs as a target that needs a compatible DS7/AI-ALL migration; current init/update still vendor a versioned snapshot.
- Make viewport thresholds a single machine-readable source that generates CSS custom-media aliases and JavaScript `matchMedia` queries; document build-time preprocessing and component-specific container thresholds.
- Reject attribution trailers and tool-generated attribution lines in the installed commit-message hook.

## [2.10.0] — 2026-11-28

### Added
- Framework-independent technology profiles and an AIALL pack directive for agent routing, with separate CSS, rendering and build choices and explicit implementation statuses.
- `ds7 css` validates native nesting concatenation in the `ds-native` profile and media-query variables in every profile; off-scale viewport thresholds are advice. New init configurations select `ds-native`; existing projects retain their current CSS profile.
- A static HTML fixture with native nesting, responsive layout, theme context, a native FAQ and a calculator whose business logic has no Vue or DOM dependency.
- The accessibility audit reads CSS emitted anywhere in a build, including a plain static site, rather than only Nuxt's `_nuxt` directory.

### Changed
- Clarified that the current Nuxt/Vue setup is a reference implementation, DS Native Contextual is a method rather than a package, UI already contains Vue components and development tools, and DS Core is future architecture.
- Responsive guidance uses mobile-first minimum queries and half-open exclusive ranges; content-driven container thresholds and existing profiles remain valid.

## [2.9.1] — 2026-11-28

A documentation and tokens release: how the browser reads native CSS nesting, and the five base breakpoints in media queries.

### Changed
- `02-design-system/CSS-CONVENTIONS.md` section 3 gains "How the browser reads nesting", from CSS Nesting Module Level 1 and the MDN guide: `&` joins, a missing `&` adds a descendant, no string joining (`&__title` is invalid), `&` never stands for a pseudo-element, at-rules nest inside the rule, declarations before nested rules, and an invalid nested selector drops only itself.
- Base breakpoints are now 480, 768, 1024, 1280 and 1440 px (`--bp-sm` to `--bp-2xl`): 480 is kept, 768 replaces 800, 1024 replaces 900, 1280 replaces 1200, and 1440 is new. `TOKENS-SPEC.md` section 9 lists them with their `@media` form, `templates/theme.css` declares them, and `CSS-CONVENTIONS.md`, `ALL.md` and the `sizes` example in `ASSETS-PIPELINE.md` use them. Breakpoints are written in media queries in range syntax, `(width <= N)` and `(width > N)`, because `var()` does not work inside `@media`; scripts read the same values. A project moves its queries to the nearest new value (800 to 768, 900 to 1024, 1200 to 1280; 480 stays).

## [2.9.0] — 2026-11-27

A CSS standards release: simpler, more reusable rules with fewer artificial limits. Existing projects keep working; nothing forces a migration.

### Added
- `02-design-system/CSS-CONVENTIONS.md` is the one home of the CSS rules, split into MUST, SHOULD, MAY and MUST NOT, with before and after examples: a reuse check before new CSS, specificity and browser support of native nesting, custom properties read with inline fallbacks so parent settings (`.model-list.-compact { --card-p }`) and themes reach a component, themes through `data-theme` (light, dark, accent, nested), states from native attributes, ARIA or `data-state`, cascade layers and a table of the causes of `!important`, grouped selectors (`:where(h1, …, .price)`), Every Layout primitives as written there (`stack`, `center`, `cluster`, `grid`, `cover`) and separate small utilities (`row`, `between`, `absfill`, `ellipsis`), and the child selector for parts of components that contain other components (RSCSS).
- `02-design-system/CSS-SOURCES.md`: each method of the profile (Atomic Design, RSCSS, CUBE CSS, Every Layout, semantic HTML and ARIA, native nesting, tokens, cascade layers, WCAG) as its authors define it, what DS7 takes and where it deliberately differs.
- `02-design-system/CSS-SOURCES.md`: Tailwind CSS, UnoCSS, Lightning CSS, SCSS, LESS and CSS Modules as reference points: which parts DS7 takes, which it leaves, and when a project may use the tool. Tailwind, UnoCSS and Lightning CSS are recommended only where they add little code.
- Tokens for type (`--font-sans`, `--font-display`, `--text-*`, `--leading`, `--measure`), border (`--border-w`), motion (`--dur-*`, `--ease`, set to `0s` under reduced motion), stacking (`--z-*`) and colour roles (`--color-surface`, `--color-line`, `--color-accent`, `--color-ink-600`), and a dark theme, in `TOKENS-SPEC.md` and `templates/theme.css`.
- Package roles (DS7, DS, AI-ALL, UI and the optional dev helpers) in `ALL.md` section 0.2 and `README.md`.
- The `ds7.css` pack directive routes agents to the CSS conventions before they write CSS.
- `ds7 css` lists every `!important` in the stylesheets and in component `<style>` blocks as advice; `css.important: "off"` hides it.
- `ROADMAP.md` in the repository: class-name mangler, Nano, Adaptive CSS, an own compiler, automatic factorisation, complex bundling and a critical CSS engine, all deferred.
- Button and anchor appearance parity, link-style and transparent button modifiers with project theme tokens; ordinary components need only their base class; shared control size and spacing tokens.
- Local dev addresses: every site gets its own name from the package (`velo.es` gives `http://velo.localhost:<port>`) and the first free port of the series 3010, 3020, 3030, ...; 3000, 4000 and 4500 are never used. `init` saves both in `ds7.config.json` (`dev.port`, `dev.name`) and points a standard `npm run dev` at the new `ds7 dev`, which keeps them from run to run and moves to the next free port of the series when another program holds this one. `"dev": false` runs plain `nuxt dev`; `--dry-run` prints the command. Customized dev scripts are kept.
- `ds7/local/CUSTOM-LAYER.md`: a starter for the description of what a project does differently from DS7 and the UI kit, as text. `init` writes it, and `ds7 update` creates it in a project that has none. It is never overwritten, survives every update and is checked again after each one. Patches stay for small, stable edits.
- `ds7 update --no-patches` and `update.patches: "off"` in `ds7.config.json`: update without applying the patches in `ds7/local/patches/` (for one run, or for good). The vendored files stay as shipped, the patches stay in place, and an edited vendored file is still saved to `ds7/local/edited/`.

### Removed
- `templates/ALL.project.md`: a DS7 1.x file that no command used and that contradicted the current rules.

### Fixed
- Container query examples styled the container itself, which a container query cannot do; they now style the parts.
- `NAMING-CONVENTIONS.md` still showed a BEM name (`.s-head__eye`).
- `ds7 update` and `ds7 init` run the project's own `@ai.all/ui` (and `@ai.all/aiall`) when it is installed, and DS7's bundled copy only as the fallback. Before, a project on a newer ui than the one DS7 depends on had its ui scaffold (`ui/ALL.md`, `ui/aiall-pack.json`, the manifest) moved back to the older bundled version by every `ds7 update`.
- `ds7 doctor` no longer exits on Node 18 in a project that has Playwright: it checks the optional packages without loading them (Playwright stops the process on Node below 20). `ds7 console` and `ds7 lab` say that Playwright needs Node 20 instead.
- `ds7 css` no longer reports the @ai.all/ui scaffold's `theme-base.css` and `theme.css` as orphan files while `ui/.manifest.json` exists.

### Changed
- The nesting limit ("two levels below the root at most") is removed: no fixed depth, but no deep nesting either; flatten the HTML before nesting deeper; flat selectors are fine.
- No closed dictionary of modifier names: a modifier names the difference by meaning, and a project keeps one size scale (`-sm`/`-lg` or `-small`/`-big`).
- State: the standard is a native state, ARIA or `data-state` instead of a dash modifier (`.-open`). The `ds7 guard` advice for `is-*` classes says so.
- `component.vue`, `COMPONENT-ANATOMY.md` and `MODIFIER-SYSTEM.md` read component variables with fallbacks instead of declaring them on the root, and use tokens instead of raw colours.
- `NAMING-CONVENTIONS.md` keeps the examples; the rules live only in `CSS-CONVENTIONS.md`. `ALL.md` section 3 and `SPEC.md` section 3 summarise them.
- The `project-rules` starter skill no longer allows `__` for parts and asks for the reuse check.
- Depends on `@ai.all/ui` `^0.4.0-beta.1` (was `^0.2.0-beta.2`), so a project gets one ui, not a nested older copy.
- When a patch stops applying, `ds7 update` points to `CUSTOM-LAYER.md` and `--no-patches`.

## [2.8.0] — 2026-11-27

### Changed
- Tailwind CSS is optional. The reference Nuxt config no longer imports or loads it. Existing projects that use Tailwind keep working.
- Naming: the recommended profile uses short root names, dash modifiers (`.-sm`) and inner parts scoped under the root. BEM is no longer recommended; its naming is removed from the guidance.
- Templates (`component.vue`, `error.vue`) and docs (`SPEC.md`, `ALL.md`, `COMPONENT-ANATOMY.md`, `MODIFIER-SYSTEM.md`) use the short inner names (`.p-card .title`) instead of `__` elements.
- `02-design-system/CSS-CONVENTIONS.md`: the full CSS rules (names, nesting, modifiers and inheritance, custom properties, selectors, global styles, layers, context, container queries, checks), with their sources.
- Docs: Tailwind is named as optional wherever the stack is described (`README.md`, `SPEC.md`, `ALL.md`, `CRITICAL-CSS.md`).

### Fixed
- `01-architecture/MODIFIER-SYSTEM.md`: the heading had a stray command pasted into it.

## [2.7.0] — 2026-11-27

### Added
- DS7 installs `@ai.all/ui` as an npm dependency. For standard Nuxt 4 projects, `ds7 init` sets up the UI module, global styles and the `/ui` Brandbook, then syncs the AI-ALL pack.
- `ds7 update` runs the UI scaffold update and preserves customized styles, pages and components.

### Removed
- `templates/ui.vue`: the Brandbook now comes from `@ai.all/ui`.

## [2.6.0] — 2026-11-26

### Added
- `ds7 icons`: the favicon, Apple touch icon, web manifest icons (192, 512 and maskable), theme colour and Open Graph image on every page, and the error pages (`app/error.vue` for every status, `404.html` in the build). Templates `templates/error.vue` and `templates/site.webmanifest`; see `04-seo-ai-optimization/ICONS-AND-ERROR-PAGES.md`.

### Fixed
- `ds7 audit a11y`: content that is `inert` as well as `aria-hidden` (a hidden carousel slide) is not reported as focusable.
- `ds7 audit perf`: a metric fallback `@font-face` that downloads nothing (`src: local(Arial)`) does not need `font-display`.
- `ds7 audit seo`: a page whose canonical names another built page (a legal text kept in one language) is a declared copy and is not checked as an indexable page; `Article`, `BlogPosting` and the other kinds of `WebPage` count as the page node; the home page of another language (`/en`) needs no breadcrumbs; an internal tool that `robots.txt` leaves open is accepted when its pages carry `noindex`.
- Windows: when AI-ALL is not installed next to DS7, `ds7 init` and `ds7 update` start it through `npx` in a shell, because there `npx` is a `.cmd` file that Node does not start directly.
- Windows: paths in messages of `ds7 init`, `ds7 update` and `ds7 check` use forward slashes, as on the other systems.

## [2.5.0] — 2026-11-25

### Added
- `CONFIG.md`: every key of `ds7.config.json`, its default and how to switch it off. Each rule of DS7 can be configured or turned off; `ds7 doctor` lists the switches in use and warns about unknown keys.
- `ds7 css`: stylesheets the entry never imports and classes no template, script or locale names; as advice, selectors repeated in one context and identical declaration blocks. `ds7 css diff [REV] [FILE...]` proves a CSS refactor lost or gained no selector and property.
- `ds7 unused`: components, composables, data files and public assets nothing refers to. It understands Nuxt auto-imports, `Lazy` and unprefixed component names and responsive image variants.
- `ds7 console`: opens every generated page in Chromium at each width of `console.widths` and fails on hydration mismatches, exceptions, console errors and warnings, failed requests and HTTP errors. Known messages go into `console.allow`.
- `ds7 images optimize | strip | dupes`: compress each WebP once and record it (a picture that loses visible quality is listed), remove hidden metadata such as C2PA, EXIF and XMP without touching pixels, and find the same photo saved twice, also as a near copy.
- `ds7 pages`: the preset for a static site on GitHub Pages under a base path, an `asset()` helper and a deploy workflow; it never overwrites, and keeps a workflow that already deploys. `ds7 audit html` reports paths that leave the base (`--base` or `NUXT_APP_BASE_URL`).
- `ds7 adopt`: lists which local `tools/` and `scripts/` a ds7 command replaces; `--write` rewrites the npm scripts that only call such a tool.
- `ds7 skills link`: links the skills of `ds7/` into `.claude/skills` (copies them where links are not possible). New skills `project-rules`, `code-audit` and `search-quality`.
- `ds7 hooks`: installs a `commit-msg` hook that checks Conventional Commits.
- `ds7 patch FILE`: records a local edit of `ds7/FILE` as a patch in `ds7/local/patches/`; `ds7 update` applies the patches again after updating.
- `ds7/FILES`: the hashes of the files as shipped. `ds7 update` saves an edited file that no patch covers to `ds7/local/edited/` before replacing it, so local edits are never lost.
- `init` writes `ds7/local/README.md` and `ds7/local/RECURRING-RULES.md`; `init --yes` takes every default.
- `ds7 audit a11y`: the skip link is checked (`a11y.skipLink`), exceptions in the code follow `a11y.exceptionPolicy`, advice lines are printed apart from failures.
- `ds7 audit seo`: `seo.lastmod` for sites without `<lastmod>` in the sitemap.
- `ds7 check`: `check.gates` switches single gates off; `--json`, `--update-baseline` and `--no-baseline`, like the other commands.
- A reusable workflow for sites, `.github/workflows/site.yml` (`uses: ai-all/ds7/.github/workflows/site.yml@v2.5.0`), with inputs for the Node version, check, build, audits, GitHub Pages and `noindex`.
- Release workflow: GitHub release, npm publish with provenance (tag `next` for pre-releases) and the Homebrew formula update. CI runs on Windows too; Dependabot keeps the actions current.
- `postcss`, `sharp` and `playwright` are optional peer dependencies. A command that needs one prints the install line when it is missing, and fails only in CI.

### Changed
- Gate 3 of `ds7 check` (locale parity) reads TS and JS locales with a tokenizer: full key paths are compared, words in strings and comments are never taken for keys, a key written twice is reported, and locales split into folders (`es/home.json`) are read. With one locale it says there is nothing to compare yet.
- `ds7 guard`: `is-` state classes follow `guard.stateClasses` (`"warn"` by default, as advice; `"deny"`; `"allow"`). Modifier words, allowed classes, upper layers (by default the folders next to `components/ui/`), the page folder and the 40-line page style limit are all settings.
- `ALL.md` and `SPEC.md`: state is written as a dash modifier (`.menu.-open`); commits follow Conventional Commits.
- `init` does not add `ds7.yml` when another workflow already runs `ds7 check`.
- `ds7 doctor`: runs the project's own `graph:check` script when there is one (`graph.check`), warns when `ds7/` is a git clone of the standard or hidden by `.gitignore`, and shows which optional packages are installed.
- `ds7 audit perf`: disabled and print stylesheets no longer count as blocking.
- `ds7 docs`: paths ignored by git are skipped (`docs.skipIgnored`).
- Internal routes (`seo.internal`) cover the route, everything under it and its copy in each locale (`/en/owner`).
- Shared code of the commands moved to `bin/lib/cli.mjs`; the image command moved to `bin/cmd/images.mjs`.

### Fixed
- `ds7 layout` and Gate 5 never list `node_modules/`, `.output/` and other dependency or build folders, also in a new repository whose `.gitignore` does not name them yet.
- Gate 3 no longer misses a key that is absent in one locale but has the same name elsewhere.
- `ds7 audit a11y` finds `postcss` installed in the project, not only next to DS7.

### Compatibility
- Run `npx @ai.all/ds7 update`. If you edited files under `ds7/`, run `npx @ai.all/ds7 patch FILE` for each before updating, or find them afterwards in `ds7/local/edited/`.
- Gate 3 now compares full key paths and may report keys the old check missed. Add the missing keys, or record the findings with `ds7 check --update-baseline`.
- `is-` state classes are listed as advice and do not fail. Set `"guard": { "stateClasses": "allow" }` to hide the advice; the default becomes `"deny"` in 3.0.
- Commands that need `postcss`, `sharp` or `playwright` ask to install them in the project (`npm i -D postcss`) instead of relying on a copy next to DS7.

## [2.4.0] — 2026-11-25

### Added
- `ds7 graph`: a generated code map, `docs/SITE-GRAPH.md` (routes, components, composables, data, styles, server), that resolves Nuxt auto-imports. Queries `--uses X`, `--of X`, `--css X` replace searching; `--check` fails when the map is stale. It also fills the placement table of `docs/ARCHITECTURE.md`.
- `ds7 layout` and Gate 5 of `ds7 check`: every file sits where the placement rules say (the defaults follow `SPEC.md` section 2), folder name prefixes, required documents, no import across a layer, no import cycle. The gate is on only when the project has a `ds7.config.json`, so existing projects keep passing.
- `ds7 docs`: what the documents name (npm scripts, paths, links, section numbers, skills) must exist; documents nothing refers to are reported.
- `ds7 audit [html|seo|a11y|perf]`: static audits over the build (`.output/public`). SEO: titles, descriptions, canonical, Open Graph, primary query per page, structured data, sitemap, robots, internal links, `hreflang`. Accessibility: the scriptable part of WCAG 2.2 A and AA, each finding with its success criterion, text contrast from the tokens when `postcss` is present. Performance: gzip budgets, LCP image rules, `srcset` and `sizes`, fonts, third-party origins.
- `ds7 lab [--axe]`: LCP, CLS and blocking in a real browser on a phone profile (needs Playwright). `ds7 psi <url>`: PageSpeed Insights scores and field data against the DS7 targets.
- `ds7 doctor`: reads the project and says where it stands with DS7 (standard version, settings file, required documents, package scripts, stale graph, baseline, build) and what to do next. Changes nothing; `--json`.
- `--json`, `--update-baseline` and `--no-baseline` for `layout`, `docs` and every `audit`: results as one JSON object for agents and CI, and a `ds7-baseline.json` of known findings so a project adopts a gate late and only new findings fail.
- `ds7 graph --budget N` (the most used files first within about N tokens) and `--stats` (size of the map next to the files it covers).
- `ds7 audit seo`: `seo.trailingSlash` for sites whose addresses end in a slash; the social image is checked for format, 1200 px width, a landscape ratio between 1.6:1 and 2.1:1 and 300 KB (`seo.socialImage`); `<lastmod>` in the sitemap must be a real past date; `llms.txt` is checked when present and required with `seo.llms`.
- `ds7.config.json` (optional): `layout`, `seo`, `a11y`, `perf` and `docs` settings of the commands.
- `init` creates `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/METRICS.md`, `ds7.config.json`, the starter skills `project-graph`, `add-language` and `seo-page` (registered in the root `ALL.md`), and a CI workflow `.github/workflows/ds7.yml`; it also generates `docs/SITE-GRAPH.md`.
- `04-seo-ai-optimization/SEO-CHECKLIST.md`: the page registry pattern, per-page requirements, WCAG 2.2 and speed gates, local SEO plan. Routed to agents as the `ds7.seo` directive; `08-token-optimization/TOKEN-STRATEGY.md` as `ds7.tokens`.
- `package.json` scripts `graph`, `graph:check`, `layout`, `docs:check` and `audit`.
- `03-performance-web-vitals/DELIVERY-AND-CACHING.md`: pre-compressed build, cache headers per kind of file, web server configurations, a failed build never deploys, and opt-in recipes (pages without JavaScript, speculation rules with `prefetch` only). Routed to agents as the `ds7.delivery` directive; summarised in `ALL.md` section 5.1.
- `templates/nginx.conf` (used by the Dockerfile) and `templates/Caddyfile`: pre-compressed files, the site's `404.html` with status 404, cache headers and the baseline security headers. Both were run against a generated site (nginx 1.24, Caddy 2.6, the version in Debian and Ubuntu packages) and return the same status and headers for pages, `/about` without a slash, unknown routes, hashed build files, images and other files.
- `ds7 audit perf` prints advice that does not fail in this version: compressible files without a `.br` or `.gz` variant, and a build without `404.html`. In `--json` the advice is in `notes`.
- `CONTRIBUTING.md`, "Safe changes": templates reach new projects only, new checks go from advice to failing rule over releases, anything that can move the layout is opt-in and checked against `/ui`, framework defaults are written out, fallbacks never hide a failure.
- `HYDRATION-STRATEGY.md`: native delayed hydration (`hydrate-on-idle`, `hydrate-on-visible`, `hydrate-on-interaction`) and facades for third-party embeds.
- Atomic deploy and rollback with a symbolic link for servers without Docker (`10-operations/DEPLOYMENT.md`, section 5).
- `npm run verify` runs what CI runs (format check, every test, `npm pack --dry-run`); `prepublishOnly` now runs the format check as well. `CONTRIBUTING.md` lists the CI matrix and the Node 18 API limit; `docs/RELEASE.md` adds a test run on Node 18.
- `test/standard.test.mjs`: the standard checks itself, so mistakes found once cannot come back: every `ds7` command named in the documents exists, removed names (`i18n-check`, `inlineSSRStyles`) do not return, the version matches across `package.json`, `package-lock.json`, `ALL.md`, `SPEC.md` and the CHANGELOG, code stays within Node 18 APIs, and every routed document is shipped. The integration test also runs `docs`, `graph --check` and `doctor` on a fresh install.
- `ds7/local/` is documented as the place for longer project documents for agents; `update` never writes it (`README.md`, `ALL.md`).
- Tests: one file per command, one behaviour per test, a fresh folder per test (238 tests, no network or browser needed); `npm run test:one` runs a single file.

### Changed
- CI workflows (this repository and the `init` template) use `actions/checkout@v6` and `actions/setup-node@v6`, which run on Node 24; `@v4` printed the Node 20 deprecation warning. Self-hosted runners need version 2.327.1 or later.
- `ALL.md` section 1: the chat language is the language the owner writes in, detected from the first message and kept by every agent and sub-agent; code, comments and docs stay in English, one language per file; a multi-language site is finished in one language first, then extended one language at a time (`05-internationalization/I18N-ARCHITECTURE.md`, section 2b).
- `ALL.md` section 15 and `08-token-optimization/TOKEN-STRATEGY.md`: the code map is generated, not hand-written; parallel work is limited.
- `04-seo-ai-optimization/STRUCTURED-DATA.md`: FAQ markup no longer earns a rich result in Google Search (ended in 2026); the sample stays for other consumers.
- `ALL.md` section 16 checklist: every file in its place and the graph current.
- `templates/BRAND.md`: the dev-server port example no longer names a project.
- `templates/nuxt.config.ts`: `nitro.compressPublicAssets` (Brotli and gzip) and `nitro.prerender.failOnError: true`.

### Fixed
- `templates/nuxt.config.ts` and `CRITICAL-CSS.md` used `experimental.inlineSSRStyles`, a name Nuxt 4 no longer reads; the setting was silently ignored. They now use `features.inlineStyles` with the Nuxt 4 default written out, so the generated pages do not change. Inlining global CSS is documented as an opt-in, checked against the `/ui` references.
- `templates/Dockerfile` fell back to `npm run build` when `npm run generate` failed and shipped an image without pages. It now accepts only `generate`, checks that `index.html` exists, and serves the build with `nginx.conf` (before: the stock nginx 404 page, no compression, no headers).
- `HYDRATION-STRATEGY.md`: a stray `}` in the idle-widget example, and the lazy-section example named after a page (`HomeProjectMap`) now follows the naming rule (`SectionsProjectMap`).
- `ds7 guard` rejected `is-` state classes other than `is-active` (for example `is-dark`, `is-new`), although `ALL.md`, `SPEC.md` and the naming rules allow every `is-` class. Every `is-` class now passes. The change only relaxes the gate.
- `ALL.md` and `07-testing/TESTING-STRATEGY.md` named `i18n-check --strict`, a command DS7 does not have; they now name `ds7 check --strict`.
- `test/doctor.test.mjs` used `fs.readdirSync` with `recursive`, which early Node 18 releases lack (`engines` is `>=18`).
- `07-testing/VALIDATORS-AND-GUARDS.md` now describes what each gate of `ds7 check` really detects and where it stops (fixed list of modifier words, first `<style>` block, colour properties in `components/ui/`, key names in TS locales), instead of promising more.
- `docs/RELEASE.md` forbade `ALL.project.md` in the tarball, which ships `templates/ALL.project.md`; it now means a file at the tarball root.
- WebP quality was 82 in `ASSETS-PIPELINE.md` and 72 elsewhere; `ds7 images` uses 72. The settings now have one home (`07-testing/VALIDATORS-AND-GUARDS.md`, section 3) and the other documents link to it.

### Compatibility
Minor release. `ds7 update` does not create `ds7.config.json`, so Gate 5 stays off for a project made by 2.3 until its owner adds the file. New commands are opt-in. The new `ds7 audit perf` advice does not fail. Existing projects adopt the delivery changes by hand: replace `experimental.inlineSSRStyles` with `features.inlineStyles` (no visual change with the default), add `compressPublicAssets`, run `nuxt generate` once with `failOnError: true` in a branch and fix what it reports, and copy the new `Dockerfile` if they use one.

## [2.3.0] — 2026-11-23

### Added
- `npx @ai.all/ds7 check`: comprehensive multi-gate health checker combining modifier/atomic guard, raw color token discipline, i18n locale key parity, and repository hygiene.
- Interactive Brand Intake questionnaire in CLI `init` prompting for brand name, dev server port, brand color, and locales to automatically personalize `docs/BRAND.md`.
- `package.json` scripts `check` (`ds7 check`) and `check:strict` (`ds7 check --strict`) automatically scaffolded on `init`.
- `Makefile` template configures `make check` to trigger `npx @ai.all/ds7 check --strict`.

### Changed
- Pre-finish checklist in `ds7/ALL.md` requires `npx @ai.all/ds7 check` verification.

## [2.2.0] — 2026-11-16

### Added
- `07-testing/VALIDATORS-AND-GUARDS.md`: documentation for zero-footprint CLI validators and automated quality gates.
- `03-performance-web-vitals/MEDIA-LIBRARY-DS5.md`: architecture specification for the isolated developer media library (DS5), zero-repo-bloat `.gitignore` policy, and `sharp` processing pipeline.
- `01-architecture/PROJECT-ONBOARDING.md`: fast 4-step onboarding guide and brand intake workflow.
- `templates/BRAND.md`: standardized project brand specification template.
- `templates/ui.vue`: clean starter brandbook sandbox page with neutral monochrome styling, token swatches, and atomic component previews.
- `templates/ALL.project.md`: concise project-specific instruction block for root `ALL.md`.
- `npx @ai.all/ds7 guard`: built-in zero-dependency validator enforcing modifier class naming (`.-modifier`), atomic-design layer boundaries, and page scoped CSS line budgets.
- `npx @ai.all/ds7 images`: built-in responsive WebP image generator and manifest updater (`--check` in CI).
- CLI `init` automatically scaffolds `docs/BRAND.md`, updates `.gitignore` for DS5 media, and configures `guard` scripts in `package.json`.

### Changed
- The pack routes agents to `ds7.validators`, `ds7.medialib`, and `ds7.onboarding`.
- Pre-finish checklist in `ds7/ALL.md` requires `npx @ai.all/ds7 guard` verification.

## [2.1.0] — 2026-11-14

### Added
- `09-security-errors/`: security headers, secrets, dependency rules, input, 404 and 500 pages, with checks.
- `07-testing/TESTING-STRATEGY.md` sections 8 and 9: visual regression of `/ui` and a fixed set of agent checks.
- `templates/visual.spec.ts`: Playwright visual regression template for the brandbook.
- `10-operations/`: real-user Web Vitals and error reporting, deployment and rollback, feature flags, content model, dependency policy and changesets.
- The pack routes agents to the security and operations documents (`ds7.security`, `ds7.operations`).
- `CONTRIBUTING.md`, `SECURITY.md` and a pull request template.
- `scripts/release-check.sh` and `.github/workflows/release.yml`: checks before a release; creates the GitHub Release for a tag.

### Changed
- Depends on `@ai.all/aiall` ^1.0.0. CI tests DS7 against the AI-ALL version in `package.json`, not against `main`.
- `package-lock.json` pins `@ai.all/aiall` 1.0.0.
- Versioning examples in `ALL.md` and `docs/RELEASE.md` match 2.x.
- Quick checks in `ALL.md` include security headers and the 404 page.
- The integration test is `test/integration.test.mjs`.
- Code is formatted with Prettier 3.6.2 using a shared `.prettierrc.json`; CI checks it.

### Compatibility
- Projects made with DS7 2.0.0 upgrade with `npx @ai.all/ds7 update`. Nothing is deleted, and your text in the root `ALL.md` is kept.
- Requires `@ai.all/aiall` 1.0.0, which is installed as a dependency.

## [2.0.0] — 2026-11-14

### Added
- DS7 is the `ds7` pack of AI-ALL. `init` and `update` enable and refresh it.
- Integration test against AI-ALL, `.editorconfig`, one shared `.gitignore`.
- Brand-first build order and English-only documents.

### Changed
- The root `ALL.md` belongs to AI-ALL. DS7 rules live in `ds7/ALL.md`.
- The CLI runs the pinned `@ai.all/aiall` 0.3.0.
- Performance figures are labelled as targets.

### Removed
- `ALL.project.md`. Project values go in the root `ALL.md`, below the packs block.
- `ff.md` and `ANDALUSIA.md`, kept in git history.

### Notes
- 1.1.0 was never published; its changes are part of 2.0.0. Upgrade steps: README, "Upgrading from DS7 1.x".

## [1.0.0] — 2026-11-10

### Added
- Initial standard: `ALL.md`, `SPEC.md`, `README.md`, folders `01` to `08`, templates, and the `ds7` CLI with `init`, `sync` and `update`.
