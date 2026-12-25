import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, cli, put } from './helpers.mjs';

test('media runs SVG and raster pipelines together', (t) => {
  const dir = bare(t);
  put(
    dir,
    'public/icon.svg',
    '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>',
  );
  const r = cli(dir, ['media', '--check']);
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /svg-optimization/);
  assert.match(r.out, /media:/);
});

test('media --write stops before raster writes when SVG active content is unsafe', (t) => {
  const dir = bare(t);
  put(
    dir,
    'public/icon.svg',
    '<svg onload="alert(1)" xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
  );
  const r = cli(dir, ['media', '--write']);
  assert.equal(r.status, 1);
  assert.match(r.out, /svg-active-content/);
  assert.match(r.out, /pipeline\(s\) failed/);
});
