#!/usr/bin/env node
// `ds7 pdf`: a document has one text, the page. The page on the site, its print view and the PDF file are made from it.
//   ds7 pdf [--out .output/public]   prints every page of pdf.pages with the page's own print styles, into public/ and into this build
//   ds7 pdf --check                  fails when a file is missing or its page says something else now; needs no browser
// Only <main> is printed, without elements fixed to the window and anything with data-pdf-skip (the download link itself).
// pdf.record (app/data/pdf.json) keeps the address, size and number of pages of each file for the link: "PDF, 3 pages, 240 kB".
// Settings: "pdf" in ds7.config.json. Writing needs Playwright.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildDir, flag } from '../lib/cli.mjs';
import { loadConfig } from '../lib/config.mjs';
import { all, attr, decode, parse } from '../lib/html.mjs';
import { launchBrowser, requireOptional } from '../lib/optional.mjs';
import { serve } from '../lib/static-server.mjs';

const cfg = loadConfig().pdf;
const entries = Object.entries(cfg.pages);
if (cfg.off || !entries.length) {
  console.log(
    cfg.off
      ? 'pdf: off (pdf is false in ds7.config.json)'
      : 'pdf: no page to print. List them in ds7.config.json: "pdf": { "pages": { "/menu": "files/menu.pdf" } }',
  );
  process.exit(0);
}
const OUT = buildDir();
const record = fs.existsSync(cfg.record) ? JSON.parse(fs.readFileSync(cfg.record, 'utf8')) : {};

// what the document says: its texts, pictures and links
function fingerprint(html) {
  const tree = parse(html);
  const main = all(tree, (n) => n.tag === 'main')[0] ?? tree;
  const parts = [];
  const visit = (n) => {
    if (n.tag === '#text') parts.push(decode(n.text).replace(/\s+/g, ' ').trim());
    if (/^(?:script|style|template)$/.test(n.tag)) return;
    if (n.tag !== '#text' && attr(n, 'data-pdf-skip') !== undefined) return;
    // the hash a build adds to a file name is not a change of the document
    if (n.tag === 'img') parts.push(attr(n, 'src')?.replace(/\.[\w-]{8}(?=\.\w+$)/, '') ?? '');
    if (n.tag === 'a') parts.push(attr(n, 'href') ?? '');
    n.children?.forEach(visit);
  };
  visit(main);
  return crypto
    .createHash('sha256')
    .update(parts.filter(Boolean).join('\n'))
    .digest('hex')
    .slice(0, 16);
}

const jobs = entries.map(([route, file]) => {
  const clean = route === '/' ? '/' : `/${route.replace(/^\/|\/$/g, '')}`;
  const page = path.join(OUT, clean, 'index.html');
  if (!fs.existsSync(page)) {
    console.error(`pdf: ${clean} is not in the build. Correct pdf.pages in ds7.config.json`);
    process.exit(1);
  }
  const url = `/${file.replace(/^\/+/, '')}`;
  return {
    route: clean,
    url,
    target: path.join(cfg.publicDir, url),
    hash: fingerprint(fs.readFileSync(page, 'utf8')),
  };
});

if (flag('check')) {
  const stale = jobs.filter((j) => !fs.existsSync(j.target) || record[j.route]?.source !== j.hash);
  console.log(`pdf: ${jobs.length} document(s), ${stale.length} missing or older than the page`);
  for (const j of stale) console.log(`  ${j.route}  ${j.url}`);
  if (stale.length) console.log('Run: npx ds7 pdf');
  process.exit(stale.length ? 1 : 0);
}

const playwright = requireOptional('playwright', 'ds7 pdf');
const { base, close } = await serve(OUT);
const browser = await launchBrowser(playwright, 'ds7 pdf');
try {
  for (const job of jobs) {
    // about the width of the sheet, so that pictures are measured as they are printed
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
    await page.emulateMedia({ media: 'print', colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto(`${base}${job.route === '/' ? '/' : `${job.route}/`}`, { waitUntil: 'load' });
    await page.evaluate(async () => {
      const main = document.querySelector('main');
      // An element fixed to the window (a skip link, a floating button) would be printed on every sheet, over the text.
      // An SVG outside <main> may hold the symbols and gradients of the icons.
      for (const el of document.body.querySelectorAll('*')) {
        const outside = main && !main.contains(el) && !el.contains(main) && !el.closest('svg');
        if (
          el.dataset.pdfSkip !== undefined ||
          outside ||
          getComputedStyle(el).position === 'fixed'
        )
          el.style.setProperty('display', 'none', 'important');
      }
      // a heading stays with its text; the styles of the site win
      const breaks = document.createElement('style');
      breaks.textContent =
        ':where(h1, h2, h3, h4, h5, h6) { break-after: avoid } :where(li, tr, figure, blockquote, img) { break-inside: avoid }';
      document.head.prepend(breaks);
      for (const img of document.images) img.loading = 'eager';
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      // The printer stores a WebP or AVIF picture unpacked, which makes a page of photos weigh tens of megabytes; a JPEG goes in
      // as it is. A picture gets the size it is printed at, twice over for sharpness. One with transparent parts
      // stays as it is, only smaller.
      const jpeg = async (src, width) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const w = Math.min(img.naturalWidth, Math.ceil(width * 2));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = Math.round((w * img.naturalHeight) / img.naturalWidth);
        const c = canvas.getContext('2d');
        c.drawImage(img, 0, 0, canvas.width, canvas.height);
        const { data } = c.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 3; i < data.length; i += 4)
          if (data[i] < 255) return w < img.naturalWidth ? canvas.toDataURL('image/png') : null;
        return canvas.toDataURL('image/jpeg', 0.85);
      };
      const packed = /\.(?:webp|avif|png)(?:[?#]|$)/i;
      for (const img of document.images) {
        const { width, height } = img.getBoundingClientRect();
        if (!width || !packed.test(img.currentSrc)) continue;
        // object-fit: cover shows a part of a picture that is larger than its box
        const drawn = Math.max(width, (height * img.naturalWidth) / img.naturalHeight);
        const src = await jpeg(img.currentSrc, drawn).catch(() => null);
        if (!src) continue;
        img
          .closest('picture')
          ?.querySelectorAll('source')
          .forEach((x) => x.remove());
        img.removeAttribute('srcset');
        img.src = src;
        await img.decode().catch(() => {});
      }
      for (const el of document.querySelectorAll('main, main *')) {
        const background = getComputedStyle(el).backgroundImage;
        const url = background.match(/url\("([^"]+)"\)/)?.[1];
        if (!url || !packed.test(url)) continue;
        const box = el.getBoundingClientRect();
        const src =
          box.width && (await jpeg(url, Math.max(box.width, box.height * 2)).catch(() => null));
        if (src)
          el.style.setProperty('background-image', background.replace(url, src), 'important');
      }
    });
    const { margin } = cfg;
    const pdf = await page.pdf({
      format: cfg.format,
      margin:
        typeof margin === 'string'
          ? { top: margin, right: margin, bottom: margin, left: margin }
          : margin,
      printBackground: cfg.background,
      preferCSSPageSize: true,
      tagged: true,
      outline: true,
    });
    await page.close();
    for (const file of [job.target, path.join(OUT, job.url)]) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, pdf);
    }
    const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 1;
    record[job.route] = { url: job.url, bytes: pdf.length, pages, source: job.hash };
    console.log(
      `  ${job.route} -> ${job.url}  ${pages} page(s), ${Math.round(pdf.length / 1024)} kB`,
    );
  }
} finally {
  await browser.close();
  close();
}
for (const route of Object.keys(record))
  if (!jobs.some((j) => j.route === route)) delete record[route];
fs.mkdirSync(path.dirname(cfg.record), { recursive: true });
fs.writeFileSync(cfg.record, `${JSON.stringify(record, null, 2)}\n`);
console.log(`pdf: ${jobs.length} document(s) written, sizes in ${cfg.record}`);
