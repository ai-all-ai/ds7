import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, cli, put, read, has } from './helpers.mjs';
import { noBrowser } from './browser.mjs';

test('pwa writes a service worker and detects stale precache', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body>Home</body></html>');
  put(dir, '.output/public/app.css', 'body{margin:0}');
  assert.equal(cli(dir, ['pwa', '--write']).status, 0);
  assert.ok(has(dir, '.output/public/sw.js'));
  assert.match(read(dir, '.output/public/sw.js'), /PRECACHE/);
  assert.equal(cli(dir, ['pwa', '--check']).status, 0);

  put(dir, '.output/public/new.css', 'body{color:red}');
  assert.equal(cli(dir, ['pwa', '--check']).status, 1);
});

test('pwa off does not generate or fail', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body>Home</body></html>');
  put(dir, 'ds7.config.json', JSON.stringify({ pwa: false }));
  assert.equal(cli(dir, ['pwa', '--check']).status, 0);
  assert.doesNotMatch(cli(dir, ['pwa', '--write']).out, /written/);
});

test(
  'pwa verify activates the worker and creates an offline cache',
  { timeout: 60000, skip: noBrowser },
  async (t) => {
    const dir = bare(t);
    put(dir, '.output/public/index.html', '<!doctype html><html><body>Offline home</body></html>');
    put(dir, '.output/public/app.css', 'body{margin:0}');
    const r = cli(dir, ['pwa', '--verify']);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /pwa-check: 0 problems/);
  },
);

test('pwa --check stays clean when only ds-manifest.json changes and notices an edit of equal size', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><title>One</title>');
  assert.equal(cli(dir, ['pwa', '--write']).status, 0);
  put(dir, '.output/public/ds-manifest.json', '{"files":{}}');
  assert.equal(cli(dir, ['pwa', '--check']).status, 0);
  put(dir, '.output/public/index.html', '<!doctype html><title>Two</title>');
  assert.equal(cli(dir, ['pwa', '--check']).status, 1);
});
