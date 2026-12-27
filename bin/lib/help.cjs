function printHelp(version) {
  console.log(`
DS7 ${version}

  npx @ai.all/ds7           install standard, brand intake and quality scripts (init)
  npx @ai.all/ds7 sync      sync agent entrypoints (AI.ALL sync)
  npx @ai.all/ds7 update    update package-source links or the legacy vendored docs to this version
  npx @ai.all/ds7 migrate   switch vendored docs to package-source links, preserving edited copies
  npx @ai.all/ds7 dev       Nuxt dev server on http://<name>.localhost:<port>, a free port from 3010 kept in ds7.config.json
  npx @ai.all/ds7 guard     check modifier class names and atomic layer rules (--strict)
  npx @ai.all/ds7 check     run all quality gates: guard, tokens, i18n, hygiene, layout (--strict)
  npx @ai.all/ds7 images    responsive WebP variants (--check); "images optimize", "images strip", "images dupes"
  npx @ai.all/ds7 svg       check or optimize SVGs (--write, --profile balanced)
  npx @ai.all/ds7 media     run SVG and raster asset pipelines (--check, --write, --verify)
  npx @ai.all/ds7 pwa       generate or check a service worker (--write, --check)
  npx @ai.all/ds7 partytown copy or check third-party script isolation (--write, --check)
  npx @ai.all/ds7 graph     generate docs/SITE-GRAPH.md; --check, --uses X, --of X, --css X, --budget N, --stats
  npx @ai.all/ds7 layout    check that files sit where the layout rules say and no import crosses a layer
  npx @ai.all/ds7 docs      check that what the docs mention (scripts, paths, links, sections, skills) exists
  npx @ai.all/ds7 audit     static checks over the build: html, seo, a11y, perf, legal, licenses, marketing, demo (name one to run one)
                            layout, docs and audit also take --json, --update-baseline and --no-baseline
  npx @ai.all/ds7 build     generate the static site, then minify, inline critical CSS and compress it (ds.config.json); --quick is an alias
  npx @ai.all/ds7 ds        the built-in static optimizer: "ds init", "ds optimize", "ds analyze" (Node.js 20.19+)
  npx @ai.all/ds7 lab       LCP, CLS and blocking in a browser (--axe adds axe, reflow and keyboard checks); needs Playwright
  npx @ai.all/ds7 css       dead classes and orphan stylesheets; "css diff [REV]" proves a CSS refactor changed no rule
  npx @ai.all/ds7 unused    components, composables, data files and public assets nothing refers to
  npx @ai.all/ds7 console   console errors, exceptions and browser consent flow of every page in a browser; needs Playwright
  npx @ai.all/ds7 compare   pages, texts, links and pictures the last build had and this one does not (--save remembers a build)
  npx @ai.all/ds7 grid      parts of a block that start off the column grid, in a browser (--url for a running site); needs Playwright
  npx @ai.all/ds7 pdf       pages of the build as PDF files (pdf.pages); --check needs no browser; writing needs Playwright
  npx @ai.all/ds7 icons     favicon, Apple, manifest and theme icons on every page; the 404 and 500 error pages
  npx @ai.all/ds7 pages     GitHub Pages preset: asset() helper and a deploy workflow under the base path
  npx @ai.all/ds7 adopt     which local tools/ scripts a ds7 command replaces (--write rewrites the npm scripts)
  npx @ai.all/ds7 patch F   record a local edit of the vendored file ds7/F as a patch that update re-applies
  npx @ai.all/ds7 skills    project skills; "skills link" links them into .claude/skills
  npx @ai.all/ds7 hooks     installs the commit-msg hook that checks Conventional Commits
  npx @ai.all/ds7 doctor    where the project stands with DS7 and what to do next (--json)
  npx @ai.all/ds7 delivery  how the live site is served: Brotli or Zstandard, cache headers, 404 (URL or seo.site)
  npx @ai.all/ds7 psi URL   PageSpeed Insights scores and field data for a live URL
  npx @ai.all/ds7 --version print the version
`);
}

module.exports = { printHelp };
