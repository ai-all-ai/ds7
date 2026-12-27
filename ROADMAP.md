# Roadmap and ownership transition

DS7 owns web standards, templates, source checks and build-output validation. Ideas below are not promises or part of the current DS7 contract.

## DS static build engine

`@ai.all/ds` (`1.x`) handles configured static generation, safe post-generation HTML processing, opt-in document-matched CSS inlining, compression sidecars and output-size reports. It ships inside DS7 as a dependency and runs as `ds7 build` and `ds7 ds …`. See [DS integration](03-performance-web-vitals/DS-INTEGRATION.md).

## Responsibilities

- DS7 owns the processing of images and SVG files in `public/`, the standards checks and the validation. UI owns the source gallery, DS the build output.
- An existing DS7 command is not removed, redirected or renamed based on this roadmap alone. That needs feature parity, compatibility tests and a migration plan in a release.

Current projects keep their selected framework build. DS7 validates applicable source and output properties; it does not replace the framework's production compiler.

## Legal, privacy, ethics, accessibility and licensing

Stage 1 (audit and coverage) and Stage 2 (project and agent rules) are complete in [11-compliance/COMPLIANCE-MATRIX.md](11-compliance/COMPLIANCE-MATRIX.md) and [11-compliance/COMPLIANCE-RULES.md](11-compliance/COMPLIANCE-RULES.md). Stage 3 opt-in checks and UI building blocks are implemented across the ecosystem: `ds7 audit legal` (pre-ticked controls, configurable `claimWords`/`urgencyWords`, subscription transparency register), `ds7 audit licenses`, `ds7 audit marketing`, `ds7 audit seo` (`AggregateRating` source check), `ds7 audit a11y` (`aria-invalid` references), `ds7 lab --axe` (reflow, hidden keyboard-focus, live-region form errors), and `ds7 console --consent`. `@ai.all/ui` ships `UiConsent` (with withdrawal in 1.6.0), `UiWithdrawal`, `UiUnsubscribe`, `UiAiLabel`, `UiAgeGate`, `UiDataRequest`, and `<image>.rights.json` sidecar viewing in the source gallery; `@ai.all/aiall` ships the cross-project review/security checklists. Legal interpretation, keyboard/screen-reader review and non-EU jurisdiction review remain separate owner decisions.

## Candidate evaluation criteria

The proposed CSS items are not scheduled by this document. They move to implementation only
after a reproducible evaluation passes.

### CSS-PURGE-01

Evaluate unused-CSS removal only as an opt-in build stage.

Required evidence:

- a safelist for dynamic classes, CSS variables, transitions and third-party components;
- the existing `@ai.all/ui` component set in the test project;
- before/after computed-style and DOM fixtures;
- dynamic state and route coverage;
- output-size savings with the same content and tool versions.

Stop if the stage changes computed styles, drops a valid dynamic state or requires an unsafe
permanent suppression. A measured size saving without safety evidence is not a go decision.

### CSS-TARGETS-01

Evaluate Lightning CSS or an equivalent lowering stage against declared browser targets.

Required evidence:

- browser targets and source CSS features;
- before/after computed styles;
- nested CSS, `:has`, container queries, custom properties and modern selectors;
- output-size and build-time results;
- compatibility fixtures on the project's minimum supported browsers.

Stop if lowering changes modern CSS behavior, produces larger output in a representative fixture
or makes browser-target decisions implicit. The stage remains opt-in and owner-approved.
