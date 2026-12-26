# DS static build optimizer (built in)

This page describes what DS7 adds around the build optimizer `@ai.all/ds`: how it is run, switched on and off, and what the DS7 commands and the CI template do with it. Its commands, settings and messages are described in its own documentation, listed at the end.

DS7 owns web standards and quality checks. The framework owns rendering, routes, bundling and content hashes. DS works on the generated output.

## Which DS runs

`@ai.all/ds` is a dependency of DS7, so a project that has DS7 has DS too. `ds7 build` is `ds build`, and `ds7 ds <command>` is any other DS command. If the project installs its own `@ai.all/ds`, for example a newer version, that one runs; otherwise the one shipped with DS7. `npx ds7 ds --version` prints which.

DS needs Node.js 20.19 or newer. The rest of DS7 runs on Node.js 18; there `ds7 build` stops with one line that names the required version.

## Switch it on and off

DS is off until the project has a `ds.config.json`:

```bash
npx ds7 ds init      # writes ds.config.json and a generate:optimized script
npx ds7 build        # runs the generator, then optimizes its output
```

With the file as written, a build adds only the `.gz` and `.br` files and a manifest. Every transform is a choice of the project: find your project type and what each option is good for in the DS beginner guide, and switch on one at a time. The IDs and required tests of the options are in the [technology catalog](../01-architecture/TECHNOLOGY-PROFILES.md#technology-catalog--revision-2026-12-09).

To switch DS off, delete `ds.config.json` and the `generate:optimized` script and go back to `npm run generate`.

## What DS7 does with ds.config.json

| Where | With the file | Without it |
| --- | --- | --- |
| `npx ds7` (init) and `ds7 update` | Add `generate:optimized: "ds7 build"` when the project has a `generate` script and no `generate:optimized` yet. An existing script is never overwritten. | Add nothing. |
| `ds7 doctor` | Shows the optimizer as on, or as blocked by an old Node.js. | Shows it as available and off. |
| `templates/workflows/ds7.yml` | The build step runs `ds7 build`; the audits then check the optimized output. | The build step runs `npm run generate`. |

`ds7 pwa` has its own place in the order of these steps: see `pwa` in [CONFIG.md](../CONFIG.md).

## Nuxt module (optional)

`templates/nuxt.config.ts` carries `@ai.all/ds/nuxt` commented out. It resolves without a separate install in npm's flat `node_modules`; with pnpm or another strict layout add `@ai.all/ds` to the project. What it sets is described in the DS integration guide.

## Where the rest is described

The same files are in `node_modules/@ai.all/ds/docs/`.

- [Beginner guide](https://github.com/ai-all-ai/ds/blob/main/docs/GUIDE.md): project types, what to switch on, messages and what to do about them.
- [Reference](https://github.com/ai-all-ai/ds/blob/main/docs/REFERENCE.md): commands, flags, modes, output.
- [Configuration](https://github.com/ai-all-ai/ds/blob/main/docs/CONFIG.md): every key of `ds.config.json`.
- [Critical CSS](https://github.com/ai-all-ai/ds/blob/main/docs/CRITICAL-CSS.md): when it helps and how to check it. The DS7 side is in [CRITICAL-CSS.md](CRITICAL-CSS.md).
- [Integration](https://github.com/ai-all-ai/ds/blob/main/docs/INTEGRATION.md): the Nuxt module, Astro and the Node API.
- [Test results](https://github.com/ai-all-ai/ds/blob/main/docs/TEST-RESULTS.md): check `RENDER-ASTRO-01`, `CSS-MANGLE-01`, `BUILD-ASSETS-01` and `DELIVERY-COMPRESS-01` there before you enable an advanced transform.
