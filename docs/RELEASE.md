# Release process

> **How it fits with AI.ALL.** [AI.ALL](https://github.com/ai-all-ai/aiall) (`@ai.all/aiall`) creates the agent entrypoints and routing file, and keeps them in sync. This document is delivered as the `ds7` pack. AI.ALL works without DS7; for web projects, install both.


DS7 is published to npm as `@ai.all/ds7` and tagged on GitHub as `vX.Y.Z`. Releases are final stable versions only and publish to npm `latest`; prerelease tags are rejected. Publishing is done by the maintainer.

## Versioning

- **Patch** (2.12.x): fixes and wording. The CLI copies the same files.
- **Minor** (2.x.0): new rules, docs or templates. Existing projects keep working.
- **Major** (x.0.0): renamed component IDs, removed rules, changed file layout, changed CLI behaviour.

## Release order

For a coordinated ecosystem release, release AI.ALL first, then UI when the DS7 UI range or Nuxt integration changes, then DS7. DS7 must depend only on AI.ALL and UI versions already published to npm. Its compatibility tests use the package artifacts specified by the release matrix; a passing test against an unpublished checkout is not proof that the published ranges resolve.

## Steps

1. Move the `Unreleased` section of `CHANGELOG.md` to the new version, with the date.
2. Bump `version` in `package.json` and `package-lock.json`.
3. Run `npm run verify` (format check, every test, `npm pack --dry-run`): the same steps as CI. Check that the tarball contains `ALL.md`, `CHANGELOG.md`, `README.md`, `SPEC.md`, `bin/`, `brand/`, `docs/`, the numbered folders and `templates/`, and no unintended files. It must not contain `ALL.project.md`: that file belongs to DS7 1.x.
4. Run the tests on the oldest supported Node (`engines` in `package.json`, today 18): `npx -y -p node@18 node scripts/test.mjs`. CI runs Node 18, 20, 22 and 24 on Linux and Node 22 on Windows; use manual workflow dispatch for the optional macOS Node 22 check.
5. Check the version is unused: `npm view @ai.all/ds7 versions --json`.
6. Keep one commit on top of the previous release tag: `chore(release): X.Y.Z <summary>`. Tag it locally: `git tag vX.Y.Z`.
7. Push the commit (`git push origin main`, or `--force-with-lease=main:<old sha>` if it replaced an already pushed commit), wait for CI to pass, then push the tag: `git push origin vX.Y.Z`.
8. Pushing a `vX.Y.Z` tag runs `.github/workflows/publish.yml`, the workflow shared by all AI.ALL packages: it checks the tag against `package.json` and `CHANGELOG.md`, runs `npm run verify`, publishes to npm with provenance through trusted publishing (environment `npm`; final versions go to `latest`, `-beta.N` pre-releases to `next`), then creates the GitHub Release from the matching `CHANGELOG.md` section and, for final versions, asks `ai-all-ai/homebrew-tap` to update the formula. **Pushing a tag publishes the package**, so push it only when the release is approved. A manual fallback is `npm publish --access public --tag latest` with 2FA.
9. Verify: `npm view @ai.all/ds7@X.Y.Z version`, then `npx @ai.all/ds7` in a fresh empty folder.

## Compatibility check before publishing

Run this once for each release, in an empty folder:

1. Create a project with the previous published DS7: `npm i @ai.all/ds7@PREVIOUS`, then `npx ds7`. Add a line of your own to the root `ALL.md`, below the packs block.
2. Create the tarball with `npm pack` (it writes `ai.all-ds7-X.Y.Z.tgz`), then install it into the same project: `npm i ./ai.all-ds7-X.Y.Z.tgz @ai.all/aiall@VERSION-USED`, and run `npx ds7 update`.
3. Run `npx aiall check`. It must pass, and your line in the root `ALL.md` must still be there.
4. A change that breaks step 2 or 3 is a major version.

## Rules

- Never republish an existing version.
- Never publish from a dirty working tree.
- A release that changes `ALL.md` must say so in the changelog, under the rule it changed.
