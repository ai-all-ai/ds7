// The Nuxt module `@ai.all/ds7/nuxt`: draft mode, sitemap.xml, robots.txt and working pages.
// Nuxt and Nitro are played by a few hooks; CI builds the real fixture (examples/nuxt-minimal) with the module.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import ds7Module from '../nuxt/module.mjs';
import { closePage, pageFacts, robotsTxt, sitemapXml } from '../bin/lib/site-files.mjs';
import { tmp, put, read, has, site, cli } from './helpers.mjs';

const hooks = () => {
  const list = {};
  return {
    hook: (name, fn) => (list[name] ??= []).push(fn),
    call: (name, ...args) => (list[name] ?? []).forEach((fn) => fn(...args)),
  };
};
const page = (head = '') =>
  `<!DOCTYPE html><html><head><meta name="robots" content="index, follow">${head}</head><body></body></html>`;

// One `nuxt generate`: returns the folder, the built pages, the page routes Nuxt was left with and the printed lines.
function generate(t, { config, env = {}, files = {}, options = {}, pages } = {}) {
  const dir = tmp(t);
  if (config) put(dir, 'ds7.config.json', JSON.stringify(config));
  for (const [f, text] of Object.entries(files)) put(dir, f, text);
  const nuxt = hooks();
  nuxt.options = {
    rootDir: dir,
    srcDir: path.join(dir, 'app'),
    runtimeConfig: {},
    modules: [],
    ...options,
  };
  const before = { ...process.env };
  const { log } = console;
  const lines = [];
  for (const k of ['NUXT_PUBLIC_SITE_URL', 'DS7_DRAFT', 'DS7_INTERNAL']) delete process.env[k];
  Object.assign(process.env, env);
  console.log = (l) => lines.push(l);
  try {
    ds7Module({}, nuxt);
    const routes = [{ path: '/' }, { path: '/ui' }, { path: '/a', children: [{ path: 'b' }] }];
    nuxt.call('pages:extend', routes);
    const nitroConfig = {};
    nuxt.call('nitro:config', nitroConfig);
    const nitro = {
      hooks: hooks(),
      options: {
        buildDir: path.join(dir, '.nuxt'),
        output: { publicDir: path.join(dir, '.output/public') },
      },
    };
    put(dir, '.output/public/robots.txt.gz', 'old');
    nuxt.call('nitro:init', nitro);
    const built = Object.entries(pages ?? { '/': page(), '/about': page() }).map(
      ([route, contents]) => ({
        route,
        contents,
        fileName: `${route === '/' ? '' : route}/index.html`,
      }),
    );
    for (const r of built) nitro.hooks.call('prerender:generate', r);
    nitro.hooks.call('prerender:done', {});
    return { dir, built, routes, nitroConfig, nuxt, lines: lines.join('\n') };
  } finally {
    console.log = log;
    process.env = before;
  }
}
const PUBLIC = '.output/public/';

test('without a site address the build is a draft: closed pages, closed robots.txt, empty sitemap', (t) => {
  const r = generate(t);
  for (const p of r.built) {
    assert.match(p.contents, /<meta name="robots" content="noindex, nofollow">/);
    assert.doesNotMatch(p.contents, /index, follow">.*index, follow/);
  }
  assert.equal(read(r.dir, `${PUBLIC}robots.txt`), 'User-agent: *\nDisallow: /\n');
  assert.equal(has(r.dir, `${PUBLIC}robots.txt.gz`), false, 'an old compressed copy is removed');
  assert.doesNotMatch(read(r.dir, `${PUBLIC}sitemap.xml`), /<loc>/);
  assert.equal(r.nitroConfig.routeRules['/**'].headers['x-robots-tag'], 'noindex, nofollow');
  assert.match(r.lines, /DRAFT: the site has no address/);
});

test('with an address the pages stay as they are and the two files name it', (t) => {
  for (const given of [
    { env: { NUXT_PUBLIC_SITE_URL: 'https://shop.test/' } },
    { config: { seo: { site: 'https://shop.test' } } },
    { options: { runtimeConfig: { public: { siteUrl: 'https://shop.test' } } } },
  ]) {
    const r = generate(t, given);
    assert.equal(r.built[0].contents, page());
    assert.equal(r.nuxt.options.runtimeConfig.public.siteUrl, 'https://shop.test');
    assert.match(read(r.dir, `${PUBLIC}sitemap.xml`), /<loc>https:\/\/shop\.test\/about<\/loc>/);
    assert.match(
      read(r.dir, `${PUBLIC}robots.txt`),
      /Disallow: \/ui\nDisallow: \/ds\n\nSitemap: https:\/\/shop\.test\/sitemap\.xml/,
    );
    assert.equal(r.nitroConfig.routeRules, undefined);
  }
  assert.throws(() => generate(t, { env: { NUXT_PUBLIC_SITE_URL: 'shop.test' } }), /https:\/\//);
});

test('a draft can be forced or refused', (t) => {
  const site = { seo: { site: 'https://shop.test' } };
  assert.match(generate(t, { config: site, env: { DS7_DRAFT: '1' } }).built[0].contents, /noindex/);
  assert.match(
    generate(t, { config: { ...site, nuxt: { draft: true } } }).built[0].contents,
    /noindex/,
  );
  const open = generate(t, { config: { nuxt: { draft: false } } });
  assert.doesNotMatch(open.built[0].contents, /noindex/);
  assert.equal(has(open.dir, `${PUBLIC}sitemap.xml`), false);
});

test('files, routes and modules of the project win; the robots.txt of a new Nuxt project does not', (t) => {
  const env = { NUXT_PUBLIC_SITE_URL: 'https://shop.test' };
  const own = generate(t, {
    env,
    files: {
      'public/robots.txt': 'User-agent: *\nDisallow: /private\n',
      'server/routes/sitemap.xml.ts': '',
    },
  });
  assert.equal(has(own.dir, `${PUBLIC}robots.txt`), false);
  assert.equal(has(own.dir, `${PUBLIC}sitemap.xml`), false);
  assert.match(own.lines, /robots\.txt: kept as the project makes it \(public\/robots\.txt\)/);
  const starter = generate(t, {
    env,
    files: { 'public/robots.txt': 'User-Agent: *\nDisallow:\n' },
  });
  assert.match(read(starter.dir, `${PUBLIC}robots.txt`), /Sitemap:/);
  const module = generate(t, { env, options: { modules: [['@nuxtjs/sitemap', {}]] } });
  assert.equal(has(module.dir, `${PUBLIC}sitemap.xml`), false);
  const off = generate(t, { config: { nuxt: { sitemap: false, robots: false } }, env });
  assert.equal(has(off.dir, `${PUBLIC}sitemap.xml`), false);
});

test('working pages are left out of the build, unless the project keeps them', (t) => {
  assert.deepEqual(
    generate(t).routes.map((r) => r.path),
    ['/', '/a'],
  );
  assert.equal(generate(t, { config: { nuxt: { internal: 'keep' } } }).routes.length, 3);
  assert.equal(generate(t, { env: { DS7_INTERNAL: '1' } }).routes.length, 3);
  assert.equal(
    generate(t, { config: { seo: { internal: ['/a/b'] } } }).routes[2].children.length,
    0,
  );
});

test('nuxt: false switches the module off, and in development it only passes the address on', (t) => {
  const off = generate(t, { config: { nuxt: false } });
  assert.equal(off.built[0].contents, page());
  assert.equal(off.nuxt.options.runtimeConfig.public, undefined);
  const dev = generate(t, {
    env: { NUXT_PUBLIC_SITE_URL: 'https://shop.test' },
    options: { dev: true },
  });
  assert.equal(dev.nuxt.options.runtimeConfig.public.siteUrl, 'https://shop.test');
  assert.equal(dev.routes.length, 3);
});

const S = 'https://shop.test';
const alternate = (lang, href) => `<link rel="alternate" hreflang="${lang}" href="${href}">`;

test('sitemapXml leaves out closed pages, copies, working and error pages', () => {
  const facts = [
    pageFacts('/', page()),
    pageFacts('/closed', page().replace('index, follow', 'noindex')),
    pageFacts('/copy', page(`<link rel="canonical" href="${S}/">`)),
    pageFacts('/ui', page()),
    pageFacts('/404.html', page()),
    pageFacts('/caf%C3%A9/', page()),
  ];
  const xml = sitemapXml(facts, { site: S, isInternal: (r) => r === '/ui' });
  assert.deepEqual(
    [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
    [`${S}/`, `${S}/caf%C3%A9`],
  );
  assert.match(sitemapXml(facts, { site: S, trailingSlash: true }), /caf%C3%A9\/<\/loc>/);
});

test('sitemapXml lists language versions that are in it, and a change date that is not in the future', () => {
  const both = alternate('es', `${S}/`) + alternate('en', `${S}/en`) + alternate('de', `${S}/de`);
  const date = (d) => `<meta property="article:modified_time" content="${d}">`;
  const xml = sitemapXml(
    [
      pageFacts('/', page(both + date('2026-01-02T10:00:00Z'))),
      pageFacts('/en', page(both + date('2999-01-01'))),
      pageFacts('/solo', page(alternate('es', `${S}/solo`) + alternate('x-default', `${S}/solo`))),
    ],
    { site: S },
  );
  assert.equal(xml.match(/hreflang="en"/g).length, 2);
  assert.doesNotMatch(xml, /hreflang="de"|hreflang="x-default"/);
  assert.deepEqual(xml.match(/<lastmod>.*?</g), ['<lastmod>2026-01-02<']);
});

test('closePage replaces every robots tag and works without a head', () => {
  const html = closePage(page('<meta name=googlebot content="index">'));
  assert.equal(html.match(/name="?(?:robots|googlebot)/g).length, 1);
  assert.match(closePage('<p>x</p>'), /^<meta name="robots"/);
  assert.match(robotsTxt({ site: S }), /Allow: \/\n/);
});

test('audit seo reports a closed draft and does not fail on it', (t) => {
  const dir = site(t, (d) => {
    put(d, 'ds7.config.json', '{}');
    put(d, '.output/public/robots.txt', robotsTxt({ draft: true }));
    for (const f of ['index.html', 'about/index.html', 'contact/index.html'])
      put(d, PUBLIC + f, closePage(read(d, PUBLIC + f)));
  });
  const r = cli(dir, ['audit', 'seo']);
  assert.equal(r.status, 0);
  assert.match(r.out, /a draft, closed to search engines/);
});

const importsOf = (nuxt, existing = []) => {
  const list = [...existing];
  nuxt.call('imports:extend', list);
  return list.map((i) => i.name).sort();
};

test('the functions for pages are imported by themselves; the project own ones and skipped ones are not replaced', (t) => {
  const i18n = { modules: ['@nuxtjs/i18n'] };
  assert.deepEqual(importsOf(generate(t).nuxt), ['useSchema', 'useSchemaGraph', 'useSiteLink']);
  assert.ok(importsOf(generate(t, { options: i18n }).nuxt).includes('useLocaleData'));
  const own = importsOf(generate(t).nuxt, [{ name: 'useSchema', from: 'app/x.ts' }]);
  assert.equal(own.filter((n) => n === 'useSchema').length, 1);
  const skip = { nuxt: { composables: { skip: ['useSiteLink'] } } };
  assert.ok(!importsOf(generate(t, { config: skip }).nuxt).includes('useSiteLink'));
  assert.deepEqual(importsOf(generate(t, { config: { nuxt: { composables: false } } }).nuxt), []);
});

test('a change in any file of the texts gives them a new address', (t) => {
  const prefix = (text, config, i18n = {}) => {
    const options = { modules: ['@nuxtjs/i18n'], i18n };
    const { nuxt } = generate(t, { config, options, files: { 'i18n/locales/en/home.json': text } });
    return nuxt.options.i18n.serverRoutePrefix;
  };
  assert.match(prefix('{"a":"1"}'), /^\/_i18n\/[0-9a-f]{8}$/);
  assert.notEqual(prefix('{"a":"1"}'), prefix('{"a":"2"}'));
  assert.equal(prefix('{}', undefined, { serverRoutePrefix: '/own' }), '/own');
  assert.equal(prefix('{}', { nuxt: { freshTexts: false } }), undefined);
});
