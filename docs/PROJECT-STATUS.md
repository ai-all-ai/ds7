# Project status

This document summarizes the implemented state of DS7. It is a navigation file, not a
release promise and not a separate roadmap.

## Contents

- [Implemented](#implemented)
- [Verification](#verification)
- [Deferred candidates](#deferred-candidates)
- [Ownership](#ownership)
- [Next review](#next-review)

## Implemented

### Setup and lifecycle

- Package-sourced installation, update and migration.
- Agent entrypoints, starter skills, recurring rules and package metadata.
- Nuxt draft/sitemap/robots integration and a local address for development.

### Source checks

- Class, layer and state checks.
- Custom-property and raw-colour checks.
- i18n parity and text-key checks.
- Repository hygiene, layout and import-layer checks.
- Baselines and JSON reporting.

### Build and delivery

- `ds7 build` integration with `@ai.all/ds`.
- Compression, manifest, optimization and output verification.
- Images, SVG, PDF, PWA and Partytown commands.
- Delivery, 404, cache and base-path checks.

### Browser checks

- Console, off-screen controls and consent-flow checks.
- Lab reflow and hidden keyboard-focus checks.
- Form-error references and live-region advice.
- Axe, LCP, CLS and blocking checks.

### Compliance

- Legal, licence and marketing evidence audits.
- Pre-ticked consent and generic claim/urgency phrase checks.
- Subscription, data-rights and withdrawal evidence registers.
- AI/C2PA, security, children and cross-border evidence templates.

### Ecosystem automation

- Graphify graph, report and wiki index.
- Optional package scripts for update and check.
- Cross-repo Graphify merge for DS7, UI, AI.ALL and DS.
- npm README publication safeguards.

### Opt-in CSS extensions

- CSS-PURGE-01: implemented in DS through `optimization.cssPurge`; default off.
- CSS-TARGETS-01: implemented in DS through `optimization.cssTargets`; browser queries are required and default off.
- Both extensions keep the original output when transformed CSS is larger or unsafe to apply.

## Verification

Use the smallest relevant command while changing one area:

```bash
npm run format:check
node --test test/doctor.test.mjs
node --test test/compliance.test.mjs
node --test test/console.test.mjs
node --test test/seo.test.mjs
npm test
```

Verification is evidence of implemented behavior, not legal, accessibility or regulatory compliance.

## Deferred candidates

The following items are not scheduled by the current DS7 contract:

- A separate build quick engine: existing `ds7 build --quick` is an alias, not a second optimizer.
- Standalone DS Core subpath exports.
- Alternative build minifiers: Oxc/Terser remain proposed, not enabled.
- Multi-target build adapters: remain deferred.

See [ROADMAP.md](../ROADMAP.md) for the stop/go criteria.

## Ownership

- DS7: standards, templates and validation.
- DS: framework-independent static build optimization.
- UI: components, tokens, source gallery and consent/media patterns.
- AI.ALL: agent entrypoints and review/checklist routing.
- Project owner: legal text, jurisdiction decisions, real evidence and final release approval.

### Package move rule

Move logic between packages only for an ownership reason:

- Build transforms stay in DS.
- Component APIs, visual patterns and browser consent UI stay in UI.
- Agent directives and cross-project routing stay in AI.ALL.
- Standards, evidence schemas and validation commands stay in DS7.
- Jurisdiction-specific interpretation and final evidence approval stay with the project owner.

## Next review

Before a release, review:

1. `git status` and all uncommitted diffs.
2. Graphify counts and report changes.
3. Compliance evidence marked as required.
4. Browser consent settings and withdrawal selectors.
5. I18n key parity and fallback behavior.
6. Npm README and provenance workflow.
7. Final owner/legal/accessibility review.
