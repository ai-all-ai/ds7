#!/usr/bin/env node
// `ds7 grid`: the parts of a block start on the column lines of the content grid. Opens the pages in a browser, finds the content
// container (the element named by grid.container, else the centred container most blocks share, as the grid overlay of
// @ai.all/ui does) and looks at every CSS grid that fills it: each of its columns must begin on one of the 12 column lines.
// A heading (h1 to h3) whose letters begin before the content does is listed too.
//   ds7 grid [--out .output/public] [--widths 1440,1920] [--routes /,/about/] [--json]
//   ds7 grid --url http://my-site.localhost:3010 [--routes /]     a running site instead of the build
// Not reported: equal columns whose number does not divide 12 (five cards), grids narrower than the container, strips that scroll
// sideways, flex rows, the bar of the site header (a logo, a menu and buttons as wide as their texts).
// Settings: "grid" in ds7.config.json: mode ("warn" advises, "require" fails), columns, gutter (a custom property or a length),
// widths, container, tolerance (px), skip (selectors). false turns it off. Needs Playwright.
import { serve, routesOf } from '../lib/static-server.mjs';
import { loadConfig, internalRoutes } from '../lib/config.mjs';
import { conclude } from '../lib/report.mjs';
import { launchBrowser, requireOptional } from '../lib/optional.mjs';
import { arg, buildDir } from '../lib/cli.mjs';

const settings = loadConfig();
const cfg = settings.grid;
if (cfg.off) {
  console.log('grid: off (grid is false in ds7.config.json)');
  process.exit(0);
}
const url = arg('url')?.replace(/\/$/, '');
const out = url ? null : buildDir();
const widths = arg('widths') ? arg('widths').split(',').map(Number) : cfg.widths;
const playwright = requireOptional('playwright', 'ds7 grid');
const { base, close } = url ? { base: url, close: () => {} } : await serve(out);
const routes = arg('routes')
  ? arg('routes').split(',')
  : url
    ? ['/']
    : routesOf(out, internalRoutes(settings));

// Runs in the page.
function measure({ columns, gutter, container, tolerance, skip }) {
  const px = (v) => parseFloat(v) || 0;
  const inner = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      left: r.left + px(cs.borderLeftWidth) + px(cs.paddingLeft),
      right: r.right - px(cs.borderRightWidth) - px(cs.paddingRight),
    };
  };
  const visible = (el) => el.getClientRects().length > 0;
  const main = document.querySelector('main') ?? document.body;
  // The content container, found the way the grid overlay of @ai.all/ui finds it: <main> itself when it has a width limit, else
  // the first centred element with one on each branch below it. The box most branches share wins, then the widest.
  // Pictures, text and forms are what a container holds: centred prose is narrower than the container around it.
  const content =
    /^(?:img|svg|video|picture|p|h[1-6]|ul|ol|dl|blockquote|figure|table|pre|form|a|button)$/i;
  const shared = () => {
    const view = document.documentElement.clientWidth;
    const limited = (el) => /px$/.test(getComputedStyle(el).maxWidth);
    if (limited(main)) return inner(main);
    const search = (paddingOnly) => {
      const seen = new Map();
      const walk = (parent) => {
        const around = inner(parent);
        for (const el of parent.children) {
          const cs = getComputedStyle(el);
          if (content.test(el.tagName) || !visible(el)) continue;
          if (/^(?:absolute|fixed)$/.test(cs.position)) continue;
          const r = el.getBoundingClientRect();
          const b = inner(el);
          const centred = Math.abs(b.left + b.right - view) <= 2 && b.right - b.left < view - 2;
          const narrower = r.width < around.right - around.left - 2;
          if (cs.display !== 'inline' && centred && (paddingOnly || limited(el) || narrower)) {
            const key = `${Math.round(b.left)}|${Math.round(b.right)}`;
            seen.set(key, { ...b, n: (seen.get(key)?.n ?? 0) + 1 });
          } else walk(el);
        }
      };
      walk(main);
      return [...seen.values()].sort(
        (x, y) => y.n - x.n || y.right - y.left - (x.right - x.left),
      )[0];
    };
    const limitedBox = search(false);
    const padded = search(true);
    // sections that keep one padding and no width limit hold the content too: a single narrow box on such a page is not its container
    return padded && padded.n >= 3 * (limitedBox?.n ?? 0) ? padded : (limitedBox ?? padded);
  };
  const own = container && [...document.querySelectorAll(container)].find(visible);
  const box = own ? inner(own) : shared();
  if (!box) return { problem: 'no-container' };

  const value = gutter.startsWith('--')
    ? getComputedStyle(document.documentElement).getPropertyValue(gutter).trim()
    : gutter;
  if (!value) return { problem: 'no-gutter' };
  const probe = document.createElement('i');
  probe.style.cssText = `position:absolute;inline-size:${value}`;
  document.body.append(probe);
  const gap = probe.getBoundingClientRect().width;
  probe.remove();

  const width = box.right - box.left;
  const step = (width - (columns - 1) * gap) / columns + gap;
  const onLine = (x) => Math.abs(x - Math.round(x / step) * step) <= tolerance;
  const nameOf = (el) =>
    el.tagName.toLowerCase() +
    [...el.classList]
      .slice(0, 3)
      .map((c) => `.${c}`)
      .join('');
  const found = [];
  let checked = 0;
  for (const el of document.querySelectorAll('main *, footer *')) {
    const cs = getComputedStyle(el);
    if (!/grid$/.test(cs.display) || !visible(el) || !el.children.length) continue;
    if (skip.some((s) => el.closest(s))) continue;
    const b = inner(el);
    // only a grid that fills the container is a division of the page; a card's own grid is not
    if (Math.abs(b.left - box.left) > tolerance || Math.abs(b.right - box.right) > tolerance)
      continue;
    const template = cs.gridTemplateColumns.replace(/\[[^\]]*\]/g, ' ').trim();
    if (/subgrid|\(|none/.test(template)) continue;
    if (!/^(?:normal|start|left|flex-start|stretch)$/.test(cs.justifyContent)) continue;
    // a strip of cards that scrolls sideways
    if (/^(?:auto|scroll)$/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) continue;
    const tracks = template
      .split(/\s+/)
      .map(px)
      .filter((t) => t > 0);
    if (tracks.length < 2) continue;
    const between = px(cs.columnGap);
    const equal = tracks.every((t) => Math.abs(t - tracks[0]) < tolerance);
    if (equal && columns % tracks.length) continue;
    checked++;
    // distances from the inline start, so the same numbers hold right to left
    let x = 0;
    const off = [];
    tracks.forEach((t, i) => {
      if (i && !onLine(x))
        off.push(
          `column ${i + 1} starts ${Math.round(Math.abs(x - Math.round(x / step) * step))}px off a line`,
        );
      x += t + between;
    });
    if (off.length) {
      const block = el.closest('section, article, header, footer');
      found.push(
        `${block && block !== el ? `${nameOf(block)} > ` : ''}${nameOf(el)}: ${off.join(', ')}`,
      );
    }
  }
  // A large heading in a full-width block that begins at the edge of the window while the text under it begins with the
  // content. The letters are measured, not the box: a centred heading may fill the window.
  const rtl = getComputedStyle(document.documentElement).direction === 'rtl';
  const outside = [];
  for (const el of document.querySelectorAll('main :is(h1, h2, h3)')) {
    const hidden = [...skip, '[aria-hidden="true"]', '[inert]'].some((s) => el.closest(s));
    // 1px wide: a heading for screen readers only
    if (hidden || !visible(el) || el.getBoundingClientRect().width <= 1) continue;
    if (getComputedStyle(el).textAlign === 'center') continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    // a slide waiting outside the window is not a misplaced heading
    if (!r.width || r.right <= 0 || r.left >= document.documentElement.clientWidth) continue;
    const by = Math.round(rtl ? r.right - box.right : box.left - r.left);
    if (by <= 12) continue;
    const block = el.closest('section, article, header');
    outside.push(
      `${block ? `${nameOf(block)} > ` : ''}${nameOf(el)}: starts ${by}px before the content`,
    );
  }
  return { found: [...new Set(found)], outside: [...new Set(outside)], checked };
}

const findings = [];
let checked = 0;
const browser = await launchBrowser(playwright, 'ds7 grid', close);
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  for (const route of routes) {
    const where = `${route}@${width}`;
    try {
      await page.goto(base + route, { waitUntil: 'load', timeout: 60000 });
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      await page.waitForTimeout(300);
      const r = await page.evaluate(measure, cfg);
      if (r.problem === 'no-container')
        findings.push({
          rule: 'no-container',
          where,
          detail: 'no content container found: put data-dev-grid on the element that holds it',
        });
      else if (r.problem === 'no-gutter')
        findings.push({
          rule: 'no-gutter',
          where,
          detail: `${cfg.gutter} is not set: define it, or set grid.gutter in ds7.config.json`,
        });
      else {
        checked += r.checked;
        for (const detail of r.found) findings.push({ rule: 'off-grid', where, detail });
        for (const detail of r.outside) findings.push({ rule: 'heading-outside', where, detail });
      }
    } catch (e) {
      findings.push({ rule: 'not-loaded', where, detail: String(e.message).split('\n')[0] });
    }
  }
  await page.close();
}
await browser.close();
close();

conclude({
  command: 'grid',
  // a page that did not load was not checked, whatever the mode
  advice: cfg.mode !== 'require' && !findings.some((f) => f.rule === 'not-loaded'),
  summary: (n) =>
    `grid: ${routes.length} page(s) × ${widths.length} width(s), ${checked} grid(s) checked, ${n ? `${n} place(s) to look at${cfg.mode === 'require' ? '' : ' (advice; grid.mode "require" makes it fail)'}` : 'all on the column lines'}`,
  findings,
  show: (fresh) => {
    const by = fresh.reduce((a, f) => ((a[`${f.rule}: ${f.detail}`] ||= []).push(f.where), a), {});
    for (const [line, where] of Object.entries(by))
      console.log(
        `\n${line}\n  ${where.slice(0, 8).join(', ')}${where.length > 8 ? ` +${where.length - 8}` : ''}`,
      );
    if (fresh.some((f) => /^(?:off-grid|heading-outside)$/.test(f.rule)))
      console.log('\nHow to put parts on the lines: CSS-CONVENTIONS.md, section 10.');
  },
});
