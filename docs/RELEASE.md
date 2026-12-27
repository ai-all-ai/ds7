# Release process

How a version of `@ai.all/ds7` gets from `main` to npm, for the maintainer. DS7 publishes final stable versions only.

## Before the release

1. In `CHANGELOG.md`, move the `Unreleased` entries to a section for the new version, with the date.
2. Set the version in `package.json`, `package-lock.json`, `ALL.md`, `SPEC.md` and the `site.yml@vX.Y.Z` examples (`README.md`, `.github/workflows/site.yml`). `npm test` fails when one of them is left behind.
3. Keep one commit on top of the previous release tag, `chore(release): X.Y.Z <summary>`, and a clean working tree.
4. Run the checks below. The tarball must not contain `ALL.project.md` or any other unintended file.

```bash
npm ci
npm run verify                                  # format check, every test, contents of the package
npx -y -p node@18 node scripts/test.mjs         # the oldest supported Node.js
node scripts/new-project.mjs                    # an empty Nuxt project with this version: set up, built, checked
npm view @ai.all/ds7 versions --json            # the new version must not be in the list
```

5. Do the [compatibility check](#compatibility-check).
6. If Graphify is used by the repository, run `make graphify` and commit only `graphify-out/graph.json`,
   `graphify-out/GRAPH_REPORT.md` and `graphify-out/wiki/index.md`.

## Publish

Push the commit and wait until CI is green:

```bash
git push origin main
```

**Warning: pushing the tag publishes the package to npm at once, and a published version cannot be replaced.** Replace `X.Y.Z` with the version:

```bash
git tag -a vX.Y.Z -m "Release X.Y.Z"
git push origin vX.Y.Z
```

What the tag starts, and the manual fallback: [Publish](https://github.com/ai-all-ai/aiall/blob/main/docs/RELEASE.md#publish) in the AI.ALL release guide.

## After the release

```bash
npm view @ai.all/ds7@X.Y.Z version      # prints the version when npm has it
npm view @ai.all/ds7@X.Y.Z readme       # npm must expose the package README
```

1. Run `npm install --save-dev @ai.all/ds7@X.Y.Z` and `npx ds7` in a new empty folder.
2. Check that the GitHub release has the notes of this version and that the Homebrew formula was updated.

## Compatibility check

Run this once for each release, in an empty folder outside the repository. `PREVIOUS` is the last published version, `PATH` the folder of the repository.

1. Create a project with the published version, then add a line of your own to the root `ALL.md`, below the packs block:

   ```bash
   npm init -y
   npm install --save-dev @ai.all/ds7@PREVIOUS
   npx ds7 --yes
   ```

2. Run `npm pack` in the repository, then update the project to that tarball:

   ```bash
   npm install --save-dev PATH/ai.all-ds7-X.Y.Z.tgz
   npx ds7 update
   npx aiall check
   ```

3. `aiall check` must pass, and your line must still be in the root `ALL.md`. A change that breaks this is a major version.

## Versioning

- **Patch** (2.x.Y): fixes and wording.
- **Minor** (2.x.0): new rules, commands, documents or templates. Existing projects keep working.
- **Major** (x.0.0): renamed component IDs, removed rules, changed file layout or changed CLI behaviour.

A release that changes `ALL.md` says so in the changelog, under the rule it changed.

## Dependencies and release order

DS7 is released last, because it depends on AI.ALL, DS and UI: [release order](https://github.com/ai-all-ai/aiall/blob/main/docs/ECOSYSTEM.md). It may only require versions that are already on npm. Homebrew installs dependencies that are at least one day old, so raise a minimum version only when DS7 needs it, and then publish DS7 a day later.
