// The text of sitemap.xml and robots.txt, and what a finished page says about itself. Used by the Nuxt module (nuxt/module.mjs).
import { all, attr, parse } from './html.mjs';

const noSlash = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
const xml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The robots tag of a page becomes noindex, whatever the page asked for.
export function closePage(html) {
  const tag = '<meta name="robots" content="noindex, nofollow">';
  const open = html.replace(/<meta\b[^>]*\bname=["']?(?:robots|googlebot)\b[^>]*>/gi, '');
  return /<head\b[^>]*>/i.test(open)
    ? open.replace(/<head\b[^>]*>/i, (head) => head + tag)
    : tag + open;
}

// route, whether it may be indexed, its canonical address, its language versions, the date of the last change it names
export function pageFacts(route, html) {
  const tree = parse(html);
  const metas = all(tree, (n) => n.tag === 'meta');
  const links = all(tree, (n) => n.tag === 'link');
  const meta = (...names) =>
    metas
      .filter((m) => names.includes((attr(m, 'name') ?? attr(m, 'property') ?? '').toLowerCase()))
      .map((m) => attr(m, 'content') ?? '');
  return {
    route: noSlash(route.replace(/[?#].*$/, '').replace(/\/index\.html$/, '/') || '/'),
    noindex: meta('robots', 'googlebot').some((c) => /noindex|none/i.test(c)),
    canonical: links.filter((l) => attr(l, 'rel') === 'canonical').map((l) => attr(l, 'href'))[0],
    alternates: links
      .filter((l) => attr(l, 'rel') === 'alternate' && attr(l, 'hreflang') && attr(l, 'href'))
      .map((l) => ({ lang: attr(l, 'hreflang'), href: attr(l, 'href') })),
    modified: meta('article:modified_time', 'og:updated_time')[0],
  };
}

// Only pages that can be indexed: no noindex, no working page, no error page, no copy whose canonical names another page.
export function sitemapXml(
  pages,
  { site, isInternal = () => false, trailingSlash = false, now = Date.now() },
) {
  const urlOf = (route) =>
    route === '/' ? `${site}/` : `${site}${encodeURI(decodeURI(route))}${trailingSlash ? '/' : ''}`;
  const seen = new Map();
  for (const p of pages) {
    if (p.noindex || isInternal(p.route) || /^\/(?:200|404|500)(?:\.html)?$/.test(p.route))
      continue;
    const own = urlOf(p.route);
    if (p.canonical && noSlash(p.canonical) !== noSlash(own)) continue;
    seen.set(own, p);
  }
  // a language version is listed only when it is in the sitemap itself
  const listed = new Set([...seen.keys()].map(noSlash));
  const urls = [...seen.keys()].sort().map((loc) => {
    const p = seen.get(loc);
    const alternates = p.alternates.filter((a) => listed.has(noSlash(a.href)));
    const time = Date.parse(p.modified ?? '');
    const lines = [`    <loc>${xml(loc)}</loc>`];
    if (time && time <= now)
      lines.push(`    <lastmod>${new Date(time).toISOString().slice(0, 10)}</lastmod>`);
    if (new Set(alternates.map((a) => noSlash(a.href))).size > 1)
      for (const a of alternates)
        lines.push(
          `    <xhtml:link rel="alternate" hreflang="${xml(a.lang)}" href="${xml(a.href)}"/>`,
        );
    return `  <url>\n${lines.join('\n')}\n  </url>\n`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('')}</urlset>\n`;
}

export function robotsTxt({ draft = false, site, internal = [] }) {
  if (draft) return 'User-agent: *\nDisallow: /\n';
  const blocked = internal.map((p) => `Disallow: ${noSlash(p)}\n`).join('');
  return `User-agent: *\n${blocked || 'Allow: /\n'}\nSitemap: ${site}/sitemap.xml\n`;
}
