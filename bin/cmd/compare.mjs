#!/usr/bin/env node
// `ds7 compare`: what the last build had and this one no longer has. New work must not delete old work unnoticed: a page, a heading,
// a button, a link, a picture or a text that is nowhere in the new build is listed with the page it was on.
//   ds7 compare --save                      remember this build (.ds7/build.json)
//   ds7 compare [--out .output/public]      compare the build with the remembered one
//   ds7 compare <folder or .json> [...]     compare it with another build, for example of the last release
//   --all also prints texts that were reworded; --json, --update-baseline and --no-baseline as in every check
// A text that moved to another page is not lost. A text that was reworded on its page is counted, not listed as lost.
// Settings: "compare" in ds7.config.json: mode ("warn" advises, "require" fails), kinds, allow (regular expressions of losses that
// are meant). Working pages (seo.internal) are left out. false turns it off.
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig, internalRoutes } from '../lib/config.mjs';
import { conclude, showByRule } from '../lib/report.mjs';
import { buildDir, flag, walk } from '../lib/cli.mjs';
import { all, attr, decode, parse } from '../lib/html.mjs';

const settings = loadConfig();
const cfg = settings.compare;
if (cfg.off) {
  console.log('compare: off (compare is false in ds7.config.json)');
  process.exit(0);
}
const FILE = path.join('.ds7', 'build.json');
const isInternal = internalRoutes(settings);

const HIDDEN = new Set(['script', 'style', 'template', 'noscript', 'head']);
const INLINE = new Set(
  'a abbr b bdi bdo br cite code data del dfn em i ins kbd mark q s samp small span strong sub sup time u var wbr'.split(
    ' ',
  ),
);
const LABELS = new Set(['button', 'label', 'legend', 'summary', 'option']);
const clean = (s) => decode(s).replace(/\s+/g, ' ').trim();
const kindOf = (tag) =>
  /^h[1-6]$/.test(tag)
    ? 'heading'
    : LABELS.has(tag)
      ? 'label'
      : tag === 'figcaption'
        ? 'caption'
        : 'text';

// the same picture under another width or hash is the same picture
const imageName = (src) =>
  src
    .replace(/[?#].*$/, '')
    .split('/')
    .pop()
    .replace(/\.\w+$/, '')
    .replace(/\.[\w-]{8}$/, '')
    // a year is a part of the name, not a width
    .replace(/-(?!19\d\d$|20[0-3]\d$)\d{2,4}$/, '');
const linkOf = (href) =>
  /^(?:#|javascript:|data:)/i.test(href) || href.includes('/_nuxt/')
    ? ''
    : href.replace(/#.*$/, '').replace(/(.)\/$/, '$1');

// { route: { heading: [], label: [], caption: [], text: [], link: [], image: [] } }
function facts(dir) {
  const pages = {};
  for (const file of walk(dir, ['_nuxt'])) {
    if (!file.endsWith('.html')) continue;
    const rel = `/${path.relative(dir, file).split(path.sep).join('/')}`;
    const route = rel.replace(/(?:\/index)?\.html$/, '') || '/';
    if (isInternal(route) || /^\/(?:200|404)$/.test(route)) continue;
    const tree = parse(fs.readFileSync(file, 'utf8'));
    const page = { heading: [], label: [], caption: [], text: [], link: [], image: [] };
    const put = (kind, value) => value && !page[kind].includes(value) && page[kind].push(value);
    // the text of a block is what stands in it and in its inline parts, up to the next block
    const visit = (node) => {
      let run = [];
      const flush = () => {
        const filled = run.filter((r) => r.text.trim());
        // links side by side and nothing else are a menu: each one is a label of its own
        const menu = filled.length > 1 && filled.every((r) => r.link);
        const parts = menu ? filled : run;
        run = [];
        const texts = menu
          ? [...new Set(parts.map((r) => r.link))].map((link) =>
              parts.filter((r) => r.link === link),
            )
          : [parts];
        for (const list of texts) {
          const value = clean(list.map((r) => r.text).join(''));
          // digits and signs alone (a counter, a bullet) say nothing
          if (/\p{L}{2}/u.test(value)) put(menu ? 'label' : kindOf(node.tag), value);
        }
      };
      const inline = (n, link) => {
        for (const c of n.children) {
          if (c.tag === '#text') run.push({ text: c.text, link });
          else if (HIDDEN.has(c.tag)) continue;
          else if (c.tag === 'br') run.push({ text: ' \n', link });
          else if (INLINE.has(c.tag)) inline(c, c.tag === 'a' ? c : link);
          else {
            flush();
            visit(c);
          }
        }
      };
      inline(node);
      flush();
    };
    visit(tree);
    const body = all(tree, (n) => n.tag === 'body')[0] ?? tree;
    for (const n of all(body, () => true)) {
      if (n.tag === 'a' && attr(n, 'href')) put('link', linkOf(attr(n, 'href')));
      if (n.tag === 'img' && attr(n, 'src') && !/^data:/.test(attr(n, 'src')))
        put('image', imageName(attr(n, 'src')));
      for (const name of ['aria-label', 'placeholder', 'alt'])
        if (attr(n, name)) put(name === 'alt' ? 'caption' : 'label', clean(attr(n, name)));
    }
    pages[route] = page;
  }
  return pages;
}

const OUT = buildDir();
const now = facts(OUT);
if (flag('save')) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify({ version: 1, pages: now }));
  console.log(
    `compare: ${Object.keys(now).length} page(s) remembered in ${FILE.split(path.sep).join('/')}`,
  );
  process.exit(0);
}

const valued = new Set(['--out']);
const given = process.argv
  .slice(2)
  .find((a, i, list) => !a.startsWith('--') && !valued.has(list[i - 1]));
const source = given ?? FILE;
if (!fs.existsSync(source)) {
  console.error(
    given
      ? `${given} does not exist`
      : 'No build to compare with. Before a large change run: npm run generate && npx ds7 compare --save',
  );
  process.exit(1);
}
const before = fs.statSync(source).isDirectory()
  ? facts(path.resolve(source))
  : JSON.parse(fs.readFileSync(source, 'utf8')).pages;

const words = (s) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
const alike = (a, b) => {
  const x = words(a);
  const y = words(b);
  let same = 0;
  for (const w of x) if (y.has(w)) same++;
  return (2 * same) / (x.size + y.size || 1);
};
const PROSE = ['heading', 'label', 'caption', 'text'];
const everywhere = (pages, kinds) =>
  new Set(Object.values(pages).flatMap((p) => kinds.flatMap((k) => p[k])));
const prose = everywhere(now, PROSE);
const oldProse = everywhere(before, PROSE);
const have = { link: everywhere(now, ['link']), image: everywhere(now, ['image']) };
const allowed = cfg.allow.map((s) => new RegExp(s));

const findings = [];
const reworded = [];
const seen = new Set();
const lose = (kind, where, detail) => {
  if (!cfg.kinds.includes(kind) || allowed.some((re) => re.test(detail))) return;
  if (seen.has(kind + detail)) return; // a menu is lost once, not on every page
  seen.add(kind + detail);
  findings.push({ rule: `lost-${kind}`, where, detail });
};
const short = (s) => (s.length > 120 ? `${s.slice(0, 117)}...` : s);
for (const [route, page] of Object.entries(before)) {
  const after = now[route];
  if (!after) lose('page', route, page.heading[0] ? `"${short(page.heading[0])}"` : route);
  const fresh = after ? PROSE.flatMap((k) => after[k]).filter((v) => !oldProse.has(v)) : [];
  for (const kind of PROSE)
    for (const value of page[kind]) {
      if (prose.has(value)) continue;
      const match = fresh.find((v) => alike(v, value) >= 0.5);
      if (match) reworded.push(`${route}  ${short(value)}\n    -> ${short(match)}`);
      else lose(kind, route, `"${short(value)}"`);
    }
  for (const kind of ['link', 'image'])
    for (const value of page[kind]) {
      if (have[kind].has(value)) continue;
      // the page itself is already listed
      if (kind === 'link' && before[value] && !now[value]) continue;
      lose(kind, route, value);
    }
}

const added = Object.keys(now).filter((r) => !before[r]).length;
conclude({
  command: 'compare',
  advice: cfg.mode !== 'require',
  summary: (n) =>
    `compare: ${Object.keys(before).length} page(s) before, ${Object.keys(now).length} now (${added} new), ${n ? `${n} thing(s) are gone` : 'nothing is gone'}${reworded.length ? `, ${reworded.length} text(s) reworded` : ''}`,
  findings,
  notes: reworded,
  show: (list) => {
    showByRule(flag('all') ? Infinity : 15)(list);
    if (flag('all') && reworded.length) console.log(`\nreworded\n  ${reworded.join('\n  ')}`);
    if (list.length)
      console.log(
        '\nPut back what was not meant to go. When everything here is meant, run: npx ds7 compare --save',
      );
  },
});
