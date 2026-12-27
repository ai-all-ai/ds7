#!/usr/bin/env node
// `ds7 doctor`: where the project stands with DS7 and what to do next. Reads only; changes nothing. `--json` prints the same as one object.
//  version (tool and standard source), root ALL.md, settings file, required documents, package scripts, site graph, baseline, build.
//  --json also adds metadata counts and actionable recommendations without removing existing fields.
import { localTools } from '../lib/local-tools.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ROOT, listFiles, isIgnored } from '../lib/project.mjs';
import { loadConfig, siteUrl } from '../lib/config.mjs';
import { BASELINE_FILE } from '../lib/report.mjs';
import { OPTIONAL, installed } from '../lib/optional.mjs';

const NEEDS = {
  postcss: 'ds7 css, contrast in audit a11y',
  sharp: 'ds7 images',
  svgo: 'ds7 svg',
  playwright: 'ds7 console, ds7 grid, ds7 lab',
};

const here = path.dirname(fileURLToPath(import.meta.url));
const tool = JSON.parse(
  fs.readFileSync(path.join(here, '..', '..', 'package.json'), 'utf8'),
).version;
const has = (rel) => fs.existsSync(path.join(ROOT, rel));
const rows = [];
// state: ok (nothing to do), todo (do this), info
const row = (name, state, text, action) =>
  rows.push({ name, state, text, ...(action ? { action } : {}) });

// The package mode links docs from the lockfile-installed dependency; legacy projects keep their vendored snapshot.
let source = has('ds7/SOURCE') ? fs.readFileSync(path.join(ROOT, 'ds7/SOURCE'), 'utf8').trim() : '';
if (!source)
  source =
    has('ds7/FILES') || has('ds7/ALL.md')
      ? 'vendored'
      : has('node_modules/@ai.all/ds7/package.json')
        ? 'package'
        : 'vendored';
if (source !== 'package' && source !== 'vendored')
  row(
    'standard',
    'todo',
    `ds7/SOURCE has an unknown value: ${source}`,
    'set it to package or vendored',
  );
else if (!has('ds7/VERSION')) row('standard', 'todo', 'DS7 is not initialized', 'npx @ai.all/ds7');
else {
  const v = fs.readFileSync(path.join(ROOT, 'ds7/VERSION'), 'utf8').trim();
  if (source === 'package') {
    const docsPkg = path.join(ROOT, 'node_modules/@ai.all/ds7/package.json');
    if (!fs.existsSync(docsPkg))
      row(
        'standard',
        'todo',
        '@ai.all/ds7 is missing; package documentation links cannot resolve',
        'npm install',
      );
    else {
      try {
        const installed = JSON.parse(fs.readFileSync(docsPkg, 'utf8')).version;
        if (installed !== v || v !== tool)
          row(
            'standard',
            'todo',
            `docs package is v${installed}, source metadata is v${v}, and this tool is v${tool}`,
            `npm install -D @ai.all/ds7@${tool}, then npx ds7 update`,
          );
        else row('standard', 'ok', `package documentation v${installed} is linked`);
      } catch (error) {
        row(
          'standard',
          'todo',
          `node_modules/@ai.all/ds7/package.json is invalid: ${error.message}`,
        );
      }
    }
  } else if (v === tool)
    row('standard', 'ok', `vendored documentation is v${v}, the same as this tool`);
  else
    row(
      'standard',
      'todo',
      `vendored documentation is v${v}, this tool is v${tool}`,
      'npx ds7 update',
    );
}
// The DS7 metadata must be part of the repository: a clone of the source or a .gitignore rule that hides it
// leaves agents and CI without the source marker and pack manifest.
if (has('ds7/.git'))
  row(
    'standard',
    'todo',
    'ds7/ is a git clone of the DS7 source, not the vendored standard',
    'move ds7/.git away, then npx ds7 update',
  );
else if (has('ds7/VERSION') && isIgnored('ds7/VERSION'))
  row(
    'standard',
    'todo',
    '.gitignore hides ds7/, so the standard is never committed',
    'add the line !/ds7/ to .gitignore',
  );
if (!has('ALL.md'))
  row('root', 'todo', 'ALL.md (the entry point for agents) is missing', 'npx @ai.all/ds7');
else row('root', 'ok', 'ALL.md found');

// settings
let cfg;
try {
  cfg = loadConfig();
  if (!cfg.exists)
    row(
      'settings',
      'todo',
      'no ds7.config.json: Gate 5 (layout) is off and the commands use defaults',
      'npx @ai.all/ds7 (creates it when missing)',
    );
  else row('settings', 'ok', 'ds7.config.json found; Gate 5 (layout) is on');
} catch (e) {
  row('settings', 'todo', `ds7.config.json is not valid JSON: ${e.message}`, 'fix ds7.config.json');
}

// what the settings switch off, and keys no command reads (a typo is silently ignored otherwise)
if (cfg?.exists) {
  const user = JSON.parse(fs.readFileSync(path.join(ROOT, 'ds7.config.json'), 'utf8'));
  const KNOWN = [
    '$schema',
    'icons',
    'layout',
    'seo',
    'a11y',
    'perf',
    'compliance',
    'svg',
    'css',
    'unused',
    'console',
    'images',
    'graph',
    'docs',
    'guard',
    'i18n',
    'check',
    'update',
    'dev',
    'delivery',
    'pwa',
    'partytown',
    'grid',
    'demo',
    'tokens',
    'nuxt',
    'compare',
    'pdf',
    'doctor',
  ];
  const unknown = Object.keys(user).filter((k) => !KNOWN.includes(k));
  if (unknown.length)
    row(
      'settings',
      'todo',
      `ds7.config.json has keys no command reads: ${unknown.join(', ')}`,
      'see node_modules/@ai.all/ds7/CONFIG.md',
    );
  const off = [
    ...Object.entries(user.check?.gates ?? {})
      .filter(([, v]) => v === false)
      .map(([k]) => `gate ${k}`),
    ...['css', 'unused', 'images'].filter((k) => user[k] === false).map((k) => `ds7 ${k}`),
    user.i18n?.check === false && 'i18n gate',
    user.graph?.check === false && 'graph check',
    user.guard?.uiDir === false && 'atom layer rule',
    user.guard?.pageStyleLines === false && 'page style limit',
    ['allow', false].includes(user.guard?.stateClasses) && 'is-* advice',
    [false, 'off'].includes(user.seo?.lastmod) && 'sitemap lastmod note',
    [false, 'off'].includes(user.a11y?.skipLink) && 'skip link check',
    user.a11y?.exceptionPolicy === 'off' && 'a11y exception policy',
    user.perf?.precompressed === 'off' && 'pre-compressed file advice',
    user.delivery === false && 'ds7 delivery',
    user.pwa === false && 'ds7 pwa',
    user.partytown === false && 'ds7 partytown',
    user.compliance === false && 'compliance audits',
    user.compliance?.legal === false && 'legal audit',
    user.compliance?.licenses === false && 'license audit',
    user.compliance?.consent === false && 'consent evidence audit',
    user.svg === false && 'ds7 svg',
    user.nuxt === false && 'ds7 nuxt module',
    user.nuxt?.draft === false && 'closed draft',
    user.grid === false && 'ds7 grid',
    user.compare === false && 'ds7 compare',
    [false, 'off'].includes(user.tokens?.colors) && 'raw colour advice',
    user.demo === false && 'demo data audit',
    ['allow', false].includes(user.guard?.radius) && 'corner token advice',
    [false, 'off'].includes(user.css?.collisions) && 'class collision advice',
    [false, 'off'].includes(user.seo?.labels) && 'generic label advice',
    [false, 'off'].includes(user.tokens?.undefined) && 'undefined token advice',
    [false, 'off'].includes(user.i18n?.usedKeys) && 'missing text key advice',
    [false, 'off'].includes(user.console?.offscreen) && 'off-screen control advice',
    [false, 'off'].includes(user.i18n?.switcher) && 'unfinished locale link check',
    user.console?.consent === false && 'browser consent flow',
  ].filter(Boolean);
  if (off.length) row('switches', 'info', `off in ds7.config.json: ${off.join(', ')}`);
}

if (cfg) {
  const missing = cfg.layout.required.filter((f) => !has(f));
  if (missing.length)
    row(
      'documents',
      'todo',
      `missing: ${missing.join(', ')}`,
      'npx @ai.all/ds7 (creates what is missing)',
    );
  else row('documents', 'ok', `${cfg.layout.required.length} required documents found`);
}

// package scripts
if (has('package.json')) {
  const scripts =
    JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).scripts || {};
  const want = ['check', 'graph', 'graph:check', 'layout', 'docs:check', 'audit'];
  const missing = want.filter((s) => !scripts[s]);
  if (missing.length)
    row(
      'scripts',
      'todo',
      `package.json lacks: ${missing.join(', ')}`,
      'npx @ai.all/ds7 (adds them)',
    );
  else row('scripts', 'ok', 'DS7 scripts are in package.json');
}

// site graph: the built-in check, or the project's own generator when it has one (graph.check in ds7.config.json)
const scripts = has('package.json')
  ? JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).scripts || {}
  : {};
const ownGraph = scripts['graph:check'] && !/\bds7\b/.test(scripts['graph:check']);
const graphCheck = cfg?.graph.check ?? 'auto';
const graphMode = graphCheck === 'auto' ? (ownGraph ? 'script' : 'ds7') : graphCheck;
if (graphMode === 'off')
  row('graph', 'info', 'site graph check is off (graph.check in ds7.config.json)');
else if (graphMode === 'script') {
  const r = spawnSync('npm', ['run', '-s', 'graph:check'], {
    cwd: ROOT,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  if (r.status === 0) row('graph', 'ok', 'the site graph is current (npm run graph:check)');
  else row('graph', 'todo', 'the site graph is out of date (npm run graph:check)', 'npm run graph');
} else if (!has('docs/SITE-GRAPH.md'))
  row('graph', 'todo', 'docs/SITE-GRAPH.md does not exist', 'npx ds7 graph');
else {
  const r = spawnSync(process.execPath, [path.join(here, 'graph.mjs'), '--check'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (r.status === 0) row('graph', 'ok', 'docs/SITE-GRAPH.md is current');
  else row('graph', 'todo', 'docs/SITE-GRAPH.md is out of date', 'npx ds7 graph');
}

// build optimizer @ai.all/ds: off until the project has ds.config.json (`ds7 ds init`); then `ds7 build` runs it
{
  let dsVersion = null;
  for (const req of [
    createRequire(path.join(ROOT, 'package.json')),
    createRequire(import.meta.url),
  ]) {
    try {
      dsVersion = JSON.parse(
        fs.readFileSync(req.resolve('@ai.all/ds/package.json'), 'utf8'),
      ).version;
      break;
    } catch {
      /* try the next place */
    }
  }
  const [major, minor] = process.versions.node.split('.').map(Number);
  const nodeOk = major > 20 || (major === 20 && minor >= 19);
  const nuxtFile = ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs'].find(has);
  const nuxtModule =
    nuxtFile && fs.readFileSync(path.join(ROOT, nuxtFile), 'utf8').includes('@ai.all/ds/nuxt');
  // the address decides whether the next build is a draft
  if (nuxtFile && fs.readFileSync(path.join(ROOT, nuxtFile), 'utf8').includes('@ai.all/ds7/nuxt')) {
    const site = cfg ? siteUrl(cfg, null, ROOT) : '';
    row(
      'site address',
      site ? 'ok' : 'info',
      site || 'not set: builds are drafts closed to search engines',
      site ? undefined : 'before the launch: seo.site in ds7.config.json or NUXT_PUBLIC_SITE_URL',
    );
  } else if (nuxtFile)
    row(
      'site address',
      'info',
      `${nuxtFile} does not use '@ai.all/ds7/nuxt' (closed drafts, sitemap.xml, robots.txt)`,
    );
  if (!dsVersion)
    row('optimizer', 'todo', '@ai.all/ds is missing from the DS7 install', 'npm install');
  else if (!has('ds.config.json'))
    row(
      'optimizer',
      'info',
      `@ai.all/ds ${dsVersion} is available and off: no ds.config.json`,
      undefined,
    );
  else if (!nodeOk)
    row(
      'optimizer',
      'todo',
      `ds.config.json is set, but ds7 build needs Node.js 20.19+ (this is ${process.version})`,
      'use Node.js 20.19, 22 or 24',
    );
  else row('optimizer', 'ok', `@ai.all/ds ${dsVersion} is on: npx ds7 build`);
  if (nuxtModule && !has('node_modules/@ai.all/ds/package.json'))
    row(
      'optimizer',
      'todo',
      `${nuxtFile} loads @ai.all/ds/nuxt, but the project cannot resolve it (pnpm or a nested install)`,
      'npm install --save-dev @ai.all/ds',
    );
}

// optional packages: which commands can run here
const found = OPTIONAL.filter((n) => installed(n));
const missing = OPTIONAL.filter((n) => !found.includes(n));
row(
  'packages',
  'info',
  `${found.length ? `found ${found.join(', ')}` : 'no optional package'}${missing.length ? `; without ${missing.map((n) => `${n} (${NEEDS[n]})`).join(', ')}` : ''}`,
);

// the owner's repeated corrections: an empty file while the project moves on usually means they are written nowhere
{
  const file = 'ds7/local/RECURRING-RULES.md';
  if (cfg?.doctor.recurringRules && has(file)) {
    const rules = fs
      .readFileSync(path.join(ROOT, file), 'utf8')
      .split('\n')
      .filter((l) => /\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\.\d{1,2}\.\d{4}\b/.test(l)).length;
    row(
      'rules',
      'info',
      rules
        ? `${rules} recurring rule(s) of the owner in ${file}`
        : `${file} is empty: when the owner corrects the same thing twice, write the rule there with the date`,
    );
  }
}

// what the packages already do and the project still does itself
if (cfg?.doctor.duplicates) {
  const own = localTools().map(({ tool, cmd }) => `${tool} (${cmd})`);
  if (own.length)
    row(
      'duplicates',
      'info',
      `${own.length} local script(s) do the job of a ds7 command: ${own.slice(0, 5).join(', ')}${own.length > 5 ? ', ...' : ''}. Compare the results, then npx ds7 adopt`,
    );
  const nuxtConfig = ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs'].find(has);
  const usesModule =
    nuxtConfig && fs.readFileSync(path.join(ROOT, nuxtConfig), 'utf8').includes('@ai.all/ds7/nuxt');
  const files = listFiles().filter((f) =>
    /(?:^|\/)(?:server\/routes\/(?:sitemap\.xml|robots\.txt)(?:\.get)?\.[jt]s|composables\/use(?:LocaleData|Schema)\.[jt]s)$/.test(
      f,
    ),
  );
  if (files.length)
    row(
      'own code',
      'info',
      `${files.join(', ')}: ${usesModule ? 'the Nuxt module @ai.all/ds7/nuxt writes this too; yours is used while the file exists' : 'the Nuxt module @ai.all/ds7/nuxt can do this (CONFIG.md, nuxt)'}`,
    );
}

// skills, baseline, build
const skills = listFiles().filter((f) => /^\.agents\/skills\/[^/]+\/SKILL\.md$/.test(f)).length;
row('skills', 'info', `${skills} project skill(s) in .agents/skills`);
const graphFile = 'graphify-out/graph.json';
if (has(graphFile)) {
  try {
    const graph = JSON.parse(fs.readFileSync(path.join(ROOT, graphFile), 'utf8'));
    const nodes = Array.isArray(graph.nodes) ? graph.nodes.length : 0;
    const edges = Array.isArray(graph.links)
      ? graph.links.length
      : Array.isArray(graph.edges)
        ? graph.edges.length
        : 0;
    const communities = new Set(
      (Array.isArray(graph.nodes) ? graph.nodes : [])
        .map((node) => node.community)
        .filter((community) => community !== undefined && community !== null),
    ).size;
    row(
      'graphify',
      'info',
      `${nodes} node(s), ${edges} edge(s), ${communities} community/communities in ${graphFile}${has('graphify-out/GRAPH_REPORT.md') ? '' : '; report missing'}${has('graphify-out/wiki/index.md') ? '' : '; wiki index missing'}`,
    );
  } catch (error) {
    row(
      'graphify',
      'todo',
      `${graphFile} is not valid JSON: ${error.message}`,
      'run graphify update .',
    );
  }
} else
  row(
    'graphify',
    'info',
    'optional: graphify-out/graph.json is not generated',
    'graphify update .',
  );
if (has(BASELINE_FILE)) {
  try {
    const b = JSON.parse(fs.readFileSync(path.join(ROOT, BASELINE_FILE), 'utf8'));
    const parts = Object.entries(b)
      .filter(([, v]) => Array.isArray(v))
      .map(([k, v]) => `${k} ${v.length}`);
    row(
      'baseline',
      'info',
      `${BASELINE_FILE}: known findings: ${parts.join(', ') || 'none'}. Fix them and run the command with --update-baseline`,
    );
  } catch {
    row('baseline', 'todo', `${BASELINE_FILE} is not valid JSON`, `fix or delete ${BASELINE_FILE}`);
  }
}
if (has('.output/public')) row('build', 'info', '.output/public found: ds7 audit can run');
else row('build', 'info', 'no build in .output/public: build the site before ds7 audit');

const actions = rows.filter((r) => r.state === 'todo');
if (process.argv.includes('--json')) {
  const files = listFiles();
  const componentFiles = files.filter(
    (file) =>
      /\.vue$/.test(file) &&
      /(?:^|\/)(?:app\/components|components|src\/components)(?:\/|$)/.test(file),
  );
  const tokens = new Set();
  for (const file of files.filter((file) => /\.css$/.test(file))) {
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) continue;
    const css = fs.readFileSync(full, 'utf8');
    for (const match of css.matchAll(/(--[\w-]+)\s*:/g)) tokens.add(match[1]);
  }
  let i18nCoverage = null;
  const i18nDir = ['i18n/locales', 'locales', 'app/locales'].find(has);
  if (i18nDir) {
    const localeFiles = listFiles().filter(
      (file) => file.startsWith(`${i18nDir}/`) && /\.(json|js|ts)$/.test(file),
    );
    const localeNames = new Set(
      localeFiles.map((file) => file.slice(i18nDir.length + 1).split('/')[0]),
    );
    const jsonByLocale = new Map();
    const flatten = (value, prefix = '', out = new Set()) => {
      if (!value || typeof value !== 'object') {
        if (prefix) out.add(prefix);
        return out;
      }
      for (const [key, child] of Object.entries(value))
        flatten(child, prefix ? `${prefix}.${key}` : key, out);
      return out;
    };
    for (const file of localeFiles.filter((file) => file.endsWith('.json'))) {
      const locale = file.slice(i18nDir.length + 1).split('/')[0];
      try {
        const value = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
        const keys = flatten(value);
        jsonByLocale.set(locale, new Set([...(jsonByLocale.get(locale) ?? []), ...keys]));
      } catch {
        jsonByLocale.delete(locale);
      }
    }
    const jsByLocale = new Map();
    const sourceKeys = (text) => {
      const keys = new Set();
      const clean = text
        .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, ' ')
        .replace(/^\s*\/\/.*$/gm, ' ');
      const stack = [];
      const tokenRe =
        /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')\s*:\s*(\{)?|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|([A-Za-z_$][\w$-]*)\s*:\s*(\{)?|([{}])/g;
      for (const m of clean.matchAll(tokenRe)) {
        if (m[5] === '{') {
          stack.push('');
        } else if (m[5] === '}') {
          stack.pop();
        } else if (m[1] || m[3]) {
          const name = m[1] ? m[1].slice(1, -1) : m[3];
          const isObject = Boolean(m[2] || m[4]);
          const prefix = stack.filter(Boolean).join('.');
          const full = prefix ? `${prefix}.${name}` : name;
          if (isObject) stack.push(name);
          else keys.add(full);
        }
      }
      return keys;
    };
    for (const file of localeFiles.filter((file) => /\.(js|ts)$/.test(file))) {
      const locale = file.slice(i18nDir.length + 1).split('/')[0];
      const keys = sourceKeys(fs.readFileSync(path.join(ROOT, file), 'utf8'));
      jsByLocale.set(locale, new Set([...(jsByLocale.get(locale) ?? []), ...keys]));
    }
    if (jsonByLocale.size === 1) i18nCoverage = 100;
    else if (jsonByLocale.size > 1) {
      const localeSets = [...jsonByLocale.values()];
      const union = new Set(localeSets.flatMap((set) => [...set]));
      const presentInAll = [...union].filter((key) =>
        localeSets.every((set) => set.has(key)),
      ).length;
      i18nCoverage = union.size === 0 ? 100 : Math.round((presentInAll / union.size) * 100);
    } else if (jsByLocale.size > 1) {
      const localeSets = [...jsByLocale.values()];
      const union = new Set(localeSets.flatMap((set) => [...set]));
      const presentInAll = [...union].filter((key) =>
        localeSets.every((set) => set.has(key)),
      ).length;
      i18nCoverage = union.size === 0 ? 100 : Math.round((presentInAll / union.size) * 100);
    } else if (jsByLocale.size === 1 || localeNames.size === 1) {
      i18nCoverage = 100;
    }
  }
  const complianceGapRows = [];
  if (cfg?.compliance) {
    const compliance = cfg.compliance;
    const requiredRegisters = [
      ['licenses', compliance.licenses],
      ['consent', compliance.consent],
      ['thirdParty', compliance.thirdParty],
      ['dataRights', compliance.dataRights],
      ['marketing', compliance.marketing],
      ['ethics', compliance.ethics],
      ['aiContent', compliance.aiContent],
      ['security', compliance.security],
      ['children', compliance.children],
      ['crossBorder', compliance.crossBorder],
      ['subscriptions', compliance.subscriptions],
      ['closure', compliance.closure],
    ];
    for (const [key, part] of requiredRegisters)
      if (part?.required && part.register && !has(part.register))
        complianceGapRows.push(`compliance.${key}: missing ${part.register}`);
    if (compliance.consent?.required) {
      if (!has(compliance.consent.policy))
        complianceGapRows.push(`compliance.consent: missing ${compliance.consent.policy}`);
      if (!has(compliance.consent.withdrawal))
        complianceGapRows.push(`compliance.consent: missing ${compliance.consent.withdrawal}`);
    }
    for (const route of compliance.legal.required) {
      const rel = route.replace(/^\/|\/$/g, '');
      const exists =
        rel === ''
          ? has('.output/public/index.html')
          : has(`.output/public/${rel}/index.html`) || has(`.output/public/${rel}.html`);
      if (!exists) complianceGapRows.push(`compliance.legal: missing route ${route}`);
    }
  }
  const complianceGaps = complianceGapRows.length;
  let graphifyMetadata = {
    present: has(graphFile),
    nodes: null,
    edges: null,
    communities: null,
    report: has('graphify-out/GRAPH_REPORT.md'),
    wikiIndex: has('graphify-out/wiki/index.md'),
  };
  if (graphifyMetadata.present) {
    try {
      const graph = JSON.parse(fs.readFileSync(path.join(ROOT, graphFile), 'utf8'));
      graphifyMetadata.nodes = Array.isArray(graph.nodes) ? graph.nodes.length : 0;
      graphifyMetadata.edges = Array.isArray(graph.links)
        ? graph.links.length
        : Array.isArray(graph.edges)
          ? graph.edges.length
          : 0;
      graphifyMetadata.communities = new Set(
        (Array.isArray(graph.nodes) ? graph.nodes : [])
          .map((node) => node.community)
          .filter((community) => community !== undefined && community !== null),
      ).size;
    } catch {
      graphifyMetadata.present = false;
    }
  }
  const recommendations = actions
    .map((item) => item.action)
    .filter(Boolean)
    .slice(0, 10);
  const metadata = {
    components: componentFiles.length,
    tokens: tokens.size,
    i18nCoverage,
    complianceGaps,
    complianceGapRows,
    graphify: graphifyMetadata,
    healthScore: rows.length
      ? Math.round(((rows.length - actions.length) / rows.length) * 100)
      : null,
    recommendations,
  };
  console.log(
    JSON.stringify({ version: tool, rows, next: actions[0]?.action ?? null, metadata }, null, 2),
  );
  process.exit(0);
}
console.log(`ds7 doctor (tool ${tool})\n`);
const mark = { ok: '✓', todo: '✗', info: '·' };
for (const r of rows)
  console.log(
    `  ${mark[r.state]} ${r.name.padEnd(10)} ${r.text}${r.action ? `\n    → ${r.action}` : ''}`,
  );
console.log(actions.length ? `\nNext: ${actions[0].action}` : '\nNothing to do.');
