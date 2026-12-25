# Roadmap and ownership transition

DS7 owns web standards, templates, source checks and build-output validation. Ideas below are not promises or part of the current DS7 contract.

## DS static build engine

`@ai.all/ds` (`1.x`) handles configured static generation, safe post-generation HTML processing, opt-in document-matched CSS inlining, compression sidecars and output-size reports. It ships inside DS7 as a dependency and runs as `ds7 build` and `ds7 ds …`. See [DS integration](03-performance-web-vitals/DS-INTEGRATION.md).

## Responsibilities

- DS7 owns the processing of images and SVG files in `public/`, the standards checks and the validation. UI owns the source gallery, DS the build output.
- An existing DS7 command is not removed, redirected or renamed based on this roadmap alone. That needs feature parity, compatibility tests and a migration plan in a release.

Current projects keep their selected framework build. DS7 validates applicable source and output properties; it does not replace the framework's production compiler.

## Legal, privacy, ethics, accessibility and licensing

Stage 1 (audit and coverage) and Stage 2 (project and agent rules) are complete in [11-compliance/COMPLIANCE-MATRIX.md](11-compliance/COMPLIANCE-MATRIX.md) and [11-compliance/COMPLIANCE-RULES.md](11-compliance/COMPLIANCE-RULES.md). Stage 3 is in progress: `ds7 audit legal`, `ds7 audit licenses` and `ds7 audit marketing` implement opt-in evidence checks. The consent banner component belongs to `@ai.all/ui` and is planned there. Legal interpretation, browser consent-flow execution and non-EU jurisdiction review remain separate owner decisions.
