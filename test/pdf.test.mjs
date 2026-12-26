// `ds7 pdf`: a PDF file is printed from its page. Writing needs a browser; the check does not.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { site, cli, put, read, has, editPage } from './helpers.mjs';
import { noBrowser } from './browser.mjs';

let sharp = null;
try {
  sharp = createRequire(import.meta.url)('sharp');
} catch {
  /* optional */
}
const config = (dir, pdf) => put(dir, 'ds7.config.json', JSON.stringify({ pdf }));
const pages = { '/about': 'files/about.pdf' };

test('pdf without pages says how to list them, and false switches it off', (t) => {
  const dir = site(t);
  assert.match(cli(dir, ['pdf']).out, /no page to print/);
  config(dir, false);
  const r = cli(dir, ['pdf', '--check']);
  assert.equal(r.status, 0);
  assert.match(r.out, /off/);
});

test('pdf names a page that is not in the build', (t) => {
  const dir = site(t);
  config(dir, { pages: { '/nowhere': 'x.pdf' } });
  const r = cli(dir, ['pdf', '--check']);
  assert.equal(r.status, 1);
  assert.match(r.out, /\/nowhere is not in the build/);
});

test('pdf --check fails while a file is missing', (t) => {
  const dir = site(t);
  config(dir, { pages });
  const r = cli(dir, ['pdf', '--check']);
  assert.equal(r.status, 1);
  assert.match(r.out, /1 missing or older[\s\S]*\/about {2}\/files\/about\.pdf/);
});

test('pdf prints the page and --check notices a changed text', { skip: noBrowser }, async (t) => {
  const dir = site(t);
  config(dir, { pages });
  // small text, so the page fits one sheet whatever fonts the machine has
  editPage(dir, '/about', (s) =>
    s.replace(
      '</main>',
      '<style>main * { font: 10px/1.2 serif }</style><p data-pdf-skip><a href="/files/about.pdf">PDF</a></p><img src="/photo.webp" alt="x" width="200" height="150"></main><a href="#m" style="position:fixed;bottom:0">Skip</a>',
    ),
  );
  // a noisy photo: unpacked it would take a megabyte
  if (sharp)
    await sharp({
      create: {
        width: 800,
        height: 600,
        channels: 3,
        background: '#888',
        noise: { type: 'gaussian', mean: 128, sigma: 40 },
      },
    })
      .webp()
      .toFile(path.join(dir, '.output/public/photo.webp'));
  const r = cli(dir, ['pdf']);
  assert.equal(r.status, 0, r.out);
  const file = fs.readFileSync(path.join(dir, 'public/files/about.pdf'));
  assert.equal(file.toString('latin1', 0, 5), '%PDF-');
  if (sharp) assert.match(file.toString('latin1'), /DCTDecode/, 'the photo is a JPEG inside');
  assert.doesNotMatch(
    file.toString('latin1'),
    /\/URI/,
    'neither the download link nor the fixed one',
  );
  assert.ok(has(dir, '.output/public/files/about.pdf'));
  const record = JSON.parse(read(dir, 'app/data/pdf.json'))['/about'];
  assert.equal(record.bytes, file.length);
  assert.equal(record.pages, 1);
  assert.equal(cli(dir, ['pdf', '--check']).status, 0);
  editPage(dir, '/about', (s) =>
    s.replace('>PDF</a>', '>PDF, 1 page</a>').replace('<body', '<body data-x'),
  );
  assert.equal(cli(dir, ['pdf', '--check']).status, 0, 'the link itself is not part of the text');
  editPage(dir, '/about', (s) =>
    s.replace('</main>', '<p style="break-before: page">New price</p></main>'),
  );
  assert.equal(cli(dir, ['pdf', '--check']).status, 1);
  assert.equal(cli(dir, ['pdf']).status, 0);
  assert.equal(JSON.parse(read(dir, 'app/data/pdf.json'))['/about'].pages, 2);
});
