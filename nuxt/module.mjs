// Nuxt module: modules: ['@ai.all/ds7/nuxt']. What every site needs before its first page is published:
//  - a draft stays closed to search engines until the site has an address (NUXT_PUBLIC_SITE_URL, seo.site or runtimeConfig.public.siteUrl);
//  - sitemap.xml and robots.txt are written by `nuxt generate` from the pages that were really built, language versions included;
//  - the working pages of seo.internal (/ui, /ds) exist in development and are left out of the build;
//  - functions every site writes again: useLocaleData, useSchema, useSchemaGraph, useSiteLink (nuxt/runtime);
//  - a changed text gets a new address, so a browser never shows the old one from its cache.
// Settings: "nuxt" and "seo" in ds7.config.json. A project with its own sitemap or robots.txt keeps it.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { internalRoutes, loadConfig } from '../bin/lib/config.mjs';
import { closePage, pageFacts, robotsTxt, sitemapXml } from '../bin/lib/site-files.mjs';

const on = (value) => /^(?:1|true|yes)$/i.test(value ?? '');

// a file of the project that already answers /sitemap.xml or /robots.txt, or a module that does
function ownSource(nuxt, name) {
  const { rootDir, srcDir } = nuxt.options;
  const publicDir = path.resolve(srcDir, nuxt.options.dir?.public ?? 'public');
  const inPublic = [path.join(publicDir, name), path.join(rootDir, 'public', name)].find((f) =>
    fs.existsSync(f),
  );
  if (inPublic) {
    // the robots.txt of a new Nuxt project allows everything and names no sitemap: nothing to keep
    const starter =
      name === 'robots.txt' &&
      /^\s*user-agent:\s*\*\s*(?:(?:disallow:|allow:\s*\/)\s*)?$/i.test(
        fs.readFileSync(inPublic, 'utf8').replace(/^\s*#.*$/gm, ''),
      );
    if (!starter) return path.relative(rootDir, inPublic);
  }
  const serverDir = nuxt.options.serverDir ?? path.join(rootDir, 'server');
  const route = ['ts', 'js', 'mjs', 'get.ts', 'get.js', 'get.mjs']
    .map((ext) => path.join(serverDir, 'routes', `${name}.${ext}`))
    .find((f) => fs.existsSync(f));
  if (route) return path.relative(rootDir, route);
  const module = { 'sitemap.xml': '@nuxtjs/sitemap', 'robots.txt': '@nuxtjs/robots' }[name];
  return moduleNames(nuxt).find((m) => m === module || m === '@nuxtjs/seo');
}

// with "/" on Windows too: the path is written into generated imports
const RUNTIME = fileURLToPath(new URL('./runtime/', import.meta.url)).replace(/\\/g, '/');
const COMPOSABLES = {
  'locale-data.mjs': ['useLocaleData'],
  'schema.mjs': ['useSchema', 'useSchemaGraph', 'useSiteLink'],
};
const moduleNames = (nuxt) =>
  (nuxt.options.modules ?? []).map((m) => (Array.isArray(m) ? m[0] : m)).filter(Boolean);

// auto-imports; a function of the project with the same name wins
function addComposables(nuxt, skip) {
  ((nuxt.options.build ??= {}).transpile ??= []).push(RUNTIME);
  const hasI18n = moduleNames(nuxt).includes('@nuxtjs/i18n');
  nuxt.hook('imports:extend', (imports) => {
    for (const [file, names] of Object.entries(COMPOSABLES))
      for (const name of names) {
        if (skip.includes(name) || (name === 'useLocaleData' && !hasI18n)) continue;
        if (imports.some((i) => (i.as ?? i.name) === name)) continue;
        imports.push({ name, as: name, from: RUNTIME + file });
      }
  });
}

// @nuxtjs/i18n serves the texts at /_i18n/<hash>/<locale>/messages.json and counts only the locale file itself in the hash. A locale
// put together from files by topic keeps its hash when one of them changes. Then browsers keep the old text, and so does the next
// build: Nitro caches the answer under that hash in node_modules/.cache, so the page says one thing and its script another.
function freshTexts(nuxt, log) {
  if (!moduleNames(nuxt).includes('@nuxtjs/i18n')) return;
  const options = (nuxt.options.i18n ??= {});
  if (options.serverRoutePrefix) return;
  const base = path.resolve(nuxt.options.rootDir, options.restructureDir ?? 'i18n');
  if (!fs.existsSync(base)) return;
  const hash = crypto.createHash('sha256');
  const add = (dir) => {
    for (const e of fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : 1)))
      if (e.isDirectory()) add(path.join(dir, e.name));
      else hash.update(e.name).update(fs.readFileSync(path.join(dir, e.name)));
  };
  if (nuxt.options._installedModules?.some((m) => m.meta?.name === '@nuxtjs/i18n'))
    return log(
      "put '@ai.all/ds7/nuxt' before '@nuxtjs/i18n' in modules: a changed text then gets a new address and is never shown old from a cache.",
    );
  add(base);
  options.serverRoutePrefix = `/_i18n/${hash.digest('hex').slice(0, 8)}`;
  nuxt.hook('nitro:init', (nitro) => {
    for (const kind of ['handlers', 'functions'])
      fs.rmSync(path.join(nitro.options.buildDir, 'cache', 'nitro', kind, 'i18n'), {
        recursive: true,
        force: true,
      });
  });
}

export default function ds7Module(_options, nuxt) {
  const cfg = loadConfig(nuxt.options.rootDir);
  if (cfg.nuxt.off) return;
  const log = (text) => console.log(`[ds7] ${text}`);
  const publicConfig = (nuxt.options.runtimeConfig.public ??= {});
  const site = String(
    process.env.NUXT_PUBLIC_SITE_URL || cfg.seo.site || publicConfig.siteUrl || '',
  ).replace(/\/$/, '');
  if (site && !/^https?:\/\/[^/\s]+/.test(site))
    throw new Error(`[ds7] the site address must start with https:// (now "${site}")`);
  publicConfig.siteUrl = site;
  if (cfg.nuxt.composables) addComposables(nuxt, cfg.nuxt.skipComposables);
  if (nuxt.options.dev) return;
  if (cfg.nuxt.freshTexts) freshTexts(nuxt, log);

  const draft =
    on(process.env.DS7_DRAFT) || cfg.nuxt.draft === true || (cfg.nuxt.draft === 'auto' && !site);
  const isInternal = internalRoutes(cfg);

  // DS7_INTERNAL=1 keeps the working pages in one build, for example to show the brandbook to the owner
  if (cfg.nuxt.internal === 'dev' && !on(process.env.DS7_INTERNAL))
    nuxt.hook('pages:extend', (pages) => {
      const drop = (list, parent = '') => {
        for (let i = list.length - 1; i >= 0; i--) {
          const route = list[i].path.startsWith('/') ? list[i].path : `${parent}/${list[i].path}`;
          if (isInternal(route)) list.splice(i, 1);
          else if (list[i].children) drop(list[i].children, route);
        }
      };
      drop(pages);
    });

  // a page rendered by a server says it in a header; a static page carries the tag (below)
  if (draft)
    nuxt.hook('nitro:config', (config) => {
      config.routeRules ??= {};
      config.routeRules['/**'] = {
        ...config.routeRules['/**'],
        headers: { ...config.routeRules['/**']?.headers, 'x-robots-tag': 'noindex, nofollow' },
      };
    });

  nuxt.hook('nitro:init', (nitro) => {
    const built = [];
    nitro.hooks.hook('prerender:generate', (route) => {
      if (!route.fileName?.endsWith('.html') || route.error || !route.contents) return;
      if (draft) route.contents = closePage(route.contents);
      built.push(pageFacts(route.route, route.contents));
    });
    nitro.hooks.hook('prerender:done', () => {
      if (!built.length) return;
      const write = (name, text) => {
        const file = path.join(nitro.options.output.publicDir, name);
        fs.writeFileSync(file, text);
        // copies compressed before this moment would serve the old text
        for (const ext of ['.br', '.gz', '.zst']) fs.rmSync(file + ext, { force: true });
      };
      if (draft) {
        write('robots.txt', robotsTxt({ draft }));
        // an empty list: no address of a draft is offered to anyone
        if (cfg.nuxt.sitemap && !ownSource(nuxt, 'sitemap.xml'))
          write('sitemap.xml', sitemapXml([], { site: '' }));
        log(
          site
            ? 'draft: every page says noindex and robots.txt closes the site (DS7_DRAFT or nuxt.draft).'
            : 'DRAFT: the site has no address, so every page says noindex and robots.txt closes it. Before the launch build with NUXT_PUBLIC_SITE_URL=https://your-domain or set seo.site in ds7.config.json.',
        );
        return;
      }
      if (!site) {
        log('no site address: sitemap.xml and robots.txt were not written.');
        return;
      }
      for (const [name, wanted, text] of [
        [
          'sitemap.xml',
          cfg.nuxt.sitemap,
          () => sitemapXml(built, { site, isInternal, trailingSlash: cfg.seo.trailingSlash }),
        ],
        ['robots.txt', cfg.nuxt.robots, () => robotsTxt({ site, internal: cfg.seo.internal })],
      ]) {
        if (!wanted) continue;
        const own = ownSource(nuxt, name);
        if (own) log(`${name}: kept as the project makes it (${own.replace(/\\/g, '/')}).`);
        else write(name, text());
      }
    });
  });
}
ds7Module.meta = { name: '@ai.all/ds7', configKey: 'ds7', compatibility: { nuxt: '>=3.0.0' } };
ds7Module.getMeta = () => Promise.resolve(ds7Module.meta);
