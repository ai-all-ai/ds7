// `ds7 init` on a project that has only a package.json. One test per thing init creates.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, project, cli, has, read, edit, put } from './helpers.mjs';

test('init creates the project documents, asset register and legal templates', (t) => {
  const dir = project(t);
  for (const f of [
    'docs/ARCHITECTURE.md',
    'docs/DECISIONS.md',
    'docs/METRICS.md',
    'docs/ASSETS.md',
    'docs/ACCESSIBILITY-BASELINE.md',
    'docs/THIRD-PARTY.md',
    'docs/DATA-RIGHTS.md',
    'docs/MARKETING.md',
    'docs/SUBSCRIPTIONS.md',
    'docs/ETHICS.md',
    'docs/AI-CONTENT.md',
    'docs/SECURITY-EVIDENCE.md',
    'docs/CHILDREN.md',
    'docs/CROSS-BORDER.md',
    'docs/COMPLIANCE-CLOSURE.md',
    'docs/legal/PRIVACY.md',
    'docs/legal/COOKIE.md',
    'docs/legal/TERMS.md',
    'docs/legal/WITHDRAWAL.md',
    'docs/legal/ACCESSIBILITY.md',
  ])
    assert.ok(has(dir, f), `${f} is created`);
});

test('init creates ds7.config.json, the switch of the layout gate', (t) => {
  const dir = project(t);
  assert.ok(has(dir, 'ds7.config.json'));
  assert.ok('layout' in JSON.parse(read(dir, 'ds7.config.json')));
});

test('init writes actionable withdrawal and asset evidence templates', (t) => {
  const dir = project(t);
  assert.match(read(dir, 'docs/legal/WITHDRAWAL.md'), /two steps/);
  assert.match(read(dir, 'docs/legal/WITHDRAWAL.md'), /acknowledgement/);
  assert.match(read(dir, 'docs/ASSETS.md'), /C2PA/);
  assert.match(read(dir, 'docs/ASSETS.md'), /AI status/);
  assert.match(read(dir, 'docs/SUBSCRIPTIONS.md'), /Renewal/);
  assert.match(read(dir, 'docs/SUBSCRIPTIONS.md'), /Cancellation/);
});

test('init creates the starter skills', (t) => {
  const dir = project(t);
  for (const s of [
    'project-graph',
    'add-language',
    'seo-page',
    'project-rules',
    'code-audit',
    'search-quality',
  ]) {
    const text = read(dir, `.agents/skills/${s}/SKILL.md`);
    assert.match(text, new RegExp(`^---\\nname: ${s}\\n`), `${s} frontmatter names the folder`);
  }
});

test('init registers the starter skills in the root ALL.md', (t) => {
  const all = read(project(t), 'ALL.md');
  for (const s of [
    'project-graph',
    'add-language',
    'seo-page',
    'project-rules',
    'code-audit',
    'search-quality',
  ])
    assert.ok(all.includes(`.agents/skills/${s}/SKILL.md`), `${s} is listed`);
  assert.ok(!all.includes('(Add a trigger)'), 'the placeholder row is replaced');
});

test('init creates the CI workflow', (t) => {
  const yml = read(project(t), '.github/workflows/ds7.yml');
  for (const step of ['check:strict', 'graph:check', 'docs:check', 'audit'])
    assert.ok(yml.includes(step));
});

test('init generates docs/SITE-GRAPH.md so the docs that name it are true', (t) => {
  assert.ok(has(project(t), 'docs/SITE-GRAPH.md'));
});

test('init adds the npm scripts of every command', (t) => {
  const scripts = JSON.parse(read(project(t), 'package.json')).scripts;
  assert.deepEqual(
    [scripts.guard, scripts['guard:strict'], scripts.check, scripts['check:strict']],
    ['ds7 guard', 'ds7 guard --strict', 'ds7 check', 'ds7 check --strict'],
  );
  assert.deepEqual(
    [scripts.graph, scripts['graph:check'], scripts.layout, scripts['docs:check'], scripts.audit],
    ['ds7 graph', 'ds7 graph --check', 'ds7 layout', 'ds7 docs', 'ds7 audit'],
  );
});

test('init keeps a script the project already has', (t) => {
  const dir = bare(t);
  edit(dir, 'package.json', () =>
    JSON.stringify({ name: 'x', scripts: { audit: 'my-own-audit' } }),
  );
  cli(dir);
  assert.equal(JSON.parse(read(dir, 'package.json')).scripts.audit, 'my-own-audit');
});

test('generate:optimized is added only when ds.config.json exists', (t) => {
  const dir = bare(t);
  put(dir, 'package.json', JSON.stringify({ name: 'x', scripts: { generate: 'nuxt generate' } }));
  assert.equal(cli(dir).status, 0);
  const script = () => JSON.parse(read(dir, 'package.json')).scripts['generate:optimized'];
  assert.equal(script(), undefined, 'ds7 build stops without ds.config.json');
  put(dir, 'ds.config.json', '{}');
  const result = cli(dir, ['update']);
  assert.equal(result.status, 0, result.out);
  assert.equal(JSON.parse(read(dir, 'package.json')).scripts['generate:optimized'], 'ds7 build');
});

test('init keeps an existing generate:optimized script', (t) => {
  const dir = bare(t);
  put(
    dir,
    'package.json',
    JSON.stringify({ name: 'x', scripts: { generate: 'g', 'generate:optimized': 'ds build' } }),
  );
  assert.equal(cli(dir).status, 0);
  assert.equal(JSON.parse(read(dir, 'package.json')).scripts['generate:optimized'], 'ds build');
});

test('init scaffolds docs/BRAND.md and the Makefile without adding a legacy DS5 media path', (t) => {
  const dir = project(t);
  assert.ok(has(dir, 'docs/BRAND.md') && has(dir, 'Makefile'));
  const gitignore = read(dir, '.gitignore');
  assert.match(gitignore, /^node_modules\/$/m);
  assert.match(gitignore, /^\.env\.\*$/m);
  assert.match(gitignore, /^!\.env\.example$/m);
  assert.match(gitignore, /^\/ds\/$/m);
  assert.ok(gitignore.indexOf('/ds/') < gitignore.indexOf('# Project-specific rules'));
  assert.ok(gitignore.endsWith('# Project-specific rules\n'));
  assert.ok(!gitignore.includes('ds5/'));
  assert.ok(!gitignore.includes('.ds5/'));
  assert.match(gitignore, /^graphify-out\/\*/m);
  assert.match(gitignore, /^!graphify-out\/graph\.json$/m);
  assert.match(gitignore, /^!graphify-out\/GRAPH_REPORT\.md$/m);
  assert.match(gitignore, /^!graphify-out\/wiki\/index\.md$/m);
  assert.match(read(dir, 'Makefile'), /^graphify:$/m);
  assert.match(read(dir, 'Makefile'), /^graphify-check:$/m);
  assert.match(read(dir, 'Makefile'), /test -f graphify-out\/graph\.json/m);
  assert.match(read(dir, 'Makefile'), /test -f graphify-out\/GRAPH_REPORT\.md/m);
  assert.match(read(dir, 'Makefile'), /test -f graphify-out\/wiki\/index\.md/m);
});

test('init preserves an existing .gitignore and places managed paths before project rules', (t) => {
  const dir = bare(t);
  put(dir, '.gitignore', '# Existing rules\n\n# Project-specific rules\n/local-output/\n');
  const result = cli(dir, ['--yes']);
  assert.equal(result.status, 0, result.out);
  const gitignore = read(dir, '.gitignore');
  assert.ok(gitignore.includes('# Existing rules'));
  assert.ok(gitignore.includes('/local-output/'));
  assert.ok(!gitignore.includes('node_modules/'));
  assert.ok(gitignore.indexOf('/ds/') < gitignore.indexOf('# Project-specific rules'));
  assert.equal(gitignore.split('/ds/').length - 1, 1);
});

test('init a second time keeps edited project files and lists each skill once', (t) => {
  const dir = project(t);
  edit(dir, 'docs/ARCHITECTURE.md', (s) => `${s}\nMY CONVENTION\n`);
  edit(dir, 'docs/DECISIONS.md', (s) => `${s}\nMY DECISION\n`);
  assert.equal(cli(dir).status, 0);
  assert.ok(read(dir, 'docs/ARCHITECTURE.md').includes('MY CONVENTION'));
  assert.ok(read(dir, 'docs/DECISIONS.md').includes('MY DECISION'));
  assert.equal(read(dir, 'ALL.md').split('.agents/skills/seo-page/SKILL.md').length - 1, 1);
});

test('init runs from a bare --yes flag, as `npx ds7 --yes` does', (t) => {
  const dir = bare(t);
  const r = cli(dir, ['--yes']);
  assert.equal(r.status, 0, r.out);
  assert.ok(has(dir, 'ds7.config.json'));
});

test('init adds no ds7 workflow when the project CI already runs the checks', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.github/workflows/site.yml',
    'jobs:\n  check:\n    steps:\n      - run: npm run check:strict\n',
  );
  assert.equal(cli(dir).status, 0);
  assert.ok(!has(dir, '.github/workflows/ds7.yml'));
});

test('init installs the UI kit: brandbook page, base tokens and the ui pack', (t) => {
  const dir = project(t);
  for (const f of [
    'app/pages/ui.vue',
    'app/assets/css/theme-base.css',
    'app/assets/css/base.css',
    'ui/aiall-pack.json',
  ])
    assert.ok(has(dir, f), `${f} is created`);
  assert.ok(JSON.parse(read(dir, '.ai/aiall.json')).packs.includes('ui/aiall-pack.json'));
  assert.match(read(dir, 'ALL.md'), /@ai\.all\/ui/, 'the ui pack is synced into ALL.md');
});

test('init keeps a brandbook page the project already has', (t) => {
  const dir = bare(t);
  put(dir, 'app/pages/ui.vue', '<template><main>own</main></template>\n');
  assert.equal(cli(dir).status, 0);
  assert.equal(read(dir, 'app/pages/ui.vue'), '<template><main>own</main></template>\n');
});

test('init and update add no consent banner to app.vue', (t) => {
  const dir = bare(t);
  const app = '<template>\n  <NuxtPage />\n</template>\n';
  put(dir, 'app/app.vue', app);
  assert.equal(cli(dir).status, 0);
  assert.equal(cli(dir, ['update']).status, 0);
  assert.equal(read(dir, 'app/app.vue'), app);
});

const STARTER = `// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
`;
const NUXT = '{ "name": "x", "devDependencies": { "nuxt": "^4.0.0" } }';

test('init writes nuxt.config into a Nuxt project that has none or only the starter', (t) => {
  for (const [name, text] of [[], ['nuxt.config.ts', STARTER], ['nuxt.config.js', STARTER]]) {
    const dir = bare(t);
    put(dir, 'package.json', NUXT);
    if (name) put(dir, name, text);
    assert.equal(cli(dir).status, 0);
    const config = read(dir, name ?? 'nuxt.config.ts');
    assert.match(config, /^\s*'@ai\.all\/ds7\/nuxt',/m);
    assert.equal(/^ {2}css:/m.test(config), has(dir, 'app/assets/css/main.css'));
  }
});

test('init leaves a nuxt.config of the project alone and says what to add', (t) => {
  const dir = bare(t);
  const own = STARTER.replace('devtools', "modules: ['@nuxt/image'],\n  devtools");
  put(dir, 'package.json', NUXT);
  put(dir, 'nuxt.config.ts', own);
  const r = cli(dir);
  assert.equal(read(dir, 'nuxt.config.ts'), own);
  assert.match(r.out, /Add '@ai\.all\/ds7\/nuxt' to modules/);
});

test('init writes no nuxt.config into a project without Nuxt', (t) => {
  assert.equal(has(project(t), 'nuxt.config.ts'), false);
});
