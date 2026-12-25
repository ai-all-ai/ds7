import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, cli, put, read, has } from './helpers.mjs';

test('partytown --write copies official library files', (t) => {
  const dir = bare(t);
  const r = cli(dir, ['partytown', '--write']);
  assert.equal(r.status, 0, r.out);
  assert.ok(has(dir, 'public/~partytown/partytown.js'));
  assert.ok(has(dir, 'public/~partytown/partytown-sw.js'));
  assert.ok(has(dir, 'public/~partytown/partytown-sandbox-sw.html'));
});

test('partytown check finds external scripts that stay on main thread', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><head><script src="https://analytics.example/app.js"></script></head><body></body></html>',
  );
  put(dir, 'public/~partytown/partytown.js', 'x');
  put(dir, 'public/~partytown/partytown-sw.js', 'x');
  put(dir, 'public/~partytown/partytown-sandbox-sw.html', 'x');
  const r = cli(dir, ['partytown', '--check']);
  assert.equal(r.status, 1);
  assert.match(r.out, /third-party-main-thread/);

  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><head><script type="text/partytown" src="https://analytics.example/app.js"></script></head><body></body></html>',
  );
  assert.equal(cli(dir, ['partytown', '--check']).status, 0);
});

test('partytown false turns command off', (t) => {
  const dir = bare(t);
  put(dir, 'ds7.config.json', JSON.stringify({ partytown: false }));
  const r = cli(dir, ['partytown', '--check']);
  assert.equal(r.status, 0);
  assert.match(r.out, /off/);
});
