// Rights information inside a picture: who made it, who owns it, under which licence, and whether AI made it.
// `ds7 images strip` removes hidden metadata; these few fields are read first and written back as one small XMP block,
// because removing them can breach copyright law (Directive 2001/29 art. 7) and the AI Act marking duty.
// Read from XMP, EXIF (Artist, Copyright), IPTC-IIM (by-line, credit, copyright) and PNG text (Author, Copyright).
import zlib from 'node:zlib';

const NS = {
  dc: 'http://purl.org/dc/elements/1.1/',
  xmpRights: 'http://ns.adobe.com/xap/1.0/rights/',
  photoshop: 'http://ns.adobe.com/photoshop/1.0/',
  plus: 'http://ns.useplus.org/ldf/xmp/1.0/',
  cc: 'http://creativecommons.org/ns#',
  Iptc4xmpExt: 'http://iptc.org/std/Iptc4xmpExt/2008-02-29/',
};
// name, and how XMP stores it: an ordered list, a text with languages, a plain text, or a link
const FIELDS = {
  'dc:creator': 'Seq',
  'dc:rights': 'Alt',
  'xmpRights:Marked': 'text',
  'xmpRights:Owner': 'Bag',
  'xmpRights:UsageTerms': 'Alt',
  'xmpRights:WebStatement': 'text',
  'photoshop:Credit': 'text',
  'cc:license': 'link',
  'cc:attributionName': 'text',
  'cc:attributionURL': 'link',
  'plus:DataMining': 'text',
  'Iptc4xmpExt:DigitalSourceType': 'text',
  'Iptc4xmpExt:AISystemUsed': 'text',
};
export const XMP_JPEG = 'http://ns.adobe.com/xap/1.0/\0';
export const XMP_PNG = 'XML:com.adobe.xmp';

const unescape = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
export const escapeXml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// EXIF and IPTC text is UTF-8 in newer files and Latin-1 in older ones
const decode = (buf) => {
  const text = buf.toString('utf8');
  return text.includes('\ufffd') ? buf.toString('latin1') : text;
};
const clean = (list) => [
  ...new Set(list.map((s) => s.replace(/[\0-\x1f]+/g, ' ').trim()).filter(Boolean)),
];

// { 'dc:rights': ['© Name'], ... } from an XMP packet or the <metadata> of an SVG
export function rightsFromXmp(xml) {
  const out = {};
  for (const name of Object.keys(FIELDS)) {
    const el = xml.match(new RegExp(`<${name}\\b([^>]*?)(?:/>|>([\\s\\S]*?)</${name}>)`));
    const at = xml.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`));
    let values = [];
    if (el) {
      const link = el[1].match(/rdf:resource\s*=\s*["']([^"']*)["']/);
      const inner = el[2] ?? '';
      const items = [...inner.matchAll(/<rdf:li\b[^>]*>([\s\S]*?)<\/rdf:li>/g)].map((m) => m[1]);
      // a nested element without rdf:li (cc:Agent with a dc:title) still holds the name as its text
      values = link ? [link[1]] : items.length ? items : [inner];
      values = values.map((v) => v.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
    } else if (at) values = [at[1] ?? at[2]];
    values = clean(values.map(unescape));
    // one text per language in, the first one out: the default language comes first by the XMP rules
    if (values.length) out[name] = ['Seq', 'Bag'].includes(FIELDS[name]) ? values : [values[0]];
  }
  return out;
}

// EXIF: tag 0x013b is the artist, 0x8298 the copyright, both text in the first directory
export function rightsFromExif(data) {
  const buf = data.toString('latin1', 0, 6) === 'Exif\0\0' ? data.subarray(6) : data;
  const out = {};
  const order = buf.toString('latin1', 0, 2);
  if (buf.length < 14 || !['II', 'MM'].includes(order)) return out;
  const u16 = (i) => (order === 'II' ? buf.readUInt16LE(i) : buf.readUInt16BE(i));
  const u32 = (i) => (order === 'II' ? buf.readUInt32LE(i) : buf.readUInt32BE(i));
  try {
    const start = u32(4);
    for (let n = 0; n < u16(start); n++) {
      const at = start + 2 + n * 12;
      const name = { 0x013b: 'dc:creator', 0x8298: 'dc:rights' }[u16(at)];
      if (!name || u16(at + 2) !== 2) continue;
      const size = u32(at + 4);
      const from = size <= 4 ? at + 8 : u32(at + 8);
      const values = clean([decode(buf.subarray(from, from + size))]);
      if (values.length) out[name] = values;
    }
  } catch (e) {
    if (!(e instanceof RangeError)) throw e; // a cut-off directory: keep what was read
  }
  return out;
}

// IPTC-IIM in a Photoshop block (JPEG APP13): 2:80 by-line, 2:110 credit, 2:116 copyright
export function rightsFromIptc(data) {
  const out = {};
  const start = data.indexOf(Buffer.from('8BIM\x04\x04', 'latin1'));
  if (start < 0) return out;
  const names = { 80: 'dc:creator', 110: 'photoshop:Credit', 116: 'dc:rights' };
  const nameSize = data[start + 6] + 1;
  let i = start + 6 + nameSize + (nameSize & 1) + 4;
  while (i + 5 <= data.length && data[i] === 0x1c) {
    const size = data.readUInt16BE(i + 3);
    const name = data[i + 1] === 2 && names[data[i + 2]];
    if (name) out[name] = clean([...(out[name] ?? []), decode(data.subarray(i + 5, i + 5 + size))]);
    i += 5 + size;
  }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v.length));
}

// a PNG tEXt, zTXt or iTXt chunk: the XMP packet, or an Author or Copyright line
export function rightsFromPngText(type, data) {
  const end = data.indexOf(0);
  if (end < 0) return {};
  const key = data.toString('latin1', 0, end);
  let body = data.subarray(end + 1);
  try {
    if (type === 'zTXt') body = zlib.inflateSync(body.subarray(1));
    if (type === 'iTXt') {
      const packed = body[0] === 1;
      const lang = body.indexOf(0, 2);
      const title = body.indexOf(0, lang + 1);
      body = body.subarray(title + 1);
      if (packed) body = zlib.inflateSync(body);
    }
  } catch {
    return {}; // damaged compressed text carries nothing readable
  }
  if (key === XMP_PNG) return rightsFromXmp(body.toString('utf8'));
  const name = { Author: 'dc:creator', Copyright: 'dc:rights' }[key];
  const values = name ? clean([body.toString(type === 'iTXt' ? 'utf8' : 'latin1')]) : [];
  return values.length ? { [name]: values } : {};
}

// Several sources of one file: the first that names a field wins, so pass XMP first.
export const mergeRights = (...sources) => Object.assign({}, ...sources.reverse());
export const hasRights = (rights) => Object.keys(rights).length > 0;

// The <rdf:Description> with the fields in a fixed order, so a second run writes the same bytes; `extra` is more RDF inside it.
export function rdf(rights, extra = '', extraNs = []) {
  const used = [
    ...new Set([
      ...extraNs,
      ...Object.keys(FIELDS)
        .filter((n) => rights[n])
        .map((n) => n.split(':')[0]),
    ]),
  ];
  const body = Object.entries(FIELDS)
    .filter(([name]) => rights[name])
    .map(([name, kind]) => {
      const values = rights[name].map(escapeXml);
      if (kind === 'link') return `<${name} rdf:resource="${values[0]}"/>`;
      if (kind === 'text') return `<${name}>${values[0]}</${name}>`;
      const lang = kind === 'Alt' ? ' xml:lang="x-default"' : '';
      const items = values.map((v) => `<rdf:li${lang}>${v}</rdf:li>`).join('');
      return `<${name}><rdf:${kind}>${items}</rdf:${kind}></${name}>`;
    })
    .join('');
  const ns = used.map((p) => ` xmlns:${p}="${NS[p]}"`).join('');
  return `<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about=""${ns}>${extra}${body}</rdf:Description></rdf:RDF>`;
}
export const xmpPacket = (rights, extra, extraNs) =>
  Buffer.from(
    `<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/">${rdf(rights, extra, extraNs)}</x:xmpmeta><?xpacket end="w"?>`,
    'utf8',
  );
