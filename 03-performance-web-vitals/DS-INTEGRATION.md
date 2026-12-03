# DS static build integration (beta)

DS7 owns web standards and quality checks. The separate `@ai.all/ds` package is an experimental build engine for static output; the frameworks still own rendering, route discovery, bundling and content hashes.

## Status

DS is an active package repository with a working `0.1.0-beta.0` implementation and a prepared prerelease. It is published to npm as `0.1.0-beta.0`; do not rely on a stable API yet.

## Local setup

Install the published beta, or a local DS checkout, as a development dependency. For the published beta:

```bash
npm install --save-dev @ai.all/ds@0.1.0-beta.0
npx ds init
```

For a local checkout, replace the example path with its actual location:

```bash
npm install --save-dev /path/to/ds-checkout
npx ds init
```

In the consuming Nuxt 4 project, register the module in the Nuxt configuration:

```ts
export default defineNuxtConfig({
  modules: ['@ai.all/ds/nuxt', '@nuxtjs/i18n'],
})
```

The optional module explicitly enables the active Vite JavaScript/CSS minifiers and Nitro gzip/Brotli output when those settings are unset. Existing explicit project choices are preserved. DS7 adds `generate:optimized: "ds build"` only when `@ai.all/ds` and an existing `generate` script are both present.

When DS7 detects both the DS package and an existing generator script, it adds a `generate:optimized` script that runs `ds build`. That command runs the configured generator and then processes its output directory. By default, DS uses the project's static generator and reads `.output/public`; another framework should set its generator command and output directory in the DS config file.

## Keep transforms opt-in

HTML minification and critical CSS are off by default. Critical CSS requires exact generated `.html` paths, and its document-matched result is not viewport-specific. The current mode preserves the full external stylesheet to avoid stale content hashes, so matched rules may be transferred twice. Enable one page group at a time; compare visuals, hydration, accessibility, CSP behavior and output sizes before widening the route list. See [Critical CSS](CRITICAL-CSS.md) and the [DS package guide](https://github.com/ai-all-ai/ds/blob/main/README.md).

DS does not post-process hashed JavaScript or CSS. This protects asset hashes, source maps and framework manifests. See the DS package README and critical-CSS guide in the package checkout for configuration details.
