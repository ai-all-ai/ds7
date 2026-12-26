// `ds7 audit demo`: records marked as placeholders must not be in the build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { site, cli, put, edit, editPage } from './helpers.mjs';

const demo = (dir, ...args) => cli(dir, ['audit', 'demo', ...args]);
const configure = (dir, value) =>
  edit(dir, 'ds7.config.json', (s) => JSON.stringify({ ...JSON.parse(s), demo: value }));

test('demo passes on a build without marked records', (t) => {
  const dir = site(t);
  put(dir, '.output/public/_nuxt/a.js', 'const a={demo:!1,real:!0,"x-demo":!0,demonstration:!0}');
  put(dir, '.output/public/_payload.json', '[{"demo":1},false]');
  const r = demo(dir);
  assert.equal(r.status, 0);
  assert.match(r.out, /demo OK/);
});

test('demo finds a marked record in a script, a Nuxt payload and a page', (t) => {
  const dir = site(t);
  put(dir, '.output/public/_nuxt/a.js', 'const a=[{name:"X",demo:!0}]');
  put(dir, '.output/public/_payload.json', '[{"list":1},[2],{"name":3,"real":4},"X",false]');
  editPage(dir, '/about', (h) => h.replace('<h1>', '<h1 data-demo>'));
  const r = demo(dir);
  assert.equal(r.status, 0, 'advice by default');
  assert.match(r.out, /_nuxt\/a\.js {2}holds a record marked demo: true/);
  assert.match(r.out, /_payload\.json {2}holds a record marked real: false/);
  assert.match(r.out, /about\/index\.html {2}1 element\(s\) with data-demo/);
  configure(dir, { mode: 'require' });
  assert.equal(demo(dir).status, 1);
  configure(dir, false);
  assert.match(demo(dir).out, /demo: off/);
  assert.equal(JSON.parse(demo(dir, '--json').stdout).off, true);
});
