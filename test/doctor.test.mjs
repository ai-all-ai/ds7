// `ds7 doctor`: where the project stands and what to do next. One test per thing it looks at.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { project, bare, miniApp, cli, put, edit, version } from './helpers.mjs';

const doctor = (dir, ...args) => cli(dir, ['doctor', ...args]);
const rowsOf = (dir) => JSON.parse(doctor(dir, '--json').stdout).rows;
const row = (dir, name) => rowsOf(dir).find((r) => r.name === name);

test('doctor finds nothing to do in a project that init just made', (t) => {
  const r = doctor(project(t));
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /Nothing to do\./);
});

test('doctor tells a project on an older standard to update', (t) => {
  const dir = project(t);
  put(dir, 'ds7/VERSION', '2.3.0\n');
  const r = row(dir, 'standard');
  assert.equal(r.state, 'todo');
  assert.equal(r.action, 'npx ds7 update');
  assert.match(r.text, new RegExp(`2\\.3\\.0.*${version.replace(/\./g, '\\.')}`));
});

test('doctor tells a folder without a local standard to run init', (t) => {
  const r = row(bare(t), 'standard');
  assert.equal(r.state, 'todo');
  assert.match(r.text, /not initialized/);
});

test('doctor reports a missing ds7.config.json and says Gate 5 is off', (t) => {
  const dir = project(t);
  fs.rmSync(path.join(dir, 'ds7.config.json'));
  const r = row(dir, 'settings');
  assert.equal(r.state, 'todo');
  assert.match(r.text, /Gate 5 \(layout\) is off/);
});

test('doctor reports a settings file that is not valid JSON instead of crashing', (t) => {
  const dir = project(t);
  put(dir, 'ds7.config.json', '{ nope');
  const r = doctor(dir);
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /ds7\.config\.json is not valid JSON/);
});

test('doctor names a required document that is missing', (t) => {
  const dir = project(t);
  fs.rmSync(path.join(dir, 'docs/DECISIONS.md'));
  assert.match(row(dir, 'documents').text, /docs\/DECISIONS\.md/);
});

test('doctor names the package scripts DS7 expects and the project lacks', (t) => {
  const dir = project(t);
  edit(dir, 'package.json', (s) => {
    const p = JSON.parse(s);
    delete p.scripts.audit;
    return JSON.stringify(p);
  });
  assert.match(row(dir, 'scripts').text, /lacks: audit/);
});

test('doctor reports a site graph that is out of date', (t) => {
  const dir = project(t);
  miniApp(dir);
  const r = row(dir, 'graph');
  assert.equal(r.state, 'todo');
  assert.equal(r.action, 'npx ds7 graph');
});

const ownGraph = (dir, exit) => {
  put(dir, 'tools/graph.mjs', `process.exit(${exit});\n`);
  edit(dir, 'package.json', (s) => {
    const p = JSON.parse(s);
    p.scripts['graph:check'] = 'node tools/graph.mjs --check';
    return JSON.stringify(p);
  });
};

test('doctor runs the project own graph:check script instead of the built-in check', (t) => {
  const dir = project(t);
  miniApp(dir);
  ownGraph(dir, 0);
  const r = row(dir, 'graph');
  assert.equal(r.state, 'ok');
  assert.match(r.text, /npm run graph:check/);
});

test('doctor reports when the project graph:check script fails', (t) => {
  const dir = project(t);
  ownGraph(dir, 1);
  const r = row(dir, 'graph');
  assert.equal(r.state, 'todo');
  assert.equal(r.action, 'npm run graph');
});

test('doctor skips the site graph when graph.check is false', (t) => {
  const dir = project(t);
  miniApp(dir);
  edit(dir, 'ds7.config.json', (s) =>
    JSON.stringify({ ...JSON.parse(s), graph: { check: false } }),
  );
  assert.equal(row(dir, 'graph').state, 'info');
});

test('doctor shows how many findings the baseline holds per command', (t) => {
  const dir = project(t);
  put(dir, 'app/stray.ts', 'export const x = 1;\n');
  cli(dir, ['layout', '--update-baseline']);
  assert.match(row(dir, 'baseline').text, /layout 1/);
});

test('doctor says when there is no build to audit', (t) => {
  assert.match(row(project(t), 'build').text, /no build in \.output\/public/);
});

test('doctor --json gives the next action', (t) => {
  const dir = project(t);
  put(dir, 'ds7/VERSION', '2.3.0\n');
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.equal(out.version, version);
  assert.equal(out.next, 'npx ds7 update');
});

test('doctor --json adds real project metadata without removing existing fields', (t) => {
  const dir = project(t);
  put(dir, 'app/components/Card.vue', '<template><div>Card</div></template>\n');
  put(dir, 'app/assets/css/theme.css', ':root { --color-brand: #111111; --space-1: 4px; }\n');
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.equal(out.version, version);
  assert.ok(Array.isArray(out.rows));
  assert.equal(out.metadata.components, 1);
  assert.ok(out.metadata.tokens >= 2);
  assert.equal(out.metadata.i18nCoverage, null);
  assert.equal(typeof out.metadata.complianceGaps, 'number');
  assert.ok(Array.isArray(out.metadata.recommendations));
  assert.equal(typeof out.metadata.healthScore, 'number');
  assert.ok(out.metadata.healthScore >= 0 && out.metadata.healthScore <= 100);
});

test('doctor --json calculates i18n coverage from JSON locale key parity', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/en.json', JSON.stringify({ title: 'Title', cards: { a: 'A' } }));
  put(dir, 'i18n/locales/es.json', JSON.stringify({ title: 'Título' }));
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.equal(out.metadata.i18nCoverage, 50);
});

test('doctor --json calculates i18n coverage from TS or JS locale object properties', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/en.ts', 'export default { title: "Title", cards: "Cards" }\n');
  put(dir, 'i18n/locales/es.ts', 'export default { title: "Título" }\n');
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.equal(out.metadata.i18nCoverage, 50);
});

test('doctor --json tracks nested TS/JS locale keys and preserves URL strings', (t) => {
  const dir = project(t);
  put(
    dir,
    'i18n/locales/en.ts',
    'export default { hero: { title: "Hi", url: "https://example.com" }, footer: { title: "Bye" } }\n',
  );
  put(
    dir,
    'i18n/locales/es.ts',
    'export default { hero: { title: "Hola", url: "https://example.es" } }\n',
  );
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.equal(out.metadata.i18nCoverage, 67);
});

test('doctor --json reports 100 coverage for a single TS/JS locale', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/en.ts', 'export default { title: "Title" }\n');
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.equal(out.metadata.i18nCoverage, 100);
});

test('doctor --json lists concrete compliance gaps', (t) => {
  const dir = project(t);
  fs.rmSync(path.join(dir, 'docs/ASSETS.md'));
  edit(dir, 'ds7.config.json', (s) =>
    JSON.stringify({
      ...JSON.parse(s),
      compliance: { licenses: { required: true, register: 'docs/ASSETS.md' } },
    }),
  );
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.ok(out.metadata.complianceGaps >= 1);
  assert.ok(out.metadata.complianceGapRows.some((gap) => gap.includes('compliance.licenses')));
});

test('doctor reports optional Graphify graph metadata', (t) => {
  const dir = project(t);
  put(
    dir,
    'graphify-out/graph.json',
    JSON.stringify({
      nodes: [
        { id: 'a', community: 0 },
        { id: 'b', community: 1 },
      ],
      links: [{ source: 'a', target: 'b' }],
    }),
  );
  put(dir, 'graphify-out/GRAPH_REPORT.md', '# Graph report\n');
  put(dir, 'graphify-out/wiki/index.md', '# Index\n');
  const r = row(dir, 'graphify');
  assert.equal(r.state, 'info');
  assert.match(r.text, /2 node\(s\), 1 edge\(s\), 2 community/);
  const out = JSON.parse(doctor(dir, '--json').stdout);
  assert.equal(out.metadata.graphify.present, true);
  assert.equal(out.metadata.graphify.nodes, 2);
  assert.equal(out.metadata.graphify.edges, 1);
  assert.equal(out.metadata.graphify.report, true);
  assert.equal(out.metadata.graphify.wikiIndex, true);
});

test('doctor names missing Graphify report and wiki index', (t) => {
  const dir = project(t);
  put(dir, 'graphify-out/graph.json', JSON.stringify({ nodes: [], links: [] }));
  const r = row(dir, 'graphify');
  assert.equal(r.state, 'info');
  assert.match(r.text, /report missing/);
  assert.match(r.text, /wiki index missing/);
});

test('doctor changes no file', (t) => {
  const dir = project(t);
  const walk = (d, rel = '') =>
    fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
      const r = rel ? `${rel}/${e.name}` : e.name;
      const p = path.join(d, e.name);
      return e.isDirectory()
        ? [`${r}:dir`, ...walk(p, r)]
        : [`${r}:${fs.readFileSync(p, 'utf8').length}`];
    });
  const files = () => walk(dir).sort();
  const before = files();
  doctor(dir);
  assert.deepEqual(files(), before);
});

test('doctor reports a .gitignore rule that hides ds7/', (t) => {
  const dir = project(t);
  spawnSync('git', ['init', '-q'], { cwd: dir });
  put(dir, '.gitignore', '/ds[0-9]*/\n');
  const rows = rowsOf(dir).filter((r) => r.name === 'standard');
  assert.ok(
    rows.some((r) => /\.gitignore hides ds7/.test(r.text)),
    JSON.stringify(rows),
  );
});

test('doctor reports a ds7/ folder that is a clone of the source', (t) => {
  const dir = project(t);
  put(dir, 'ds7/.git/HEAD', 'ref: refs/heads/main\n');
  assert.ok(rowsOf(dir).some((r) => /git clone of the DS7 source/.test(r.text)));
});

test('doctor lists what ds7.config.json switches off and keys no command reads', (t) => {
  const dir = project(t);
  edit(dir, 'ds7.config.json', (s) =>
    JSON.stringify({ ...JSON.parse(s), css: false, check: { gates: { tokens: false } }, sweo: {} }),
  );
  const rows = rowsOf(dir);
  assert.match(rows.find((r) => r.name === 'switches').text, /gate tokens, ds7 css/);
  assert.ok(rows.some((r) => /keys no command reads: sweo/.test(r.text)));
});

test('doctor shows the build optimizer as off without ds.config.json and on with it', (t) => {
  const dir = project(t);
  const off = row(dir, 'optimizer');
  assert.equal(off.state, 'info');
  assert.match(off.text, /@ai\.all\/ds [\w.-]+ is available and off/);
  put(dir, 'ds.config.json', '{ "schemaVersion": 1 }\n');
  const [major, minor] = process.versions.node.split('.').map(Number);
  const on = row(dir, 'optimizer');
  if (major > 20 || (major === 20 && minor >= 19)) assert.equal(on.state, 'ok');
  else assert.match(on.text, /Node\.js 20\.19/);
});

test('doctor knows the delivery key and lists it when it is off', (t) => {
  const dir = project(t);
  edit(dir, 'ds7.config.json', (s) => JSON.stringify({ ...JSON.parse(s), delivery: false }));
  const rows = rowsOf(dir);
  assert.ok(!rows.some((r) => /keys no command reads/.test(r.text)));
  assert.match(rows.find((r) => r.name === 'switches').text, /ds7 delivery/);
});

test('doctor reminds about an empty list of recurring rules and counts the written ones', (t) => {
  const dir = project(t);
  assert.match(doctor(dir).out, /RECURRING-RULES\.md is empty/);
  edit(dir, 'ds7/local/RECURRING-RULES.md', (s) => `${s}| 2026-12-26 | One corner value |\n`);
  assert.match(doctor(dir).out, /1 recurring rule\(s\)/);
  edit(dir, 'ds7.config.json', (s) =>
    JSON.stringify({ ...JSON.parse(s), doctor: { recurringRules: false } }),
  );
  assert.doesNotMatch(doctor(dir).out, /recurring rule|RECURRING-RULES/);
});

test('doctor lists what the project does itself and ds7 does too', (t) => {
  const dir = project(t);
  assert.equal(row(dir, 'duplicates'), undefined);
  put(dir, 'tools/seo-check.mjs', '');
  put(dir, 'server/routes/sitemap.xml.ts', '');
  assert.match(row(dir, 'duplicates').text, /tools\/seo-check\.mjs \(ds7 audit seo\)/);
  assert.match(row(dir, 'own code').text, /sitemap\.xml\.ts/);
  edit(dir, 'ds7.config.json', (s) =>
    JSON.stringify({ ...JSON.parse(s), doctor: { duplicates: false } }),
  );
  assert.equal(row(dir, 'duplicates'), undefined);
});
