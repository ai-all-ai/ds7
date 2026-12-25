import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, cli, put, read, has } from './helpers.mjs';
import { noBrowser } from './browser.mjs';

const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>';

test('svg check reports an SVG that SVGO can reduce', (t) => {
  const dir = bare(t);
  put(dir, 'public/icon.svg', svg);
  const r = cli(dir, ['svg']);
  assert.equal(r.status, 1);
  assert.match(r.out, /svg-optimization/);
});

test('svg --write optimizes the file and check passes', (t) => {
  const dir = bare(t);
  put(dir, 'public/icon.svg', svg);
  assert.equal(cli(dir, ['svg', '--write']).status, 0);
  assert.ok(read(dir, 'public/icon.svg').length < svg.length);
  assert.equal(cli(dir, ['svg']).status, 0);
});

test('svg rejects an unknown profile', (t) => {
  const dir = bare(t);
  put(dir, 'public/icon.svg', svg);
  const r = cli(dir, ['svg', '--profile', 'unknown']);
  assert.equal(r.status, 1);
  assert.match(r.out, /Unknown SVG profile/);
});

test('svg refuses active script markup instead of writing it', (t) => {
  const dir = bare(t);
  put(
    dir,
    'public/icon.svg',
    '<svg onload="alert(1)" xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
  );
  const r = cli(dir, ['svg', '--write']);
  assert.equal(r.status, 1);
  assert.match(r.out, /svg-active-content/);
  assert.match(read(dir, 'public/icon.svg'), /<script>/);
});

test('svg write preserves rights and C2PA metadata blocks', (t) => {
  const dir = bare(t);
  put(
    dir,
    'public/icon.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" viewBox="0 0 10 10"><metadata><rdf:RDF>c2pa-rights creator</rdf:RDF></metadata><rect width="10" height="10"/></svg>',
  );
  const r = cli(dir, ['svg', '--write']);
  assert.equal(r.status, 0, r.out);
  assert.match(read(dir, 'public/icon.svg'), /c2pa-rights/);
});

test(
  'svg --verify proves the rendered SVG remains visually equivalent',
  { skip: noBrowser },
  (t) => {
    const dir = bare(t);
    put(dir, 'public/icon.svg', svg);
    const r = cli(dir, ['svg', '--verify', '--write', '--profile', 'balanced']);
    assert.equal(r.status, 0, r.out);
    assert.ok(has(dir, '.ds7/svg-manifest.json'));
  },
);

test('svg writes responsive variants and a manifest', (t) => {
  const dir = bare(t);
  put(
    dir,
    'public/icon.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><rect width="20" height="10"/></svg>',
  );
  const r = cli(dir, ['svg', '--write', '--widths', '400,800']);
  assert.equal(r.status, 0, r.out);
  assert.match(read(dir, 'public/icon-400.svg'), /width="400" height="200"/);
  assert.match(read(dir, 'public/icon-800.svg'), /width="800" height="400"/);
  assert.deepEqual(JSON.parse(read(dir, 'app/data/svg-variants.json')), {
    '/icon.svg': [400, 800],
  });
  assert.equal(cli(dir, ['svg', '--check', '--widths', '400,800']).status, 0);
});

test('svg --write keeps the size, the viewBox and the namespaces its metadata needs', (t) => {
  const dir = bare(t);
  put(
    dir,
    'public/logo.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:cc="http://creativecommons.org/ns#" width="100" height="50" viewBox="0 0 100 50" contentStyleType="text/css"><metadata><cc:license>MIT</cc:license></metadata><rect x="10.123456" y="5" width="20" height="20"/></svg>',
  );
  const r = cli(dir, ['svg', '--write']);
  assert.equal(r.status, 0, r.out);
  const out = read(dir, 'public/logo.svg');
  for (const kept of [
    'width="100"',
    'height="50"',
    'viewBox="0 0 100 50"',
    'xmlns:cc=',
    '<cc:license>',
  ])
    assert.ok(out.includes(kept), `${kept} in ${out}`);
});
