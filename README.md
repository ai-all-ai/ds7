<div align="center">
  <img src="https://raw.githubusercontent.com/ai-all-ai/ds7/main/brand/ai-all.svg" width="190" alt="AI.ALL" />
  <p><img src="https://raw.githubusercontent.com/ai-all-ai/ds7/main/brand/ds7.svg" width="56" alt="" /></p>
  <h1>DS7</h1>
  <p><strong>Web engineering standards, architecture guidance, and quality checks.</strong></p>
  <p>
    <a href="https://www.npmjs.com/package/@ai.all/ds7"><img src="https://img.shields.io/npm/v/@ai.all/ds7?label=npm" alt="npm version" /></a>
    <a href="https://img.shields.io/node/v/@ai.all/ds7"><img src="https://img.shields.io/node/v/@ai.all/ds7?label=Node.js" alt="Node.js version" /></a>
    <a href="https://github.com/ai-all-ai/ds7/actions/workflows/ci.yml"><img src="https://github.com/ai-all-ai/ds7/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license" /></a>
  </p>
</div>

```bash
npm install --save-dev @ai.all/ds7
npx ds7
```

DS7 is a framework-independent frontend standard: rules, templates and checks for web projects. Its installer sets up Nuxt 4 / Vue 3 projects; static HTML, vanilla JS, Astro and other stacks use the same rules and the checks that apply to them. It does not replace the build of your framework and does not prove legal compliance.

## Documentation map

| If you need to | Start with |
| --- | --- |
| Set up a project or choose a stack | [Quick start](#quick-start) · [Technology profiles](01-architecture/TECHNOLOGY-PROFILES.md) · [SPEC.md](SPEC.md) |
| See the current implemented status | [Project status](docs/PROJECT-STATUS.md) · [Roadmap](ROADMAP.md) |
| Decide which optional checks and functions the project needs | [Choose what you use](CONFIG.md#choose-what-you-use) |
| Apply CSS, tokens, and component rules | [CSS conventions](02-design-system/CSS-CONVENTIONS.md) · [Token specification](02-design-system/TOKENS-SPEC.md) · [Component anatomy](01-architecture/COMPONENT-ANATOMY.md) |
| Build and deliver production assets | [Asset pipeline](03-performance-web-vitals/ASSETS-PIPELINE.md) · [SVG optimization (S.C.A.L.E.)](03-performance-web-vitals/SVG-OPTIMIZATION.md) · [Delivery](03-performance-web-vitals/DELIVERY-AND-CACHING.md) |
| Optimize the static build with DS | [DS integration](03-performance-web-vitals/DS-INTEGRATION.md) · [Technology catalog](01-architecture/TECHNOLOGY-PROFILES.md#technology-catalog--revision-2026-12-09) |
| Review legal, privacy and licensing rules | [Compliance rules](11-compliance/COMPLIANCE-RULES.md) · [Compliance matrix](11-compliance/COMPLIANCE-MATRIX.md) · [New project closure checklist](11-compliance/COMPLIANCE-MATRIX.md#new-project-closure-checklist-proposal) (not legal advice) |
| Browse and process source media in development | [UI Source gallery](https://github.com/ai-all-ai/ui/blob/main/docs/GALLERY.md) |
| Check SEO, accessibility, and localization | [SEO checklist](04-seo-ai-optimization/SEO-CHECKLIST.md) · [Testing strategy](07-testing/TESTING-STRATEGY.md) · [Internationalization](05-internationalization/I18N-ARCHITECTURE.md) |
| Configure or upgrade DS7 | [Configuration](CONFIG.md) · [Upgrading](#upgrading) · [Changelog](CHANGELOG.md) |
| Route AI agents to the right rules | [ALL.md](ALL.md) |

## Install

<!-- install:begin -->
Requires Node.js 18 or newer. Run the commands in the root folder of your project.

**macOS** (Terminal):

```bash
brew install node                   # once, only if Node.js is missing
npm install --save-dev @ai.all/ds7
npx ds7
```

**Windows** (PowerShell):

```powershell
winget install OpenJS.NodeJS.LTS    # once, only if Node.js is missing; then open a new window
npm install --save-dev @ai.all/ds7
npx ds7
```

If PowerShell says that running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or type `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.

On macOS the `ds7` command is also available outside a project through Homebrew: `brew install ai-all-ai/tap/ds7`.
<!-- install:end -->

## Quick start

Run in the root folder of a Nuxt 4 / Vue 3 project:

```bash
npx ds7            # install the standard; --yes skips the questions
npx ds7 doctor     # where the project stands and what to do next
npx ds7 check      # the five quality gates
npm run dev        # the site on its own local address
```

Then write your project's own values in the root `ALL.md`, below the packs block, and the settings of the commands in `ds7.config.json` ([CONFIG.md](CONFIG.md)). AI agents start from the root `ALL.md`, which leads them to the installed DS7 rules and to yours.

- **Other stacks.** Skip `npx ds7`, choose a profile in [Technology profiles](01-architecture/TECHNOLOGY-PROFILES.md) and use the rules and checks that apply. The [Hello World starter](examples/hello-world/README.md) is a minimal static HTML example; the [static HTML example](examples/static-html/README.md) shows the fuller CSS contract without Vue or Nuxt.
- **What comes with it.** DS7 installs `@ai.all/aiall` (agent entrypoints), `@ai.all/ui` (components, styles and the development Brandbook at `/ui`) and `@ai.all/ds` (the build optimizer, off until you configure it).
- **Closed until the launch.** In a Nuxt project `npx ds7` adds the module `@ai.all/ds7/nuxt`: while the site has no address, no page can be indexed. Build with `NUXT_PUBLIC_SITE_URL=https://your-domain` and it writes `sitemap.xml` and `robots.txt` instead. Settings: [the Nuxt module](CONFIG.md#nuxt-the-nuxt-module-aiallds7nuxt).
- **Local address.** Every site gets `http://NAME.localhost:PORT`, with the name taken from the package and the first free port of 3010, 3020, 3030 and so on. Settings: [the local address](CONFIG.md#dev-the-local-address-ds7-dev).
- **Your own scripts.** `npx ds7 adopt` lists the scripts in `tools/` that a DS7 command replaces.

## Commands

**Set up and keep up to date**

| Command | What it does |
|---|---|
| `npx ds7` | Install the package-sourced AI.ALL pack, `docs/` templates, `ds7.config.json`, starter skills, npm scripts and a CI workflow (none when your CI already runs the checks). Existing project files are kept. |
| `npx ds7 update` | Refresh the pack metadata and source links to the installed package version; see [Upgrading](#upgrading). Legacy vendored projects keep their existing files until migrated. |
| `npx ds7 migrate` | Replace legacy vendored documentation with links to the installed package. Edited files are preserved under `ds7/local/legacy-standard/` for review. |
| `npx ds7 patch <file>` | Legacy mode only: record an edit of a vendored file as a patch that every update applies again. |
| `npx ds7 dev` | Nuxt dev server on the site's own address `http://<name>.localhost:<port>`, with a free port of 3010, 3020, ... kept in `ds7.config.json` (`dev`). `--dry-run` prints the command. |
| `npx ds7 sync` | Restore the agent entrypoints (`aiall sync`). |
| `npx ds7 doctor` | Where the project stands, what the settings switch off, which optional packages are installed, what to do next (`--json`, with backward-compatible metadata counts and recommendations). |
| `npx ds7 adopt` | Which local `tools/` scripts a ds7 command replaces (`--write` rewrites the npm scripts that only call them). |
| `npx ds7 skills link` | Link the skills of `.agents/skills` into `.claude/skills`. |
| `npx ds7 hooks` | Install the commit-msg hook that checks Conventional Commits and rejects attribution trailers. |
| `npx ds7 pages` | GitHub Pages under a base path: the `asset()` helper and a deploy workflow. |

**Check the source**

| Command | What it does |
|---|---|
| `npx ds7 check` | Gates 1 to 5: class names and layers, colours without a token and undefined tokens, locale and text keys, repository hygiene, file layout. `--strict` fails on a new issue, `--json`, `--update-baseline`. |
| `npx ds7 guard` | Gate 1 on its own, every finding listed. |
| `npx ds7 layout` | Files sit where the layout rules say and no import crosses a layer. |
| `npx ds7 graph` | The code map `docs/SITE-GRAPH.md`; ask it with `--uses X`, `--of /route`, `--css class`. |
| `npx ds7 docs` | What the documents mention (scripts, paths, links, skills) exists. |
| `npx ds7 css` | Dead classes and orphan stylesheets; repeated selectors, identical blocks, `!important` and colliding class names as advice. `css diff [rev]` proves a CSS refactor changed no rule. |
| `npx ds7 unused` | Components, exports, data files and public assets nothing refers to. |

**Build and optimize** (DS, included; needs Node.js 20.19 or newer)

| Command | What it does |
|---|---|
| `npx ds7 build` | Runs the generator from `ds.config.json`, then applies the DS options the project switched on; compression and the manifest are on by default. `--quick` is a compatibility alias with no separate build engine or different options. See [DS integration](03-performance-web-vitals/DS-INTEGRATION.md). |
| `npx ds7 ds` | The other DS commands: `init`, `doctor`, `generate`, `optimize`, `analyze`, `verify`, `preview`, `clean`. |

**Check the build** (after `npm run generate`)

| Command | What it does |
|---|---|
| `npx ds7 audit` | `html`, `seo`, `a11y`, `perf`, `legal`, `licenses`, `marketing`, `demo` over `.output/public`; name one to run one. `audit html --base /repo/` proves no path leaves a base path. Compliance audits check configured evidence only, not legal compliance. |
| `npx ds7 compare` | Pages, headings, texts, labels, links and pictures the last build had and this one does not; `--save` remembers a build before a large change. |
| `npx ds7 console` | Console errors, exceptions and failed requests of every page in a browser, controls past the edge of the screen, and opt-in browser consent flow (`--consent`). Needs Playwright. |
| `npx ds7 grid` | Parts of a block that start off the 12 column lines and headings that start before the content, as advice; `--url` for a running site. Needs Playwright. |
| `npx ds7 icons` | Favicon, Apple touch, web manifest and theme icons on every page, and the 404 and 500 error pages. |
| `npx ds7 lab` | LCP, CLS and blocking in a browser; `--axe` adds WCAG checks, reflow, keyboard hidden-focus and announced form-error checks. Needs Playwright. |
| `npx ds7 delivery [url]` | How the live site is served: Brotli or Zstandard, cache headers, 404. |
| `npx ds7 psi <url>` | PageSpeed Insights scores and field data of a live URL. |

**Images**

| Command | What it does |
|---|---|
| `npx ds7 images` | Responsive WebP variants of the large pictures and a file that gives every picture by name (`--check`). Needs sharp. |
| `npx ds7 svg` | Check or optimize SVG files with SVGO (`--write`, `--verify`, `--backup`, `--check`, `--widths 400,800`, `--profile balanced`). |
| `npx ds7 media` | Run SVG and raster asset pipelines together (`--check`, `--write`, `--verify`). |
| `npx ds7 pdf` | PDF files printed from pages of the build (`pdf.pages`), with their size and page count for the link; `--check` finds files older than the page. Writing needs Playwright. |
| `npx ds7 images optimize` | Re-encode each WebP once, recorded so it never runs twice (`--dry`, `--check`). Needs sharp. |
| `npx ds7 images strip` | Remove hidden metadata (EXIF, XMP, text chunks, comments) without touching pixels (`--check`). Creator, copyright and licence fields and C2PA provenance stay unless `--strip-rights` is passed. |
| `npx ds7 images dupes` | The same picture saved twice, also as a near copy. |

**Optional build steps** (none runs unless you call it)

| Command | What it does |
|---|---|
| `npx ds7 pwa` | Generate or check an opt-in service worker (`--write`, `--check`). With DS: build, `ds7 pwa --write`, then `ds7 ds optimize`. |
| `npx ds7 partytown` | Copy or check opt-in third-party script isolation (`--write`, `--check`). |

Every checking command accepts `--json`, and `--update-baseline` to accept the findings of today in `ds7-baseline.json`: they are shown as known, new ones still fail. Every check can be configured or switched off in `ds7.config.json`; see [CONFIG.md](CONFIG.md).

## Files

| File | Owner | `init` | `update` |
|---|---|---|---|
| `node_modules/@ai.all/ds7/**` | the installed package: all general DS7 documentation and templates | installed by npm | updated by npm |
| `ds7/aiall-pack.json`, `ds7/SOURCE`, `ds7/VERSION` | the CLI: pack links and source metadata | writes | refreshes |
| `ds7/**` standard documents | legacy vendored projects only | not created in package mode | updated only in legacy mode; removed by explicit `migrate` |
| `ds7/local/**` | the project: notes, recurring rules, custom layer and migration archive | starter local docs | never overwritten |
| `docs/BRAND.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/METRICS.md` | the project | creates if missing | not changed |
| `docs/legal/*.md`, `docs/ASSETS.md` and the other compliance registers in `docs/` | the project: starter evidence documents, not legal texts | creates if missing | not changed |
| `docs/SITE-GRAPH.md` | generated by `ds7 graph` | creates if missing | not changed |
| `ds7.config.json` | settings of the commands; its presence turns on Gate 5 | creates if missing | not changed |
| `ds7-baseline.json` | accepted findings, written by `--update-baseline` | not created | not changed |
| `.github/workflows/ds7.yml` | CI: gates, graph, docs, build and audits | creates if missing and no workflow runs the checks | not changed |
| `.agents/skills/*/SKILL.md` | starter skills: `project-rules`, `project-graph`, `seo-page`, `search-quality`, `code-audit`, `add-language`, `svg` | creates if missing | not changed |
| `Makefile` | project automation | creates if missing | not changed |
| `ALL.md` (root) | AI.ALL; the text below the packs block is yours | created by AI.ALL | not changed by DS7 |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, ... | AI.ALL | created by AI.ALL | not changed by DS7 |

Package-mode updates never copy general DS7 documentation into the project. Legacy vendored files remain until `npx ds7 migrate` is run; edited copies are preserved in the local migration archive.

## CI

`init` writes `.github/workflows/ds7.yml`. A site can instead call the reusable workflow of this repository, which runs the checks, the build and the audits, and can deploy to GitHub Pages:

```yaml
jobs:
  site:
    uses: ai-all-ai/ds7/.github/workflows/site.yml@v2.22.1
    with:
      pages: true
    permissions:
      contents: read
      pages: write
      id-token: write
```

Inputs: `node-version` (default from `.nvmrc`), `check` (`check:strict`), `build` (`generate`), `audit` (`audit`, empty to skip), `pages` (`false`), `noindex` (`true`: the Pages copy is a preview closed to search engines).

## Graph navigation

When Graphify is installed, refresh project navigation after structural code or documentation changes:

```bash
graphify update .
graphify export wiki --graph graphify-out/graph.json --labels graphify-out/.graphify_labels.json --dir graphify-out/wiki
make graphify-check
```

Commit `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md` and `graphify-out/wiki/index.md`.
Leave `graphify-out/cache/`, `graphify-out/graph.html`, hidden build state and the remaining wiki articles out of Git. The graph is a review artifact, not a source of truth.

## Git

- Commit `ds7/` metadata and local additions, `docs/BRAND.md`, the lockfile, the root `ALL.md` and the agent entrypoints (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, ...). Do not commit the contents of `node_modules/`.
- `init` creates a `.gitignore` for Node.js, Nuxt, TypeScript, Vitest and Playwright output, local environment files and OS/editor temporary files. Lockfiles, source assets and shared editor settings remain trackable. Add only project-specific generated files below `# Project-specific rules`; DS7 adds its report, UI transaction and default gallery paths above that section. A rule such as `/ds[0-9]*/` must not hide the project's DS7 metadata (`ds7 doctor` warns).
- Never commit secrets. Keep them in a git-ignored `.env` or in the host's environment, and list only their names in `.env.example`. See `node_modules/@ai.all/ds7/09-security-errors/SECURITY-AND-ERRORS.md`.

## Upgrading

```bash
npm install --save-dev @ai.all/ds7@latest
npx ds7 update
npx ds7 doctor
npx ds7 check
npx aiall check
```

Read the notes of the new version in [CHANGELOG.md](CHANGELOG.md) first. A project with vendored DS7 documents runs `npx ds7 migrate` once; edited files are kept for review.

### Upgrading from DS7 1.x

DS7 1.x wrote `ALL.md` and `ALL.project.md` to the project root. Now the standard is the `ds7` pack of AI.ALL. `update` does not delete or rewrite your files, and it prints a warning for each one that needs a manual step:

1. Move the project values from `ALL.project.md` into the root `ALL.md`, below the packs block.
2. Delete `ALL.project.md`.
3. In the root `ALL.md`, remove the copied DS7 rules and keep the packs block.
4. Run `npx ds7 update`, then `npx aiall check`.

## Build order

1. **Foundations:** tokens in `theme.css`.
2. **Component contracts:** semantic structure, tokens, states and accessibility. Use `/ui` as a preview in the Nuxt/UI profile; other profiles can use their own fixtures.
3. **Reusable components,** composed from the foundations.
4. **Sections and pages,** composed from components.

Keep repeated design values in tokens and review reusable patterns in the preview available to the project.

## Examples and prior art

`06-business-conversion/` and the example values in `04-seo-ai-optimization/` describe a Spanish solar company. They show structure, not facts to reuse: replace contact details, legal names and prices with your own.

DS7 builds on:

- Atomic Design by Brad Frost: component levels.
- W3C Design Tokens Community Group: token file format.
- Style Dictionary: one token source, many platform outputs.
- Storybook and public design systems (GOV.UK, Material, Salesforce Lightning): foundations documented before components.

## AI.ALL ecosystem

<!-- ecosystem:begin -->
### Product boundaries

| Product | npm `latest` | GitHub release | Responsibility |
| --- | --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/aiall?label=latest)](https://www.npmjs.com/package/@ai.all/aiall) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/aiall?label=release)](https://github.com/ai-all-ai/aiall/releases) | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds7?label=latest)](https://www.npmjs.com/package/@ai.all/ds7) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds7?label=release)](https://github.com/ai-all-ai/ds7/releases) | Framework-independent web standards, architecture guidance, templates, and quality checks. |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ui?label=latest)](https://www.npmjs.com/package/@ai.all/ui) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ui?label=release)](https://github.com/ai-all-ai/ui/releases) | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. |
| [DS](https://github.com/ai-all-ai/ds) ([`@ai.all/ds`](https://www.npmjs.com/package/@ai.all/ds)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds?label=latest)](https://www.npmjs.com/package/@ai.all/ds) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds?label=release)](https://github.com/ai-all-ai/ds/releases) | Static build orchestration, safe HTML optimization, optional document-matched CSS inlining, compression and size reporting, as a CLI, a Node API and a Nuxt module. |

See [ecosystem boundaries, dependencies, compatibility and verified versions](docs/ECOSYSTEM.md).
<!-- ecosystem:end -->

## Release

Pushing a version tag publishes the package to npm. Steps and versioning: [docs/RELEASE.md](docs/RELEASE.md).

## Contributing and security

Contribution rules: [CONTRIBUTING.md](CONTRIBUTING.md). Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
