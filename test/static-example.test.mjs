import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { calculateEnergy } from '../examples/static-html/calculate.mjs';
import { noBrowser } from './browser.mjs';

const fixture = path.dirname(
  fileURLToPath(new URL('../examples/static-html/index.html', import.meta.url)),
);

test('static example shares pure logic without browser globals', async () => {
  assert.equal(calculateEnergy({ powerKw: 5, hours: 6 }), 25.5);
  assert.throws(() => calculateEnergy({ powerKw: -1, hours: 6 }), RangeError);
  await import('../examples/static-html/calculator-dom.mjs');
});

test('static example serves its content without a framework or remote assets', () => {
  const html = fs.readFileSync(path.join(fixture, 'index.html'), 'utf8');
  assert.match(html, /<main id="main">/);
  assert.match(html, /<details class="faq-item">/);
  assert.match(html, /<script type="module" src="\.\/boot\.mjs"><\/script>/);
  for (const asset of [
    'site.css',
    'boot.mjs',
    'calculator-dom.mjs',
    'calculate.mjs',
    'consent.mjs',
  ])
    assert.ok(fs.existsSync(path.join(fixture, asset)));
});

test('hello world fixture is a minimal static starting point', () => {
  const hello = path.resolve(fixture, '../hello-world');
  assert.ok(fs.existsSync(path.join(hello, 'index.html')));
  assert.ok(fs.existsSync(path.join(hello, 'site.css')));
  assert.ok(fs.existsSync(path.join(hello, 'ds7.config.json')));
  for (const name of ['html', 'a11y']) {
    const run = spawnSync(
      process.execPath,
      ['../../bin/ds7.js', 'audit', name, '--out', '.', '--strict'],
      {
        cwd: hello,
        encoding: 'utf8',
      },
    );
    assert.equal(run.status, 0, run.stdout + run.stderr);
  }
});

test('static compliance fixture has consent evidence and a withdrawal flow', () => {
  const config = JSON.parse(fs.readFileSync(path.join(fixture, 'ds7.config.json'), 'utf8'));
  assert.equal(config.console.consent.withdrawal, true);
  assert.deepEqual(config.console.consent.storage, ['ds7-consent-category']);
  for (const file of ['docs/legal/COOKIE.md', 'docs/legal/WITHDRAWAL.md'])
    assert.ok(fs.existsSync(path.join(fixture, file)), `${file} is present`);
});

test('static compliance fixture passes the consent browser flow', { skip: noBrowser }, () => {
  const run = spawnSync(
    process.execPath,
    ['../../bin/ds7.js', 'console', '--out', '.', '--consent', '--widths', '390', '--routes', '/'],
    {
      cwd: fixture,
      encoding: 'utf8',
    },
  );
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test('DS7 HTML and accessibility audits accept the static example', () => {
  for (const name of ['html', 'a11y']) {
    const run = spawnSync(
      process.execPath,
      ['../../bin/ds7.js', 'audit', name, '--out', '.', '--strict'],
      {
        cwd: fixture,
        encoding: 'utf8',
      },
    );
    assert.equal(run.status, 0, run.stdout + run.stderr);
  }
});

test('the Nuxt fixture contains the minimum build and audit configuration', () => {
  const fixture = path.dirname(
    fileURLToPath(new URL('../examples/nuxt-minimal/package.json', import.meta.url)),
  );
  for (const file of [
    'package.json',
    'nuxt.config.ts',
    'app/app.vue',
    'ds.config.json',
    'ds7.config.json',
  ])
    assert.ok(fs.existsSync(path.join(fixture, file)), `${file} is present`);

  const pkg = JSON.parse(fs.readFileSync(path.join(fixture, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.generate, 'nuxt generate');
  assert.equal(pkg.scripts.audit, 'node ../../bin/ds7.js audit');
});
