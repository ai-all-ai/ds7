# Graph Report - ds7  (2026-12-27)

## Corpus Check
- 222 files · ~165,645 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: (none) 9, .css 4, .conf 3)

## Summary
- 1949 nodes · 3248 edges · 188 communities (160 shown, 28 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `06055894`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- images.mjs
- steps
- ds7.js
- seo.mjs
- cli.mjs
- Compliance rules: legal pages, privacy, consent, fair design and AI content
- ref_node_path
- steps
- ds7.config.json
- Implemented
- helpers.mjs
- README.md
- compare.mjs
- cmd/dev.mjs
- ref_node_assert
- graph.mjs
- partytown.mjs
- Legal, privacy, ethics, accessibility and licensing: audit matrix
- ALL.md — Agent Rules for DS7 Projects
- perf.mjs
- svg.mjs
- nuxt-module.test.mjs
- licenses.mjs
- cli
- ref_node_assert
- Design tokens
- CSS conventions (DS7)
- report.mjs
- package.json
- legal.mjs
- steps
- a11y.mjs
- with
- nuxt-module.test.mjs
- project.mjs
- ok
- source-facts.cjs
- Contributing to DS7
- 5. Locale edge cases
- cmdCheck
- Changelog
- delivery.mjs
- updates
- Technology profiles
- 2. Guard Validator: Class Names and Atomic Layers
- unused.mjs
- 1. The recommended profile
- peerDependencies
- Delivery and caching
- walk
- docs.mjs
- pwa.mjs
- graph-model.mjs
- new-project.mjs
- 2. Rules per level
- Testing strategy
- Deployment, preview, rollback and feature flags
- validateI18n
- test
- peerDependenciesMeta
- calculateEnergy
- SVG optimization and normalization (S.C.A.L.E.)
- Roadmap and ownership transition
- demo.mjs
- marketing.mjs
- nuxt-minimal/package.json
- jobs
- inputs
- devDependencies
- Project Onboarding & Brand Intake
- Added
- Token and context optimisation
- icons.mjs
- [2.5.0] — 2026-11-25
- steps
- 2. The approach
- Hydration strategy
- SEO, accessibility and speed: the working checklist
- Internationalisation: one hub
- Security and error pages
- pages
- scripts
- .prettierrc.json
- Brand specification
- Critical CSS and render-blocking
- AEO and GEO: writing for AI search engines
- Icons and error pages
- Content model
- Observability: real users and errors
- psi.mjs
- DS7 and the AI.ALL ecosystem
- ci.yml
- check
- images.test.mjs
- DS7 Technical Specification
- Custom layer of this project
- icons.test.mjs
- Assets pipeline: tight trim and responsive images
- [2.6.0] — 2026-11-26
- Structured data (Schema.org JSON-LD)
- Commercial models for energy projects (example)
- Contextual leads
- Electric vehicles and solar (example)
- Dependencies and change records
- consent.mjs
- on
- error.vue
- Security policy
- web
- Ethical design and claims register
- Privacy policy
- Project graph
- Project rules
- Search quality
- Modifier system and ancestry scoping
- Naming conventions
- Local search, E-E-A-T and behavioural signals
- [2.17.0] — 2026-12-20
- [2.0.0] — 2026-11-14
- guard: class names and layers (Gate 1)
- [2.9.0] — 2026-11-27
- useLocaleData
- permissions
- with
- @playwright/test
- AI-generated content register
- Architecture
- Accessibility statement
- Terms and conditions
- Refund and Withdrawal
- Marketing communications register
- Add a site language
- SEO page
- SVG optimization and normalization (S.C.A.L.E.)
- COMPLIANCE-RULES.md
- [2.18.0] — 2026-12-24
- [2.19.0] — 2026-12-25
- [2.1.0] — 2026-11-14
- [2.21.0] — 2026-12-26
- pull_request_template.md
- macos
- build
- check
- node-version
- noindex
- ./nuxt
- [2.14.0] — 2026-12-09
- component.vue
- Data subject rights and retention
- Code audit
- [2.10.0] — 2026-11-28
- [2.11.0] — 2026-12-02
- [2.12.0] — 2026-12-03
- [2.2.0] — 2026-11-16
- [2.15.0] — 2026-12-09
- [2.16.0] — 2026-12-10
- [2.3.0] — 2026-11-23
- [2.7.0] — 2026-11-27
- publishConfig
- repository
- release-check.sh
- Decisions
- Metrics
- OPERATIONS.md
- ensureProjectFiles
- docs/legal/COOKIE.md
- docs/legal/WITHDRAWAL.md
- schema.d.mts
- ACCESSIBILITY-BASELINE.md
- ASSETS.md
- CHILDREN.md
- COMPLIANCE-CLOSURE.md
- CROSS-BORDER.md
- templates/legal/COOKIE.md
- local/README.md
- RECURRING-RULES.md
- SECURITY-EVIDENCE.md
- SUBSCRIPTIONS.md
- THIRD-PARTY.md

## God Nodes (most connected - your core abstractions)
1. `cli()` - 60 edges
2. `put()` - 60 edges
3. `ds7.config.json` - 34 edges
4. `edit()` - 33 edges
5. `loadConfig()` - 31 edges
6. `walk()` - 28 edges
7. `Changelog` - 27 edges
8. `conclude()` - 23 edges
9. `read()` - 23 edges
10. `bare()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `2. Adding a language & Translation Workflow` --references--> `useLocaleData()`  [INFERRED]
  05-internationalization/I18N-ARCHITECTURE.md → nuxt/runtime/locale-data.mjs
- `Added` --references--> `packManifest()`  [INFERRED]
  CHANGELOG.md → bin/ds7.js
- `1.1 Actual split of responsibility (checked, differs from the brief)` --references--> `cmdAudit()`  [INFERRED]
  11-compliance/COMPLIANCE-MATRIX.md → bin/ds7.js
- `3. Vue binding and public contract` --references--> `calculateEnergy()`  [INFERRED]
  01-architecture/COMPONENT-ANATOMY.md → examples/static-html/calculate.mjs
- `Added` --references--> `freshTexts()`  [INFERRED]
  CHANGELOG.md → nuxt/module.mjs

## Import Cycles
- None detected.

## Communities (188 total, 28 thin omitted)

### Community 0 - "images.mjs"
Cohesion: 0.06
Nodes (70): names, rewrites, rows, write, actions, found, here, mark (+62 more)

### Community 1 - "steps"
Cohesion: 0.06
Nodes (41): concurrency, cancel-in-progress, group, GH_TOKEN, TAG, TOKEN, if, needs (+33 more)

### Community 2 - "ds7.js"
Cohesion: 0.06
Nodes (30): applyPatches(), AUDITS, C, DS7, DS7_DIRS, DS7_FILES, FILES_LIST, fs (+22 more)

### Community 3 - "seo.mjs"
Cohesion: 0.07
Nodes (37): alternates(), canonicalOf(), cfg, checkedImages, closedDraft(), decode(), descs, holds() (+29 more)

### Community 4 - "cli.mjs"
Cohesion: 0.09
Nodes (21): advice, all, ALLOWED, findings, OUT, playwright, findings, playwright (+13 more)

### Community 5 - "Compliance rules: legal pages, privacy, consent, fair design and AI content"
Cohesion: 0.06
Nodes (34): 0. Compliance profile, 1.1 Where they live, 1.2 Company details (legal notice), 1.3 Privacy policy, 1.4 Terms, withdrawal and refunds (online contracts with consumers), 1.5 Accessibility statement, 1. Legal pages (LEG-001 to LEG-004, NPC-01, NPC-02, NPC-08, NPC-09, NPC-15, NPC-17), 2.1 Storage register (+26 more)

### Community 6 - "ref_node_path"
Cohesion: 0.08
Nodes (22): args, bin, child, [major, minor], to, plan, templates, cli (+14 more)

### Community 7 - "steps"
Cohesion: 0.06
Nodes (30): concurrency, cancel-in-progress, group, NUXT_APP_BASE_URL, name, url, jobs, pages (+22 more)

### Community 8 - "ds7.config.json"
Cohesion: 0.07
Nodes (30): a11y (`ds7 audit a11y`), Build optimizer (`ds7 build`), check: the quality gates, Choose what you use, compare (`ds7 compare`), compliance (`ds7 audit legal`, `licenses`, `marketing`), console (`ds7 console`), css (`ds7 css`) (+22 more)

### Community 9 - "Implemented"
Cohesion: 0.13
Nodes (15): Browser checks, Build and delivery, Compliance, Contents, Deferred candidates, Ecosystem automation, Implemented, Next review (+7 more)

### Community 10 - "helpers.mjs"
Cohesion: 0.12
Nodes (24): a11ySettings(), broken(), inMain(), run(), withCss(), compare(), configure(), withOld() (+16 more)

### Community 11 - "README.md"
Cohesion: 0.08
Nodes (18): Hello World, Static HTML profile fixture, AI.ALL ecosystem, Build order, CI, Contributing and security, Documentation map, Examples and prior art (+10 more)

### Community 12 - "compare.mjs"
Cohesion: 0.09
Nodes (24): alike(), allowed, clean(), facts(), FILE, findings, given, have (+16 more)

### Community 13 - "cmd/dev.mjs"
Cohesion: 0.11
Nodes (20): args, cfgFile, dry, nuxt, r, rest, devName(), devUrl() (+12 more)

### Community 14 - "ref_node_assert"
Cohesion: 0.24
Nodes (6): noBrowser, req, opts, has(), read(), pages

### Community 15 - "graph.mjs"
Cohesion: 0.13
Nodes (28): args, [BEGIN, END], by(), cfg, deps(), examples(), findNode(), g (+20 more)

### Community 16 - "partytown.mjs"
Cohesion: 0.22
Nodes (7): args, cfg, check, dir, findings, out, write

### Community 17 - "Legal, privacy, ethics, accessibility and licensing: audit matrix"
Cohesion: 0.08
Nodes (24): 10. Sources (checked 2026-12-09), 1.1 Actual split of responsibility (checked, differs from the brief), 1. Scope and what was read (archived Stage 1 baseline, 2026-12-09), 2. Legal basis: what binds, what is a standard, what is advice, 3. Method and coverage, 4.1 Legal, 4.2 Privacy, cookies and consent, 4.3 Ethical design and consumer fairness (+16 more)

### Community 18 - "ALL.md — Agent Rules for DS7 Projects"
Cohesion: 0.09
Nodes (23): 0.1 Route the task to its rules, 0.2 Build order: brand first, then components, 0.3 Packages and their roles, 0. Ground rules (apply to everything below), 10. Quality gates and metrics, 11. Git and releases, 12. Dependencies and environments, 13. Testing (+15 more)

### Community 19 - "perf.mjs"
Cohesion: 0.09
Nodes (22): advice, allCss, cfg, cssDir, decode, doubled, downloads(), faces (+14 more)

### Community 20 - "svg.mjs"
Cohesion: 0.11
Nodes (21): built, cfg, check, dir, files, findings, isVariant(), mod (+13 more)

### Community 21 - "nuxt-module.test.mjs"
Cohesion: 0.26
Nodes (15): internalRoutes(), closePage(), noSlash(), pageFacts(), robotsTxt(), sitemapXml(), xml(), addComposables() (+7 more)

### Community 22 - "licenses.mjs"
Cohesion: 0.18
Nodes (8): cfg, findings, notes, argv, cfg, here, ROOT, allowed()

### Community 23 - "cli"
Cohesion: 0.12
Nodes (22): Tests, withTools(), advice(), check(), rawColour(), settings(), css(), styled() (+14 more)

### Community 24 - "ref_node_assert"
Cohesion: 0.18
Nodes (11): run(), [major, minor], site(), bare(), bin, put(), strip(), config() (+3 more)

### Community 25 - "Design tokens"
Cohesion: 0.09
Nodes (20): 1. Stable component IDs, 2. What the sandbox shows, 3. Update rule, 4. Brand-first workflow, 5. Variants of a look, 6. Component checklist, Brandbook and sandbox (`/ui`), 10. Shared control sizes (+12 more)

### Community 26 - "CSS conventions (DS7)"
Cohesion: 0.09
Nodes (21): 0. The rules at a glance, 10. Layout and responsive, 11. Global and scoped styles, 12. Existing projects, 13. Checks, 14. Example: one component, 1. Names, 2. Roots and boundaries (+13 more)

### Community 27 - "report.mjs"
Cohesion: 0.24
Nodes (13): args, audit(), diff(), norm(), postcss, read(), styleOf(), argv (+5 more)

### Community 28 - "package.json"
Cohesion: 0.10
Nodes (21): author, bin, ds7, bugs, url, dependencies, @ai.all/aiall@^1.4.1, @ai.all/ds@^1.0.1 (+13 more)

### Community 29 - "legal.mjs"
Cohesion: 0.20
Nodes (15): advice, auditConfiguredWords(), auditConsent(), auditEthicsClaims(), auditPages(), auditThirdParties(), auditUrgencyWords(), findings (+7 more)

### Community 30 - "steps"
Cohesion: 0.11
Nodes (18): runs-on, steps, timeout-minutes, jobs, checks, name, on, pull_request (+10 more)

### Community 31 - "a11y.mjs"
Cohesion: 0.09
Nodes (31): AUTOCOMPLETE, bad(), brief(), cfg, css, GENERIC, INPUT_SKIP, isInternal (+23 more)

### Community 32 - "with"
Cohesion: 0.20
Nodes (18): steps, DS7_TEST_BROWSER, steps, steps, steps, env, if, name (+10 more)

### Community 33 - "nuxt-module.test.mjs"
Cohesion: 0.31
Nodes (6): page(), tmp(), generate(), hooks(), page(), app()

### Community 34 - "project.mjs"
Cohesion: 0.18
Nodes (14): files, graph, imports, problems, rules, componentName(), esc(), glob() (+6 more)

### Community 35 - "ok"
Cohesion: 0.21
Nodes (14): copyOne(), enablePack(), ensureBrandSpec(), ensureCustomLayer(), ensureDevConfig(), ensureGitignore(), ensureMakefile(), ensureNuxtConfig() (+6 more)

### Community 36 - "source-facts.cjs"
Cohesion: 0.21
Nodes (14): ALSO, COLOR, fs, matcher(), MENTION, missingTextKeys(), path, rawColors() (+6 more)

### Community 37 - "Contributing to DS7"
Cohesion: 0.12
Nodes (15): Before you start, Code style, Commits and pull requests, Contributing to DS7, Development, Release, Rules, Safe changes (+7 more)

### Community 38 - "5. Locale edge cases"
Cohesion: 0.29
Nodes (7): 5. Locale edge cases, Dates, times and numbers, Metadata and legal pages, Missing translations, Plural rules, RTL and layout, URLs and hreflang

### Community 39 - "cmdCheck"
Cohesion: 0.21
Nodes (16): cmdCheck(), cmdGuard(), err(), info(), legacyWarnings(), packageDocsReady(), packageDocsVersion(), pascal() (+8 more)

### Community 40 - "Changelog"
Cohesion: 0.13
Nodes (14): [1.0.0] — 2026-11-10, [2.13.0] — 2026-12-03, [2.21.1] — 2026-12-27, [2.22.0] — 2026-12-27, [2.22.1] — 2026-12-27, [2.9.1] — 2026-11-28, Added, Added (+6 more)

### Community 41 - "delivery.mjs"
Cohesion: 0.09
Nodes (19): args, base, cfg, findings, get(), json, MODERN, passed (+11 more)

### Community 42 - "updates"
Cohesion: 0.13
Nodes (14): patterns, include, prefix, dependency-type, actions, dev, interval, updates (+6 more)

### Community 43 - "Technology profiles"
Cohesion: 0.14
Nodes (14): Build and evidence, Choose three axes, How to choose, Owned by UI and AI.ALL, Package ownership (AS-IS and TARGET), Rendering, build and delivery (owner: DS), Rendering guidance, Roadmap candidates (not rules) (+6 more)

### Community 44 - "2. Guard Validator: Class Names and Atomic Layers"
Cohesion: 0.14
Nodes (13): 1. Core Validation Commands, 2.1 Baked-in Modifier Class Names (Forbidden), 2.2 Atomic Layer Boundaries, 2.3 Page-Level CSS Line Budget, 2.4 Token Discipline: Raw Color Detection, 2.5 Internationalisation Parity, 2.6 Repository Hygiene & Zero Repo Bloat, 2. Guard Validator: Class Names and Atomic Layers (+5 more)

### Community 45 - "unused.mjs"
Cohesion: 0.18
Nodes (10): headingsOf(), add(), code, files, findings, ignore, ignored(), inSources() (+2 more)

### Community 46 - "1. The recommended profile"
Cohesion: 0.15
Nodes (12): 1. The recommended profile, 2. Tools: what DS7 takes from each, 3. Not in this release, Atomic Design (Brad Frost), Cascade layers (CSS Cascade Level 5) and WCAG 2.2, CSS sources and optional tools, CUBE CSS (Andy Bell), Design tokens and custom properties (W3C Design Tokens Community Group, CSS Custom Properties) (+4 more)

### Community 47 - "peerDependencies"
Cohesion: 0.15
Nodes (13): playwright@^1.66.1, postcss@^8.5.35, @qwik.dev/partytown@^1.0.6, svgo@^4.1.0, peerDependencies, playwright@>=1.40, postcss@>=8.4, @qwik.dev/partytown@>=1.0 (+5 more)

### Community 48 - "Delivery and caching"
Cohesion: 0.17
Nodes (11): 1. Pre-compressed files, 2. Cache headers, 3. The web server, 4. A build that fails stops the deploy, 5.1 Pages without JavaScript, 5.2 Faster next page: speculation rules, 5.3 Third-party embeds, 5. Opt-in recipes (+3 more)

### Community 49 - "walk"
Cohesion: 0.57
Nodes (6): classCollisions(), classesOf(), compounds(), names(), read(), stylesOf()

### Community 50 - "docs.mjs"
Cohesion: 0.21
Nodes (10): cfg, docFile(), exists(), files, headings, missing(), problems, roots (+2 more)

### Community 51 - "pwa.mjs"
Cohesion: 0.09
Nodes (20): add(), assetExists(), BASE, issues, ONLY, OUT, skip, check (+12 more)

### Community 52 - "graph-model.mjs"
Cohesion: 0.32
Nodes (11): blockOf(), buildGraph(), classesOf(), exportsOf(), kindOf(), resolveImport(), routeOf(), stripComments() (+3 more)

### Community 53 - "new-project.mjs"
Cohesion: 0.17
Nodes (6): { dependencies }, dir, extra, root, tarball, { version }

### Community 54 - "2. Rules per level"
Cohesion: 0.18
Nodes (11): 1. Levels, 2. Rules per level, 3. Embedding rule, 3. Migrating `is-*` state classes, 4. Brand first, Atomic Design and component levels, Atoms — `app/components/ui/`, Molecules — `app/components/ui/` (+3 more)

### Community 55 - "Testing strategy"
Cohesion: 0.18
Nodes (10): 1. Layers, fastest first, 2. Tools, 3. Commands, 4. Naming, 5. Test file shape, 6. Coverage expectations, 7. Token-efficient testing for agents, 8. Visual regression (+2 more)

### Community 56 - "Deployment, preview, rollback and feature flags"
Cohesion: 0.18
Nodes (10): 1. Environments, 2. Build and Containerization, 3. Release checklist, 4. After deploy, 5. Rollback, 6. Feature flags, 7. Checks, A server without Docker (+2 more)

### Community 57 - "validateI18n"
Cohesion: 0.22
Nodes (11): guardConfig(), localeKeysOfSource(), looksUntranslated(), phrasesOf(), readLocales(), sourceLocale(), untranslated(), userConfig() (+3 more)

### Community 58 - "test"
Cohesion: 0.18
Nodes (11): node, os, test, include, node, os, fail-fast, matrix (+3 more)

### Community 59 - "peerDependenciesMeta"
Cohesion: 0.18
Nodes (11): peerDependenciesMeta, playwright, postcss, @qwik.dev/partytown, sharp, svgo, optional, optional (+3 more)

### Community 60 - "calculateEnergy"
Cohesion: 0.27
Nodes (6): 1. Shape, 2. Rules, 3. Vue binding and public contract, Component anatomy and container queries, calculateEnergy(), initCalculator()

### Community 61 - "SVG optimization and normalization (S.C.A.L.E.)"
Cohesion: 0.20
Nodes (10): 1. Optimization methods, 2. Libraries and tools, 3. SVGO plugins, 4. Coordinate normalization, 5. Profiles, 6. Verification workflow, 7. Agent skills, 8. Limits (+2 more)

### Community 62 - "Roadmap and ownership transition"
Cohesion: 0.25
Nodes (8): Contents, CSS-PURGE-01, CSS-TARGETS-01, DS static build engine, Implemented CSS opt-in extensions, Legal, privacy, ethics, accessibility and licensing, Responsibilities, Roadmap and ownership transition

### Community 63 - "demo.mjs"
Cohesion: 0.27
Nodes (8): esc(), findings, inCode, isInternal, literal(), markers, OUT, settings

### Community 64 - "marketing.mjs"
Cohesion: 0.67
Nodes (5): auditCampaign(), auditMetadata(), bad(), empty(), findings

### Community 65 - "nuxt-minimal/package.json"
Cohesion: 0.22
Nodes (9): dependencies, nuxt@^4.2.2, name, private, scripts, audit, generate, type (+1 more)

### Community 66 - "jobs"
Cohesion: 0.20
Nodes (10): runs-on, timeout-minutes, jobs, browser-assets, new-project, nuxt-fixture, runs-on, timeout-minutes (+2 more)

### Community 67 - "inputs"
Cohesion: 0.20
Nodes (10): default, description, type, audit, pages, workflow_call, default, description (+2 more)

### Community 68 - "devDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, c8@^12.0.0, pixelmatch@^8.0.0, pngjs@^7.0.0, sharp@^0.35.6, sharp@>=0.33, c8, pixelmatch (+2 more)

### Community 69 - "Project Onboarding & Brand Intake"
Cohesion: 0.22
Nodes (8): 1. The 4-Step Onboarding Flow, 2. Brand Specification (`docs/BRAND.md`), 3. From a mockup to components, 4. How the work goes on a site, 5. Technology Independence, From a draft to a public site, Project Onboarding & Brand Intake, What it covers:

### Community 70 - "Added"
Cohesion: 0.42
Nodes (8): 3. Structured data rules, Added, nuxt: the Nuxt module (`@ai.all/ds7/nuxt`), mergeNodes(), nodesOf(), useSchema(), useSchemaGraph(), useSiteLink()

### Community 71 - "Token and context optimisation"
Cohesion: 0.22
Nodes (8): 1. Map before reading, 2. Project graph (generated), 3. Working rules, 4. File summaries, 5. Budget guide, 6. Parallel work, 7. Useful commands, Token and context optimisation

### Community 72 - "icons.mjs"
Cohesion: 0.24
Nodes (8): bad(), checkSize(), findings, headTags, OUT, pages, pngSize(), loadConfig()

### Community 73 - "[2.5.0] — 2026-11-25"
Cohesion: 0.22
Nodes (7): [2.5.0] — 2026-11-25, Added, Changed, Compatibility, Fixed, Commands, asset()

### Community 74 - "steps"
Cohesion: 0.31
Nodes (9): steps, NUXT_APP_BASE_URL, steps, env, id, if, name, run (+1 more)

### Community 75 - "2. The approach"
Cohesion: 0.25
Nodes (7): 1. The problem, 2. The approach, 3. Checklist, Fonts and zero layout shift, Step 1: preload one weight, Step 2: matched fallback, Step 3: `font-display: swap`

### Community 76 - "Hydration strategy"
Cohesion: 0.25
Nodes (7): 1. Principle, 2. Idle widgets, 3. Visibility, 4. Passive listeners, 5. Measuring, Hydration strategy, Third-party embeds: facades

### Community 77 - "SEO, accessibility and speed: the working checklist"
Cohesion: 0.25
Nodes (7): 1. One registry of pages, 2. What every indexable page has, 4. Accessibility (WCAG 2.2 A and AA), 5. Speed and Core Web Vitals, 6. Local SEO (for a business with a local audience), 7. Order of work and commands, SEO, accessibility and speed: the working checklist

### Community 78 - "Internationalisation: one hub"
Cohesion: 0.25
Nodes (7): 1. Principle, 2. Adding a language & Translation Workflow, 2b. Order of work: one language first, 3. Keys, 4. UI strings versus business data, Internationalisation: one hub, Phrase dictionaries

### Community 79 - "Security and error pages"
Cohesion: 0.25
Nodes (7): 1. Security headers, 2. Secrets, 3. Dependencies, 4. Input, 5. Error pages, 6. Checks, Security and error pages

### Community 80 - "pages"
Cohesion: 0.25
Nodes (8): name, url, pages, environment, if, needs, runs-on, timeout-minutes

### Community 81 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, format, format:check, prepublishOnly, test, test:coverage, test:one, verify

### Community 82 - ".prettierrc.json"
Cohesion: 0.25
Nodes (7): arrowParens, endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 83 - "Brand specification"
Cohesion: 0.25
Nodes (7): Brand identity, Brand specification, Color palette (semantic tokens), Scope and pages, Shape and grid, Tone of voice and editorial style, Typography

### Community 84 - "Critical CSS and render-blocking"
Cohesion: 0.14
Nodes (12): 1. Split, 2. Nuxt configuration, 3. DS for generated static output, 4. What to measure, 5. Budget, Critical CSS and render-blocking, DS static build optimizer (built in), Nuxt module (optional) (+4 more)

### Community 85 - "AEO and GEO: writing for AI search engines"
Cohesion: 0.29
Nodes (6): 1. What changed, 2. Direct answer block, 3. Tables for comparisons, 4. Sources, 5. Measurement, AEO and GEO: writing for AI search engines

### Community 86 - "Icons and error pages"
Cohesion: 0.29
Nodes (6): Icons and error pages, Limits, Settings, The error pages, The icon set, What `ds7 icons` checks

### Community 87 - "Content model"
Cohesion: 0.29
Nodes (6): 1. Schemas, 2. Editorial content, 3. Business data, 4. Who edits what, 5. Checks, Content model

### Community 88 - "Observability: real users and errors"
Cohesion: 0.29
Nodes (6): 1. Real-user Web Vitals (RUM), 2. Client errors, 3. Server and build logs, 4. Alerts, 5. Checks, Observability: real users and errors

### Community 89 - "psi.mjs"
Cohesion: 0.29
Nodes (5): args, failed, TARGET, url, weak

### Community 90 - "DS7 and the AI.ALL ecosystem"
Cohesion: 0.29
Nodes (6): Dependencies, DS7 and the AI.ALL ecosystem, DS7 ownership, Integration notes, Products, Versions

### Community 91 - "ci.yml"
Cohesion: 0.29
Nodes (6): concurrency, cancel-in-progress, group, name, permissions, contents

### Community 92 - "check"
Cohesion: 0.29
Nodes (6): runs-on, timeout-minutes, jobs, check, name, on

### Community 93 - "images.test.mjs"
Cohesion: 0.19
Nodes (9): crc(), images(), png(), pngChunk(), withXmpPng, addScript(), photo(), run() (+1 more)

### Community 94 - "DS7 Technical Specification"
Cohesion: 0.25
Nodes (8): 1. Stack, 2. Directory layout, 3. Class naming, 4. Targets, 5. Quality gates, 6. Versioning and release, DS7 Technical Specification, Performance budget guidance

### Community 95 - "Custom layer of this project"
Cohesion: 0.29
Nodes (6): 1. Rules that are stricter or more specific than DS7, 2. Settings of the packages, 3. `ds7.config.json`, 4. Local tools that stay, 5. After every update, Custom layer of this project

### Community 96 - "icons.test.mjs"
Cohesion: 0.43
Nodes (6): HEAD, headTags(), iconFiles(), icons(), iconSite(), png()

### Community 97 - "Assets pipeline: tight trim and responsive images"
Cohesion: 0.33
Nodes (6): 1. Tight trim, 2. Responsive images, 3. Loading priorities, 4. Asset script, 5. Licences and metadata, Assets pipeline: tight trim and responsive images

### Community 98 - "[2.6.0] — 2026-11-26"
Cohesion: 0.67
Nodes (3): [2.6.0] — 2026-11-26, Added, Fixed

### Community 99 - "Structured data (Schema.org JSON-LD)"
Cohesion: 0.33
Nodes (5): 1. One graph per site, 2. Products and offers, 3. FAQ, 4. Validation, Structured data (Schema.org JSON-LD)

### Community 100 - "Commercial models for energy projects (example)"
Cohesion: 0.33
Nodes (5): 1. Residential (B2C), 2. Business (B2B), 3. Community and public buildings (B2A), 4. Rules for any offer, Commercial models for energy projects (example)

### Community 101 - "Contextual leads"
Cohesion: 0.33
Nodes (5): 1. Contact link with context, 2. Summary document, 3. Offline queue, 4. Words on buttons and links, Contextual leads

### Community 102 - "Electric vehicles and solar (example)"
Cohesion: 0.33
Nodes (5): 1. Charging from surplus solar, 2. Show the benefit in terms people use, 3. Vehicle-to-home (V2H), 4. Subsidies, Electric vehicles and solar (example)

### Community 103 - "Dependencies and change records"
Cohesion: 0.33
Nodes (5): 1. Dependency policy, 2. Changesets, 3. Change record, 4. Checks, Dependencies and change records

### Community 104 - "consent.mjs"
Cohesion: 0.33
Nodes (5): accept, banner, choice, reject, withdraw

### Community 105 - "on"
Cohesion: 0.33
Nodes (6): on, pull_request, push, workflow_dispatch, branches, branches

### Community 106 - "error.vue"
Cohesion: 0.33
Nodes (3): props, sections, title

### Community 107 - "Security policy"
Cohesion: 0.33
Nodes (5): In scope, Out of scope, Reporting a vulnerability, Security policy, Supported versions

### Community 108 - "web"
Cohesion: 0.33
Nodes (5): services, web, build, ports, restart

### Community 109 - "Ethical design and claims register"
Cohesion: 0.33
Nodes (5): Environmental claims, Ethical design and claims register, Prices and subscriptions, Reviews and rankings, Urgency and scarcity

### Community 110 - "Privacy policy"
Cohesion: 0.33
Nodes (5): Controller and contact, Data collected and purposes, Data subject rights, Lawful basis and retention, Privacy policy

### Community 111 - "Project graph"
Cohesion: 0.33
Nodes (5): Fallback, Limits, Project graph, Steps, Verification

### Community 112 - "Project rules"
Cohesion: 0.33
Nodes (5): Build, Finish, Languages, Project rules, Start

### Community 113 - "Search quality"
Cohesion: 0.33
Nodes (5): 1. One registry, 2. Prove it on the build, 3. Measure, 4. Local search (owner), Search quality

### Community 114 - "Modifier system and ancestry scoping"
Cohesion: 0.40
Nodes (4): 1. Syntax, 2. Cascade from a modifier, 3. Context from a parent or an ancestor, Modifier system and ancestry scoping

### Community 115 - "Naming conventions"
Cohesion: 0.40
Nodes (4): 1. Examples, 2. Formula (guidance, not a rule), 3. Build-time minification, Naming conventions

### Community 116 - "Local search, E-E-A-T and behavioural signals"
Cohesion: 0.40
Nodes (4): 1. Local pack, 2. E-E-A-T, 3. Behavioural signals, Local search, E-E-A-T and behavioural signals

### Community 117 - "[2.17.0] — 2026-12-20"
Cohesion: 0.50
Nodes (4): [2.17.0] — 2026-12-20, Added, Changed, Fixed

### Community 118 - "[2.0.0] — 2026-11-14"
Cohesion: 0.40
Nodes (5): [2.0.0] — 2026-11-14, Added, Changed, Notes, Removed

### Community 120 - "[2.9.0] — 2026-11-27"
Cohesion: 0.40
Nodes (5): [2.9.0] — 2026-11-27, Added, Changed, Fixed, Removed

### Community 121 - "useLocaleData"
Cohesion: 0.50
Nodes (3): i18n: locales (Gate 3), compiled(), useLocaleData()

### Community 122 - "permissions"
Cohesion: 0.40
Nodes (5): permissions, permissions, contents, id-token, pages

### Community 123 - "with"
Cohesion: 0.40
Nodes (5): with, cache, node-version, node-version-file, path

### Community 124 - "@playwright/test"
Cohesion: 0.40
Nodes (4): @playwright/test@^1.66.1, @playwright/test, patterns, viewports

### Community 125 - "AI-generated content register"
Cohesion: 0.40
Nodes (4): AI-generated content register, C2PA provenance, Public-interest text and chatbot disclosures, Visible AI disclosure

### Community 126 - "Architecture"
Cohesion: 0.40
Nodes (4): Architecture, Browser storage keys, Layers, Where files live

### Community 127 - "Accessibility statement"
Cohesion: 0.40
Nodes (4): Accessibility statement, Conformance status, Feedback, Known limitations

### Community 128 - "Terms and conditions"
Cohesion: 0.40
Nodes (4): Company and service, Price, payment and delivery, Terms and conditions, User obligations

### Community 129 - "Refund and Withdrawal"
Cohesion: 0.40
Nodes (4): Refund and Withdrawal, Refund terms, Withdrawal acknowledgement, Withdrawal process

### Community 130 - "Marketing communications register"
Cohesion: 0.40
Nodes (4): Marketing communications register, Retention, Separate consent, Unsubscribe

### Community 131 - "Add a site language"
Cohesion: 0.40
Nodes (4): Add a site language, Fallback, Steps, Verification

### Community 132 - "SEO page"
Cohesion: 0.40
Nodes (4): Fallback, SEO page, Steps, Verification

### Community 133 - "SVG optimization and normalization (S.C.A.L.E.)"
Cohesion: 0.40
Nodes (4): Fallback, Steps, SVG optimization and normalization (S.C.A.L.E.), Verification

### Community 134 - "COMPLIANCE-RULES.md"
Cohesion: 0.25
Nodes (4): Browser consent flow, Enable, Project responsibility, What it checks

### Community 135 - "[2.18.0] — 2026-12-24"
Cohesion: 0.50
Nodes (4): [2.18.0] — 2026-12-24, Added, Changed, Fixed

### Community 136 - "[2.19.0] — 2026-12-25"
Cohesion: 0.50
Nodes (4): [2.19.0] — 2026-12-25, Added, Changed, Fixed

### Community 137 - "[2.1.0] — 2026-11-14"
Cohesion: 0.50
Nodes (4): [2.1.0] — 2026-11-14, Added, Changed, Compatibility

### Community 138 - "[2.21.0] — 2026-12-26"
Cohesion: 0.50
Nodes (4): [2.21.0] — 2026-12-26, Changed, Compatibility, Fixed

### Community 139 - "pull_request_template.md"
Cohesion: 0.50
Nodes (3): How it was checked, What changed, Why

### Community 140 - "macos"
Cohesion: 0.50
Nodes (4): macos, if, runs-on, timeout-minutes

### Community 141 - "build"
Cohesion: 0.50
Nodes (4): default, description, type, build

### Community 142 - "check"
Cohesion: 0.50
Nodes (4): default, description, type, check

### Community 143 - "node-version"
Cohesion: 0.50
Nodes (4): node-version, default, description, type

### Community 144 - "noindex"
Cohesion: 0.50
Nodes (4): noindex, default, description, type

### Community 145 - "./nuxt"
Cohesion: 0.50
Nodes (4): exports, ./nuxt, import, types

### Community 146 - "[2.14.0] — 2026-12-09"
Cohesion: 0.67
Nodes (3): [2.14.0] — 2026-12-09, Added, Changed

### Community 147 - "component.vue"
Cohesion: 0.50
Nodes (3): classes, props, SpecItem

### Community 148 - "Data subject rights and retention"
Cohesion: 0.50
Nodes (3): Data subject rights and retention, Request channel, Verification and acknowledgement

### Community 149 - "Code audit"
Cohesion: 0.50
Nodes (3): Code audit, Order of work, Pitfalls

### Community 150 - "[2.10.0] — 2026-11-28"
Cohesion: 0.67
Nodes (3): [2.10.0] — 2026-11-28, Added, Changed

### Community 151 - "[2.11.0] — 2026-12-02"
Cohesion: 0.27
Nodes (6): [2.11.0] — 2026-12-02, [2.8.0] — 2026-11-27, Added, Changed, Changed, Fixed

### Community 152 - "[2.12.0] — 2026-12-03"
Cohesion: 0.67
Nodes (3): [2.12.0] — 2026-12-03, Added, Changed

### Community 153 - "[2.2.0] — 2026-11-16"
Cohesion: 0.67
Nodes (3): [2.2.0] — 2026-11-16, Added, Changed

### Community 154 - "[2.15.0] — 2026-12-09"
Cohesion: 0.67
Nodes (3): [2.15.0] — 2026-12-09, Added, Changed

### Community 155 - "[2.16.0] — 2026-12-10"
Cohesion: 0.67
Nodes (3): [2.16.0] — 2026-12-10, Added, Changed

### Community 156 - "[2.3.0] — 2026-11-23"
Cohesion: 0.67
Nodes (3): [2.3.0] — 2026-11-23, Added, Changed

### Community 157 - "[2.7.0] — 2026-11-27"
Cohesion: 0.67
Nodes (3): [2.7.0] — 2026-11-27, Added, Removed

### Community 160 - "publishConfig"
Cohesion: 0.67
Nodes (3): publishConfig, access, registry

### Community 161 - "repository"
Cohesion: 0.67
Nodes (3): repository, type, url

### Community 166 - "ensureProjectFiles"
Cohesion: 0.33
Nodes (6): cmdAudit(), ensureProjectFiles(), ownCiRunsDs7(), registerProjectDocs(), registerSkills(), runScript()

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ds7.config.json` connect `ds7.config.json` to `images.mjs`, `Added`, `COMPLIANCE-RULES.md`, `guard: class names and layers (Gate 1)`, `useLocaleData`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `images.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.061938061938061936 - nodes in this community are weakly interconnected._
- **Why does `images (`ds7 images`)` connect `images.mjs` to `ds7.config.json`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05807200929152149 - nodes in this community are weakly interconnected._
- **Why does `Changelog` connect `Changelog` to `[2.18.0] — 2026-12-24`, `[2.19.0] — 2026-12-25`, `[2.1.0] — 2026-11-14`, `[2.21.0] — 2026-12-26`, `graph.mjs`, `[2.14.0] — 2026-12-09`, `[2.10.0] — 2026-11-28`, `[2.11.0] — 2026-12-02`, `[2.12.0] — 2026-12-03`, `[2.2.0] — 2026-11-16`, `[2.15.0] — 2026-12-09`, `[2.16.0] — 2026-12-10`, `[2.3.0] — 2026-11-23`, `[2.7.0] — 2026-11-27`, `[2.5.0] — 2026-11-25`, `[2.6.0] — 2026-11-26`, `[2.17.0] — 2026-12-20`, `[2.0.0] — 2026-11-14`, `[2.9.0] — 2026-11-27`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `ds7.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06342780026990553 - nodes in this community are weakly interconnected._
- **Should `seo.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06923076923076923 - nodes in this community are weakly interconnected._