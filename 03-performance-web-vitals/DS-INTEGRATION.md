# DS static build optimizer (built in, beta)

For the Astro-first production adapter, Vue Islands requirements, CSS transformation profile and acceptance IDs, see [Technology Profiles](../01-architecture/TECHNOLOGY-PROFILES.md) and the verified results in the DS package's [`docs/TEST-RESULTS.md`](https://github.com/ai-all-ai/ds/blob/main/docs/TEST-RESULTS.md). `RENDER-ASTRO-01`, `CSS-MANGLE-01`, `BUILD-ASSETS-01` and `DELIVERY-COMPRESS-01` are normative requirements, not claims that the current beta implements every criterion. Check those results before enabling advanced transforms.

DS7 owns web standards and quality checks. The static build optimizer `@ai.all/ds` is a dependency of DS7, so a project that has DS7 has DS too: `ds7 build` and `ds7 ds …` run it without a second install. The framework still owns rendering, route discovery, bundling and content hashes; DS works on the generated output.

## Status

DS is a beta (prerelease versions). Its configuration and API may change between betas; DS7 declares a compatible range and moves it in its own releases.

Everything except gzip/Brotli files and the output manifest is opt-in: CSS/JS minification, HTML minification, critical CSS, class mangling, the build cache, size budgets and hosting profiles are off until the project switches them on. To choose, find your project type and DS mode in the DS [beginner guide](https://github.com/ai-all-ai/ds/blob/main/docs/GUIDE.md), then switch on one option at a time. Each option's ID, default, risk and test is in the [technology catalog](../01-architecture/TECHNOLOGY-PROFILES.md#technology-catalog--revision-2026-12-09).

## Requirements

- Node.js 20.19 or newer for the DS commands. The rest of DS7 still runs on Node.js 18; on older Node `ds7 build` stops with one line that names the required version.
- A static generator whose output lands in a folder inside the project, by default `npm run generate` writing `.output/public` (Nuxt).

## Quick start

```bash
npm i -D @ai.all/ds7       # DS comes with it
npx ds7 ds init            # writes ds.config.json, adds "generate:optimized": "ds7 build" when a generate script exists
npx ds7 build              # runs the generator, then optimizes its output and prints a size report
```

`npx ds7` (init) also adds `generate:optimized: "ds7 build"` to `package.json` when the project has a `generate` script and no `generate:optimized` yet. An existing script is never overwritten, so a project that already has `"ds build"` keeps it.

The commands are the same on macOS, Linux and Windows (PowerShell or cmd.exe); DS starts the generator without a shell, so no quoting differs between systems.

## Commands

| Command | What it does |
| --- | --- |
| `ds7 build [--config <file>]` | Runs `generator.command`, then optimizes `generator.outputDir`. Same as `ds7 ds build`. |
| `ds7 ds init` | Writes `ds.config.json` with the defaults; an existing file is kept. |
| `ds7 ds optimize [<dir>] [--dir <dir>] [--config <file>]` | Optimizes an already generated folder, for example after a CI build step. |
| `ds7 ds analyze [<dir>] [--dir <dir>] [--config <file>] [--json]` | Raw, gzip and Brotli sizes of the output without changing it. `--json` for CI. |
| `ds7 ds --version` | Version of the DS that runs. |

Every command exits with a non-zero code on an error, so it can stand in a CI step as is.

Which DS runs: if the project installs its own `@ai.all/ds` (for example a newer beta), that one; otherwise the one shipped with DS7.

## Configuration

`ds.config.json` in the project root:

```json
{
  "$schema": "https://raw.githubusercontent.com/ai-all-ai/ds/main/ds.config.schema.json",
  "schemaVersion": 1,
  "generator": {
    "command": ["npm", "run", "generate"],
    "outputDir": ".output/public"
  },
  "optimization": {
    "html": { "minify": false },
    "criticalCss": { "enabled": false, "routes": [], "allowRules": [], "preload": "body" },
    "compression": { "gzip": true, "brotli": true }
  }
}
```

| Key | Default | Meaning |
| --- | --- | --- |
| `generator.command` | `["npm", "run", "generate"]` | Executable and arguments `ds7 build` runs. Never passed through a shell. |
| `generator.outputDir` | `.output/public` | Generated site, inside the project. |
| `optimization.html.minify` | `false` | Conservative HTML minification: comments (hydration markers) and inline scripts and styles stay. |
| `optimization.criticalCss.enabled` | `false` | Inline the CSS rules that match each listed page. |
| `optimization.criticalCss.routes` | `[]` | Exact `.html` paths relative to `outputDir`, such as `index.html`, `es/index.html`. |
| `optimization.criticalCss.allowRules` | `[]` | Selectors to keep although the prerendered markup lacks them (states set by JavaScript). |
| `optimization.criticalCss.preload` | `"body"` | How the rest of the CSS loads; `false` keeps the original blocking links. |
| `optimization.compression.gzip` / `.brotli` | `true` | `.gz` and `.br` next to every compressible file, for servers that serve precompressed files. |

Every key is validated before a file is written; an unknown key stops the command, so a typo cannot pass silently. The full reference is the DS [configuration guide](https://github.com/ai-all-ai/ds/blob/main/docs/CONFIG.md).

Other frameworks set their own generator, for example Astro:

```json
{ "schemaVersion": 1, "generator": { "command": ["npx", "astro", "build"], "outputDir": "dist" } }
```

## Nuxt module (optional)

For Nuxt 4 the module turns on the Vite JavaScript and CSS minifiers and Nitro gzip and Brotli output when the project has not set them; explicit project settings are kept. Because DS is a dependency of DS7, it resolves without a separate install in npm's flat `node_modules`; with pnpm or a strict layout add `@ai.all/ds` to the project.

```ts
export default defineNuxtConfig({
  modules: ['@ai.all/ds/nuxt'],
})
```

## CI

```yaml
- uses: actions/setup-node@v7
  with: { node-version: 22 }
- run: npm ci
- run: npx ds7 build
- run: npx ds7 audit        # static checks run on the optimized output
- run: npx ds7 ds analyze --json > ds-size.json
```

## Turning transforms on safely

Critical CSS requires exact generated `.html` paths, and its result is matched against the document, not a browser viewport. The full external stylesheet stays (hashed assets are not rewritten), so matched rules may be transferred twice. Enable one page group at a time and compare visuals, hydration, accessibility, CSP behavior and total bytes before widening the route list. See [Critical CSS](CRITICAL-CSS.md).

By default DS leaves JavaScript and CSS files untouched, which protects asset hashes, source maps and framework manifests. `minifyCss` and `minifyJs` are opt-in, keep names and skip files with a source map; leave them off if anything checks file integrity, and when your generator already minifies.

## Common errors

| Message | Fix |
| --- | --- |
| `ds7 build needs Node.js 20.19 or newer` | Use Node.js 20.19+, 22 or 24 for the build step. |
| `Configuration not found … Run "ds7 ds init" first.` | Run `npx ds7 ds init`, or pass `--config <file>`. |
| `Generator failed with exit code N.` | The framework build failed; its own output above says why. |
| `Critical CSS route does not exist in the output: …` | Fix the path in `criticalCss.routes`; it is relative to `outputDir` and ends in `.html`. |
| `The output directory must be a child of the project directory.` | Point `generator.outputDir` (or `--dir`) at a folder inside the project. |
