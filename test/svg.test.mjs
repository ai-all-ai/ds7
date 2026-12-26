import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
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

// two diagrams as an editor saves them: own ids, a description for screen readers, steps that a script shows
const arrows =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" role="img" aria-labelledby="t1 d1"><title id="t1">Water cycle</title><desc id="d1">Arrows show evaporation</desc><defs><linearGradient id="sky"><stop offset="0" stop-color="#8cf"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="200" height="100" fill="url(#sky)"/></svg>';
const leaf =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><defs><linearGradient id="leaf"><stop offset="0" stop-color="#060"/><stop offset="1" stop-color="#9f6"/></linearGradient><clipPath id="cut"><circle cx="100" cy="50" r="40"/></clipPath></defs><rect width="200" height="100" fill="url(#leaf)" clip-path="url(#cut)"/></svg>';
const steps =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"><style>.step{fill:#ddd}.step.is-on rect{fill:#f80}</style><g id="step-1" class="step"><rect width="90" height="100"/></g><g id="step-2" class="step" style="display:none"><rect x="100" width="90" height="100"/></g><g id="hint" opacity="0"><text x="110" y="50">tap</text></g><g id="slot"/><path class="line" d="M0 0h5"/><path class="line" d="M0 9h5"/></svg>';

for (const command of ['svg', 'media'])
  test(`${command} --write keeps what a page reaches in an inline SVG`, (t) => {
    const dir = bare(t);
    put(dir, 'ds7.config.json', JSON.stringify({ images: false }));
    put(dir, 'public/arrows.svg', arrows);
    put(dir, 'public/leaf.svg', leaf);
    put(dir, 'public/steps.svg', steps);
    const r = cli(dir, [command, '--write']);
    assert.equal(r.status, 0, r.out);
    const ids = (file) => [...read(dir, file).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids('public/arrows.svg').sort(), ['d1', 'sky', 't1']);
    assert.deepEqual(ids('public/leaf.svg').sort(), ['cut', 'leaf']);
    assert.match(read(dir, 'public/arrows.svg'), /role="img"/);
    assert.match(read(dir, 'public/arrows.svg'), /aria-labelledby="t1 d1"/);
    const out = read(dir, 'public/steps.svg');
    assert.deepEqual(ids('public/steps.svg'), ['step-1', 'step-2', 'hint', 'slot']);
    assert.match(out, /\.step\.is-on rect/);
    assert.equal(out.match(/<rect\b/g).length, 2);
    assert.equal(out.match(/class="line"/g).length, 2);
    assert.equal(cli(dir, [command, '--check']).status, 0);
  });

test(
  'two optimized SVGs inlined on one page look and work as before',
  { skip: noBrowser },
  async (t) => {
    const dir = bare(t);
    const sources = { arrows, leaf, steps };
    for (const [name, text] of Object.entries(sources)) put(dir, `public/${name}.svg`, text);
    assert.equal(cli(dir, ['svg', '--write']).status, 0);
    const { chromium } = createRequire(import.meta.url)('playwright');
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 400, height: 640 } });
    const shot = async (svgs) => {
      await page.setContent(`<style>svg{display:block;width:400px}</style>${svgs.join('')}`);
      await page.evaluate(() => {
        document.querySelector('#step-1').classList.add('is-on');
        document.querySelector('#step-2').style.display = 'block';
      });
      return page.screenshot();
    };
    const before = await shot(Object.values(sources));
    const after = await shot(Object.keys(sources).map((name) => read(dir, `public/${name}.svg`)));
    assert.ok(before.equals(after), 'the page changed');
  },
);

test('svg --write keeps the scale of a dashed line, so the dashes stay the same', (t) => {
  const dir = bare(t);
  put(
    dir,
    'public/steps.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke="#000" stroke-dasharray="3 3"><path transform="translate(10 10) scale(1.25)" stroke-width="1.3" d="M0 0L40 0L40 40"/><path d="M0 90L50 90"/></g></svg>',
  );
  assert.equal(cli(dir, ['svg', '--write']).status, 0);
  const out = read(dir, 'public/steps.svg');
  assert.match(out, /scale\(1\.25\)|matrix\(1\.25/);
  assert.match(out, /stroke-width="1\.3"/);
});

test('a source whose name ends in a number is not taken for a responsive variant', (t) => {
  const dir = bare(t);
  put(dir, 'public/lesson-10.svg', svg);
  put(dir, 'public/icon.svg', svg);
  const r = cli(dir, ['svg']);
  assert.equal(r.status, 1);
  assert.match(r.out, /lesson-10\.svg/);
  assert.equal(cli(dir, ['svg', '--write', '--widths', '400']).status, 0);
  assert.ok(has(dir, 'public/lesson-10-400.svg'));
  // the manifest remembers the width when a later run does not name it
  assert.equal(cli(dir, ['svg', '--write']).status, 0);
  assert.match(read(dir, 'public/icon-400.svg'), /width="400"/);
  assert.ok(!has(dir, 'public/icon-400-400.svg'));
  assert.equal(cli(dir, ['svg']).status, 0);
});

test('a drawing in a tiny viewBox keeps enough decimals', (t) => {
  const dir = bare(t);
  const line = (box) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}"><path d="M0.10123 0.50456L0.2 0.90333"/></svg>`;
  put(dir, 'public/tiny.svg', line(1));
  put(dir, 'public/icon.svg', line(24));
  assert.equal(cli(dir, ['svg', '--write']).status, 0);
  assert.match(read(dir, 'public/tiny.svg'), /\.10123\.50456/);
  assert.match(read(dir, 'public/icon.svg'), /\.101\.505/);
});

test('svg advises about files without their own size', (t) => {
  const dir = bare(t);
  put(dir, 'public/icon.svg', svg);
  put(dir, 'public/sized.svg', svg.replace('<svg', '<svg width="10" height="10"'));
  put(dir, 'public/sprite.svg', svg.replace('<rect', '<symbol id="a"/><rect'));
  cli(dir, ['svg', '--write']);
  const r = cli(dir, ['svg']);
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /svg-size: 1 file\(s\).*public\/icon\.svg/);
  const page = (img) => put(dir, '.output/public/index.html', `<main>${img}</main>`);
  page('<img src="/icon.svg" width="10" height="10" alt="">');
  assert.doesNotMatch(cli(dir, ['svg']).out, /svg-size/, 'the page gives the size');
  page('<img src="/icon.svg" alt="">');
  assert.match(cli(dir, ['svg']).out, /svg-size: 1/);
  put(dir, 'ds7.config.json', JSON.stringify({ svg: { size: false } }));
  assert.doesNotMatch(cli(dir, ['svg']).out, /svg-size/);
});
