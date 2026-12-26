// The trial of a release: packs DS7, installs it into an empty Nuxt project, runs `ds7`, builds the site and runs every check.
//   node scripts/new-project.mjs [folder] [package.tgz ...]   the folder is made new and kept when it is given;
//                                             packed packages, such as the next @ai.all/ui, are installed beside DS7
// Needs the network (npm). CI runs it on every push; run it by hand before a release.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.resolve(process.argv[2] ?? fs.mkdtempSync(path.join(os.tmpdir(), 'ds7-new-')));
const extra = process.argv.slice(3).map((f) => path.resolve(f));
const shell = process.platform === 'win32';
const run = (cwd, command, args, env = {}) => {
  console.log(`\n$ ${[command, ...args].join(' ')}`);
  execFileSync(command, args, { cwd, stdio: 'inherit', shell, env: { ...process.env, ...env } });
};
const put = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
const built = (file) => fs.readFileSync(path.join(dir, '.output/public', file), 'utf8');
const expect = (ok, text) => {
  if (!ok) throw new Error(`new project: ${text}`);
  console.log(`✓ ${text}`);
};

if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty`);
fs.mkdirSync(dir, { recursive: true });
const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
run(root, 'npm', ['pack', '--silent', '--pack-destination', dir]);
const tarball = path.join(dir, `ai.all-ds7-${version}.tgz`);

put(
  'package.json',
  JSON.stringify({
    name: 'new-site',
    private: true,
    type: 'module',
    scripts: { generate: 'nuxt generate' },
  }),
);
const { dependencies } = JSON.parse(
  fs.readFileSync(path.join(root, 'examples/nuxt-minimal/package.json'), 'utf8'),
);
run(dir, 'npm', ['install', '--no-audit', '--no-fund', `nuxt@${dependencies.nuxt}`]);
run(dir, 'npm', ['install', '--no-audit', '--no-fund', '--save-dev', tarball, ...extra]);
run(dir, 'npx', ['ds7', '--yes']);
fs.rmSync(tarball);

// one page written the way the standard asks, with the functions of the Nuxt module
const words =
  'We repair bikes at your door: a free check, a clear price and the work done in one visit. ';
put(
  'app/pages/index.vue',
  `<script setup lang="ts">
const link = useSiteLink();
const title = 'Bike repair at your door in the city';
const description = '${words}Book online.';
useHead({ title, link: [{ rel: 'canonical', href: link('/') }] });
useSeoMeta({
  description,
  ogType: 'website',
  ogSiteName: 'New site',
  ogLocale: 'en_GB',
  ogTitle: title,
  ogDescription: description,
  ogUrl: link('/'),
  ogImage: link('/social.png'),
  ogImageAlt: 'A bike at a door',
  twitterCard: 'summary_large_image',
  twitterImage: link('/social.png'),
});
const organization = { '@id': \`\${link('/')}#organization\` };
useSchema(() => [
  { '@type': 'Organization', ...organization, name: 'New site', url: link('/'), logo: link('/social.png') },
  { '@type': 'WebPage', '@id': \`\${link('/')}#page\`, url: link('/'), name: title, about: organization },
]);
useSchemaGraph();
</script>

<template>
  <header><NuxtLink to="/">New site</NuxtLink></header>
  <main id="main">
    <h1>Bike repair at your door</h1>
    <h2>How it works</h2>
    <p>${words.repeat(10)}</p>
    <h2>Why choose us</h2>
    <p>${words.repeat(10)}</p>
  </main>
  <footer>New site</footer>
</template>
`,
);
fs.copyFileSync(
  path.join(root, 'examples/nuxt-minimal/public/social.png'),
  path.join(dir, 'public/social.png'),
);
run(dir, 'npm', ['run', 'generate'], { NUXT_PUBLIC_SITE_URL: '' });
expect(
  /noindex/.test(built('index.html')),
  'without an address the page is closed to search engines',
);
expect(/Disallow: \/\n/.test(built('robots.txt')), 'and so is robots.txt');
run(dir, 'npx', ['ds7', 'check', '--strict']);
run(dir, 'npx', ['ds7', 'compare', '--save']);

run(dir, 'npm', ['run', 'generate'], { NUXT_PUBLIC_SITE_URL: 'https://site.test' });
expect(!/noindex/.test(built('index.html')), 'with an address the page is open');
expect(/<loc>https:\/\/site\.test\/<\/loc>/.test(built('sitemap.xml')), 'the sitemap has it');
expect(!fs.existsSync(path.join(dir, '.output/public/ui')), 'the brandbook is not in the build');
run(dir, 'npx', ['ds7', 'audit']);
run(dir, 'npx', ['ds7', 'compare']);
if (!process.argv[2]) fs.rmSync(dir, { recursive: true, force: true });
console.log('\nThe new project works.');
