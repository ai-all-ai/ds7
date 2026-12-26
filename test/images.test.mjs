// `ds7 images`: metadata strip and duplicate check (no dependency); variants and optimize need sharp and are tested only with it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { project, cli, put, read, edit, has } from './helpers.mjs';

let sharp = null;
try {
  sharp = createRequire(import.meta.url)('sharp');
} catch {
  /* optional */
}
const images = (dir, ...args) => cli(dir, ['images', ...args]);

// a 1x1 PNG, with an optional tEXt chunk (the kind of metadata generators leave)
const crc = (buf) => {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
};
const pngChunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};
const png = (text, pixel = [255, 0, 0]) =>
  Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0])),
    ...(text ? [pngChunk('tEXt', Buffer.from(`Software\0${text}`, 'latin1'))] : []),
    pngChunk('IDAT', zlib.deflateSync(Buffer.from([0, ...pixel]))),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);

test('images strip --check finds hidden metadata and strip removes it, pixels untouched', (t) => {
  const dir = project(t);
  put(dir, 'public/images/photo.png', png('Made by a generator'));
  const before = images(dir, 'strip', '--check');
  assert.equal(before.status, 1);
  assert.match(before.out, /1 file\(s\) carry hidden metadata/);
  assert.equal(images(dir, 'strip').status, 0);
  assert.ok(!read(dir, 'public/images/photo.png').includes('generator'));
  assert.ok(Buffer.from(read(dir, 'public/images/photo.png'), 'latin1').includes('IDAT'));
  assert.equal(images(dir, 'strip', '--check').status, 0);
});

test('images strip drops generator comments and metadata from an SVG', (t) => {
  const dir = project(t);
  put(
    dir,
    'public/icon.svg',
    '<svg><!-- Generator: Some Editor --><metadata>x</metadata><path d="M0 0"/></svg>',
  );
  images(dir, 'strip');
  assert.equal(read(dir, 'public/icon.svg'), '<svg><path d="M0 0"/></svg>');
});

test('images strip preserves C2PA provenance by default and removes it with --strip-rights', (t) => {
  const dir = project(t);
  const withC2pa = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0])),
    pngChunk('tEXt', Buffer.from('Software\0Generator', 'latin1')),
    pngChunk('caBX', Buffer.from('c2pa-manifest', 'latin1')),
    pngChunk('IDAT', zlib.deflateSync(Buffer.from([0, 255, 0, 0]))),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  put(dir, 'public/images/ai.png', withC2pa);
  assert.equal(images(dir, 'strip').status, 0);
  const kept = Buffer.from(read(dir, 'public/images/ai.png'), 'latin1');
  assert.ok(!kept.includes('Generator'));
  assert.ok(kept.includes('caBX'));
  assert.equal(images(dir, 'strip', '--check').status, 0);
  assert.equal(images(dir, 'strip', '--strip-rights').status, 0);
  const stripped = Buffer.from(read(dir, 'public/images/ai.png'), 'latin1');
  assert.ok(!stripped.includes('caBX'));

  put(
    dir,
    'public/ai.svg',
    '<svg xmlns:c2pa="https://c2pa.org"><!-- c2pa: signed --><!-- Generator: Tool --><path d="M0 0"/></svg>',
  );
  assert.equal(images(dir, 'strip').status, 0);
  assert.equal(
    read(dir, 'public/ai.svg'),
    '<svg xmlns:c2pa="https://c2pa.org"><!-- c2pa: signed --><path d="M0 0"/></svg>',
  );
  assert.equal(images(dir, 'strip', '--strip-rights').status, 0);
  assert.equal(read(dir, 'public/ai.svg'), '<svg><path d="M0 0"/></svg>');
});

test('images strip keeps the C2PA manifest inside SVG metadata and drops the rest of it', (t) => {
  const dir = project(t);
  const manifest = '<c2pa:manifest>AAAA</c2pa:manifest>';
  put(
    dir,
    'public/ai.svg',
    `<svg><metadata id="m" xmlns:c2pa="https://c2pa.org/manifest"><x>editor</x>${manifest}</metadata><path d="M0 0"/></svg>`,
  );
  assert.equal(images(dir, 'strip').status, 0);
  assert.equal(
    read(dir, 'public/ai.svg'),
    `<svg><metadata xmlns:c2pa="https://c2pa.org/manifest">${manifest}</metadata><path d="M0 0"/></svg>`,
  );
  assert.equal(images(dir, 'strip', '--check').status, 0);
  assert.equal(images(dir, 'strip', '--strip-rights').status, 0);
  assert.equal(read(dir, 'public/ai.svg'), '<svg><path d="M0 0"/></svg>');
});

test('images strip keeps C2PA and the Adobe colour marker of a JPEG, and drops EXIF', (t) => {
  const dir = project(t);
  const segment = (marker, text) => {
    const data = Buffer.from(text, 'latin1');
    const head = Buffer.from([0xff, marker, 0, 0]);
    head.writeUInt16BE(data.length + 2, 2);
    return Buffer.concat([head, data]);
  };
  put(
    dir,
    'public/images/ai.jpg',
    Buffer.concat([
      Buffer.from([0xff, 0xd8]),
      segment(0xe1, 'Exif\0\0camera'),
      segment(0xeb, 'JP\0\x01c2pa-manifest'),
      segment(0xee, 'Adobe\0d\0\0\0\0\x02'),
      Buffer.from([0xff, 0xda, 0, 2, 1, 2, 3, 0xff, 0xd9]),
    ]),
  );
  assert.equal(images(dir, 'strip').status, 0);
  const kept = read(dir, 'public/images/ai.jpg');
  assert.ok(!kept.includes('camera'));
  assert.ok(kept.includes('c2pa-manifest') && kept.includes('Adobe'));
  assert.equal(images(dir, 'strip', '--strip-rights').status, 0);
  const stripped = read(dir, 'public/images/ai.jpg');
  assert.ok(!stripped.includes('c2pa-manifest'));
  assert.ok(stripped.includes('Adobe'));
});

// ---- rights fields: creator, copyright, licence and AI marks survive as one small XMP block
const XMP_PACKET =
  '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF><rdf:Description xmp:CreatorTool="Some Editor" photoshop:Credit="Agency &amp; Co">' +
  '<dc:creator><rdf:Seq><rdf:li>Ana Ruiz</rdf:li></rdf:Seq></dc:creator><dc:rights><rdf:Alt><rdf:li xml:lang="x-default">© 2026 Ana Ruiz</rdf:li></rdf:Alt></dc:rights>' +
  '<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType></rdf:Description></rdf:RDF></x:xmpmeta>';
const withXmpPng = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  pngChunk('IHDR', Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0])),
  pngChunk('iTXt', Buffer.from(`XML:com.adobe.xmp\0\0\0\0\0${XMP_PACKET}`, 'utf8')),
  pngChunk('IDAT', zlib.deflateSync(Buffer.from([0, 255, 0, 0]))),
  pngChunk('IEND', Buffer.alloc(0)),
]);

test('images strip keeps the rights fields of a PNG and drops the editor data, once and for all', (t) => {
  const dir = project(t);
  put(dir, 'public/images/photo.png', withXmpPng);
  assert.equal(images(dir, 'strip').status, 0);
  const text = read(dir, 'public/images/photo.png');
  for (const kept of ['Ana Ruiz', '© 2026 Ana Ruiz', 'Agency &amp; Co', 'trainedAlgorithmicMedia'])
    assert.ok(text.includes(kept), kept);
  assert.ok(!text.includes('Some Editor'));
  assert.equal(images(dir, 'strip', '--check').status, 0);
  assert.equal(images(dir, 'strip', '--strip-rights').status, 0);
  assert.ok(!read(dir, 'public/images/photo.png').includes('Ana Ruiz'));
});

test('images strip drops the rights fields too when images.strip.rights is false', (t) => {
  const dir = project(t);
  put(dir, 'public/images/photo.png', withXmpPng);
  put(dir, 'ds7.config.json', JSON.stringify({ images: { strip: { rights: false } } }));
  assert.equal(images(dir, 'strip').status, 0);
  assert.ok(!read(dir, 'public/images/photo.png').includes('Ana Ruiz'));
});

test('images strip moves the EXIF and IPTC copyright of a JPEG into XMP', (t) => {
  const dir = project(t);
  const segment = (marker, data) => {
    const head = Buffer.from([0xff, marker, 0, 0]);
    head.writeUInt16BE(data.length + 2, 2);
    return Buffer.concat([head, data]);
  };
  // one directory entry: tag 0x8298 (copyright), type 2 (text), 12 bytes at offset 26
  const tiff = Buffer.from('4949' + '2a00' + '08000000' + '0100', 'hex');
  const entry = Buffer.from('9882' + '0200' + '0c000000' + '1a000000' + '00000000', 'hex');
  const exif = Buffer.concat([
    Buffer.from('Exif\0\0', 'latin1'),
    tiff,
    entry,
    Buffer.from('(c) Pat Lee\0', 'latin1'),
  ]);
  const byline = Buffer.from([0x1c, 2, 80, 0, 7, ...Buffer.from('Pat Lee')]);
  const iptc = Buffer.concat([
    Buffer.from('Photoshop 3.0\0' + '8BIM\x04\x04\0\0' + '\0\0\0\x0c', 'latin1'),
    byline,
  ]);
  const jfif = segment(0xe0, Buffer.from('JFIF\0\x01\x01\0\0\x01\0\x01\0\0', 'latin1'));
  put(
    dir,
    'public/images/photo.jpg',
    Buffer.concat([
      Buffer.from([0xff, 0xd8]),
      jfif,
      segment(0xe1, exif),
      segment(0xed, iptc),
      Buffer.from([0xff, 0xda, 0, 2, 1, 2, 3, 0xff, 0xd9]),
    ]),
  );
  assert.equal(images(dir, 'strip').status, 0);
  const text = read(dir, 'public/images/photo.jpg');
  assert.match(text, /<dc:creator><rdf:Seq><rdf:li>Pat Lee</);
  assert.match(text, /<dc:rights>.*\(c\) Pat Lee</);
  assert.ok(!text.includes('Exif') && !text.includes('8BIM'));
  assert.ok(text.indexOf('JFIF') < text.indexOf('http://ns.adobe.com/xap'));
  assert.equal(images(dir, 'strip', '--check').status, 0);
});

test('images strip keeps the licence of an SVG and drops the rest of its metadata', (t) => {
  const dir = project(t);
  put(
    dir,
    'public/icon.svg',
    '<svg><metadata id="m"><rdf:RDF><cc:Work><dc:format>image/svg+xml</dc:format><cc:license rdf:resource="https://creativecommons.org/licenses/by/4.0/"/><dc:creator><cc:Agent><dc:title>Kim</dc:title></cc:Agent></dc:creator></cc:Work></rdf:RDF></metadata><path d="M0 0"/></svg>',
  );
  assert.equal(images(dir, 'strip').status, 0);
  const text = read(dir, 'public/icon.svg');
  assert.match(
    text,
    /<cc:license rdf:resource="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/"\/>/,
  );
  assert.match(text, /<rdf:li>Kim<\/rdf:li>/);
  assert.ok(!text.includes('dc:format'));
  assert.equal(images(dir, 'strip', '--check').status, 0);
});

test(
  'images carries the rights fields into the variants and strip keeps them',
  { skip: !sharp },
  async (t) => {
    const dir = project(t);
    const big = await sharp({
      create: { width: 1000, height: 500, channels: 3, background: '#c33' },
    })
      .withXmp(
        XMP_PACKET.replace(
          '<rdf:RDF>',
          '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">',
        ),
      )
      .webp()
      .toBuffer();
    put(dir, 'public/images/hero.webp', big);
    assert.equal(images(dir).status, 0);
    const variant = () => fs.readFileSync(path.join(dir, 'public/images/hero-400.webp'));
    assert.ok(variant().includes('© 2026 Ana Ruiz'));
    assert.equal(images(dir, 'strip').status, 0);
    assert.ok(variant().includes('© 2026 Ana Ruiz') && variant().includes('<dc:title>'));
    assert.equal((await sharp(variant()).metadata()).width, 400);
    assert.equal(images(dir, 'strip', '--check').status, 0);
  },
);

test('images dupes reports the same picture saved twice', (t) => {
  const dir = project(t);
  put(dir, 'public/images/a.png', png());
  put(dir, 'public/images/b.png', png());
  put(dir, 'public/images/c.png', png(null, [0, 0, 255]));
  const r = images(dir, 'dupes');
  assert.equal(r.status, 1);
  assert.match(r.out, /identical: public\/images\/a\.png, public\/images\/b\.png/);
  assert.doesNotMatch(r.out, /c\.png/);
});

test('images is off when images is false', (t) => {
  const dir = project(t);
  edit(dir, 'ds7.config.json', (s) => JSON.stringify({ ...JSON.parse(s), images: false }));
  assert.match(images(dir, 'dupes').out, /images: off/);
});

test('images writes the responsive variants of a large picture', { skip: !sharp }, async (t) => {
  const dir = project(t);
  const big = await sharp({ create: { width: 1000, height: 500, channels: 3, background: '#c33' } })
    .webp()
    .toBuffer();
  put(dir, 'public/images/hero.webp', big);
  assert.equal(images(dir).status, 0);
  assert.deepEqual(JSON.parse(read(dir, 'app/data/image-variants.json')), {
    '/images/hero.webp': [400, 800],
  });
  assert.equal(images(dir, '--check').status, 0);
});

test('images writes AVIF responsive variants when enabled', { skip: !sharp }, async (t) => {
  const dir = project(t);
  edit(dir, 'ds7.config.json', (s) =>
    JSON.stringify({
      ...JSON.parse(s),
      images: {
        dir: 'public/images',
        formats: ['webp', 'avif'],
        widths: [400, 800],
        minWidth: 900,
      },
    }),
  );
  const big = await sharp({
    create: { width: 1000, height: 500, channels: 3, background: '#c33' },
  })
    .webp()
    .toBuffer();
  put(dir, 'public/images/hero.webp', big);
  assert.equal(images(dir).status, 0);
  assert.ok(has(dir, 'public/images/hero-400.avif'));
  assert.ok(has(dir, 'public/images/hero-400.webp'));
});

test('images.names writes a file that gives a picture by its name', { skip: !sharp }, async (t) => {
  const dir = project(t);
  const config = {
    images: { dir: 'public/images', widths: [400], minWidth: 600, names: 'app/data/images.ts' },
  };
  edit(dir, 'ds7.config.json', (s) => JSON.stringify({ ...JSON.parse(s), ...config }));
  const make = (width, height) =>
    sharp({ create: { width, height, channels: 3, background: '#c33' } })
      .webp()
      .toBuffer();
  put(dir, 'public/images/team/anna.webp', await make(1000, 500));
  put(dir, 'public/images/small.webp', await make(100, 50));
  put(dir, 'public/images/two.webp', await make(20, 10));
  put(dir, 'public/images/two.png', png());
  assert.equal(images(dir).status, 0);
  const file = read(dir, 'app/data/images.ts');
  assert.match(
    file,
    /'team\/anna': \{ src: '\/images\/team\/anna\.webp', width: 1000, height: 500, srcset: '\/images\/team\/anna-400\.webp 400w, \/images\/team\/anna\.webp 1000w' \}/,
  );
  assert.match(file, /'small': \{ src: '\/images\/small\.webp', width: 100, height: 50 \}/);
  assert.match(file, /'two\.png'[\s\S]*'two\.webp'/, 'the same name twice keeps the ending');
  assert.equal(images(dir, '--check').status, 0);
  put(dir, 'public/images/new.webp', await make(20, 20));
  const stale = images(dir, '--check');
  assert.equal(stale.status, 1);
  assert.match(stale.out, /app\/data\/images\.ts/);
});
