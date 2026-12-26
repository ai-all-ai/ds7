'use strict';
// Two facts `ds7 check` reads from the sources: a custom property that nothing defines, and a text key that no locale has.
// Both leave a page that builds and looks almost right: the colour or the gap is gone, or the visitor reads the key.
const fs = require('fs');
const path = require('path');

const SKIP = new Set(['node_modules', 'dist', 'coverage']);
const read = (f) => fs.readFileSync(f, 'utf8');
const walk = (p, test) => {
  if (!fs.existsSync(p)) return [];
  if (!fs.statSync(p).isDirectory()) return test.test(p) ? [p] : [];
  return fs
    .readdirSync(p, { withFileTypes: true })
    .flatMap((e) =>
      e.name.startsWith('.') || SKIP.has(e.name)
        ? []
        : e.isDirectory()
          ? walk(path.join(p, e.name), test)
          : test.test(e.name)
            ? [path.join(p, e.name)]
            : [],
    );
};
const withoutComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, ' ').replace(/^\s*\/\/.*$/gm, ' ');
// "swiper-*" style patterns of the settings
const matcher = (patterns) => {
  const list = patterns.map(
    (p) => new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`),
  );
  return (name) => list.some((re) => re.test(name));
};

// Where a project keeps code that can set a property, next to the folders that are checked
const ALSO = [
  'layouts',
  'layers',
  'assets',
  'styles',
  'plugins',
  'composables',
  'modules',
  'ui',
  'nuxt.config.ts',
  'nuxt.config.js',
  'tailwind.config.ts',
  'tailwind.config.js',
];
const NAME = '--[A-Za-z_][\\w-]*';
// any mention outside var() counts: `--x: 1px`, { '--x': y }, setProperty('--x', y), @property --x
const MENTION = new RegExp(`(?<!var\\(\\s*)(?<![\\w-])(${NAME})(\\$\\{|['"\`]\\s*\\+)?`, 'g');

// `var(--name)` without a fallback, where no file of the project and no package it depends on names --name.
// Returns ["var(--name) is not defined: file"]. known: names or patterns (`--swiper-*`) set elsewhere.
function undefinedTokens(root, { dirs, known = [] }) {
  const at = (p) => path.join(root, p);
  const files = (list, test) => [...new Set(list.flatMap((d) => walk(at(d), test)))];
  const defined = new Set();
  const prefixes = [];
  for (const f of files([...dirs, ...ALSO], /\.(?:vue|css|scss|html|[cm]?[jt]sx?|svelte|astro)$/)) {
    const text = withoutComments(read(f));
    // names built from parts cannot be listed, so nothing can be said about any name
    if (/--(?:\$\{[^}]*\}|#\{[^}]*\})[\w-]*['"`]?\s*:/.test(text)) return [];
    for (const [, name, built] of text.matchAll(MENTION))
      if (built) prefixes.push(name);
      else defined.add(name);
  }
  const isKnown = matcher(known);
  const missing = new Map();
  for (const f of files(dirs, /\.(?:vue|css|scss|html|[jt]sx|svelte|astro)$/))
    for (const [, name] of withoutComments(read(f)).matchAll(
      new RegExp(`var\\(\\s*(${NAME})\\s*\\)`, 'g'),
    )) {
      if (defined.has(name) || isKnown(name) || prefixes.some((p) => name.startsWith(p))) continue;
      if (!missing.has(name)) missing.set(name, path.relative(root, f).replace(/\\/g, '/'));
    }
  // only what the project does not define is looked for in its packages; ds7 and aiall ship templates, not styles
  if (missing.size) {
    let pkg = {};
    try {
      pkg = JSON.parse(read(at('package.json')));
    } catch {
      /* no package.json: nothing to look in */
    }
    for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
      if (!missing.size) break;
      if (/^@ai\.all\/(?:ds7|aiall)$/.test(dep)) continue;
      for (const f of walk(at(`node_modules/${dep}`), /\.(?:css|scss|vue|[cm]?js)$/)) {
        if (!missing.size) break;
        if (fs.statSync(f).size > 1e6) continue;
        const text = read(f);
        if (![...missing.keys()].some((name) => text.includes(name))) continue;
        for (const [, name, built] of withoutComments(text).matchAll(MENTION))
          if (!built) missing.delete(name);
      }
    }
  }
  return [...missing].map(([name, file]) => `var(${name}) is not defined: ${file}`);
}

// Keys written as a plain string in a translation call or in <i18n-t keypath>. A key built from parts is left out.
// has(key): whether some locale has it. functions: the project's own helpers that take a key.
function missingTextKeys(root, { dirs, has, functions = [], known = [] }) {
  const own = functions.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const call = (names) =>
    new RegExp(
      `(?<![\\w.$])(?:${names.join('|')})(?:<[^()]*?>)?\\(\\s*(['"\`])([\\w][\\w.\\-[\\]]*)\\1\\s*[,)]`,
      'g',
    );
  const always = call(['\\$t', '\\$tm', ...own]);
  const inScript = call(['t', 'tm']);
  const isKnown = matcher(known);
  const missing = new Map();
  const files = [...new Set(dirs.flatMap((d) => walk(path.join(root, d), /\.(?:vue|[jt]sx?)$/)))];
  for (const f of files) {
    const text = withoutComments(read(f));
    // messages of the component itself are not in the locale files
    if (/<i18n[\s>]|useScope\s*:\s*['"]local|useI18n\(\s*\{[^}]*messages/.test(text)) continue;
    const keys = [...text.matchAll(always)].map((m) => m[2]);
    // a bare t() is a translation only where the file takes it from vue-i18n
    if (/useI18n\b|i18n\.global/.test(text))
      keys.push(...[...text.matchAll(inScript)].map((m) => m[2]));
    keys.push(...[...text.matchAll(/(?<![:\w-])keypath="([\w][\w.\-[\]]*)"/g)].map((m) => m[1]));
    for (const key of keys)
      if (!missing.has(key) && !isKnown(key) && !has(key))
        missing.set(key, path.relative(root, f).replace(/\\/g, '/'));
  }
  return [...missing].map(([key, file]) => `text key without a text: ${key} in ${file}`);
}

// The CSS named colours, without transparent, currentColor and the system colours, which are not a choice of the brand
const NAMED =
  'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen';
const COLOR = new RegExp(
  `#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\\w-])|(?<![\\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\([^()]*\\)|(?<![\\w.#-])(?:${NAMED.split(' ').join('|')})(?![\\w(-])`,
  'gi',
);
// nothing is drawn: #0000, rgb(0 0 0 / 0)
const INVISIBLE = /^#(?:...0|.{6}00)$|(?:\/|,[^,]*,[^,]*,)\s*0?\.?0*%?\s*\)$/;
// properties that take a colour; a mask only uses its opacity, and names of fonts, areas and animations are words
const COLORED =
  /^(?:(?:[\w-]+-)?color|background(?:-image)?|border(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|border-image(?:-source)?|outline|fill|stroke|(?:box|text)-shadow|filter|backdrop-filter|column-rule|text-decoration|text-emphasis|--[\w-]+)$/i;

// the text of `fn(...)` calls replaced by a mark, brackets inside included
function withoutCalls(value, names, mark = ' ') {
  const re = new RegExp(`(?<![\\w-])(?:${names})\\(`, 'i');
  for (let m = re.exec(value); m; m = re.exec(value)) {
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < value.length && depth; i++)
      if (value[i] === '(') depth++;
      else if (value[i] === ')') depth--;
    value = `${value.slice(0, m.index)}${mark}${value.slice(i)}`;
  }
  return value;
}

// Colours in the styles of the project that do not come from a token: [{ color, prop, file, line }], one per colour and file.
// A custom property of a stylesheet's :root, @theme, html, body or [data-theme] block is the definition of a token, not a bypass;
// themeFiles names further files that may hold colours. A colour in the fallback of var() and a colour mixed into a token are fine.
function rawColors(root, { dirs, themeFiles = [] }) {
  const isTheme = matcher(themeFiles);
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  const found = new Map();
  const files = [
    ...new Set(
      [...dirs, 'assets', 'styles', 'layouts'].flatMap((d) =>
        walk(path.join(root, d), /\.(?:vue|css|scss)$/),
      ),
    ),
  ];
  for (const f of files) {
    const file = path.relative(root, f).replace(/\\/g, '/');
    if (isTheme(file)) continue;
    let css = read(f);
    if (f.endsWith('.vue')) {
      let out = '';
      let from = 0;
      for (const m of css.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
        const start = m.index + m[0].indexOf('>') + 1;
        out += blank(css.slice(from, start)) + m[1];
        from = start + m[1].length;
      }
      css = out;
    }
    css = css
      .replace(/\/\*[\s\S]*?\*\//g, blank)
      .replace(/^\s*\/\/.*$/gm, blank)
      .replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)|"[^"\n]*"|'[^'\n]*'/g, blank);
    const blocks = [];
    let start = 0;
    const declaration = (end) => {
      const text = css.slice(start, end);
      const m = /^(\s*)([\w-]+)\s*:\s*([\s\S]+)$/.exec(text);
      if (!m || !COLORED.test(m[2])) return;
      const token =
        m[2].startsWith('--') &&
        blocks.some((b) =>
          /^(?:@theme|:root|html|body|:host)\b|\[data-theme|\.(?:dark|light)\b/.test(b),
        );
      if (token) return;
      // "~" stands for a call: rgb(var(--ink-rgb) / 55%) takes its colour from a token
      const color = (withoutCalls(m[3], 'var|color-mix', ' ~ ').match(COLOR) ?? []).find(
        (c) => !/\(\s*from\b|[$~]/.test(c) && !INVISIBLE.test(c),
      );
      if (!color) return;
      const key = `${file} ${color.toLowerCase()}`;
      if (found.has(key)) return;
      const line = css.slice(0, start + m[1].length).split('\n').length;
      found.set(key, { color: color.replace(/\s+/g, ' '), prop: m[2], file, line });
    };
    for (let i = 0; i < css.length; i++) {
      const c = css[i];
      if (c === '{') {
        blocks.push(css.slice(start, i).trim());
        start = i + 1;
      } else if (c === ';' || c === '}') {
        declaration(i);
        if (c === '}') blocks.pop();
        start = i + 1;
      }
    }
  }
  return [...found.values()];
}

module.exports = { undefinedTokens, missingTextKeys, rawColors };
