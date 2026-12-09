# Roadmap and ownership transition

DS7 owns web standards, templates, source checks and build-output validation. Ideas below are not promises or part of the current DS7 contract.

## DS engine beta

`@ai.all/ds` (`0.1.x` beta) handles configured static generation, safe post-generation HTML processing, opt-in document-matched CSS inlining, compression sidecars and output-size reports. It ships inside DS7 as a dependency and runs as `ds7 build` and `ds7 ds …`; the beta API is experimental. See [DS integration](03-performance-web-vitals/DS-INTEGRATION.md).

## Transitional DS7 behavior

- DS7's responsive-image generation remains available until UI provides equivalent capability and consumers have a tested migration.
- DS7 continues to own standards checks and validation; those responsibilities do not transfer to UI or DS.
- Do not remove, redirect or rename an existing DS7 command based only on this roadmap. Require feature parity, compatibility coverage and a release migration plan first.

Current projects keep their selected framework build. DS7 validates applicable source and output properties; it does not replace the framework's production compiler.

## Legal, privacy, ethics, accessibility and licensing

The stage 1 audit of these requirements, with coverage, gaps and the proposed plan, is in [11-compliance/COMPLIANCE-MATRIX.md](11-compliance/COMPLIANCE-MATRIX.md). Nothing in it is a rule until the owner approves it.
