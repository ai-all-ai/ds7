# Custom layer of this project

What this project does differently from DS7 (and from the UI kit), written as text. Do not copy the upstream rule: identify its release-linked document and section, then state only the local difference and its reason. The package owns general DS7 documentation; this file holds only the project's local layer. After every update, read this file and check that each item still holds. When a new version takes an item over, delete it here.

For legacy vendored installs, a patch carries a one-line edit well and a changed project badly: when upstream moves the same lines it stops applying. Use `ds7 patch <file>` only for a small, stable edit; describe everything else here.

## 1. Rules that are stricter or more specific than DS7

- (one line each: the rule, and where it is documented)

## 2. Settings of the packages

- (how the project connects the UI kit and which package defaults it turns off, and why)

## 3. `ds7.config.json`

- (the keys the project sets and what they stand for)

## 4. Local tools that stay

| Tool | Why it stays |
| --- | --- |
| (script) | (what it checks that the DS7 command does not) |

## 5. After every update

1. `npm install --save-dev @ai.all/ds7@latest`, then `npx ds7 update`.
2. Read `node_modules/@ai.all/ds7/CHANGELOG.md`. For each item above, check it still holds and still differs from upstream.
3. Run the project's checks and build, and compare the main pages at 390, 820 and 1440 px with the previous build.
4. Record what changed in the project's `CHANGELOG.md`.
