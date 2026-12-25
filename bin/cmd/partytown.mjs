#!/usr/bin/env node
// Opt-in isolation of third-party scripts in a web worker: copies or checks the official Partytown files.
//   ds7 partytown --write | --check [--json]
// Settings: "partytown" in ds7.config.json. Needs @qwik.dev/partytown.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadConfig } from '../lib/config.mjs';
import { arg, walk } from '../lib/cli.mjs';
import { conclude, showByRule } from '../lib/report.mjs';

const cfg = loadConfig();
const partytown = cfg.partytown;
if (partytown.off) {
  console.log('partytown: off (partytown is false in ds7.config.json)');
  process.exit(0);
}

const args = process.argv.slice(2);
const write = args.includes('--write');
const check = args.includes('--check');
const dir = path.resolve(arg('dir', partytown.dir));
const out = path.resolve(arg('out', '.output/public'));
const findings = [];

function packageDir() {
  for (const req of [createRequire(path.resolve('package.json')), createRequire(import.meta.url)]) {
    try {
      return path.dirname(req.resolve('@qwik.dev/partytown/package.json'));
    } catch {}
  }
  return null;
}

if (write) {
  const pkg = packageDir();
  if (!pkg) {
    console.log(
      'ds7 partytown needs @qwik.dev/partytown: npm install --save-dev @qwik.dev/partytown',
    );
    process.exit(process.env.CI ? 1 : 0);
  }
  const source = path.join(pkg, 'lib');
  fs.mkdirSync(dir, { recursive: true });
  for (const file of fs.readdirSync(source)) {
    const src = path.join(source, file);
    if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(dir, file));
  }
  console.log(
    `partytown: ${fs.readdirSync(dir).length} library file(s) copied to ${path.relative(process.cwd(), dir).replace(/\\/g, '/')}`,
  );
  process.exit(0);
}

for (const file of ['partytown.js', 'partytown-sw.js', 'partytown-sandbox-sw.html']) {
  if (!fs.existsSync(path.join(dir, file))) {
    findings.push({
      where: path.relative(process.cwd(), path.join(dir, file)).replace(/\\/g, '/'),
      rule: 'partytown-library-missing',
      detail: `${file} is missing`,
    });
  }
}

if (fs.existsSync(out)) {
  for (const file of walk(out).filter((candidate) => candidate.endsWith('.html'))) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(out, file).replace(/\\/g, '/');
    const route = rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '')}`;
    for (const match of html.matchAll(/<script\b([^>]*)src=["']([^"']+)["']([^>]*)>/gi)) {
      const attrs = `${match[1]} ${match[3]}`;
      const src = match[2];
      if (
        /^https?:\/\//i.test(src) &&
        !attrs.includes('type="text/partytown"') &&
        !attrs.includes("type='text/partytown'")
      ) {
        findings.push({
          where: route,
          rule: 'third-party-main-thread',
          detail: `${src} is external and not marked type="text/partytown"`,
        });
      }
    }
  }
}

conclude({
  command: 'partytown',
  cli: 'partytown',
  summary: (n) => `partytown-check: ${n} problems`,
  findings,
  show: showByRule(8),
  notes: [
    'Partytown requires compatibility review and consent-aware script setup. It does not prove that an external script will work safely in a worker.',
  ],
});
