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
npm install -D @ai.all/ds7
npx ds7 init
```

DS7 is a framework-independent frontend standard with rules, templates and checks. Its current initializer scaffolds Nuxt 4 / Vue 3 projects; the guidance can also be used with static HTML, vanilla JS, Astro and other stacks. Choose the CSS, rendering and build profiles in [Technology profiles](01-architecture/TECHNOLOGY-PROFILES.md). AI agents start from the root `ALL.md`, which routes them to the installed DS7 package and the project's own rules.

## Requirements

- Node.js 18 or newer.
- A project folder where you run the command, with `@ai.all/ds7` installed as a dependency. The package is the source of all general DS7 docs.
- For the current `npx ds7` scaffold and its Nuxt-specific gates, a Nuxt 4 / Vue 3 project following [SPEC.md](SPEC.md). Other stacks may adopt the standards and applicable checks without the Nuxt scaffold. Tailwind, UnoCSS, SCSS and other CSS tools are optional choices.

## Documentation map

| If you need to | Start with |
| --- | --- |
| Set up a project or choose a stack | [Quick start](#quick-start) · [Technology profiles](01-architecture/TECHNOLOGY-PROFILES.md) · [SPEC.md](SPEC.md) |
| Apply CSS, tokens, and component rules | [CSS conventions](02-design-system/CSS-CONVENTIONS.md) · [Token specification](02-design-system/TOKENS-SPEC.md) · [Component anatomy](01-architecture/COMPONENT-ANATOMY.md) |
| Build and deliver production assets | [Asset pipeline](03-performance-web-vitals/ASSETS-PIPELINE.md) · [Delivery](03-performance-web-vitals/DELIVERY-AND-CACHING.md) |
| Optimize the static build (built-in DS beta) | [DS integration](03-performance-web-vitals/DS-INTEGRATION.md) · [Technology catalog](01-architecture/TECHNOLOGY-PROFILES.md#technology-catalog--revision-2026-12-09) |
| Review legal, privacy and licensing findings | [Compliance matrix](11-compliance/COMPLIANCE-MATRIX.md) (stage 1: findings and proposals, not rules) · [New project closure checklist](11-compliance/COMPLIANCE-MATRIX.md#new-project-closure-checklist-proposal) (proposal checklist, not legal advice) |
| Browse and process source media in development | [UI Source gallery](https://github.com/ai-all-ai/ui/blob/main/docs/GALLERY.md) |
| Check SEO, accessibility, and localization | [SEO checklist](04-seo-ai-optimization/SEO-CHECKLIST.md) · [Testing strategy](07-testing/TESTING-STRATEGY.md) · [Internationalization](05-internationalization/I18N-ARCHITECTURE.md) |
| Configure or upgrade DS7 | [CONFIG.md](CONFIG.md) · [Release process](docs/RELEASE.md) · [CHANGELOG.md](CHANGELOG.md) |
| Route AI agents to the right rules | [ALL.md](ALL.md) |

## Related

- **npm:** [@ai.all/ds7](https://www.npmjs.com/package/@ai.all/ds7)
- **GitHub:** [ai-all-ai/ds7](https://github.com/ai-all-ai/ds7)
- **Delivered by:** [AI.ALL](https://github.com/ai-all-ai/aiall) (`@ai.all/aiall`) as the `ds7` pack. See [Packs](https://github.com/ai-all-ai/aiall#packs).

## AI.ALL ecosystem

<!-- ecosystem:begin -->
### Product boundaries

| Product | npm `latest` | npm `next` | GitHub release | Responsibility |
| --- | --- | --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/aiall?label=latest)](https://www.npmjs.com/package/@ai.all/aiall) | [![npm next](https://img.shields.io/npm/v/@ai.all/aiall/next?label=next)](https://www.npmjs.com/package/@ai.all/aiall?activeTab=versions) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/aiall?include_prereleases&label=release)](https://github.com/ai-all-ai/aiall/releases) | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds7?label=latest)](https://www.npmjs.com/package/@ai.all/ds7) | [![npm next](https://img.shields.io/npm/v/@ai.all/ds7/next?label=next)](https://www.npmjs.com/package/@ai.all/ds7?activeTab=versions) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds7?include_prereleases&label=release)](https://github.com/ai-all-ai/ds7/releases) | Framework-independent web standards, architecture guidance, templates, and quality checks. |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ui?label=latest)](https://www.npmjs.com/package/@ai.all/ui) | [![npm next](https://img.shields.io/npm/v/@ai.all/ui/next?label=next)](https://www.npmjs.com/package/@ai.all/ui?activeTab=versions) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ui?include_prereleases&label=release)](https://github.com/ai-all-ai/ui/releases) | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. |
| [DS](https://github.com/ai-all-ai/ds) ([`@ai.all/ds`](https://www.npmjs.com/package/@ai.all/ds)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds?label=latest)](https://www.npmjs.com/package/@ai.all/ds) | [![npm next](https://img.shields.io/npm/v/@ai.all/ds/next?label=next)](https://www.npmjs.com/package/@ai.all/ds?activeTab=versions) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds?include_prereleases&label=release)](https://github.com/ai-all-ai/ds/releases) | Static build orchestration, safe HTML optimization, optional document-matched CSS inlining, compression and size reporting, as a CLI, a Node API and a Nuxt module. |

See [ecosystem boundaries, dependencies, compatibility and verified versions](docs/ECOSYSTEM.md).
<!-- ecosystem:end -->

DS Native Contextual is a CSS method, not a package. The DS static build optimizer (beta) is built in: `ds7 build`; see [DS integration](03-performance-web-vitals/DS-INTEGRATION.md) and [ROADMAP.md](ROADMAP.md).

The [static HTML example](examples/static-html/README.md) demonstrates the same native CSS contract and independent calculator logic without Vue, Nuxt or DS Core.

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

```bash
npm i -D @ai.all/ds7
npx ds7            # install the standard; `npx ds7 --yes` skips the questions
npx ds7 doctor     # where the project stands and what to do next
npx ds7 check      # the five quality gates
```

Installing DS7 currently also installs `@ai.all/ui` and `@ai.all/aiall`. UI is required by the current Nuxt initializer, which scaffolds components, styles and the development Brandbook at `/ui`; AI.ALL supplies shared agent entrypoints and packs. These package dependencies do not prove that development tools are present in browser output. Other rendering profiles use their own setup and applicable DS7 checks.

Every site gets its own local address, `http://<name>.localhost:<port>`. The
name comes from the package (`velo.es` gives `velo.localhost`), so no hosts
file is needed. The port is the first free one of the series 3010, 3020,
3030, ...; 3000, 4000 and 4500 are never used. Init saves both in
`ds7.config.json` (`dev.port`, `dev.name`) and points a standard `npm run dev`
at `ds7 dev`, which keeps them from run to run and moves to the next free port
of the series when another program holds this one. Customized dev scripts are
kept.

Then write your project's own values in the root `ALL.md`, below the packs block, and the settings of the commands in `ds7.config.json` ([CONFIG.md](CONFIG.md)).

A project that already has its own scripts in `tools/` can see which ones a ds7 command replaces with `npx ds7 adopt`.

## Commands

**Set up and keep up to date**

| Command | What it does |
|---|---|
| `npx ds7` | Install the package-sourced AI.ALL pack, `docs/` templates, `ds7.config.json`, starter skills, npm scripts and a CI workflow (none when your CI already runs the checks). Existing project files are kept. |
| `npx ds7 update` | Refresh the pack metadata and source links to the installed package version. Update `@ai.all/ds7` with the package manager first. Legacy vendored projects keep their existing files until migrated. |
| `npx ds7 migrate` | Replace legacy vendored documentation with links to the installed package. Edited files are preserved under `ds7/local/legacy-standard/` for review. |
| `npx ds7 patch <file>` | Legacy mode only: record an edit of a vendored file as a patch that every update applies again. |
| `npx ds7 dev` | Nuxt dev server on the site's own address `http://<name>.localhost:<port>`, with a free port of 3010, 3020, ... kept in `ds7.config.json` (`dev`). `--dry-run` prints the command. |
| `npx ds7 sync` | Restore the agent entrypoints (`aiall sync`). |
| `npx ds7 doctor` | Where the project stands, what the settings switch off, which optional packages are installed, what to do next (`--json`). |
| `npx ds7 adopt` | Which local `tools/` scripts a ds7 command replaces (`--write` rewrites the npm scripts that only call them). |
| `npx ds7 skills link` | Link the skills of `.agents/skills` into `.claude/skills`. |
| `npx ds7 hooks` | Install the commit-msg hook that checks Conventional Commits and rejects attribution trailers. |
| `npx ds7 pages` | GitHub Pages under a base path: the `asset()` helper and a deploy workflow. |

**Check the source**

| Command | What it does |
|---|---|
| `npx ds7 check` | Gates 1 to 5: class names and layers, colour tokens, locale keys, repository hygiene, file layout. `--strict` fails on a new issue, `--json`, `--update-baseline`. |
| `npx ds7 guard` | Gate 1 on its own, every finding listed. |
| `npx ds7 layout` | Files sit where the layout rules say and no import crosses a layer. |
| `npx ds7 graph` | The code map `docs/SITE-GRAPH.md`; ask it with `--uses X`, `--of /route`, `--css class`. |
| `npx ds7 docs` | What the documents mention (scripts, paths, links, skills) exists. |
| `npx ds7 css` | Dead classes and orphan stylesheets; repeated selectors, identical blocks and `!important` as advice. `css diff [rev]` proves a CSS refactor changed no rule. |
| `npx ds7 unused` | Components, exports, data files and public assets nothing refers to. |

**Build and optimize** (built-in DS; Node.js 20.19+)

| Command | What it does |
|---|---|
| `npx ds7 build` | Runs the generator from `ds.config.json`, then applies the DS options the project switched on; compression and the manifest are on by default. See [DS integration](03-performance-web-vitals/DS-INTEGRATION.md). |
| `npx ds7 ds` | The other DS commands: `ds7 ds init`, `ds7 ds optimize`, `ds7 ds analyze`. |

**Check the build** (after `npm run generate`)

| Command | What it does |
|---|---|
| `npx ds7 audit` | `html`, `seo`, `a11y`, `perf` over `.output/public`; name one to run one. `audit html --base /repo/` proves no path leaves a base path. |
| `npx ds7 console` | Console errors, exceptions and failed requests of every page in a browser. Needs Playwright. |
| `npx ds7 icons` | Favicon, Apple touch, web manifest and theme icons on every page, and the 404 and 500 error pages. |
| `npx ds7 lab` | LCP, CLS and blocking in a browser; `--axe` for accessibility. Needs Playwright. |
| `npx ds7 psi <url>` | PageSpeed Insights scores and field data of a live URL. |

**Images**

| Command | What it does |
|---|---|
| `npx ds7 images` | Responsive WebP variants of the large pictures (`--check`). Needs sharp. |
| `npx ds7 images optimize` | Re-encode each WebP once, recorded so it never runs twice (`--dry`, `--check`). Needs sharp. |
| `npx ds7 images strip` | Remove hidden metadata (C2PA, EXIF, XMP, text chunks) without touching pixels (`--check`). |
| `npx ds7 images dupes` | The same picture saved twice, also as a near copy. |

Every checking command accepts `--json`, and `--update-baseline` to accept the findings of today in `ds7-baseline.json`: they are shown as known, new ones still fail. Every check can be configured or switched off in `ds7.config.json`; see [CONFIG.md](CONFIG.md).

## Files

| File | Owner | `init` | `update` |
|---|---|---|---|
| `node_modules/@ai.all/ds7/**` | the installed package: all general DS7 documentation and templates | installed by npm | updated by npm |
| `ds7/aiall-pack.json`, `ds7/SOURCE`, `ds7/VERSION` | the CLI: pack links and source metadata | writes | refreshes |
| `ds7/**` standard documents | legacy vendored projects only | not created in package mode | updated only in legacy mode; removed by explicit `migrate` |
| `ds7/local/**` | the project: notes, recurring rules, custom layer and migration archive | starter local docs | never overwritten |
| `docs/BRAND.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/METRICS.md` | the project | creates if missing | not changed |
| `docs/SITE-GRAPH.md` | generated by `ds7 graph` | creates if missing | not changed |
| `ds7.config.json` | settings of the commands; its presence turns on Gate 5 | creates if missing | not changed |
| `ds7-baseline.json` | accepted findings, written by `--update-baseline` | not created | not changed |
| `.github/workflows/ds7.yml` | CI: gates, graph, docs, build and audits | creates if missing and no workflow runs the checks | not changed |
| `.agents/skills/*/SKILL.md` | starter skills: `project-rules`, `project-graph`, `seo-page`, `search-quality`, `code-audit`, `add-language` | creates if missing | not changed |
| `Makefile` | project automation | creates if missing | not changed |
| `ALL.md` (root) | AI.ALL; the text below the packs block is yours | created by AI.ALL | not changed by DS7 |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, ... | AI.ALL | created by AI.ALL | not changed by DS7 |

Package-mode updates never copy general DS7 documentation into the project. Legacy vendored files remain until `npx ds7 migrate` is run; edited copies are preserved in the local migration archive.

## CI

`init` writes `.github/workflows/ds7.yml`. A site can instead call the reusable workflow of this repository, which runs the checks, the build and the audits, and can deploy to GitHub Pages:

```yaml
jobs:
  site:
    uses: ai-all-ai/ds7/.github/workflows/site.yml@v2.13.0
    with:
      pages: true
    permissions:
      contents: read
      pages: write
      id-token: write
```

Inputs: `node-version` (default from `.nvmrc`), `check` (`check:strict`), `build` (`generate`), `audit` (`audit`, empty to skip), `pages` (`false`), `noindex` (`true`: the Pages copy is a preview closed to search engines).

## Git

- Commit `ds7/` metadata and local additions, `docs/BRAND.md`, the lockfile, the root `ALL.md` and the agent entrypoints (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, ...). Do not commit the contents of `node_modules/`.
- A `.gitignore` rule such as `/ds[0-9]*/` must not hide the project's DS7 metadata (`ds7 doctor` warns). In development, the UI Nuxt module ignores its configured source-gallery folder (`/ds/` by default); DS7 adds temporary report and UI transaction paths during setup. Add project-specific rules for `node_modules/`, `.nuxt/`, `.output/`, `dist/`, logs, and `.env` files.
- Never commit secrets. Keep them in a git-ignored `.env` or in the host's environment, and list only their names in `.env.example`. See `node_modules/@ai.all/ds7/09-security-errors/SECURITY-AND-ERRORS.md`.

## Contributing and security

Contribution rules: [CONTRIBUTING.md](CONTRIBUTING.md). Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## Upgrading

Install the selected published DS7 version with the project's package manager, then run `npx ds7 update` and `npx ds7 doctor`. Review the version-specific migration notes in [CHANGELOG.md](CHANGELOG.md), run `npx ds7 check`, and then `npx @ai.all/aiall check`. Legacy vendored projects should use `npx ds7 migrate`; edited files are preserved for review.

Every setting and its off switch: [CONFIG.md](CONFIG.md). All changes: [CHANGELOG.md](CHANGELOG.md).

## Upgrading from DS7 1.x

DS7 1.x wrote `ALL.md` and `ALL.project.md` to the project root. From this version the standard is the `ds7` pack of AI-ALL. `update` does not delete or rewrite your files, and it prints a warning for each one that needs a manual step:

1. Move the project values from `ALL.project.md` into the root `ALL.md`, below the packs block.
2. Delete `ALL.project.md`.
3. In the root `ALL.md`, remove the copied DS7 rules and keep the packs block.
4. Run `npx @ai.all/ds7 update` and then `npx @ai.all/aiall check`.

## Build order

1. **Foundations:** tokens in `theme.css`.
2. **Component contracts:** semantic structure, tokens, states and accessibility. Use `/ui` as a preview in the Nuxt/UI profile; other profiles can use their own fixtures.
3. **Reusable components,** composed from the foundations.
4. **Sections and pages,** composed from components.

Keep repeated design values in tokens and review reusable patterns in the preview available to the project.

## Release

Versioning, release steps and rules: [docs/RELEASE.md](docs/RELEASE.md). The change history is in [CHANGELOG.md](CHANGELOG.md).

## Language

All documents are in English. The language rules for agents, the owner and the site are in `node_modules/@ai.all/ds7/ALL.md`, section 1.

## Note on examples

`06-business-conversion/` and the example values in `04-seo-ai-optimization/` describe a Spanish solar company. They show structure, not facts to reuse. Replace contact details, legal names and prices with your own.

## Prior art

- Atomic Design by Brad Frost: component levels.
- W3C Design Tokens Community Group: token file format.
- Style Dictionary: one token source, many platform outputs.
- Storybook and public design systems (GOV.UK, Material, Salesforce Lightning): foundations documented before components.

## License

MIT. See [LICENSE](LICENSE).
