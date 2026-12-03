# DS7 and the AI.ALL ecosystem

<!-- Generated from src/ecosystem.json by scripts/sync-ecosystem.mjs. -->

**Live values:** npm and GitHub badges below<br>
**Canonical registry:** [AI.ALL ecosystem guide](https://github.com/ai-all-ai/aiall/blob/main/docs/ECOSYSTEM.md)

This summary describes current package boundaries. The AI.ALL guide is the single source for the full dependency matrix, version sources and coordinated release order.

## Products

| Product | npm `latest` | npm `next` | GitHub release | Responsibility |
| --- | --- | --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | ![npm latest](https://img.shields.io/npm/v/@ai.all/aiall?label=latest) | ![npm next](https://img.shields.io/npm/v/@ai.all/aiall/next?label=next) | ![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/aiall?include_prereleases&label=release) | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | ![npm latest](https://img.shields.io/npm/v/@ai.all/ds7?label=latest) | ![npm next](https://img.shields.io/npm/v/@ai.all/ds7/next?label=next) | ![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds7?include_prereleases&label=release) | Framework-independent web standards, architecture guidance, templates, and quality checks. |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | ![npm latest](https://img.shields.io/npm/v/@ai.all/ui?label=latest) | ![npm next](https://img.shields.io/npm/v/@ai.all/ui/next?label=next) | ![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ui?include_prereleases&label=release) | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. |
| [DS](https://github.com/ai-all-ai/ds) ([`@ai.all/ds`](https://www.npmjs.com/package/@ai.all/ds)) | ![npm latest](https://img.shields.io/npm/v/@ai.all/ds?label=latest) | ![npm next](https://img.shields.io/npm/v/@ai.all/ds/next?label=next) | ![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds?include_prereleases&label=release) | Static build orchestration, safe HTML optimization, optional document-matched CSS inlining, compression and size reporting, as a CLI, a Node API and a Nuxt module. |

The badges show live npm and GitHub values. DS7 2.12.0 is in preparation and appears here once it is on npm.

## DS7 ownership

- Owns engineering standards, source validation, QA guidance, and reference profiles.
- Its current initializer and reference project target Nuxt 4 and Vue 3.
- Validates build output; production post-processing belongs to the separate experimental DS package.

## Dependencies

- `@ai.all/aiall`: Required for shared agent entrypoints and pack synchronization.
- `@ai.all/ui`: Required by the current Nuxt initializer and its Brandbook scaffold; standards and checks remain usable independently.

## Integration notes

- AI.ALL works without DS7 or UI. Packs are opt-in and do not install other products by themselves.
- DS7 depends on UI because its current initializer creates a Nuxt application that consumes UI components, styles, and the Brandbook. Removing that dependency requires an explicit UI-free initializer profile and an integration migration.
- UI can be used without AI.ALL or DS7. Its AI.ALL pack is optional.
- DS7 currently provides responsive image generation as well as media validation. Moving generation to UI is a target, not a completed migration; keep the DS7 command until UI feature parity and consumer migration are verified.
- DS 0.1.0-beta.0 is a tested beta on npm `next`. DS7 and UI can consume it through its Node API or Nuxt module; its API remains experimental.

Refresh this summary from the canonical AI.ALL repository with `npm run ecosystem:sync -- --require-all`.