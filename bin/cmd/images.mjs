#!/usr/bin/env node
// `ds7 images`: the image pipeline of public/. Settings: "images" in ds7.config.json (CONFIG.md).
//   ds7 images [--check]                       responsive WebP variants (name-400.webp ...) of the large pictures and their manifest
//   ds7 images optimize [--dry|--check|--adopt] re-encode each WebP once at images.optimize.quality, recorded so it never runs twice
//   ds7 images strip [--check|--verify|--strip-rights] [DIR…] remove hidden metadata (EXIF, XMP, text chunks, comments);
//                                              creator, copyright, licence and AI fields stay in one small XMP block and
//                                              C2PA provenance stays as it is, unless --strip-rights is passed; WebP in public/
//                                              gets a small XMP block with a title and keywords from the file name
//   ds7 images dupes                           pictures used twice: identical files, and near copies by a perceptual hash
// strip needs nothing; the other modes need sharp from the project (npm install --save-dev sharp).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadConfig } from '../lib/config.mjs';
import { requireOptional, optional } from '../lib/optional.mjs';
import { imageSize } from '../lib/image-size.mjs';
import { walk } from '../lib/cli.mjs';
import {
  XMP_JPEG,
  XMP_PNG,
  escapeXml,
  hasRights,
  mergeRights,
  rdf,
  rightsFromExif,
  rightsFromIptc,
  rightsFromPngText,
  rightsFromXmp,
  xmpPacket,
} from '../lib/image-rights.mjs';

const cfg = loadConfig().images;
const argv = process.argv.slice(2);
const mode = ['optimize', 'strip', 'dupes'].includes(argv[0]) ? argv[0] : 'variants';
const has = (f) => argv.includes(`--${f}`);
const VARIANT = /-(\d{2,4})\.(webp|avif)$/;
const posix = (f) => f.split(path.sep).join('/');
const urlOf = (f) => '/' + posix(path.relative(cfg.publicDir, f));
const kb = (n) => `${Math.round(n / 1024)} kB`;

// ---- variants
// The file of images.names: a picture is called by its name, a wrong name is a type error, and width, height and srcset come with it:
//   <UiImg v-bind="image('team/anna')" alt="Anna at the workbench" />
function namesFile(pictures) {
  const nameOf = (file) => posix(path.relative(cfg.dir, file)).replace(/\.\w+$/, '');
  const count = {};
  for (const { file } of pictures) count[nameOf(file)] = (count[nameOf(file)] ?? 0) + 1;
  const q = (s) => `'${s.replace(/[\\']/g, '\\$&')}'`;
  const rows = pictures
    .map(({ file, width, height, variants }) => {
      // two pictures that differ only in the ending keep it
      const name = count[nameOf(file)] > 1 ? posix(path.relative(cfg.dir, file)) : nameOf(file);
      const src = urlOf(file);
      const srcset = [...variants, { url: src, width }].map(
        (v) => `${encodeURI(v.url)} ${v.width}w`,
      );
      const parts = [`src: ${q(src)}`, `width: ${width}`, `height: ${height}`];
      if (variants.length) parts.push(`srcset: ${q(srcset.join(', '))}`);
      return [name, `  ${q(name)}: { ${parts.join(', ')} },\n`];
    })
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, row]) => row)
    .join('');
  return `// Written by \`ds7 images\`: every picture of ${posix(cfg.dir)} by name. Do not edit.
// prettier-ignore
export const images = {
${rows}} satisfies Record<string, { src: string; width: number; height: number; srcset?: string }>;

export type ImageName = keyof typeof images;
export const image = (name: ImageName): { src: string; width: number; height: number; srcset?: string } =>
  images[name];
`;
}

async function variants() {
  const sharp = requireOptional('sharp', 'ds7 images');
  const check = has('check');
  const sources = walk(cfg.dir).filter(
    (f) => /\.(webp|jpe?g|png|avif)$/i.test(f) && !VARIANT.test(f),
  );
  const manifest = {};
  const named = [];
  const stale = [];
  let built = 0;
  for (const file of sources) {
    const meta = await sharp(file).metadata();
    if (!meta.width) continue;
    // a photo from a phone may be stored on its side: the browser turns it
    const turned = meta.orientation >= 5;
    const picture = {
      file,
      width: turned ? meta.height : meta.width,
      height: turned ? meta.width : meta.height,
      variants: [],
    };
    named.push(picture);
    if (meta.width < cfg.minWidth) continue;
    const stem = path.join(path.dirname(file), path.basename(file).replace(/\.\w+$/, ''));
    const made = [];
    for (const w of cfg.widths) {
      if (w >= meta.width) continue;
      made.push(w);
      for (const format of cfg.formats) {
        const ext = format === 'avif' ? 'avif' : 'webp';
        const out = `${stem}-${w}.${ext}`;
        if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) continue;
        if (check) stale.push(out);
        else {
          const resized = sharp(file).resize({ width: w, withoutEnlargement: true });
          if (ext === 'avif') await resized.avif({ quality: cfg.quality }).toFile(out);
          else {
            const webp = await resized.webp({ quality: cfg.quality }).toBuffer();
            fs.writeFileSync(out, withRights(webp, fs.readFileSync(file)));
          }
          built++;
        }
      }
    }
    if (made.length) manifest[urlOf(file)] = made;
    const ext = cfg.formats.includes('webp') ? 'webp' : 'avif';
    picture.variants = made.map((w) => ({ url: urlOf(`${stem}-${w}.${ext}`), width: w }));
  }
  const names = cfg.names ? namesFile(named) : '';
  if (check && cfg.names) {
    const written = fs.existsSync(cfg.names) ? fs.readFileSync(cfg.names, 'utf8') : '';
    if (written.replace(/\r\n/g, '\n') !== names) stale.push(cfg.names);
  }
  if (check) {
    console.log(
      stale.length
        ? `images: ${stale.length} variant(s) missing or older than their picture`
        : 'images: every variant is up to date',
    );
    for (const f of stale.slice(0, 20)) console.log(`  ${posix(f)}`);
    process.exit(stale.length ? 1 : 0);
  }
  if (cfg.manifest && Object.keys(manifest).length) {
    fs.mkdirSync(path.dirname(cfg.manifest), { recursive: true });
    fs.writeFileSync(cfg.manifest, JSON.stringify(manifest, null, 2) + '\n');
  }
  if (cfg.names) {
    fs.mkdirSync(path.dirname(cfg.names), { recursive: true });
    fs.writeFileSync(cfg.names, names);
  }
  console.log(
    `images: ${built} variant(s) written${cfg.manifest ? `, manifest ${cfg.manifest}` : ''}`,
  );
}

// ---- optimize: the record keeps the size of the picture data (VP8, VP8L, ALPH chunks), so metadata changes do not matter
function webpChunks(buf) {
  const out = [];
  for (let i = 12; i + 8 <= buf.length;) {
    const size = buf.readUInt32LE(i + 4);
    out.push({ type: buf.toString('latin1', i, i + 4), data: buf.subarray(i + 8, i + 8 + size) });
    i += 8 + size + (size & 1);
  }
  return out;
}
const payload = (buf) =>
  webpChunks(buf)
    .filter((c) => ['VP8 ', 'VP8L', 'ALPH'].includes(c.type))
    .reduce((a, c) => a + c.data.length, 0);

async function optimize() {
  const o = cfg.optimize;
  const files = walk(cfg.dir)
    .filter((f) => /\.webp$/i.test(f) && !VARIANT.test(f))
    .sort();
  const record =
    !has('adopt') && fs.existsSync(o.record) ? JSON.parse(fs.readFileSync(o.record, 'utf8')) : {};
  const save = () => {
    fs.mkdirSync(path.dirname(o.record), { recursive: true });
    fs.writeFileSync(
      o.record,
      JSON.stringify(Object.fromEntries(Object.entries(record).sort()), null, 0) + '\n',
    );
  };
  const done = (f) => record[urlOf(f)] === payload(fs.readFileSync(f));
  if (has('check')) {
    const open = files.filter((f) => fs.statSync(f).size > o.checkOverKB * 1024 && !done(f));
    console.log(
      `images optimize: ${files.length} picture(s), ${open.length} over ${o.checkOverKB} kB not optimised`,
    );
    for (const f of open.slice(0, 20)) console.log(`  ${posix(f)}`);
    if (open.length) console.log('Run: ds7 images optimize');
    process.exit(open.length ? 1 : 0);
  }
  if (has('adopt')) {
    for (const f of files) record[urlOf(f)] = payload(fs.readFileSync(f));
    save();
    console.log(`images optimize: ${files.length} picture(s) recorded as already optimised`);
    return;
  }
  const sharp = requireOptional('sharp', 'ds7 images optimize');
  const dry = has('dry');
  // PSNR of the colour over the visible pixels: above ~38 dB the eye sees no difference
  const psnr = async (a, b) => {
    const [x, y] = await Promise.all([a, b].map((s) => sharp(s).ensureAlpha().raw().toBuffer()));
    let sum = 0;
    let n = 0;
    for (let i = 0; i < x.length; i += 4) {
      if (x[i + 3] < 8) continue;
      for (let c = 0; c < 3; c++) sum += (x[i + c] - y[i + c]) ** 2;
      n += 3;
    }
    return n ? 10 * Math.log10((255 * 255) / (sum / n || 1e-9)) : 99;
  };
  let before = 0;
  let after = 0;
  let changed = 0;
  const low = [];
  for (const file of files) {
    const src = fs.readFileSync(file);
    before += src.length;
    if (record[urlOf(file)] === payload(src)) {
      after += src.length;
      continue;
    }
    const made = await sharp(src)
      .webp({ quality: o.quality, alphaQuality: o.alphaQuality, effort: 6, smartSubsample: true })
      .toBuffer();
    const out = withRights(made, src);
    if (out.length > src.length * (1 - o.minSaving)) {
      after += src.length;
      if (!dry) record[urlOf(file)] = payload(src);
      continue;
    }
    const db = await psnr(src, out);
    if (db < o.minPsnr) low.push(`${posix(file)} ${db.toFixed(1)} dB`);
    after += out.length;
    changed++;
    if (!dry) {
      fs.writeFileSync(file, out);
      record[urlOf(file)] = payload(out);
    }
    console.log(
      `  ${kb(src.length).padStart(8)} -> ${kb(out.length).padStart(8)}  ${db.toFixed(1)} dB  ${posix(file)}`,
    );
  }
  if (!dry) save();
  console.log(
    `images optimize${dry ? ' (dry run)' : ''}: ${changed} picture(s) rewritten, ${kb(before)} -> ${kb(after)}`,
  );
  if (low.length)
    console.log(`Look at these by eye (PSNR under ${o.minPsnr} dB):\n  ${low.join('\n  ')}`);
}

// ---- strip
const humanize = (file) => {
  const stem = path
    .basename(file)
    .replace(/\.\w+$/, '')
    .replace(/-\d{2,4}$/, '')
    .replace(/^\d+[-_]/, '');
  const text = stem.replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};
// title and keywords from the file name, as RDF inside the XMP block
const titleRdf = (title) => {
  const stop = new Set(cfg.strip.stopwords);
  const words = [
    ...new Set(
      title
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2 && !stop.has(w)),
    ),
  ];
  const t = escapeXml(title);
  const kw = words.map((k) => `<rdf:li>${escapeXml(k)}</rdf:li>`).join('');
  return `<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${t}</rdf:li></rdf:Alt></dc:title><dc:description><rdf:Alt><rdf:li xml:lang="x-default">${t}</rdf:li></rdf:Alt></dc:description><dc:subject><rdf:Bag>${kw}</rdf:Bag></dc:subject>`;
};
const xmp = (title, rights) =>
  title === null ? xmpPacket(rights) : xmpPacket(rights, titleRdf(title), ['dc']);
const chunk = (type, data) => {
  const head = Buffer.alloc(8);
  head.write(type, 0, 'latin1');
  head.writeUInt32LE(data.length, 4);
  return Buffer.concat([head, data, Buffer.alloc(data.length & 1)]);
};
const keepRights = (stripRights) => cfg.strip.rights && !stripRights;
const webpRights = (chunks) => {
  const data = (type) => chunks.find((c) => c.type === type)?.data;
  return mergeRights(
    rightsFromXmp((data('XMP ') ?? '').toString('utf8')),
    rightsFromExif(data('EXIF') ?? Buffer.alloc(0)),
  );
};
function cleanWebp(file, buf, wantTitle, stripRights, given = null) {
  const drop = stripRights ? ['EXIF', 'XMP ', 'C2PA'] : ['EXIF', 'XMP '];
  const before = webpChunks(buf);
  const rights = given ?? (keepRights(stripRights) ? webpRights(before) : {});
  const chunks = before.filter((c) => !drop.includes(c.type));
  const wantXmp = wantTitle || hasRights(rights);
  let vp8x = chunks.find((c) => c.type === 'VP8X');
  if (!vp8x && wantXmp) {
    const size = imageSize(buf);
    if (!size) throw new Error('size unknown');
    const vp8l = chunks.find((c) => c.type === 'VP8L');
    const data = Buffer.alloc(10);
    data[0] = vp8l && vp8l.data[4] & 0x10 ? 0x10 : 0; // alpha flag of a lossless picture
    data.writeUIntLE(size.width - 1, 4, 3);
    data.writeUIntLE(size.height - 1, 7, 3);
    vp8x = { type: 'VP8X', data };
    chunks.unshift(vp8x);
  }
  if (vp8x) {
    vp8x.data = Buffer.from(vp8x.data);
    vp8x.data[0] = (vp8x.data[0] & ~0x0c) | (wantXmp ? 0x04 : 0); // EXIF and XMP flags
  }
  if (wantXmp) chunks.push({ type: 'XMP ', data: xmp(wantTitle ? humanize(file) : null, rights) });
  const body = Buffer.concat(chunks.map((c) => chunk(c.type, c.data)));
  const riff = Buffer.alloc(12);
  riff.write('RIFF', 0, 'latin1');
  riff.writeUInt32LE(body.length + 4, 4);
  riff.write('WEBP', 8, 'latin1');
  return Buffer.concat([riff, body]);
}
// CRC-32 of a PNG chunk (zlib.crc32 needs Node 20.15)
const crc32 = (buf) => {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
};
const pngChunk = (type, data) => {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
};
const pngChunks = (buf) => {
  const out = [];
  for (let i = 8; i + 12 <= buf.length;) {
    const size = buf.readUInt32BE(i);
    out.push({
      type: buf.toString('latin1', i + 4, i + 8),
      data: buf.subarray(i + 8, i + 8 + size),
      raw: buf.subarray(i, i + 12 + size),
    });
    i += 12 + size;
  }
  return out;
};
const pngRights = (chunks) => {
  const text = chunks
    .filter((c) => ['tEXt', 'zTXt', 'iTXt'].includes(c.type))
    .map((c) => rightsFromPngText(c.type, c.data));
  const exif = chunks.find((c) => c.type === 'eXIf');
  return mergeRights(...text, exif ? rightsFromExif(exif.data) : {});
};
function cleanPng(buf, stripRights) {
  const chunks = pngChunks(buf);
  const drop = ['tEXt', 'iTXt', 'zTXt', 'eXIf', ...(stripRights ? ['caBX'] : [])];
  const rights = keepRights(stripRights) ? pngRights(chunks) : {};
  const parts = chunks.filter((c) => !drop.includes(c.type)).map((c) => c.raw);
  // right after IHDR, uncompressed, as the XMP specification asks
  if (hasRights(rights))
    parts.splice(
      1,
      0,
      pngChunk('iTXt', Buffer.concat([Buffer.from(`${XMP_PNG}\0\0\0\0\0`), xmpPacket(rights)])),
    );
  return Buffer.concat([buf.subarray(0, 8), ...parts]);
}
// JPEG: keep JFIF (APP0), ICC (APP2), Adobe (APP14, which says how the colours are stored) and the image;
// drop EXIF, XMP, IPTC (APP1, APP13 ...) and comments. C2PA sits in JUMBF boxes in APP11, marked "JP".
function jpegSegments(buf) {
  const segments = [];
  let i = 2;
  while (i + 4 <= buf.length && buf[i] === 0xff && buf[i + 1] !== 0xda) {
    const size = buf.readUInt16BE(i + 2);
    segments.push({
      marker: buf[i + 1],
      data: buf.subarray(i + 4, i + 2 + size),
      raw: buf.subarray(i, i + 2 + size),
    });
    i += 2 + size;
  }
  return { segments, image: buf.subarray(i) };
}
const jpegRights = (segments) => {
  const starts = (s, text) => s.data.toString('latin1', 0, text.length) === text;
  const app1 = segments.filter((s) => s.marker === 0xe1);
  const packet = app1.find((s) => starts(s, XMP_JPEG));
  const exif = app1.find((s) => starts(s, 'Exif\0\0'));
  const iptc = segments.find((s) => s.marker === 0xed);
  return mergeRights(
    packet ? rightsFromXmp(packet.data.toString('utf8', XMP_JPEG.length)) : {},
    iptc ? rightsFromIptc(iptc.data) : {},
    exif ? rightsFromExif(exif.data) : {},
  );
};
function cleanJpeg(buf, stripRights) {
  const { segments, image } = jpegSegments(buf);
  const rights = keepRights(stripRights) ? jpegRights(segments) : {};
  const kept = segments.filter(({ marker, data }) => {
    const id = data.toString('latin1', 0, 5);
    if (marker === 0xe2 || (marker === 0xee && id === 'Adobe')) return true;
    if (marker === 0xeb && id.startsWith('JP')) return !stripRights;
    return !((marker >= 0xe1 && marker <= 0xef) || marker === 0xfe);
  });
  const parts = kept.map((s) => s.raw);
  if (hasRights(rights)) {
    const data = Buffer.concat([Buffer.from(XMP_JPEG, 'latin1'), xmpPacket(rights)]);
    if (data.length > 0xfffd) throw new Error('rights text too long for a JPEG segment');
    const head = Buffer.from([0xff, 0xe1, 0, 0]);
    head.writeUInt16BE(data.length + 2, 2);
    parts.splice(kept[0]?.marker === 0xe0 ? 1 : 0, 0, head, data); // JFIF stays first
  }
  return Buffer.concat([buf.subarray(0, 2), ...parts, image]);
}
const cleanSvg = (text, stripRights) => {
  // <metadata> keeps two things: the rights fields, and the C2PA manifest (a <c2pa:manifest> element)
  let out = text.replace(/<metadata\b[^>]*?(?:\/>|>[\s\S]*?<\/metadata>)\s*/gi, (block) => {
    if (stripRights) return '';
    const rights = cfg.strip.rights ? rightsFromXmp(block) : {};
    const manifest = block.match(/<c2pa:manifest\b[^>]*>[\s\S]*?<\/c2pa:manifest>/i)?.[0] ?? '';
    if (!manifest && !hasRights(rights)) return '';
    // the prefix may be declared on <metadata> itself, which must then stay valid XML
    const ns = manifest && (block.match(/^<metadata\b[^>]*?(\sxmlns:c2pa="[^"]*")/i)?.[1] ?? '');
    return `<metadata${ns}>${hasRights(rights) ? rdf(rights) : ''}${manifest}</metadata>`;
  });
  if (stripRights) out = out.replace(/\sxmlns:c2pa="[^"]*"/gi, '');
  const drop = stripRights
    ? /(generator|created with|adobe|inkscape|sketch|figma|c2pa)/i
    : /(generator|created with|adobe|inkscape|sketch|figma)/i;
  return out.replace(/<!--([\s\S]*?)-->\s*/g, (match, body) => {
    if (!stripRights && /c2pa/i.test(body)) return match;
    return drop.test(body) ? '' : match;
  });
};
// sharp writes a new file without metadata: give a WebP made from a picture the rights fields of that picture
function withRights(made, source) {
  if (!cfg.strip.rights) return made;
  const read = {
    RIFF: () => webpRights(webpChunks(source)),
    '\x89PNG': () => pngRights(pngChunks(source)),
  }[source.toString('latin1', 0, 4)];
  const rights =
    source[0] === 0xff && source[1] === 0xd8 ? jpegRights(jpegSegments(source).segments) : read?.();
  return rights && hasRights(rights) ? cleanWebp('', made, false, false, rights) : made;
}

async function strip() {
  const dirs = argv.slice(1).filter((a) => !a.startsWith('--'));
  if (!dirs.length) dirs.push(...cfg.strip.dirs);
  const check = has('check');
  const stripRights = has('strip-rights');
  const sharp = has('verify') ? requireOptional('sharp', 'ds7 images strip --verify') : null;
  const pixels = async (b) =>
    crypto
      .createHash('sha1')
      .update(await sharp(b).ensureAlpha().raw().toBuffer())
      .digest('hex');
  const pub = path.resolve(cfg.publicDir) + path.sep;
  let changed = 0;
  const dirty = [];
  for (const file of dirs.flatMap((d) => walk(d))) {
    const ext = path.extname(file).toLowerCase();
    if (!['.webp', '.png', '.jpg', '.jpeg', '.svg'].includes(ext)) continue;
    const buf = fs.readFileSync(file);
    let next;
    try {
      if (ext === '.webp')
        next = cleanWebp(
          file,
          buf,
          cfg.strip.xmp && path.resolve(file).startsWith(pub),
          stripRights,
        );
      else if (ext === '.svg')
        next = Buffer.from(cleanSvg(buf.toString('utf8'), stripRights), 'utf8');
      else if (ext === '.png') next = cleanPng(buf, stripRights);
      else next = cleanJpeg(buf, stripRights);
    } catch (e) {
      console.log(`  skipped ${posix(file)}: ${e.message}`);
      continue;
    }
    if (next.equals(buf)) continue;
    if (check) {
      dirty.push(posix(file));
      continue;
    }
    if (sharp && ext !== '.svg' && (await pixels(buf)) !== (await pixels(next))) {
      console.log(`  pixels would change, left as is: ${posix(file)}`);
      continue;
    }
    fs.writeFileSync(`${file}.tmp`, next);
    fs.renameSync(`${file}.tmp`, file);
    changed++;
  }
  if (check) {
    console.log(
      dirty.length
        ? `images strip: ${dirty.length} file(s) carry hidden metadata`
        : 'images strip: no hidden metadata',
    );
    for (const f of dirty.slice(0, 20)) console.log(`  ${f}`);
    if (dirty.length) console.log('Run: ds7 images strip');
    process.exit(dirty.length ? 1 : 0);
  }
  console.log(`images strip: ${changed} file(s) cleaned in ${dirs.join(', ')}`);
}

// ---- dupes: the same picture used twice (an owner rule: each photo once). dHash: 9x8 greyscale, one bit per neighbour pair
async function dupes() {
  const sharp = optional('sharp');
  const files = walk(cfg.dir)
    .filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f) && !VARIANT.test(f))
    .sort();
  const groups = [];
  const bySha = new Map();
  for (const f of files) {
    const h = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
    bySha.set(h, [...(bySha.get(h) ?? []), f]);
  }
  for (const same of bySha.values()) if (same.length > 1) groups.push(['identical', same]);
  if (sharp) {
    const hashes = [];
    for (const f of files) {
      try {
        const px = await sharp(f).greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
        let bits = 0n;
        for (let y = 0; y < 8; y++)
          for (let x = 0; x < 8; x++)
            bits = (bits << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
        // a flat picture (one colour, a plain cut-out) has almost no edges: its hash says nothing
        const ones = [...bits.toString(2)].filter((c) => c === '1').length;
        if (ones >= 4 && ones <= 60) hashes.push([f, bits]);
      } catch {
        /* not a picture sharp reads */
      }
    }
    const dist = (a, b) => [...(a ^ b).toString(2)].filter((c) => c === '1').length;
    const seen = new Set();
    for (let i = 0; i < hashes.length; i++)
      for (let j = i + 1; j < hashes.length; j++) {
        const d = dist(hashes[i][1], hashes[j][1]);
        const key = [hashes[i][0], hashes[j][0]].join('|');
        const sameFile = [...bySha.values()].some(
          (g) => g.includes(hashes[i][0]) && g.includes(hashes[j][0]),
        );
        if (d <= cfg.dupes.distance && !sameFile && !seen.has(key)) {
          seen.add(key);
          groups.push([`near copy (distance ${d})`, [hashes[i][0], hashes[j][0]]]);
        }
      }
  }
  console.log(
    groups.length
      ? `images dupes: ${groups.length} group(s) of the same picture`
      : `images dupes: ${files.length} picture(s), no duplicates`,
  );
  for (const [kind, list] of groups) console.log(`  ${kind}: ${list.map(posix).join(', ')}`);
  if (!sharp)
    console.log(
      'Only identical files were compared; near copies need sharp: npm install --save-dev sharp',
    );
  process.exit(groups.length ? 1 : 0);
}

if (cfg.off) {
  console.log('images: off (images is false in ds7.config.json)');
  process.exit(0);
}
if (mode === 'variants') await variants();
else if (mode === 'optimize') await optimize();
else if (mode === 'strip') await strip();
else await dupes();
