#!/usr/bin/env node
// How the live server delivers the site (03-performance-web-vitals/DELIVERY-AND-CACHING.md, section 6), checked over HTTP:
//  - compression: the home page and one CSS or JS file it links are served with Brotli or Zstandard (delivery.compression "br"),
//    or with any compression ("gzip"); Vary: Accept-Encoding is set on compressed answers
//  - cache: HTML is revalidated (max-age=0 or no-cache), hashed build files under /_nuxt/ are immutable
//  - 404: an unknown path answers with status 404
//   ds7 delivery [https://example.com/] [--json]     the URL defaults to seo.site in ds7.config.json
// Settings: "delivery" in ds7.config.json ({ compression: "br" | "gzip" | "off", cache: true, notFound: true }; false turns it off).
import http from 'node:http';
import https from 'node:https';
import { loadConfig, siteUrl } from '../lib/config.mjs';

const args = process.argv.slice(2);
const json = args.includes('--json');
const cfg = loadConfig();
const opts = cfg.delivery;
if (opts.off) {
  console.log('ds7 delivery is off (delivery: false in ds7.config.json)');
  process.exit(0);
}
const base = siteUrl(
  cfg,
  args.find((a) => /^https?:\/\//.test(a)),
);
if (!base) {
  console.error('Usage: ds7 delivery https://example.com/ (or set seo.site in ds7.config.json)');
  process.exit(1);
}

// One GET without decoding the body: the headers say how the server answered.
function get(url, encoding, keepBody = false) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https:') ? https : http;
    const req = lib.get(
      url,
      { headers: { 'accept-encoding': encoding, 'user-agent': 'ds7-delivery' } },
      (res) => {
        const chunks = [];
        res.on('data', (c) => keepBody && chunks.push(c));
        res.on('end', () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          }),
        );
      },
    );
    req.setTimeout(15000, () => req.destroy(new Error(`timeout: ${url}`)));
    req.on('error', reject);
  });
}

const MODERN = ['br', 'zstd'];
const ACCEPT = 'zstd, br, gzip';
const findings = [];
const passed = [];
const bad = (rule, where, detail) => findings.push({ rule, where, detail });

const home = `${base}/`;
// A server that drops a later request gets the same one-line message as one that never answered.
const reach = (url, ...rest) =>
  get(url, ...rest).catch((e) => {
    console.error(`Cannot reach ${url}: ${e.message}`);
    process.exit(1);
  });
let page = await reach(home, 'identity', true);
if (page.status >= 300 && page.status < 400 && page.headers.location)
  page = await reach(new URL(page.headers.location, home).href, 'identity', true);

// one stylesheet or script the page links, same origin
const ref = [...page.body.matchAll(/(?:href|src)="([^"]+\.(?:css|js))"/g)]
  .map((m) => new URL(m[1], home))
  .find((u) => u.origin === new URL(home).origin);
const targets = [['page', home]];
if (ref) targets.push(['asset', ref.href]);

for (const [kind, url] of targets) {
  const r = await reach(url, ACCEPT);
  const enc = String(r.headers['content-encoding'] ?? '').toLowerCase();
  const where = kind === 'page' ? url : new URL(url).pathname;
  if (opts.compression !== 'off') {
    if (!enc) bad('compression', where, 'served without compression');
    else if (opts.compression === 'br' && !MODERN.includes(enc))
      bad('compression', where, `served with ${enc}; Brotli (br) or Zstandard (zstd) expected`);
    else passed.push(`compression ${enc}: ${where}`);
    if (enc && !/accept-encoding/i.test(String(r.headers.vary ?? '')))
      bad('vary', where, 'compressed answer without Vary: Accept-Encoding');
  }
  if (opts.cache) {
    const cc = String(r.headers['cache-control'] ?? '');
    if (kind === 'page' && !/max-age=0|no-cache/.test(cc))
      bad(
        'cache-html',
        where,
        `Cache-Control "${cc || 'none'}"; HTML must be revalidated (max-age=0, must-revalidate)`,
      );
    else if (kind === 'asset' && /\/_nuxt\//.test(url) && !/immutable/.test(cc))
      bad(
        'cache-hashed',
        where,
        `Cache-Control "${cc || 'none'}"; hashed build files must be immutable`,
      );
    else passed.push(`cache: ${where}`);
  }
}
if (!ref)
  passed.push('asset: no same-origin CSS or JS link on the home page, asset checks skipped');

if (opts.notFound) {
  const miss = `${base}/ds7-no-such-page-${Date.now()}`;
  const r = await reach(miss, 'identity');
  if (r.status !== 404)
    bad('not-found', new URL(miss).pathname, `answered ${r.status}, expected 404`);
  else passed.push('404 for an unknown path');
}

if (json) {
  console.log(
    JSON.stringify(
      { command: 'delivery', url: home, problems: findings.length, findings, passed },
      null,
      2,
    ),
  );
} else {
  console.log(`ds7 delivery: ${home}\n`);
  for (const p of passed) console.log(`  ok   ${p}`);
  for (const f of findings) console.log(`  fail ${f.rule}: ${f.where}: ${f.detail}`);
  console.log(
    findings.length
      ? `\n${findings.length} problem(s). Server settings: 03-performance-web-vitals/DELIVERY-AND-CACHING.md`
      : '\nDelivery checks passed.',
  );
}
process.exit(findings.length ? 1 : 0);
