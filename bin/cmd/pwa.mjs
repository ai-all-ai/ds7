#!/usr/bin/env node
// An opt-in service worker that lists the files of the finished build. Run it after the generator and before ds7 ds optimize.
//   ds7 pwa --write | --check | --verify [--json]
// Settings: "pwa" in ds7.config.json. --verify needs Playwright.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildDir, arg, flag, walk } from '../lib/cli.mjs';
import { loadConfig } from '../lib/config.mjs';
import { conclude, showByRule } from '../lib/report.mjs';
import { launchBrowser, requireOptional } from '../lib/optional.mjs';

const cfg = loadConfig().pwa;
if (cfg.off) {
  console.log('pwa: off (pwa is false in ds7.config.json)');
  process.exit(0);
}

const out = buildDir();
const write = flag('write');
const check = flag('check');
const verify = flag('verify');
const cacheName = cfg.cacheName || 'ds7-pwa';
const excluded = ['sw.js', 'ds-manifest.json'];
const precache = walk(out)
  .filter((file) => {
    const rel = '/' + path.relative(out, file).replace(/\\/g, '/');
    return !excluded.includes(rel.slice(1)) && !rel.includes('/.');
  })
  .map((file) => ({
    url: '/' + path.relative(out, file).replace(/\\/g, '/'),
    sha: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
  }))
  .filter((entry) =>
    /\.(html|css|js|mjs|json|txt|xml|svg|png|jpg|jpeg|webp|avif|ico|woff|woff2)$/i.test(entry.url),
  );

const hash = crypto
  .createHash('sha256')
  .update(JSON.stringify(precache))
  .digest('hex')
  .slice(0, 12);
const sw = `const CACHE_NAME = ${JSON.stringify(`${cacheName}-${hash}`)};
const PRECACHE = ${JSON.stringify(
  precache.map((entry) => entry.url),
  null,
  2,
)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(${JSON.stringify(cacheName + '-')}) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then((cached) => cached || caches.match('/404.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request)));
});
`;

const swFile = path.join(out, 'sw.js');
const findings = [];
if (verify) fs.writeFileSync(swFile, sw);
if (write) {
  fs.writeFileSync(swFile, sw);
  console.log(`pwa: service worker written, ${precache.length} asset(s) precached`);
  if (!verify) process.exit(0);
}

if (verify) {
  const playwright = requireOptional('playwright', 'ds7 pwa --verify');
  const { serve } = await import('../lib/static-server.mjs');
  const { base, close } = await serve(out);
  const browser = await launchBrowser(playwright, 'ds7 pwa --verify', close);
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(base + '/', { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) await navigator.serviceWorker.register('/sw.js');
    });
    await page.waitForFunction(
      () =>
        'serviceWorker' in navigator &&
        navigator.serviceWorker.controller &&
        navigator.serviceWorker.ready,
      null,
      { timeout: 30000 },
    );
    await page.reload({ waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(async () => (await caches.keys()).length > 0, null, {
      timeout: 30000,
    });
    await page.waitForTimeout(500);
    await context.setOffline(true);
    const offlineState = await page.evaluate(async () => ({
      keys: await caches.keys(),
      controlled: !!navigator.serviceWorker.controller,
    }));
    const offlineLoaded = offlineState.controlled && offlineState.keys.length > 0;
    if (!offlineLoaded) {
      findings.push({
        where: '/',
        rule: 'pwa-offline-navigation',
        detail: 'service worker did not become active or did not create an offline cache',
      });
    }
    await context.close();
  } catch (error) {
    findings.push({
      where: 'sw.js',
      rule: 'pwa-browser-verification',
      detail: error?.message?.split('\n')[0] || 'browser verification failed',
    });
  } finally {
    await browser.close();
    close();
  }
}

if (!fs.existsSync(swFile)) {
  findings.push({
    where: 'sw.js',
    rule: 'pwa-service-worker-missing',
    detail: 'service worker is missing',
  });
} else {
  const current = fs.readFileSync(swFile, 'utf8');
  if (!current.includes(`${cacheName}-${hash}`)) {
    findings.push({
      where: 'sw.js',
      rule: 'pwa-precache-stale',
      detail: 'service worker precache or cache name does not match the current build',
    });
  }
}

conclude({
  command: 'pwa',
  cli: 'pwa',
  summary: (n) => `pwa-check: ${n} problems`,
  findings,
  show: showByRule(8),
  notes: ['PWA generation is opt-in and does not prove installability or offline behavior.'],
});
