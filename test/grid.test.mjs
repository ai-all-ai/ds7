// `ds7 grid`: the parts of a block against the column lines, measured in a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cli, put, read, tmp } from './helpers.mjs';
import { noBrowser } from './browser.mjs';

const CSS = `:root { --grid-gutter: 16px } body { margin: 0 }
.band { background: #eee } .page { max-width: 1168px; margin: auto; padding: 0 32px }
.row { display: grid; column-gap: 16px } .row > * { min-height: 20px }`;
const page = (t, blocks, { config = {}, css = CSS, attrs = '' } = {}) => {
  const dir = tmp(t);
  put(dir, 'ds7.config.json', JSON.stringify(config));
  put(
    dir,
    '.output/public/index.html',
    `<!doctype html><title>x</title><style>${css}</style><main>${blocks
      .map(
        (columns) =>
          `<section class="band"><div class="page" ${attrs}><div class="row" style="grid-template-columns:${columns}"><p>a</p><p>b</p></div></div></section>`,
      )
      .join('')}</main>`,
  );
  return dir;
};
const COLS4 = 'calc((100% - 11 * 16px) * 4 / 12 + 3 * 16px) minmax(0, 1fr)';
const opts = { skip: noBrowser };

test(
  'grid passes parts that start on a column line, on a page with full-width bands',
  opts,
  (t) => {
    const r = cli(page(t, [COLS4, '1fr 1fr', 'repeat(12, 1fr)']), ['grid']);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /6 grid\(s\) checked, all on the column lines/);
  },
);

test(
  'grid advises on parts divided by unequal fr, and fails when grid.mode is "require"',
  opts,
  (t) => {
    const r = cli(page(t, ['4fr 8fr']), ['grid']);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /off-grid: section\.band > div\.row: column 2 starts \d+px off a line/);
    const strict = cli(page(t, ['4fr 8fr'], { config: { grid: { mode: 'require' } } }), ['grid']);
    assert.equal(strict.status, 1, strict.out);
  },
);

test('grid leaves out five equal cards and the selectors of grid.skip', opts, (t) => {
  assert.match(cli(page(t, ['repeat(5, 1fr)']), ['grid']).out, /0 grid\(s\) checked/);
  const skipped = page(t, ['4fr 8fr'], { config: { grid: { skip: ['.band'] } } });
  assert.match(cli(skipped, ['grid']).out, /0 grid\(s\) checked/);
});

test('grid says so when there is no container or no gutter to measure with', opts, (t) => {
  const none = page(t, [COLS4], {
    css: ':root { --grid-gutter: 16px } body { margin: 0 } .row { display: grid }',
  });
  assert.match(cli(none, ['grid']).out, /no-container/);
  assert.match(
    cli(page(t, [COLS4], { css: CSS.replace('--grid-gutter', '--x') }), ['grid']).out,
    /no-gutter/,
  );
});

test('grid takes the element with data-dev-grid as the container', opts, (t) => {
  const css = CSS.replace('max-width: 1168px; ', '');
  assert.match(
    cli(page(t, [COLS4], { css, attrs: 'data-dev-grid' }), ['grid']).out,
    /2 grid\(s\) checked, all on/,
  );
});

test('grid does not take centred prose for the container', opts, (t) => {
  const css = `${CSS.replace('max-width: 1168px; ', '')} .page > p { max-width: 600px; margin: auto }`;
  const dir = page(t, [COLS4], { css });
  const file = '.output/public/index.html';
  put(
    dir,
    file,
    read(dir, file).replace('<div class="row"', '<p>One</p><p>Two</p><div class="row"'),
  );
  assert.match(cli(dir, ['grid']).out, /2 grid\(s\) checked, all on/);
});

test(
  'grid lists a heading that starts before the content, not a centred or hidden one',
  opts,
  (t) => {
    const dir = page(t, [COLS4]);
    const file = '.output/public/index.html';
    const html = read(dir, file);
    const withHeads = (heads) =>
      put(dir, file, html.replace('<main>', `<main><section class="hero">${heads}</section>`));
    withHeads('<h1 class="big">Hello</h1>');
    assert.match(
      cli(dir, ['grid']).out,
      /heading-outside: section\.hero > h1\.big: starts \d+px before the content/,
    );
    withHeads(
      '<h1 style="text-align:center">Hello</h1><h2 style="position:absolute;width:1px;overflow:hidden">Hi</h2><div class="page"><h2>In place</h2></div><div aria-hidden="true"><h3>Copy</h3></div>',
    );
    assert.doesNotMatch(cli(dir, ['grid']).out, /heading-outside/);
  },
);

test('grid is off when grid is false', (t) => {
  assert.match(cli(page(t, [COLS4], { config: { grid: false } }), ['grid']).out, /grid: off/);
});

test(
  'grid takes the padding of the sections for the container when one block is narrower',
  opts,
  (t) => {
    const css = `${CSS} .pad { padding: 0 60px } .narrow { max-width: 400px; margin: auto }`;
    const dir = page(t, [], { css });
    const section = `<section class="pad"><h2>Title</h2><div class="row" style="grid-template-columns:1fr 1fr"><p>a</p><p>b</p></div></section>`;
    const bar = '<div class="row" style="grid-template-columns:123px 1fr"><p>a</p><p>b</p></div>';
    put(
      dir,
      '.output/public/index.html',
      `<!doctype html><title>x</title><style>${css}</style><header class="pad">${bar}</header><main>${section.repeat(4)}<section class="band"><div class="narrow"><p>x</p></div></section>
<section class="pad"><div class="row" style="grid-template-columns:repeat(3, 40%); column-gap: 5px; overflow-x: auto"><p>a</p><p>b</p><p>c</p></div></section></main>`,
    );
    const r = cli(dir, ['grid']);
    assert.match(r.out, /8 grid\(s\) checked, all on the column lines/);
  },
);
