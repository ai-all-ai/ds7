// `ds7 compare`: what the last build had and this one no longer has.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { site, cli, put, edit, editPage, has } from './helpers.mjs';

const compare = (dir, ...args) => cli(dir, ['compare', ...args]);
const configure = (dir, value) =>
  edit(dir, 'ds7.config.json', (s) => JSON.stringify({ ...JSON.parse(s), compare: value }));
const OLD =
  '<section><h2>Winter service</h2><p>Studded tyres, a new chain and a full check before the first snow.</p><button aria-label="Book the winter check">Book</button><figure><img src="/_ipx/w_800/winter-800.a1b2c3d4.webp" alt="A bike in the snow"><figcaption>Our van in January</figcaption></figure><a href="/contact#winter">Ask</a><a href="https://maps.test/shop">Map</a></section>';
const withOld = (t) => {
  const dir = site(t, (d) => editPage(d, '/about', (h) => h.replace('</main>', `${OLD}</main>`)));
  assert.equal(compare(dir, '--save').status, 0);
  return dir;
};

test('compare asks for a saved build when there is none', (t) => {
  const r = compare(site(t));
  assert.equal(r.status, 1);
  assert.match(r.out, /npx ds7 compare --save/);
});

test('compare finds nothing when nothing changed, and accepts what moved, new widths and new hashes', (t) => {
  const dir = withOld(t);
  assert.match(compare(dir).out, /3 page\(s\) before, 3 now \(0 new\), nothing is gone/);
  const moved = OLD.replace('w_800/winter-800.a1b2c3d4', 'w_1200/winter-1200.e5f6a7b8');
  editPage(dir, '/about', (h) => h.replace(OLD, ''));
  editPage(dir, '/contact', (h) => h.replace('</main>', `${moved}</main>`));
  assert.match(compare(dir).out, /nothing is gone/);
});

test('compare lists every kind of lost content with its page, once', (t) => {
  const dir = withOld(t);
  editPage(dir, '/about', (h) => h.replace(OLD, ''));
  const r = compare(dir);
  assert.equal(r.status, 0, 'advice by default');
  for (const line of [
    /lost-heading: 1\n {2}\/about {2}"Winter service"/,
    /lost-text: 1\n {2}\/about {2}"Studded tyres/,
    /lost-label: 4/,
    /"Book the winter check"/,
    /"A bike in the snow"/,
    /"Our van in January"/,
    /lost-image: 1\n {2}\/about {2}winter/,
    /lost-link: 1\n {2}\/about {2}https:\/\/maps\.test\/shop/,
  ])
    assert.match(r.out, line);
  configure(dir, { mode: 'require' });
  assert.equal(compare(dir).status, 1);
  configure(dir, { mode: 'require', kinds: ['heading'], allow: ['^"Winter'] });
  assert.equal(compare(dir).status, 0);
  configure(dir, false);
  assert.match(compare(dir).out, /compare: off/);
});

test('compare counts a reworded text and shows it with --all', (t) => {
  const dir = withOld(t);
  editPage(dir, '/about', (h) =>
    h.replace('a full check before the first snow', 'a full check before the first frost'),
  );
  assert.match(compare(dir).out, /nothing is gone, 1 text\(s\) reworded/);
  assert.match(compare(dir, '--all').out, /first snow\.\n {4}-> Studded tyres.*first frost/);
});

test('compare lists a lost page and what was only there; working pages do not count', (t) => {
  const dir = withOld(t);
  put(dir, '.output/public/ui/index.html', '<h1>Brandbook</h1>');
  compare(dir, '--save');
  fs.rmSync(path.join(dir, '.output/public/about'), { recursive: true });
  fs.rmSync(path.join(dir, '.output/public/ui'), { recursive: true });
  const { findings, advice } = JSON.parse(compare(dir, '--json').stdout);
  assert.equal(advice, true);
  assert.deepEqual(
    findings.filter((f) => f.rule === 'lost-page').map((f) => f.where),
    ['/about'],
  );
  assert.ok(findings.some((f) => f.detail === '"Winter service"'));
  assert.ok(!findings.some((f) => f.detail.includes('Brandbook')));
});

test('compare takes another build folder instead of the saved one', (t) => {
  const dir = withOld(t);
  fs.cpSync(path.join(dir, '.output/public'), path.join(dir, 'before'), { recursive: true });
  fs.rmSync(path.join(dir, '.ds7'), { recursive: true });
  editPage(dir, '/about', (h) => h.replace(OLD, ''));
  assert.match(compare(dir, 'before').out, /"Winter service"/);
  assert.equal(compare(dir, 'missing').status, 1);
  assert.equal(has(dir, '.ds7/build.json'), false);
});
