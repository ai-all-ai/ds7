# Roadmap and ownership transition

DS7 owns web standards, templates, source checks and build-output validation. Ideas below are not promises or part of the current DS7 contract.

## DS static build engine

`@ai.all/ds` (`1.x`) handles configured static generation, safe post-generation HTML processing, opt-in document-matched CSS inlining, compression sidecars and output-size reports. It ships inside DS7 as a dependency and runs as `ds7 build` and `ds7 ds …`. See [DS integration](03-performance-web-vitals/DS-INTEGRATION.md).

## Transitional DS7 behavior

- DS7's responsive-image generation remains available until UI provides equivalent capability and consumers have a tested migration.
- DS7 continues to own standards checks and validation; those responsibilities do not transfer to UI or DS.
- Do not remove, redirect or rename an existing DS7 command based only on this roadmap. Require feature parity, compatibility coverage and a release migration plan first.

Current projects keep their selected framework build. DS7 validates applicable source and output properties; it does not replace the framework's production compiler.

## Legal, privacy, ethics, accessibility and licensing

Stage 1 (audit, coverage and planned checks) is in [11-compliance/COMPLIANCE-MATRIX.md](11-compliance/COMPLIANCE-MATRIX.md). Stage 2 (documentation rules for projects and agents) is in [11-compliance/COMPLIANCE-RULES.md](11-compliance/COMPLIANCE-RULES.md). Automated checks (stage 3) are planned and not yet implemented in the CLI.
