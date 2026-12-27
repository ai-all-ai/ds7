import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { bare, bin, cli, edit, has, put } from './helpers.mjs';

const [major, minor] = process.versions.node.split('.').map(Number);
const dsNode = major > 20 || (major === 20 && minor >= 19);

function site(t) {
  const dir = bare(t);
  put(
    dir,
    'gen.mjs',
    `import fs from 'node:fs';
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/index.html', '<!doctype html><html><head><title>x</title></head><body>' + '<p>hello</p>'.repeat(200) + '</body></html>');
`,
  );
  put(
    dir,
    'ds.config.json',
    JSON.stringify({
      schemaVersion: 1,
      generator: { command: ['node', 'gen.mjs'], outputDir: 'out' },
    }),
  );
  return dir;
}

test('ds7 build runs the generator and writes compressed sidecars', { skip: !dsNode }, (t) => {
  const dir = site(t);
  const r = cli(dir, ['build']);
  assert.equal(r.status, 0, r.out);
  assert.ok(has(dir, 'out/index.html.gz') && has(dir, 'out/index.html.br'), r.out);
});

test('ds7 build --quick is an alias of build', { skip: !dsNode }, (t) => {
  const dir = site(t);
  const r = cli(dir, ['build', '--quick']);
  assert.equal(r.status, 0, r.out);
  assert.ok(has(dir, 'out/index.html.gz') && has(dir, 'out/index.html.br'), r.out);
});

test('ds7 ds analyze reports sizes as JSON', { skip: !dsNode }, (t) => {
  const dir = site(t);
  assert.equal(cli(dir, ['build']).status, 0);
  const r = cli(dir, ['ds', 'analyze', '--json']);
  assert.equal(r.status, 0, r.out);
  assert.equal(typeof JSON.parse(r.stdout), 'object');
});

test('ds7 build survives a generator that prints megabytes of warnings', { skip: !dsNode }, (t) => {
  const dir = site(t);
  edit(
    dir,
    'gen.mjs',
    (s) => `${s}for (let i = 0; i < 1500; i++) fs.writeSync(2, 'w'.repeat(1000) + '\\n');\n`,
  );
  const r = spawnSync(process.execPath, [bin, 'build'], {
    cwd: dir,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  assert.equal(r.status, 0, r.stderr.slice(-500));
  assert.equal(r.stderr.split('\n').filter((l) => l.startsWith('www')).length, 1500);
  assert.ok(has(dir, 'out/index.html.br'));
});

test('ds7 build without a config points to ds7 ds init', { skip: !dsNode }, (t) => {
  const r = cli(bare(t), ['build']);
  assert.notEqual(r.status, 0);
  assert.match(r.out, /ds7 ds init/);
});

test('ds7 ds init writes ds.config.json', { skip: !dsNode }, (t) => {
  const dir = bare(t);
  assert.equal(cli(dir, ['ds', 'init']).status, 0);
  assert.ok(has(dir, 'ds.config.json'));
});

test('ds7 build names the Node.js version it needs on older Node', { skip: dsNode }, (t) => {
  const r = cli(bare(t), ['build']);
  assert.equal(r.status, 1);
  assert.match(r.out, /Node\.js 20\.19/);
});
