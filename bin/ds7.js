#!/usr/bin/env node
'use strict';

// DS7 CLI. Links the installed standard from ds7/ and enables it as the `ds7`
// pack of AI.ALL (@ai.all/aiall). The agent entrypoints and root ALL.md belong
// to AI.ALL; this CLI never writes them.
//
// Usage: npx @ai.all/ds7 [command]; `npx @ai.all/ds7 --help` lists the commands.
//
// Ownership:
//   ds7/aiall-pack.json    pack manifest, generated from this version; overwritten by `update`
//   ds7/SOURCE             package or vendored mode; written by `init` and migration
//   ds7/VERSION            installed version; written by `init` and `update`
//   ds7/**                 legacy vendored standard; updated only in vendored mode
//   ds7/FILES              legacy checksums used to preserve local edits during migration
//   ds7/local/**           the project's own notes, custom layer and patches; never overwritten
//   ALL.md (project root)  AI.ALL routing file; its packs block is managed by AI.ALL,
//                          the text outside that block is the project's own

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { spawnSync } = require('child_process');
const { printHelp } = require('./lib/help.cjs');
const lifecycle = require('./lib/lifecycle.cjs');
const { undefinedTokens, missingTextKeys, rawColors } = require('./lib/source-facts.cjs');

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};
const ok = (s) => console.log(`  ${C.green}✓${C.reset} ${s}`);
const skip = (s) => console.log(`  ${C.dim}· ${s} (exists, kept)${C.reset}`);
const info = (s) => console.log(`  ${C.yellow}→${C.reset} ${s}`);
const err = (s) => console.log(`  ${C.red}✗${C.reset} ${s}`);

const PKG = path.resolve(__dirname, '..');
const TARGET = process.cwd();
const DS7 = path.join(TARGET, 'ds7');
const PACK_REF = 'ds7/aiall-pack.json';

const { version } = require(path.join(PKG, 'package.json'));

// Folders that make up the standard in legacy vendored projects.
const DS7_DIRS = [
  '01-architecture',
  '02-design-system',
  '03-performance-web-vitals',
  '04-seo-ai-optimization',
  '05-internationalization',
  '06-business-conversion',
  '07-testing',
  '08-token-optimization',
  '09-security-errors',
  '10-operations',
  '11-compliance',
  'templates',
];
// Root-level documents of the standard in legacy vendored projects.
const DS7_FILES = ['README.md', 'SPEC.md', 'ALL.md', 'CONFIG.md', 'CHANGELOG.md'];

// Collect every file under a folder of the package, as paths relative to PKG.
function listFiles(relDir) {
  const out = [];
  const walk = (abs, rel) => {
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const a = path.join(abs, e.name);
      const r = path.join(rel, e.name);
      if (e.isDirectory()) walk(a, r);
      else out.push(r);
    }
  };
  walk(path.join(PKG, relDir), relDir);
  return out;
}

// A path for messages: relative, with forward slashes on every system
const relPath = (from, to) => path.relative(from, to).split(path.sep).join('/');

// Copy one file. `overwrite` decides whether an existing file is replaced.
function copyOne(relFromPkg, destAbs, overwrite) {
  const label = relPath(TARGET, destAbs);
  if (fs.existsSync(destAbs) && !overwrite) {
    skip(label);
    return false;
  }
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  fs.copyFileSync(path.join(PKG, relFromPkg), destAbs);
  ok(label);
  return true;
}

const SOURCE_FILE = path.join(DS7, 'SOURCE');
const FILES_LIST = path.join(DS7, 'FILES');
const PATCH_DIR = path.join(DS7, 'local', 'patches');
const sha = (buf) => require('crypto').createHash('sha256').update(buf).digest('hex').slice(0, 16);
const relInDs7 = (dest) => path.relative(DS7, dest).split(path.sep).join('/');

function standardSource() {
  if (fs.existsSync(SOURCE_FILE)) {
    const source = fs.readFileSync(SOURCE_FILE, 'utf8').trim();
    if (source === 'package' || source === 'vendored') return source;
    throw Error(`Invalid DS7 source in ds7/SOURCE: ${source}`);
  }
  if (fs.existsSync(FILES_LIST) || fs.existsSync(path.join(DS7, 'ALL.md'))) return 'vendored';
  return fs.existsSync(path.join(TARGET, 'node_modules/@ai.all/ds7/package.json'))
    ? 'package'
    : 'vendored';
}

function packageDocsVersion() {
  const file = path.join(TARGET, 'node_modules/@ai.all/ds7/package.json');
  if (!fs.existsSync(file)) return null;
  const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (pkg.name !== '@ai.all/ds7' || typeof pkg.version !== 'string')
    throw Error(`${relPath(TARGET, file)} is not a valid @ai.all/ds7 package`);
  return pkg.version;
}

function packageDocsReady() {
  let docsVersion;
  try {
    docsVersion = packageDocsVersion();
  } catch (error) {
    err(error.message);
    process.exitCode = 1;
    return false;
  }
  if (!docsVersion) {
    err(
      '@ai.all/ds7 is not installed in this project. Install it before linking package documentation.',
    );
    process.exitCode = 1;
    return false;
  }
  if (docsVersion !== version) {
    err(
      `The CLI is v${version} but the documentation dependency is v${docsVersion}. Install the matching @ai.all/ds7 package first.`,
    );
    process.exitCode = 1;
    return false;
  }
  return true;
}

// Every vendored file of the standard, as [relative path in package, destination].
function standardFiles(source = 'vendored') {
  if (source !== 'vendored') return [];
  const pairs = [];
  for (const dir of DS7_DIRS) {
    if (!fs.existsSync(path.join(PKG, dir))) continue;
    for (const rel of listFiles(dir)) pairs.push([rel, path.join(DS7, rel)]);
  }
  for (const f of DS7_FILES) pairs.push([f, path.join(DS7, f)]);
  return pairs;
}

// The pack manifest that AI.ALL reads. The lockfile pins the package version.
function packManifest(source = standardSource()) {
  const doc = (p) => (source === 'package' ? `node_modules/@ai.all/ds7/${p}` : `ds7/${p}`);
  return {
    name: '@ai.all/ds7',
    version,
    title: 'DS7 web architecture standard',
    directives: [
      {
        id: 'ds7.rules',
        title: 'DS7 agent rules',
        summary:
          'Read before any change in a DS7 web project: ground rules, build order, components and the pre-finish checklist.',
        doc: doc('ALL.md'),
      },
      {
        id: 'ds7.spec',
        title: 'Nuxt reference stack and quality gates',
        summary:
          'Read for the current Nuxt/Vue reference stack, directory layout, performance targets and quality gates.',
        doc: doc('SPEC.md'),
      },
      {
        id: 'ds7.profiles',
        title: 'Technology profiles and component contracts',
        summary:
          'Read before choosing or changing CSS, rendering or build technology, or making a framework-independent component.',
        doc: doc('01-architecture/TECHNOLOGY-PROFILES.md'),
      },
      {
        id: 'ds7.onboarding',
        title: 'Project onboarding & brand intake',
        summary:
          'Read when starting a project: brand intake specification and fast 4-step onboarding.',
        doc: doc('01-architecture/PROJECT-ONBOARDING.md'),
      },
      {
        id: 'ds7.architecture',
        title: 'Atomic architecture',
        summary: 'Read before creating or changing components, variants or modifiers.',
        doc: doc('01-architecture/COMPONENT-ANATOMY.md'),
      },
      {
        id: 'ds7.css',
        title: 'CSS conventions',
        summary:
          'Read before writing or changing CSS: reuse check, names, nesting, modifiers, variables, themes, states, layers.',
        doc: doc('02-design-system/CSS-CONVENTIONS.md'),
      },
      {
        id: 'ds7.brand',
        title: 'Brand tokens and brandbook',
        summary: 'Read before changing colours, type, spacing or the brandbook page.',
        doc: doc('02-design-system/TOKENS-SPEC.md'),
      },
      {
        id: 'ds7.delivery',
        title: 'Delivery and caching',
        summary:
          'Read before changing the web server, cache or compression settings, the Dockerfile, prerender options or a page-level opt-in (no JavaScript, speculation rules).',
        doc: doc('03-performance-web-vitals/DELIVERY-AND-CACHING.md'),
      },
      {
        id: 'ds7.svg',
        title: 'SVG optimization and normalization (S.C.A.L.E.)',
        summary:
          'Read before creating, normalizing, optimizing or reviewing SVG icons, illustrations or logos.',
        doc: doc('03-performance-web-vitals/SVG-OPTIMIZATION.md'),
      },
      {
        id: 'ds7.i18n',
        title: 'Internationalisation',
        summary: 'Read before adding a locale, a route or a translated string.',
        doc: doc('05-internationalization/I18N-ARCHITECTURE.md'),
      },
      {
        id: 'ds7.seo',
        title: 'SEO, accessibility and speed',
        summary:
          'Read before adding or changing a public page, its metadata, structured data or sitemap, and for any SEO, WCAG or PageSpeed task.',
        doc: doc('04-seo-ai-optimization/SEO-CHECKLIST.md'),
      },
      {
        id: 'ds7.validators',
        title: 'Validators & quality gates',
        summary:
          'Read before running quality checks: class-name guard, images pipeline, runtime checks.',
        doc: doc('07-testing/VALIDATORS-AND-GUARDS.md'),
      },
      {
        id: 'ds7.tokens',
        title: 'Token economy and orientation',
        summary:
          'Read at the start of a task: reading order, the generated site graph, where files live, language rules for agents.',
        doc: doc('08-token-optimization/TOKEN-STRATEGY.md'),
      },
      {
        id: 'ds7.security',
        title: 'Security and error pages',
        summary:
          'Read before changing headers, secrets, dependencies, input validation or the 404 and 500 pages.',
        doc: doc('09-security-errors/SECURITY-AND-ERRORS.md'),
      },
      {
        id: 'ds7.operations',
        title: 'Operations',
        summary:
          'Read before a deploy, a rollback, a feature flag, a content or dependency change, or a change to real-user metrics.',
        doc: doc('10-operations/OPERATIONS.md'),
      },
      {
        id: 'ds7.compliance',
        title: 'Compliance rules',
        summary:
          'Read before adding or changing legal pages, cookies and consent, forms that collect personal data, prices, reviews, marketing e-mail or AI-generated content.',
        doc: doc('11-compliance/COMPLIANCE-RULES.md'),
      },
    ],
  };
}

function writePackManifest(overwrite, source = standardSource()) {
  const dest = path.join(DS7, 'aiall-pack.json');
  if (fs.existsSync(dest) && !overwrite) {
    skip(relPath(TARGET, dest));
    return;
  }
  fs.mkdirSync(DS7, { recursive: true });
  fs.writeFileSync(dest, `${JSON.stringify(packManifest(source), null, 2)}\n`);
  ok(relPath(TARGET, dest));
}

function writeSource(source) {
  fs.mkdirSync(DS7, { recursive: true });
  fs.writeFileSync(SOURCE_FILE, `${source}\n`);
}

function writeVersion() {
  fs.mkdirSync(DS7, { recursive: true });
  fs.writeFileSync(path.join(DS7, 'VERSION'), `${version}\n`);
}

// ---- local edits to the vendored standard
// ds7/FILES lists the checksum of every file as the package shipped it. `ds7 update` uses it to tell a file the project edited
// from one it never touched: an edit that no patch in ds7/local/patches carries is saved to ds7/local/edited/ before the file is
// replaced, and the patches are applied again afterwards. `ds7 patch <file>` turns an edit into such a patch.
function readFilesList() {
  if (!fs.existsSync(FILES_LIST)) return null;
  const map = new Map();
  for (const line of fs.readFileSync(FILES_LIST, 'utf8').split('\n')) {
    const m = line.match(/^([0-9a-f]+) {2}(.+)$/);
    if (m) map.set(m[2], m[1]);
  }
  return map;
}
function writeFilesList() {
  const lines = standardFiles()
    .map(([rel, dest]) => `${sha(fs.readFileSync(path.join(PKG, rel)))}  ${relInDs7(dest)}`)
    .sort((a, b) => a.slice(18).localeCompare(b.slice(18)));
  fs.writeFileSync(
    FILES_LIST,
    `# Checksums of the files of DS7 ${version} as shipped; ds7 update reads them to keep local edits. Do not edit.\n${lines.join('\n')}\n`,
  );
}
const patches = () =>
  fs.existsSync(PATCH_DIR)
    ? fs
        .readdirSync(PATCH_DIR)
        .filter((f) => f.endsWith('.patch'))
        .sort()
    : [];
// the vendored files a patch changes (its "+++ b/ds7/<file>" lines)
const patchedFiles = () =>
  new Set(
    patches().flatMap((f) =>
      [...fs.readFileSync(path.join(PATCH_DIR, f), 'utf8').matchAll(/^\+\+\+ b\/ds7\/(\S+)/gm)].map(
        (m) => m[1],
      ),
    ),
  );
function applyPatches() {
  const failed = [];
  const git = (...args) =>
    require('child_process').spawnSync('git', args, { cwd: TARGET, encoding: 'utf8' });
  for (const f of patches()) {
    const file = path.join('ds7', 'local', 'patches', f);
    // a plain apply first; a three-way merge (needs the file in the git index) when upstream moved the lines
    let r = git('apply', '--whitespace=nowarn', file);
    if (r.status !== 0) r = git('apply', '--3way', '--whitespace=nowarn', file);
    if (r.status === 0) ok(`patch ${f} applied`);
    else failed.push([f, (r.stderr || r.error?.message || '').trim().split('\n')[0]]);
  }
  return failed;
}

function runAiall(args) {
  let bin;
  // the project's own copy first, then the one bundled with DS7 (same order as runUi)
  const targetBin = path.join(TARGET, 'node_modules', '@ai.all', 'aiall', 'bin', 'cli.js');
  const siblingBin = path.resolve(PKG, '..', 'aiall', 'bin', 'cli.js');
  if (fs.existsSync(targetBin)) {
    bin = targetBin;
  } else {
    try {
      bin = require.resolve('@ai.all/aiall/bin/cli.js');
    } catch {
      if (fs.existsSync(siblingBin)) bin = siblingBin;
    }
  }
  if (bin) {
    const r = spawnSync(process.execPath, [bin, ...args, '--path', TARGET], { stdio: 'inherit' });
    return r.status === 0;
  }
  // on Windows npx is a .cmd file and needs the shell; quoted, so cmd keeps the ^ and paths with spaces
  const win = process.platform === 'win32';
  const npxArgs = ['--yes', '@ai.all/aiall@^1.0.0', ...args, '--path', TARGET];
  const r = spawnSync('npx', win ? npxArgs.map((a) => `"${a}"`) : npxArgs, {
    stdio: 'inherit',
    shell: win,
  });
  return r.status === 0;
}

// Run the UI CLI with the project as cwd so it can manage the Nuxt and AI.ALL scaffold. The project's own copy of
// @ai.all/ui wins: the version it installed is the one whose scaffold it keeps. DS7's bundled copy (inside ds7's own
// node_modules, often older) is only the fallback, otherwise `ds7 update` would move the scaffold back to it.
function runUi(args) {
  let bin;
  const targetBin = path.join(TARGET, 'node_modules', '@ai.all', 'ui', 'bin', 'ui.js');
  const siblingBin = path.resolve(PKG, '..', 'ui', 'bin', 'ui.js');
  if (fs.existsSync(targetBin)) bin = targetBin;
  else {
    try {
      bin = require.resolve('@ai.all/ui/bin/ui.js');
    } catch {
      if (fs.existsSync(siblingBin)) bin = siblingBin;
    }
  }
  if (bin)
    return (
      spawnSync(process.execPath, [bin, ...args], { cwd: TARGET, stdio: 'inherit' }).status === 0
    );
  const win = process.platform === 'win32';
  const uiRange = require('../package.json').dependencies['@ai.all/ui'];
  const npxArgs = ['--yes', `@ai.all/ui@${uiRange}`, ...args];
  const r = spawnSync('npx', win ? npxArgs.map((a) => `"${a}"`) : npxArgs, {
    cwd: TARGET,
    stdio: 'inherit',
    shell: win,
  });
  return r.status === 0;
}

// The UI kit, then a sync so its pack reaches the agent entrypoints.
function setupUi(command) {
  console.log(`\n${C.yellow}Configuring @ai.all/ui…${C.reset}\n`);
  if (!runUi([command])) {
    err(`UI ${command} failed. Check the UI CLI output above.`);
    return false;
  }
  if (!runAiall(['sync'])) {
    err('Sync failed. Run: npx @ai.all/aiall sync');
    return false;
  }
  return true;
}

function packEnabled() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(TARGET, '.ai', 'aiall.json'), 'utf8'));
    return Array.isArray(cfg.packs) && cfg.packs.includes(PACK_REF);
  } catch {
    return false;
  }
}

function enablePack() {
  if (packEnabled()) {
    skip(`pack ${PACK_REF}`);
    return true;
  }
  if (!runAiall(['packs', 'add', PACK_REF])) return false;
  ok(`pack ${PACK_REF} enabled`);
  return true;
}

function legacyWarnings() {
  const rootAll = path.join(TARGET, 'ALL.md');
  if (
    fs.existsSync(rootAll) &&
    fs.readFileSync(rootAll, 'utf8').includes('Agent Rules for DS7 Projects')
  ) {
    info('Root ALL.md still holds the DS7 1.x rules. Those rules now live in ds7/ALL.md.');
    info('Remove the copied rules from root ALL.md and keep the aiall packs block.');
  }
  if (fs.existsSync(path.join(TARGET, 'ALL.project.md'))) {
    info('ALL.project.md is from DS7 1.x and is no longer used. Move its project values into');
    info('root ALL.md (below the aiall packs block), then delete the file.');
  }
}

// .gitignore: create the starter once, then add managed paths without replacing project rules.
function ensureGitignore() {
  const giPath = path.join(TARGET, '.gitignore');
  if (!fs.existsSync(giPath)) copyOne('templates/gitignore.template', giPath, false);

  const entries = ['*.tmp-pv', '/ui/.transaction.json', '/ui/.lock', '/ds/', '/.ds7/build.json'];
  const content = fs.readFileSync(giPath, 'utf8');
  const missing = entries.filter((entry) => !content.split(/\r?\n/).includes(entry));
  if (!missing.length) return;

  const newline = content.includes('\r\n') ? '\r\n' : '\n';
  const lines = content.split(/\r?\n/);
  const projectRules = lines.indexOf('# Project-specific rules');
  if (projectRules >= 0) {
    lines.splice(projectRules, 0, '# DS7 and UI local files', ...missing, '');
  } else {
    while (lines.length && lines.at(-1) === '') lines.pop();
    if (lines.length) lines.push('');
    lines.push('# DS7 and UI local files', ...missing);
  }
  let updated = lines.join(newline);
  if (!updated.endsWith(newline)) updated += newline;
  fs.writeFileSync(giPath, updated);
  ok('.gitignore updated with local file entries');
}

// The brand questions of `init`, asked only in a terminal (CI and --yes skip them)
async function promptQuestionnaire(defaultPort) {
  if (!process.stdin.isTTY || process.argv.includes('--yes') || process.argv.includes('-y')) {
    return null;
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q, def) =>
    new Promise((resolve) => {
      rl.question(`  ${C.cyan}?${C.reset} ${q} ${C.dim}(${def})${C.reset}: `, (ans) => {
        resolve(ans.trim() || def);
      });
    });

  let defaultName = path.basename(TARGET);
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(TARGET, 'package.json'), 'utf8'));
    if (pkg.name) defaultName = pkg.name;
  } catch {}

  console.log(
    `\n${C.bold}DS7 Brand Intake Questionnaire${C.reset} ${C.dim}(press Enter to use defaults)${C.reset}:\n`,
  );
  const name = await ask('Brand or project name', defaultName);
  const color = await ask('Primary brand color hex', '#e5a93c');
  const port = await ask(
    'Local dev server port (free, from the series 3010, 3020, ...)',
    defaultPort,
  );
  const locales = await ask('Target languages (comma-separated)', 'es, en');
  rl.close();
  return { name, color, port, locales };
}

// docs/BRAND.md from the template, filled with the answers when there are any
function ensureBrandSpec(answers, dev) {
  const brandPath = path.join(TARGET, 'docs', 'BRAND.md');
  if (!fs.existsSync(brandPath)) {
    const src = path.join(PKG, 'templates', 'BRAND.md');
    fs.mkdirSync(path.dirname(brandPath), { recursive: true });
    let content = fs.readFileSync(src, 'utf8');
    if (answers) {
      if (answers.name) {
        content = content.replace(
          /- \*\*Project \/ Brand Name:\*\* .*/,
          `- **Project / Brand Name:** ${answers.name}`,
        );
      }
      if (answers.color) {
        content = content.replace(
          /\| `--color-brand` \| `#[a-fA-F0-9]+` \|/,
          `| \`--color-brand\` | \`${answers.color}\` |`,
        );
      }
      if (answers.locales) {
        content = content.replace(/- \*\*Languages:\*\* .*/, `- **Languages:** ${answers.locales}`);
      }
    }
    if (dev) {
      content = content
        .replace(/- \*\*Dev Server Port:\*\* .*/, `- **Dev Server Port:** \`${dev.port}\``)
        .replace(/- \*\*Local Dev URL:\*\* .*/, `- **Local Dev URL:** \`${dev.url}\``);
    }
    fs.writeFileSync(brandPath, content);
    ok('docs/BRAND.md created (brand specification & intake)');
  } else {
    skip('docs/BRAND.md');
  }
}

// nuxt.config.ts for a new Nuxt project: written when there is none or only the starter `nuxi init` leaves. A config that somebody
// wrote is never changed: the one line to add is printed.
function ensureNuxtConfig(answers) {
  const names = ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs'];
  const existing = names.find((f) => fs.existsSync(path.join(TARGET, f)));
  const current = existing ? fs.readFileSync(path.join(TARGET, existing), 'utf8') : '';
  let usesNuxt = !!existing;
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(TARGET, 'package.json'), 'utf8'));
    usesNuxt ||= !!{ ...pkg.dependencies, ...pkg.devDependencies }.nuxt;
  } catch {
    /* no package.json: only the config file tells */
  }
  if (!usesNuxt) return;
  if (current.includes('@ai.all/ds7/nuxt')) return skip(existing);
  const starter =
    /^\s*export default defineNuxtConfig\(\{\s*(?:compatibilityDate:\s*['"][\d-]+['"],?\s*|devtools:\s*\{\s*enabled:\s*(?:true|false),?\s*\},?\s*)*\}\);?\s*$/;
  if (existing && !starter.test(current.replace(/^\s*\/\/.*$/gm, '')))
    return info(
      `${existing} is yours and was not changed. Add '@ai.all/ds7/nuxt' to modules: a draft stays closed to search engines until the site has an address, and sitemap.xml and robots.txt are written from the built pages.`,
    );
  let text = fs.readFileSync(path.join(PKG, 'templates', 'nuxt.config.ts'), 'utf8');
  const lang = /\b[a-z]{2}\b/i.exec(answers?.locales ?? '')?.[0].toLowerCase();
  if (lang) text = text.replace("lang: 'en' }", `lang: '${lang}' }`);
  // Nuxt stops on a stylesheet that is not there; @ai.all/ui writes this one
  if (!fs.existsSync(path.join(TARGET, 'app', 'assets', 'css', 'main.css')))
    text = text.replace(
      "  css: ['~/assets/css/main.css'],",
      "  // css: ['~/assets/css/main.css'],",
    );
  fs.writeFileSync(path.join(TARGET, existing ?? 'nuxt.config.ts'), text);
  ok(
    `${existing ?? 'nuxt.config.ts'} ${existing ? 'filled in' : 'created'} (static site, closed draft, sitemap)`,
  );
}

// Project files that DS7 itself requires (SPEC section 2) and the starter skills. Existing files are kept.
function ensureProjectFiles() {
  const skills = listFiles('templates/skills').map((rel) => [
    rel,
    path.join('.agents', 'skills', path.relative(path.join('templates', 'skills'), rel)),
  ]);
  const pairs = [
    ['templates/ARCHITECTURE.md', 'docs/ARCHITECTURE.md'],
    ['templates/DECISIONS.md', 'docs/DECISIONS.md'],
    ['templates/METRICS.md', 'docs/METRICS.md'],
    ['templates/ASSETS.md', 'docs/ASSETS.md'],
    ['templates/ACCESSIBILITY-BASELINE.md', 'docs/ACCESSIBILITY-BASELINE.md'],
    ['templates/THIRD-PARTY.md', 'docs/THIRD-PARTY.md'],
    ['templates/DATA-RIGHTS.md', 'docs/DATA-RIGHTS.md'],
    ['templates/MARKETING.md', 'docs/MARKETING.md'],
    ['templates/ETHICS.md', 'docs/ETHICS.md'],
    ['templates/SUBSCRIPTIONS.md', 'docs/SUBSCRIPTIONS.md'],
    ['templates/AI-CONTENT.md', 'docs/AI-CONTENT.md'],
    ['templates/SECURITY-EVIDENCE.md', 'docs/SECURITY-EVIDENCE.md'],
    ['templates/CHILDREN.md', 'docs/CHILDREN.md'],
    ['templates/CROSS-BORDER.md', 'docs/CROSS-BORDER.md'],
    ['templates/COMPLIANCE-CLOSURE.md', 'docs/COMPLIANCE-CLOSURE.md'],
    ['templates/legal/PRIVACY.md', 'docs/legal/PRIVACY.md'],
    ['templates/legal/COOKIE.md', 'docs/legal/COOKIE.md'],
    ['templates/legal/TERMS.md', 'docs/legal/TERMS.md'],
    ['templates/legal/WITHDRAWAL.md', 'docs/legal/WITHDRAWAL.md'],
    ['templates/legal/ACCESSIBILITY.md', 'docs/legal/ACCESSIBILITY.md'],
    ['templates/ds7.config.json', 'ds7.config.json'],
    ['templates/local/README.md', 'ds7/local/README.md'],
    ['templates/local/RECURRING-RULES.md', 'ds7/local/RECURRING-RULES.md'],
    ['templates/local/CUSTOM-LAYER.md', 'ds7/local/CUSTOM-LAYER.md'],
    // a project whose own workflow already runs the DS7 checks gets no second one
    ...(ownCiRunsDs7() ? [] : [['templates/workflows/ds7.yml', '.github/workflows/ds7.yml']]),
    // icons and error pages (`ds7 icons`): the site's own copies, kept when they exist
    ['templates/error.vue', 'app/error.vue'],
    ['templates/site.webmanifest', 'public/site.webmanifest'],
    ...skills,
  ];
  const created = [];
  for (const [rel, dest] of pairs) {
    if (copyOne(rel, path.join(TARGET, dest), false) && /SKILL\.md$/.test(dest))
      created.push([rel, dest.split(path.sep).join('/')]);
  }
  registerSkills(created);
  registerProjectDocs();
  // The generated code map, so the docs that point at it are true from the first day.
  if (!fs.existsSync(path.join(TARGET, 'docs', 'SITE-GRAPH.md'))) runScript('graph', []);
}

function registerProjectDocs() {
  const file = path.join(TARGET, 'ALL.md');
  if (!fs.existsSync(file)) return;
  const marker = '<!-- ds7:project-documents -->';
  let text = fs.readFileSync(file, 'utf8');
  if (text.includes(marker)) {
    if (!text.includes('[Privacy policy template](docs/legal/PRIVACY.md)')) {
      text = text.replace(
        /^## Project documents\r?\n/m,
        '## Project documents\n\n- [Asset licence register](docs/ASSETS.md): licence evidence for fonts, images, media and generated assets.\n- [Third-party register](docs/THIRD-PARTY.md): external origins, providers and data-processing evidence.\n- [Data rights and retention register](docs/DATA-RIGHTS.md): DSAR export, deletion and retention evidence.\n- [Marketing consent register](docs/MARKETING.md): separate consent, unsubscribe and retention evidence.\n- [Ethical design and claims register](docs/ETHICS.md): urgency, reviews, prices and environmental claims evidence.\n- [Subscription evidence register](docs/SUBSCRIPTIONS.md): price, renewal and cancellation evidence.\n- [AI-generated content register](docs/AI-CONTENT.md): visible disclosure, provenance and public-interest AI evidence.\n- [Security and incident evidence](docs/SECURITY-EVIDENCE.md): ASVS, third-party requests, incidents and error pages.\n- [Children and minors evidence](docs/CHILDREN.md): audience, guardian consent and restrictions.\n- [Cross-border and platform duties](docs/CROSS-BORDER.md): jurisdictions, transfers and platform scope.\n- [Compliance closure checklist](docs/COMPLIANCE-CLOSURE.md): project evidence review and closure status.\n- [Accessibility baseline](docs/ACCESSIBILITY-BASELINE.md): manual keyboard, focus, reflow and form evidence.\n- [Privacy policy template](docs/legal/PRIVACY.md)\n- [Cookie and storage policy template](docs/legal/COOKIE.md)\n- [Terms template](docs/legal/TERMS.md)\n- [Withdrawal template](docs/legal/WITHDRAWAL.md)\n- [Accessibility statement template](docs/legal/ACCESSIBILITY.md)',
      );
      fs.writeFileSync(file, text);
      ok('ALL.md: compliance evidence documents linked');
    }
    return;
  }
  text = `${text.trimEnd()}\n\n${marker}\n## Project documents\n\n- [Brand specification](docs/BRAND.md): source of truth for the site's visual identity and content requirements.\n- [Asset licence register](docs/ASSETS.md): licence evidence for fonts, images, media and generated assets.\n- [Third-party register](docs/THIRD-PARTY.md): external origins, providers and data-processing evidence.\n- [Data rights and retention register](docs/DATA-RIGHTS.md): DSAR export, deletion and retention evidence.\n- [Marketing consent register](docs/MARKETING.md): separate consent, unsubscribe and retention evidence.\n- [Ethical design and claims register](docs/ETHICS.md): urgency, reviews, prices and environmental claims evidence.\n- [Subscription evidence register](docs/SUBSCRIPTIONS.md): price, renewal and cancellation evidence.\n- [AI-generated content register](docs/AI-CONTENT.md): visible disclosure, provenance and public-interest AI evidence.\n- [Security and incident evidence](docs/SECURITY-EVIDENCE.md): ASVS, third-party requests, incidents and error pages.\n- [Children and minors evidence](docs/CHILDREN.md): audience, guardian consent and restrictions.\n- [Cross-border and platform duties](docs/CROSS-BORDER.md): jurisdictions, transfers and platform scope.\n- [Compliance closure checklist](docs/COMPLIANCE-CLOSURE.md): project evidence review and closure status.\n- [Accessibility baseline](docs/ACCESSIBILITY-BASELINE.md): manual keyboard, focus, reflow and form evidence.\n- [Privacy policy template](docs/legal/PRIVACY.md)\n- [Cookie and storage policy template](docs/legal/COOKIE.md)\n- [Terms template](docs/legal/TERMS.md)\n- [Withdrawal template](docs/legal/WITHDRAWAL.md)\n- [Accessibility statement template](docs/legal/ACCESSIBILITY.md)\n`;
  fs.writeFileSync(file, text);
  ok('ALL.md: project documents linked');
}

// New starter skills are registered in the root ALL.md: in the "Project skills" table that AI.ALL writes, or in a section of their own.
function registerSkills(created) {
  const file = path.join(TARGET, 'ALL.md');
  if (!created.length || !fs.existsSync(file)) return;
  let text = fs.readFileSync(file, 'utf8');
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const rows = [];
  for (const [rel, dest] of created) {
    if (text.includes(dest)) continue;
    const d =
      (fs.readFileSync(path.join(PKG, rel), 'utf8').match(/^description:\s*(.+)$/m) || [])[1] || '';
    const i = d.search(/\bUse\b/);
    const purpose = (i > 0 ? d.slice(0, i) : d).trim() || 'Project skill';
    const trigger =
      i >= 0
        ? cap(
            d
              .slice(i)
              .replace(/^Use\s+/i, '')
              .replace(/\.$/, ''),
          )
        : 'See the skill';
    rows.push(`| ${trigger} | \`${dest}\` | ${purpose} |`);
  }
  if (!rows.length) return;
  const placeholder = /^\| \(Add a trigger\)[^\n]*\n/m;
  const section = /^## (?:\d+\. )?Project skills[\s\S]*?(?=\n## |\s*$)/m.exec(text);
  if (placeholder.test(text)) {
    text = text.replace(placeholder, `${rows.join('\n')}\n`);
  } else if (section && /^\|/m.test(section[0])) {
    const lines = section[0].split('\n');
    const last = lines.map((l) => l.startsWith('|')).lastIndexOf(true);
    lines.splice(last + 1, 0, ...rows);
    text = text.replace(section[0], lines.join('\n'));
  } else {
    text = `${text.trimEnd()}\n\n## Project skills\n\n| Trigger | Skill | Purpose |\n| --- | --- | --- |\n${rows.join('\n')}\n`;
  }
  fs.writeFileSync(file, text);
  ok(`ALL.md: ${rows.length} project skill(s) registered`);
}

// "dev" in ds7.config.json: the port and the name of the local address, kept from run to run (ds7 dev)
function ensureDevConfig(dev) {
  const file = path.join(TARGET, 'ds7.config.json');
  try {
    const cfg = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    if (cfg.dev !== undefined) return;
    cfg.dev = { port: dev.port, name: dev.name };
    fs.writeFileSync(file, `${JSON.stringify(cfg, null, 2)}\n`);
    ok(`ds7.config.json: dev port ${dev.port}, name ${dev.name}`);
  } catch {
    info('ds7.config.json is not valid JSON; the dev port was not saved');
  }
}

// Makefile from the template, when the project has none
function ensureMakefile() {
  const mkPath = path.join(TARGET, 'Makefile');
  if (!fs.existsSync(mkPath)) {
    const src = path.join(PKG, 'templates', 'Makefile');
    fs.copyFileSync(src, mkPath);
    ok('Makefile created (provides: make dev, make guard, make check, make build)');
  } else {
    skip('Makefile');
  }
}

// The DS7 npm scripts, added to package.json where missing
function ensurePackageScripts(init) {
  const pkgPath = path.join(TARGET, 'package.json');
  if (!fs.existsSync(pkgPath)) return;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    pkg.scripts = pkg.scripts || {};
    let changed = false;
    let dev;
    if (init?.dev && (!pkg.scripts.dev || pkg.scripts.dev === 'nuxt dev')) {
      pkg.scripts.dev = 'ds7 dev';
      dev = init.dev;
      changed = true;
    }
    if (!pkg.scripts.guard) {
      pkg.scripts.guard = 'ds7 guard';
      changed = true;
    }
    if (!pkg.scripts['guard:strict']) {
      pkg.scripts['guard:strict'] = 'ds7 guard --strict';
      changed = true;
    }
    if (!pkg.scripts.check) {
      pkg.scripts.check = 'ds7 check';
      changed = true;
    }
    if (!pkg.scripts['check:strict']) {
      pkg.scripts['check:strict'] = 'ds7 check --strict';
      changed = true;
    }
    // `ds7 build` stops without ds.config.json, so the script comes only with it (`ds7 ds init` adds both)
    if (
      pkg.scripts.generate &&
      !pkg.scripts['generate:optimized'] &&
      fs.existsSync(path.join(TARGET, 'ds.config.json'))
    ) {
      pkg.scripts['generate:optimized'] = 'ds7 build';
      changed = true;
    }
    for (const [name, cmd] of [
      ['graph', 'ds7 graph'],
      ['graph:check', 'ds7 graph --check'],
      ['layout', 'ds7 layout'],
      ['docs:check', 'ds7 docs'],
      ['audit', 'ds7 audit'],
    ]) {
      if (!pkg.scripts[name]) {
        pkg.scripts[name] = cmd;
        changed = true;
      }
    }
    if (changed) {
      fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
      ok(
        'package.json scripts added: "guard", "guard:strict", "check", "check:strict", "graph", "graph:check", "layout", "docs:check", "audit"',
      );
    }
    return dev;
  } catch {}
}

// The description of the project's own layer: a starter on the first update of an older project, never overwritten
function ensureCustomLayer() {
  const dest = path.join(TARGET, 'ds7', 'local', 'CUSTOM-LAYER.md');
  if (fs.existsSync(dest) || !fs.existsSync(path.join(DS7, 'local'))) return;
  if (copyOne('templates/local/CUSTOM-LAYER.md', dest, false))
    info(
      'ds7/local/CUSTOM-LAYER.md created: describe there what this project does differently from DS7',
    );
}

// True when a workflow in .github/workflows (other than ds7.yml) already runs the DS7 checks
function ownCiRunsDs7() {
  const dir = path.join(TARGET, '.github', 'workflows');
  if (!fs.existsSync(dir)) return false;
  return fs
    .readdirSync(dir)
    .filter((f) => /\.ya?ml$/.test(f) && f !== 'ds7.yml')
    .some((f) =>
      /\bds7 check\b|npm run check(:strict)?\b/.test(fs.readFileSync(path.join(dir, f), 'utf8')),
    );
}

// ds7.config.json of a project, or {} (a broken file is reported by Gate 5 and `ds7 doctor`)
function userConfig(targetDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(targetDir, 'ds7.config.json'), 'utf8'));
  } catch {
    return {};
  }
}

const GUARD_SUFFIXES = [
  'active',
  'big',
  'small',
  'large',
  'orange',
  'red',
  'green',
  'blue',
  'dark',
  'light',
  'new',
  'alt',
  'v\\d',
];

// Settings of the guard, "guard" in ds7.config.json; every rule can be switched off.
//  stateClasses   "allow" | "warn" (default) | "deny": what to do with is-* state classes (the standard is native, ARIA or data-state)
//  allowClasses   class names never reported
//  suffixes       words that make a class a baked-in modifier (card-big); [] turns that rule off
//  dirs           folders searched for classes
//  uiDir          the atoms folder; a component there must not use components of the other folders of its parent; false turns it off
//  upperLayers    component name prefixes counted as upper layers; "auto" (default) = the other folders next to uiDir
//  radius         "warn" (default) | "deny" | "allow" (or false): a border-radius written as a number instead of a token
//  pageStyleLines most lines of <style> a page may hold (false = no limit); pageStyleSkip: page files left out
function guardConfig(targetDir) {
  const g = userConfig(targetDir).guard || {};
  const state = g.stateClasses ?? 'warn';
  return {
    stateClasses: state === false ? 'allow' : state,
    allowClasses: new Set(g.allowClasses ?? []),
    suffixes: g.suffixes ?? GUARD_SUFFIXES,
    dirs: g.dirs ?? ['app', 'src', 'components', 'pages'],
    uiDir: g.uiDir === false ? null : (g.uiDir ?? 'app/components/ui'),
    upperLayers: g.upperLayers ?? 'auto',
    pagesDir: g.pagesDir ?? 'app/pages',
    pageStyleLines: g.pageStyleLines === undefined ? 40 : g.pageStyleLines,
    pageStyleSkip: g.pageStyleSkip ?? ['ui.vue', 'ds.vue'],
    radius: g.radius || 'allow',
  };
}

const pascal = (s) => s.replace(/(^|[-_])([a-z0-9])/g, (_, __, c) => c.toUpperCase());

// Corner values written as numbers in the styles of a file. 0 and the CSS-wide keywords are fine; a value that reads a
// token (var(--radius-md), calc(var(--radius-md) - 1px)) is too.
function rawRadii(text, file) {
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  let css = text;
  if (!/\.(css|scss)$/.test(file)) {
    css = '';
    let from = 0;
    for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
      const start = m.index + m[0].indexOf('>') + 1;
      css += blank(text.slice(from, start)) + m[1];
      from = start + m[1].length;
    }
  }
  css = css.replace(/\/\*[\s\S]*?\*\//g, blank);
  const out = [];
  const seen = new Set();
  for (const m of css.matchAll(
    /(?<![\w-])border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius\s*:\s*([^;}]+)/g,
  )) {
    const value = m[1]
      .replace(/!\s*important/, '')
      .replace(/\s+/g, ' ')
      .trim();
    // two radii per corner (26% / 50%) draw an arch or an ellipse: a shape, not the corner of a card
    if (/var\(|\//.test(value)) continue;
    if (
      value
        .split(/[\s/]+/)
        .every((v) => /^(?:0[a-z%]*|inherit|initial|unset|revert|revert-layer)$/.test(v))
    )
      continue;
    if (seen.has(value)) continue;
    seen.add(value);
    out.push(`border-radius: ${value} without a token in ${relPath(TARGET, file)}`);
  }
  return out;
}

// Gate 1: baked-in modifier classes, atoms that use upper layers, pages that hold their own styles
function runGuardChecks(targetDir) {
  const cfg = guardConfig(targetDir);
  const BAD = cfg.suffixes.length
    ? new RegExp(`^[a-z][a-z0-9]*(?:-[a-z0-9]+)*-(?:${cfg.suffixes.join('|')})$`)
    : null;
  // framework classes: Vue transitions and the like
  const FRAMEWORK = /-(?:enter|leave)(?:-from|-to|-active)?$/;

  const found = new Map();
  const states = new Map();
  const radii = [];
  const note = (map, c, p) => {
    const set = map.get(c) || new Set();
    set.add(relPath(TARGET, p));
    map.set(c, set);
  };
  const searchDirs = cfg.dirs.map((d) => path.join(targetDir, d)).filter((d) => fs.existsSync(d));
  if (!searchDirs.length) searchDirs.push(targetDir);

  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (
        e.name === 'node_modules' ||
        e.name === 'dist' ||
        e.name === '.output' ||
        e.name === '.nuxt' ||
        e.name.startsWith('.')
      )
        continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(vue|html|jsx|tsx|svelte|astro|css|scss)$/.test(e.name)) {
        const text = fs.readFileSync(p, 'utf8');
        if (cfg.radius !== 'allow') radii.push(...rawRadii(text, p));
        for (const m of text.matchAll(/(?:class="([^"]*)"|\.([a-z][a-z0-9_-]*))/g)) {
          const classes = m[1] ? m[1].split(/\s+/) : [m[2]];
          for (const c of classes) {
            if (!c || cfg.allowClasses.has(c) || FRAMEWORK.test(c)) continue;
            if (/^is-[a-z]/.test(c)) {
              if (cfg.stateClasses !== 'allow') note(states, c, p);
            } else if (BAD && BAD.test(c)) note(found, c, p);
          }
        }
      }
    }
  };

  for (const d of searchDirs) walk(d);
  // "deny": state classes count as baked-in modifiers; "warn": they are listed as advice
  if (cfg.stateClasses === 'deny') for (const [c, f] of states) found.set(c, f);

  const findVues = (d) => {
    if (!fs.existsSync(d)) return [];
    return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(d, e.name);
      return e.isDirectory() ? findVues(p) : e.name.endsWith('.vue') ? [p] : [];
    });
  };

  // Atomic-design layer checks: atoms (uiDir) must not use components of the upper layers
  const layerIssues = [];
  if (cfg.uiDir) {
    const uiDir = path.join(targetDir, cfg.uiDir);
    const parent = path.dirname(uiDir);
    const prefixes =
      cfg.upperLayers === 'auto'
        ? fs.existsSync(parent)
          ? fs
              .readdirSync(parent, { withFileTypes: true })
              .filter((e) => e.isDirectory() && e.name !== path.basename(uiDir))
              .map((e) => pascal(e.name))
          : []
        : cfg.upperLayers || [];
    if (prefixes.length) {
      const UP = new RegExp(`(?<=[\\s>])<(?:${prefixes.join('|')})[A-Z]\\w*`, 'g');
      for (const f of findVues(uiDir)) {
        const matches = fs.readFileSync(f, 'utf8').match(UP);
        if (matches)
          layerIssues.push(
            `ui → upper layer: ${relPath(TARGET, f)} uses ${[...new Set(matches.map((m) => m.slice(1)))].join(', ')}`,
          );
      }
    }
  }

  // Page style lines: pages should not accumulate scoped CSS; it belongs in components
  if (cfg.pageStyleLines !== false) {
    for (const f of findVues(path.join(targetDir, cfg.pagesDir))) {
      if (cfg.pageStyleSkip.includes(path.basename(f))) continue;
      const styleMatch = fs.readFileSync(f, 'utf8').match(/<style[^>]*>([\s\S]*?)<\/style>/);
      const lines = styleMatch ? styleMatch[1].split('\n').length : 0;
      if (lines > cfg.pageStyleLines)
        layerIssues.push(
          `page with ${lines} style lines (move to a component/molecule): ${relPath(TARGET, f)}`,
        );
    }
  }

  if (cfg.radius === 'deny') layerIssues.push(...radii);
  return {
    found,
    layerIssues,
    stateAdvice: cfg.stateClasses === 'warn' ? states : new Map(),
    radiusAdvice: cfg.radius === 'warn' ? radii : [],
  };
}

// Advice, not a failure: is-* state classes while guard.stateClasses is "warn"
function printStateAdvice(states) {
  if (!states.size) return;
  const list = [...states.keys()].sort();
  info(
    `${list.length} is-* state class(es) (${list.slice(0, 4).join(', ')}${list.length > 4 ? ', …' : ''}): the standard is a native state, ARIA or data-state ([aria-expanded='true']). Set guard.stateClasses to "deny" to enforce, or "allow" to silence.`,
  );
}

// Advice, not a failure: corners written as numbers while guard.radius is "warn"
function printRadiusAdvice(radii, limit = 4) {
  if (!radii.length) return;
  info(
    `${radii.length} corner value(s) without a token: one --radius-* value should change every corner (var(--radius-round) for a shape that is round by meaning). Set guard.radius to "deny" to enforce, or "allow" to silence.`,
  );
  for (const r of radii.slice(0, limit)) console.log(`    ${C.dim}${r}${C.reset}`);
  if (radii.length > limit)
    console.log(`    ${C.dim}... ${radii.length - limit} more (ds7 guard lists all)${C.reset}`);
}

// Advice of a gate: one line that says what it is, then the first places
function printAdvice(list, text, limit = 5) {
  if (!list.length) return;
  info(`${list.length} ${text}`);
  for (const i of list.slice(0, limit)) console.log(`    ${C.dim}${i}${C.reset}`);
  if (list.length > limit)
    console.log(`    ${C.dim}... ${list.length - limit} more (--json lists all)${C.reset}`);
}

// `ds7 guard`: Gate 1 on its own, with every finding listed
function cmdGuard() {
  const strict = process.argv.includes('--strict');
  const pathIdx = process.argv.indexOf('--path');
  const targetDir = pathIdx > -1 ? path.resolve(process.argv[pathIdx + 1]) : TARGET;

  const { found, layerIssues, stateAdvice, radiusAdvice } = runGuardChecks(targetDir);

  console.log(`\n${C.bold}DS7 Guard: Validating modifier classes and atomic layers…${C.reset}\n`);

  for (const issue of layerIssues) err(issue);

  for (const [cls, files] of [...found].sort()) {
    err(`${cls} (baked-in modifier) in: ${[...files].slice(0, 3).join(', ')}`);
  }

  printStateAdvice(stateAdvice);
  printRadiusAdvice(radiusAdvice, Infinity);
  const total = found.size + layerIssues.length;
  if (total === 0) {
    ok(`All checks passed. No modifier anti-patterns or layer violations found.\n`);
  } else {
    console.log(
      `\n${C.yellow}Found ${found.size} baked-in modifier class(es), ${layerIssues.length} layer/style issue(s).${C.reset}`,
    );
    console.log(
      `Fix: use separate hyphen modifiers (.card.-top) and move page styles to components.\n`,
    );
    if (strict) process.exit(1);
  }
}

// Gate 2: colours in components/ui come from tokens, never as hex or rgb() literals
function validateRawColors(targetDir) {
  const issues = [];
  const uiDir = path.join(targetDir, 'app', 'components', 'ui');
  if (!fs.existsSync(uiDir)) return issues;

  const findFiles = (d) => {
    return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(d, e.name);
      return e.isDirectory() ? findFiles(p) : /\.(vue|css|scss)$/.test(e.name) ? [p] : [];
    });
  };

  const HEX_RGB =
    /(?:color|background(?:-color)?|border(?:-[a-z]+)?(?:-color)?|fill|stroke|outline(?:-color)?)\s*:\s*([^;}\n]+)/gi;
  const RAW_COLOR = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|rgba?\([^)]+\)/;

  for (const f of findFiles(uiDir)) {
    const text = fs.readFileSync(f, 'utf8');
    let styleText = text;
    if (f.endsWith('.vue')) {
      const match = text.match(/<style[^>]*>([\s\S]*?)<\/style>/);
      styleText = match ? match[1] : '';
    }
    // a colour in a comment paints nothing
    styleText = styleText.replace(/\/\*[\s\S]*?\*\//g, '');
    if (!styleText) continue;

    for (const m of styleText.matchAll(HEX_RGB)) {
      const val = m[1].trim();
      if (val.includes('var(')) continue;
      const rawMatch = val.match(RAW_COLOR);
      if (rawMatch) {
        issues.push(`raw color ${rawMatch[0]} in ${relPath(TARGET, f)} (use var(--color-*) token)`);
      }
    }
  }

  return issues;
}

// What a value of a locale file says: its texts, and for a list how many entries it has. Texts that code puts together are left out.
function valueFacts(raw) {
  const texts = [];
  let depth = 0;
  let filled = false;
  let length = 0;
  const token =
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`((?:\\.|[^`\\])*)`|[[{(]|[\]})]|,|[^\s,[\](){}'"`/]+|\//g;
  for (const m of raw.matchAll(token)) {
    const [t] = m;
    if (t.startsWith('//') || t.startsWith('/*')) continue;
    const text = m[1] ?? m[2] ?? m[3];
    if (/^[\]})]$/.test(t)) {
      depth--;
      continue;
    }
    if (depth === 1 && t === ',') {
      if (filled) length++;
      filled = false;
      continue;
    }
    if (depth >= 1) filled = true;
    if (/^[[{(]$/.test(t)) depth++;
    // a quoted key of an object is not a text
    else if (text !== undefined && !/^\s*:/.test(raw.slice(m.index + t.length)))
      if (!text.includes('${'))
        texts.push(text.replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, '\n'));
  }
  return { texts, length: /^\s*\[/.test(raw) ? length + (filled ? 1 : 0) : null };
}

// A text that reads the same in two languages is probably not translated yet. Names (Every Word Capital), one word, numbers and
// addresses are the same in many languages and say nothing.
function looksUntranslated(text) {
  const words = text
    .replace(/\{[^}]*\}|<[^>]*>|https?:\S+|\S+@\S+/g, ' ')
    .match(/\p{L}[\p{L}'’-]*/gu);
  const long = (words ?? []).filter((w) => w.length > 1);
  return long.length > 1 && !long.every((w) => /^\p{Lu}/u.test(w));
}
function untranslated(localeValues, base, known) {
  const skip = known.map(
    (k) => new RegExp(`^${k.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`),
  );
  const advice = [];
  for (const [loc, values] of localeValues) {
    if (loc === base) continue;
    for (const [key, { texts, length }] of values) {
      const source = localeValues.get(base).get(key);
      if (!source || skip.some((re) => re.test(key))) continue;
      const same = texts.filter((t) => source.texts.includes(t) && looksUntranslated(t));
      if (same.length)
        advice.push(
          `same text as in ${base}: ${loc} ${key} "${same[0].slice(0, 60)}"${same.length > 1 ? ` (+${same.length - 1} more)` : ''}`,
        );
      if (length !== null && source.length !== null && length < source.length)
        advice.push(
          `shorter list than in ${base}: ${loc} ${key} has ${length} of ${source.length}`,
        );
    }
  }
  return advice;
}

// The language the site is written in: i18n.source, else defaultLocale of nuxt.config, else the first locale
function sourceLocale(targetDir, cfg, locales) {
  const configured = ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs']
    .map((f) => path.join(targetDir, f))
    .filter((f) => fs.existsSync(f))
    .map(
      (f) =>
        /^(?!\s*\/\/).*\bdefaultLocale:\s*['"]([\w-]+)['"]/m.exec(fs.readFileSync(f, 'utf8'))?.[1],
    )[0];
  return [cfg.source, configured, locales[0]].find((l) => locales.includes(l));
}

// Leaf key paths of the object literal a .ts/.js locale file exports. A small tokenizer, not a regex: words inside
// strings, template literals and comments are never taken for keys, and a key written twice in one object is reported.
function localeKeysOfSource(src) {
  const keys = [];
  const values = new Map();
  const dups = [];
  // places filled from elsewhere (...common, a shorthand `home`): keys under them cannot be read here
  const open = [];
  const start = src.search(/export\s+default\b/);
  let i = src.indexOf('{', start < 0 ? 0 : start);
  if (i < 0) return { keys, values, dups, open: [''] };
  const path = [];
  const seen = [new Set()];
  const n = src.length;
  const skipString = (q) => {
    for (i++; i < n && src[i] !== q; i++) {
      if (src[i] === '\\') i++;
      else if (q === '`' && src[i] === '$' && src[i + 1] === '{') {
        let depth = 0;
        for (i++; i < n; i++) {
          if (src[i] === '{') depth++;
          else if (src[i] === '}' && --depth === 0) break;
          else if (src[i] === "'" || src[i] === '"' || src[i] === '`') skipString(src[i]);
        }
      }
    }
  };
  const skipComment = () => {
    if (src[i + 1] === '/') while (i < n && src[i] !== '\n') i++;
    else {
      i = src.indexOf('*/', i + 2);
      i = i < 0 ? n : i + 1;
    }
  };
  // skip a value that is not an object literal: up to the , or } that ends it at this depth
  const skipValue = () => {
    let depth = 0;
    for (; i < n; i++) {
      const c = src[i];
      if (c === "'" || c === '"' || c === '`') skipString(c);
      else if (c === '/' && (src[i + 1] === '/' || src[i + 1] === '*')) skipComment();
      else if (c === '(' || c === '[' || c === '{') depth++;
      else if (c === ')' || c === ']' || c === '}') {
        if (depth === 0) return;
        depth--;
      } else if (c === ',' && depth === 0) return;
    }
  };
  i++; // into the root object
  while (i < n) {
    const c = src[i];
    if (/\s|,/.test(c)) i++;
    else if (c === '/' && (src[i + 1] === '/' || src[i + 1] === '*')) {
      skipComment();
      i++;
    } else if (c === '}') {
      if (!path.length) break;
      path.pop();
      seen.pop();
      i++;
    } else if (c === '.' && src.startsWith('...', i)) {
      i += 3;
      open.push(path.join('.'));
      skipValue();
    } else {
      // a key: identifier, number or quoted string, then ':'
      let key;
      if (c === "'" || c === '"') {
        const from = i;
        skipString(c);
        key = src.slice(from + 1, i);
        i++;
      } else {
        const m = /^[A-Za-z0-9_$]+/.exec(src.slice(i, i + 200));
        if (!m) {
          i++;
          continue;
        }
        key = m[0];
        i += key.length;
      }
      while (i < n && /\s/.test(src[i])) i++;
      if (src[i] !== ':') {
        // shorthand property or method: nothing to compare. `return` means the object is built by a function
        open.push(key === 'return' ? '' : [...path, key].join('.'));
        skipValue();
        continue;
      }
      i++;
      while (i < n && /\s/.test(src[i])) i++;
      const full = [...path, key].join('.');
      const here = seen[seen.length - 1];
      if (here.has(key)) dups.push(full);
      here.add(key);
      if (src[i] === '{') {
        path.push(key);
        seen.push(new Set());
        i++;
      } else {
        keys.push(full);
        const from = i;
        skipValue();
        values.set(full, valueFacts(src.slice(from, i)));
      }
    }
  }
  return { keys, values, dups, open: keys.length ? open : [''] };
}

// Locale files: i18n.dir in ds7.config.json, else i18n/locales, locales or app/locales. A locale is a file
// (es.ts, en.json) or a folder of files (es/home.json → keys home.*).
function readLocales(targetDir, cfg) {
  const candidates = cfg.dir
    ? [path.join(targetDir, cfg.dir)]
    : ['i18n/locales', 'locales', 'app/locales'].map((d) => path.join(targetDir, d));
  const locDir = candidates.find((d) => fs.existsSync(d));
  if (!locDir) return null;
  const isLocaleFile = (f) => /\.(json|ts|js|mjs)$/.test(f) && !/\.d\.ts$/.test(f);
  const out = new Map();
  const add = (loc, file, prefix) => {
    const list = out.get(loc) || [];
    list.push({ file, prefix });
    out.set(loc, list);
  };
  for (const e of fs.readdirSync(locDir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      for (const f of fs.readdirSync(path.join(locDir, e.name)).filter(isLocaleFile))
        add(e.name, path.join(locDir, e.name, f), f.replace(/\.[^.]+$/, ''));
    } else if (isLocaleFile(e.name))
      add(e.name.replace(/\.[^.]+$/, ''), path.join(locDir, e.name), '');
  }
  for (const loc of cfg.ignore || []) out.delete(loc);
  return out;
}

// Phrase dictionaries (i18n.mode "phrases"): the key is the text in the source language, the value its translation. A file is an
// object ({ 'Hola': 'Hello' }) or a list of pairs ([['Hola', 'Hello']]). The source language (i18n.source) needs no file.
// Returns [phrase, translation] pairs; a value that is not a plain string (a call, a template) is null.
function phrasesOf(content, isJson) {
  let text = content;
  if (isJson) {
    const data = JSON.parse(content);
    const list = Array.isArray(data) ? data : Object.entries(data);
    return list
      .filter(Array.isArray)
      .map(([k, v]) => [String(k), typeof v === 'string' ? v : null]);
  }
  const start = text.search(/export\s+default\b/);
  if (start >= 0) text = text.slice(start);
  const out = [];
  // strings are matched whole, so a comment sign or a colon inside one is never read as code
  const STR = `'(?:\\\\.|[^'\\\\])*'|"(?:\\\\.|[^"\\\\])*"|\`(?:\\\\.|[^\`\\\\])*\``;
  const gap = '(?:\\s|//[^\\n]*\\n|/\\*[\\s\\S]*?\\*/)*';
  const re = new RegExp(
    `//[^\\n]*|/\\*[\\s\\S]*?\\*/|(${STR}|[A-Za-z_$][\\w$]*)${gap}[:,]${gap}(${STR})(?=${gap}[,}\\]])|(${STR})${gap}:|${STR}`,
    'g',
  );
  const plain = (s) =>
    /^['"`]/.test(s)
      ? s
          .slice(1, -1)
          .replace(/\\(['"`\\])/g, '$1')
          .replace(/\\n/g, '\n')
      : s;
  for (const m of text.matchAll(re)) {
    if (m[1] !== undefined) out.push([plain(m[1]), plain(m[2])]);
    else if (m[3] !== undefined) out.push([plain(m[3]), null]);
  }
  return out;
}
function validatePhrases(targetDir, found, cfg) {
  const issues = [];
  const byLocale = new Map();
  for (const [loc, files] of found) {
    if (loc === cfg.source) continue;
    const phrases = new Set();
    for (const { file } of files) {
      const rel = relPath(targetDir, file);
      let pairs;
      try {
        pairs = phrasesOf(fs.readFileSync(file, 'utf8'), file.endsWith('.json'));
      } catch (e) {
        issues.push(`invalid JSON in ${rel}: ${e.message}`);
        continue;
      }
      for (const [phrase, translation] of pairs) {
        if (phrases.has(phrase)) issues.push(`phrase written twice in ${rel}: ${phrase}`);
        phrases.add(phrase);
        if (translation !== null && !translation.trim())
          issues.push(`empty translation in ${loc}: ${phrase}`);
      }
    }
    byLocale.set(loc, phrases);
  }
  const all = new Set([...byLocale.values()].flatMap((s) => [...s]));
  for (const [loc, phrases] of byLocale) {
    const missing = [...all].filter((p) => !phrases.has(p));
    if (missing.length)
      issues.push(
        `phrases without a translation in ${loc}: ${missing.slice(0, 5).join(' | ')}${missing.length > 5 ? ` (+${missing.length - 5} more)` : ''}`,
      );
  }
  return { localeCount: byLocale.size, issues: [...new Set(issues)], phrases: all.size };
}

// Gate 3: every locale has the same keys. Settings: "i18n" in ds7.config.json,
// { "check": false } turns the gate off, "dir" names the locale folder, "ignore" lists locales to leave out.
function validateI18n(targetDir) {
  const issues = [];
  const cfg = userConfig(targetDir).i18n || {};
  if (cfg.check === false) return { localeCount: 0, issues, off: true };
  const found = readLocales(targetDir, cfg);
  if (!found || found.size === 0) return { localeCount: 0, issues };
  if (cfg.mode === 'phrases') return validatePhrases(targetDir, found, cfg);

  const localeKeys = new Map();
  const localeValues = new Map();
  const open = [];
  for (const [loc, files] of found) {
    const keys = new Set();
    const values = new Map();
    localeValues.set(loc, values);
    for (const { file, prefix } of files) {
      const content = fs.readFileSync(file, 'utf8');
      const at = (k) => (prefix ? `${prefix}.${k}` : k);
      if (file.endsWith('.json')) {
        try {
          const extract = (o, pre = '') => {
            for (const [k, v] of Object.entries(o)) {
              const full = pre ? `${pre}.${k}` : k;
              if (v && typeof v === 'object' && !Array.isArray(v)) extract(v, full);
              else {
                keys.add(at(full));
                values.set(at(full), valueFacts(JSON.stringify(v)));
                if (typeof v === 'string' && !v.trim())
                  issues.push(`empty string in ${loc}: ${at(full)}`);
              }
            }
          };
          extract(JSON.parse(content));
        } catch (e) {
          issues.push(`invalid JSON in ${relPath(targetDir, file)}: ${e.message}`);
        }
      } else {
        const { keys: ks, values: vs, dups, open: unread } = localeKeysOfSource(content);
        for (const [k, v] of vs) values.set(at(k), v);
        open.push(...unread.map((k) => (prefix ? [prefix, k].filter(Boolean).join('.') : k)));
        for (const k of ks) keys.add(at(k));
        for (const d of dups)
          issues.push(`key written twice in ${relPath(targetDir, file)}: ${at(d)}`);
      }
    }
    localeKeys.set(loc, keys);
  }

  const locales = [...localeKeys.keys()];
  for (const l1 of locales) {
    for (const l2 of locales) {
      if (l1 === l2) continue;
      const k2 = localeKeys.get(l2);
      const missing = [...localeKeys.get(l1)].filter((k) => !k2.has(k));
      if (missing.length) {
        issues.push(
          `missing in ${l2} (present in ${l1}): ${missing.slice(0, 5).join(', ')}${missing.length > 5 ? ` (+${missing.length - 5} more)` : ''}`,
        );
      }
    }
  }

  const same = cfg.untranslated ?? 'warn';
  const sameTexts =
    same && same !== 'off' && locales.length > 1
      ? untranslated(localeValues, sourceLocale(targetDir, cfg, locales), cfg.sameAllowed ?? [])
      : [];
  if (same === 'deny') issues.push(...sameTexts);

  // keys the code asks for and no locale has; the comparison above needs two languages, this one works with one
  const usedKeys = cfg.usedKeys ?? 'warn';
  let advice = [];
  if (usedKeys && usedKeys !== 'off') {
    const all = new Set([...localeKeys.values()].flatMap((s) => [...s]));
    // a list or a branch of the file is a valid key too, and so is a part of a value that is not written out
    const parents = new Set();
    for (const k of all)
      for (let i = k.indexOf('.'); i > 0; i = k.indexOf('.', i + 1)) parents.add(k.slice(0, i));
    const has = (key) => {
      const k = key.replace(/\[(\d+)\]/g, '.$1');
      if (all.has(k) || parents.has(k)) return true;
      if (open.some((o) => !o || k === o || k.startsWith(`${o}.`))) return true;
      for (let i = k.lastIndexOf('.'); i > 0; i = k.lastIndexOf('.', i - 1))
        if (all.has(k.slice(0, i))) return true;
      return false;
    };
    const missing = missingTextKeys(targetDir, {
      dirs: guardConfig(targetDir).dirs,
      has,
      functions: ['useLocaleData', ...(cfg.functions ?? [])],
      known: cfg.known,
    });
    if (usedKeys === 'deny') issues.push(...missing);
    else advice = missing;
  }

  return {
    localeCount: locales.length,
    issues: [...new Set(issues)],
    advice,
    untranslated: same === 'deny' ? [] : sameTexts,
  };
}

// Gate 4: the brand spec exists and no temporary files are left in the repository
function validateRepoHygiene(targetDir) {
  const issues = [];

  const brandPath = path.join(targetDir, 'docs', 'BRAND.md');
  if (!fs.existsSync(brandPath)) {
    issues.push('docs/BRAND.md is missing. Run: npx @ai.all/ds7 init');
  }

  const checkDirs = ['app', 'public', 'docs']
    .map((d) => path.join(targetDir, d))
    .filter((d) => fs.existsSync(d));
  const FORBIDDEN_EXT = /\.(tmp|tmp-pv|psd|raw|cr2|nef)$/i;

  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name.startsWith('.nuxt')) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        if (
          e.name === '.DS_Store' ||
          FORBIDDEN_EXT.test(e.name) ||
          /-(?:tmp|scratch)\./.test(e.name)
        ) {
          issues.push(`temporary / raw artifact in tree: ${relPath(TARGET, p)}`);
        }
      }
    }
  };

  for (const d of checkDirs) walk(d);

  return issues;
}

// `ds7 check`: the five quality gates. --strict exits 1 on any new issue; --json prints one object; ds7-baseline.json ("check")
// holds accepted issues (--update-baseline writes it, --no-baseline ignores it). "check.gates" in ds7.config.json switches a gate
// off by name: { "tokens": false } (names: guard, tokens, i18n, hygiene, layout).
function cmdCheck() {
  const argv = process.argv;
  const strict = argv.includes('--strict');
  const json = argv.includes('--json');
  const pathIdx = argv.indexOf('--path');
  const targetDir = pathIdx > -1 ? path.resolve(argv[pathIdx + 1]) : TARGET;
  const off = (userConfig(targetDir).check || {}).gates || {};
  const gates = [];
  const gate = (n, key, name, run) => {
    if (off[key] === false)
      return gates.push({
        n,
        key,
        name,
        off: true,
        issues: [],
        clean: 'Off (check.gates in ds7.config.json).',
      });
    gates.push({ n, key, name, ...run() });
  };

  let stateAdvice = new Map();
  let radiusAdvice = [];
  let tokenAdvice = [];
  let colorAdvice = [];
  let textAdvice = [];
  let sameAdvice = [];
  gate(1, 'guard', 'Modifiers & Layers', () => {
    const r = runGuardChecks(targetDir);
    stateAdvice = r.stateAdvice;
    radiusAdvice = r.radiusAdvice;
    return {
      issues: [
        ...r.layerIssues,
        ...[...r.found]
          .sort()
          .map(([cls, files]) => `${cls} (baked-in modifier) in ${[...files].sort()[0]}`),
      ],
      clean: 'Clean. No modifier anti-patterns or layer violations.',
    };
  });
  gate(2, 'tokens', 'Token Discipline', () => {
    const {
      undefined: mode = 'warn',
      known,
      colors = 'warn',
      themeFiles,
    } = userConfig(targetDir).tokens || {};
    const missing =
      mode && mode !== 'off'
        ? undefinedTokens(targetDir, { dirs: guardConfig(targetDir).dirs, known })
        : [];
    if (mode !== 'deny') tokenAdvice = missing;
    const raw = validateRawColors(targetDir);
    const bypass =
      colors && colors !== 'off'
        ? rawColors(targetDir, { dirs: guardConfig(targetDir).dirs, themeFiles })
            // what the gate already reports is not said twice
            .filter((c) => !raw.some((r) => r.includes(c.color) && r.includes(` ${c.file} `)))
            .map((c) => `colour ${c.color} without a token in ${c.file}:${c.line} (${c.prop})`)
        : [];
    if (colors !== 'deny') colorAdvice = bypass;
    return {
      issues: [...raw, ...(colors === 'deny' ? bypass : []), ...(mode === 'deny' ? missing : [])],
      clean: 'Clean. All UI component colors use design tokens.',
    };
  });
  gate(3, 'i18n', 'Internationalisation', () => {
    const found = validateI18n(targetDir);
    const { localeCount, issues, off: i18nOff, phrases } = found;
    textAdvice = found.advice ?? [];
    sameAdvice = found.untranslated ?? [];
    const clean = i18nOff
      ? 'Off (i18n.check is false in ds7.config.json).'
      : phrases !== undefined
        ? `Clean. ${phrases} phrase(s) translated into ${localeCount} language(s).`
        : localeCount > 1
          ? `Clean. ${localeCount} locales in parity.`
          : localeCount === 1
            ? 'Clean. One locale, nothing to compare yet.'
            : 'No locale files found (skipped).';
    return { issues, clean };
  });
  gate(4, 'hygiene', 'Repository Hygiene', () => ({
    issues: validateRepoHygiene(targetDir),
    clean: 'Clean. Brand spec present, no stray artifacts.',
  }));
  // Gate 5 runs `ds7 layout`, which keeps its own baseline: its new problems only count here
  if (fs.existsSync(path.join(targetDir, 'ds7.config.json')))
    gate(5, 'layout', 'Layout', () => {
      const r = require('child_process').spawnSync(
        process.execPath,
        [path.join(__dirname, 'cmd', 'layout.mjs'), '--json'],
        { cwd: targetDir, encoding: 'utf8' },
      );
      let issues = [];
      try {
        issues = JSON.parse(r.stdout)
          .findings.filter((f) => !f.known)
          .map((f) => `${f.where}: ${f.detail}`);
      } catch {
        issues = [`ds7 layout did not run: ${(r.stderr || r.stdout || '').trim().split('\n')[0]}`];
      }
      return {
        issues,
        clean: 'Clean. Every file is in its place and no import crosses a layer.',
        ownBaseline: true,
      };
    });

  // the baseline of accepted issues, shared with the other commands
  const baseFile = path.join(targetDir, 'ds7-baseline.json');
  let base = {};
  try {
    if (fs.existsSync(baseFile)) base = JSON.parse(fs.readFileSync(baseFile, 'utf8'));
  } catch (e) {
    err(`ds7-baseline.json is not valid JSON: ${e.message}`);
    process.exit(1);
  }
  const keyOf = (g, i) => `Gate ${g.n} | ${i}`;
  const all = gates.flatMap((g) => (g.ownBaseline ? [] : g.issues.map((i) => keyOf(g, i))));
  if (argv.includes('--update-baseline')) {
    if (!Object.keys(base).length)
      base.note =
        'Findings accepted for now. Fix them and run the command with --update-baseline to drop them; new findings still fail.';
    if (all.length) base.check = [...new Set(all)].sort();
    else delete base.check;
    fs.writeFileSync(baseFile, JSON.stringify(base, null, 2) + '\n');
    console.log(`check: baseline updated, ${all.length} known issue(s) in ds7-baseline.json`);
    return;
  }
  const known = new Set(argv.includes('--no-baseline') ? [] : base.check || []);
  for (const g of gates) {
    g.known = g.issues.filter((i) => !g.ownBaseline && known.has(keyOf(g, i)));
    g.issues = g.issues.filter((i) => g.ownBaseline || !known.has(keyOf(g, i)));
  }
  const fixed = [...known].filter((k) => !all.includes(k));
  const total = gates.reduce((a, g) => a + g.issues.length, 0);

  if (json) {
    console.log(
      JSON.stringify(
        {
          command: 'check',
          problems: total,
          known: gates.reduce((a, g) => a + g.known.length, 0),
          fixed: fixed.length,
          gates: gates.map((g) => ({
            gate: g.n,
            name: g.key,
            off: !!g.off,
            issues: g.issues,
            known: g.known,
          })),
          advice: [
            ...[...stateAdvice.keys()].sort().map((c) => `${c}: is-* state class`),
            ...radiusAdvice,
            ...tokenAdvice,
            ...colorAdvice,
            ...textAdvice,
            ...sameAdvice,
          ],
        },
        null,
        2,
      ),
    );
    if (strict && total) process.exit(1);
    return;
  }

  console.log(`\n${C.bold}DS7 Health Check: Running all quality gates…${C.reset}\n`);
  for (const g of gates) {
    const label = `Gate ${g.n} (${g.name})`;
    const knownNote = g.known.length ? ` (${g.known.length} known)` : '';
    if (!g.issues.length) ok(`${label}: ${g.clean}${knownNote}`);
    else {
      err(`${label}: Found ${g.issues.length} issue(s).${knownNote}`);
      for (const i of g.issues.slice(0, 5)) console.log(`    ${C.dim}${i}${C.reset}`);
      if (g.issues.length > 5)
        console.log(`    ${C.dim}... ${g.issues.length - 5} more (--json lists all)${C.reset}`);
    }
    if (g.n === 1) {
      printStateAdvice(stateAdvice);
      printRadiusAdvice(radiusAdvice);
    }
    if (g.n === 2)
      printAdvice(
        tokenAdvice,
        'name(s) of custom properties read without a fallback and defined nowhere: the declaration does nothing. Correct the name or define the token; list names set from outside in tokens.known. Set tokens.undefined to "deny" to enforce, or false to silence.',
      );
    if (g.n === 2)
      printAdvice(
        colorAdvice,
        'colour(s) written in a style instead of a token: they stay behind when the theme changes. Define a --color-* in the theme and use it. Set tokens.colors to "deny" to enforce, or false to silence.',
      );
    if (g.n === 3)
      printAdvice(
        textAdvice,
        'text key(s) in the code that no locale file has: the page shows the key. Set i18n.usedKeys to "deny" to enforce, or false to silence.',
      );
    if (g.n === 3)
      printAdvice(
        sameAdvice,
        'text(s) that look untranslated: the same words as in the source language, or a shorter list. List the keys that are meant in i18n.sameAllowed. Set i18n.untranslated to "deny" to enforce, or false to silence.',
      );
  }
  if (fixed.length)
    info(
      `baseline: ${fixed.length} known issue(s) no longer occur; run ds7 check --update-baseline to drop them`,
    );
  if (total === 0) {
    console.log(`\n${C.bold}${C.green}✓ All DS7 quality gates passed!${C.reset}\n`);
    return;
  }
  console.log(
    `\n${C.bold}${C.yellow}Total: ${total} issue(s) detected across quality gates.${C.reset}`,
  );
  if (strict) {
    console.log(`${C.red}Strict mode active: exiting with code 1.${C.reset}\n`);
    process.exit(1);
  }
  console.log(`Fix the issues above, or accept them for now with ds7 check --update-baseline.\n`);
}

// Commands implemented as scripts in bin/cmd: they run in the project root and pass their arguments and exit code on.
const SCRIPT_COMMANDS = [
  'dev',
  'graph',
  'layout',
  'docs',
  'psi',
  'lab',
  'doctor',
  'css',
  'unused',
  'console',
  'compare',
  'pdf',
  'grid',
  'icons',
  'images',
  'pages',
  'adopt',
  'skills',
  'hooks',
  'ds',
  'delivery',
  'svg',
  'media',
  'pwa',
  'partytown',
];
const AUDITS = ['html', 'seo', 'a11y', 'perf', 'legal', 'licenses', 'marketing', 'demo'];
function runScript(name, args) {
  const r = require('child_process').spawnSync(
    process.execPath,
    [path.join(__dirname, 'cmd', `${name}.mjs`), ...args],
    {
      cwd: TARGET,
      stdio: 'inherit',
    },
  );
  return r.status ?? 1;
}
// `ds7 audit [name]`: static checks over the generated site (.output/public); without a name every audit runs.
function cmdAudit(args) {
  const only = args[0] && !args[0].startsWith('--') ? args[0] : null;
  if (only && !AUDITS.includes(only)) {
    err(`Unknown audit: ${only} (${AUDITS.join(', ')})`);
    process.exit(1);
  }
  const rest = only ? args.slice(1) : args;
  let failed = 0;
  if (rest.includes('--json') && only) process.exit(runScript(only, rest)); // the audit's own JSON object
  if (rest.includes('--json')) {
    // one JSON document for all audits
    const audits = [];
    for (const name of only ? [only] : AUDITS) {
      const r = require('child_process').spawnSync(
        process.execPath,
        [path.join(__dirname, 'cmd', `${name}.mjs`), ...rest],
        { cwd: TARGET, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      );
      if (r.status !== 0) failed++;
      try {
        audits.push(JSON.parse(r.stdout));
      } catch {
        audits.push({ command: name, error: `${r.stdout}${r.stderr}`.trim() });
      }
    }
    console.log(JSON.stringify({ audits, failed }, null, 2));
    process.exit(failed ? 1 : 0);
  }
  for (const name of only ? [only] : AUDITS) {
    console.log(`\n${C.bold}ds7 audit ${name}${C.reset}`);
    if (runScript(name, rest) !== 0) failed++;
  }
  if (!only)
    console.log(
      failed
        ? `\n${C.red}${failed} of ${AUDITS.length} audits failed.${C.reset}`
        : `\n${C.green}All audits passed.${C.reset}`,
    );
  process.exit(failed ? 1 : 0);
}

const lifecycleContext = {
  C,
  fs,
  path,
  PKG,
  DS7,
  PATCH_DIR,
  TARGET,
  PACK_REF,
  FILES_LIST,
  DS7_DIRS,
  version,
  spawnSync,
  promptQuestionnaire,
  runAiall,
  patches,
  patchedFiles,
  applyPatches,
  standardSource,
  standardFiles,
  packageDocsReady,
  copyOne,
  writeSource,
  writePackManifest,
  writeVersion,
  writeFilesList,
  readFilesList,
  sha,
  relInDs7,
  relPath,
  ensureBrandSpec,
  ensureNuxtConfig,
  ensureProjectFiles,
  ensurePackageScripts,
  ensureDevConfig,
  ensureMakefile,
  ensureGitignore,
  enablePack,
  setupUi,
  legacyWarnings,
  ensureCustomLayer,
  userConfig,
  ok,
  info,
  err,
};

const cmd = process.argv[2];
if (cmd === '--version' || cmd === '-v') console.log(version);
else if (cmd === '--help' || cmd === '-h' || cmd === 'help') printHelp(version);
else if (cmd === 'sync') lifecycle.cmdSync(lifecycleContext);
else if (cmd === 'update') lifecycle.cmdUpdate(process.argv.slice(3), lifecycleContext);
else if (cmd === 'migrate') lifecycle.cmdMigrate(lifecycleContext);
else if (cmd === 'guard') cmdGuard();
else if (cmd === 'check') cmdCheck();
else if (cmd === 'audit') cmdAudit(process.argv.slice(3));
else if (cmd === 'patch') lifecycle.cmdPatch(process.argv.slice(3), lifecycleContext);
else if (cmd === 'build') {
  const buildArgs = process.argv.slice(3).filter((arg) => arg !== '--quick');
  process.exit(runScript('ds', ['build', ...buildArgs]));
} else if (SCRIPT_COMMANDS.includes(cmd)) process.exit(runScript(cmd, process.argv.slice(3)));
// a bare flag such as `npx ds7 --yes` means init with that flag
else if (!cmd || cmd === 'init' || cmd === '--yes' || cmd === '-y')
  lifecycle.cmdInit(lifecycleContext);
else {
  err(`Unknown command: ${cmd}`);
  printHelp(version);
  process.exitCode = 1;
}
