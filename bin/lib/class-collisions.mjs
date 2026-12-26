// Class names that mean one thing globally and another inside a component. A rule such as `.words { padding: 2rem }` in a
// stylesheet (or in a <style> block that is not scoped) also reaches the part `.button > .words` of any other component.
//   global class: a selector that is only that class (`.words`, `.words.-wide`), outside any scoped block
//   part:         the class in a later position of a selector (`.button > .words`, or nested under `.button`)
// Reported: a global class of the site over a part of another file of the site or of a package, and a global class of a package
// over a part of the site. Styling a package's own root (`.btn` in the theme) is normal and not reported.
import fs from 'node:fs';
import path from 'node:path';
import { walk } from './cli.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');
const stylesOf = (file) => {
  const source = read(file);
  if (!file.endsWith('.vue')) return [{ css: source, scoped: false, line: 0 }];
  return [...source.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)].map((m) => ({
    css: m[2],
    scoped: /\b(?:scoped|module)\b/.test(m[1]),
    line: source.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length - 1,
  }));
};

// Selector -> its compounds, without attribute values, strings and the arguments of :not(), :is(), :has() ...
function compounds(selector) {
  let s = selector.replace(/\[[^\]]*\]/g, '');
  let previous;
  do {
    previous = s;
    s = s.replace(/\([^()]*\)/g, '');
  } while (s !== previous);
  return s
    .trim()
    .split(/\s*[>+~]\s*|\s+/)
    .filter(Boolean);
}
const names = (compound) => [...compound.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]);

// Every global class and every part of one file: Map name -> "file:line"
function classesOf(postcss, file) {
  const globals = new Map();
  const parts = new Map();
  for (const { css, scoped, line } of stylesOf(file)) {
    let tree;
    try {
      tree = postcss.parse(css);
    } catch {
      continue; // a preprocessor syntax postcss does not read
    }
    tree.walkRules((rule) => {
      let nested = false;
      for (let p = rule.parent; p && p.type !== 'root'; p = p.parent) {
        if (p.type === 'atrule' && /keyframes$/.test(p.name)) return;
        if (p.type === 'rule') nested = true;
      }
      const at = `${file}:${line + rule.source.start.line}`;
      const add = (map, name) => !map.has(name) && map.set(name, at);
      for (const selector of rule.selectors) {
        const list = compounds(selector);
        if (!list.length) continue;
        // `&.-wide` continues the parent's compound; `& .title` and `.title` start a part
        const later = nested && !list[0].includes('&') ? list : list.slice(1);
        for (const c of later) for (const n of names(c)) add(parts, n);
        const own = names(list[0]);
        if (
          !nested &&
          !scoped &&
          list.length === 1 &&
          own.length === 1 &&
          /^\.[a-zA-Z_]/.test(list[0]) &&
          rule.nodes.some((n) => n.type === 'decl' && !n.prop.startsWith('--'))
        )
          add(globals, own[0]);
      }
    });
  }
  return { file, globals, parts };
}

export function classCollisions({ postcss, styles, components, packages }) {
  const shipped = packages.flatMap((name) => {
    const dir = path.join('node_modules', name);
    return walk(dir, ['node_modules', 'dist', 'docs', 'test'])
      .filter((f) => /\.(vue|css)$/.test(f))
      .map((f) => ({ name, file: f }));
  });
  // a component of the site takes the place of the package's one of the same name; another scaffolded copy (app/pages/ui.vue,
  // theme-base.css) belongs to the package, not to the site
  const base = (f) => path.basename(f);
  const isComponent = (f) => /^[A-Z]/.test(base(f)) && f.endsWith('.vue');
  const own = new Set(components.filter(isComponent).map(base));
  const copied = new Set(shipped.map((s) => base(s.file)));
  const siteFiles = [...styles, ...components].filter(
    (f) => isComponent(f) || !copied.has(base(f)),
  );
  const site = siteFiles.map((f) => classesOf(postcss, f));
  // components of a package that no template of the site reaches, directly or through another one, are not on its pages
  const texts = shipped.filter((s) => isComponent(s.file) && !own.has(base(s.file)));
  const used = new Set();
  const reach = (file) => {
    const text = read(file);
    for (const { file: f } of texts) {
      const name = base(f).slice(0, -4);
      const kebab = name.replace(/\B([A-Z])/g, '-$1').toLowerCase();
      if (used.has(f) || !new RegExp(`<(?:${name}|${kebab})\\b|\\b${name}\\b`).test(text)) continue;
      used.add(f);
      reach(f);
    }
  };
  siteFiles.filter((f) => f.endsWith('.vue')).forEach(reach);
  const pkg = shipped
    .filter(({ file }) => !isComponent(file) || used.has(file))
    .map(({ name, file }) => ({ name, ...classesOf(postcss, file) }));

  const out = [];
  const seen = new Set();
  const note = (cls, from, to, whose) => {
    const key = `${cls}|${from}|${path.basename(to)}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ where: from, detail: `.${cls} also styles the part .${cls} of ${to}${whose}` });
  };
  for (const a of site)
    for (const [cls, at] of a.globals) {
      // one stylesheet that adjusts a shared class of another in its block (`.hero .btn`) means the same thing
      for (const b of site)
        if (b !== a && b.parts.has(cls) && !(a.file.endsWith('.css') && b.file.endsWith('.css')))
          note(cls, at, b.file, '');
      for (const b of pkg)
        if (b.parts.has(cls)) note(cls, at, path.basename(b.file), ` (${b.name})`);
    }
  for (const a of pkg)
    for (const cls of a.globals.keys())
      for (const b of site)
        if (b.parts.has(cls))
          note(cls, b.parts.get(cls), b.file, `: the class .${cls} of ${a.name} reaches it`);
  return out.sort((x, y) => x.detail.localeCompare(y.detail) || x.where.localeCompare(y.where));
}
