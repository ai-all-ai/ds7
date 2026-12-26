#!/usr/bin/env node
// Check or optimize the SVG files of the project with SVGO: profiles, backups, pixel verification, width variants.
//   ds7 svg [--check|--write] [--verify] [--backup] [--widths 400,800] [--profile balanced] [--json]
// Settings: "svg" in ds7.config.json. Needs svgo.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { arg, flag, walk } from '../lib/cli.mjs';
import { loadConfig } from '../lib/config.mjs';
import { launchBrowser, optional } from '../lib/optional.mjs';
import { conclude, showByRule } from '../lib/report.mjs';

const cfg = loadConfig();
const mod = optional('svgo');
if (cfg.svg.off) {
  conclude({
    command: 'svg',
    cli: 'svg',
    summary: () => 'svg-check: off',
    findings: [],
    show: showByRule(8),
  });
}
if (!mod?.optimize) {
  console.log('ds7 svg needs svgo, which this project does not have: npm install --save-dev svgo');
  process.exit(process.env.CI ? 1 : 0);
}

const dir = path.resolve(arg('dir', cfg.svg.dir));
const profile = arg('profile', cfg.svg.profile);
const write = flag('write');
const verify = flag('verify') || cfg.svg.verify;
const backup = flag('backup') || cfg.svg.backup;
const check = flag('check');
const widthArg = arg('widths', '');
const widths = widthArg
  ? widthArg
      .split(',')
      .map(Number)
      .filter((width) => width > 0)
  : (cfg.svg.widths ?? []);
const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
};
const sourceKey = (file) => '/' + path.relative(cfg.svg.dir, file).replace(/\\/g, '/');
const recordedWidths = cfg.svg.manifest ? readJson(path.resolve(cfg.svg.manifest)) : {};
// icon-400.svg is a variant that ds7 wrote only when icon.svg is there and has that width; lesson-10.svg is a source
const isVariant = (file) => {
  const [, stem, width] = file.match(/^(.+)-(\d+)\.svg$/i) ?? [];
  if (!stem) return false;
  const source = `${stem}.svg`;
  const known = [...widths, ...[].concat(recordedWidths[sourceKey(source)] ?? [])];
  return known.includes(Number(width)) && fs.existsSync(source);
};
const files = walk(dir).filter((file) => file.toLowerCase().endsWith('.svg') && !isVariant(file));
const profilePlugins = {
  lossless: { floatPrecision: 6, multipass: true },
  balanced: { floatPrecision: 3, multipass: true },
  aggressive: { floatPrecision: 2, multipass: true },
  network: { floatPrecision: 2, multipass: true },
  performance: { floatPrecision: 2, multipass: true },
  brand: { floatPrecision: 3, multipass: true },
};
if (!profilePlugins[profile]) {
  console.error(
    `Unknown SVG profile: ${profile} (lossless, balanced, aggressive, network, performance, brand)`,
  );
  process.exit(1);
}

// What a page can reach from outside the file stays: two diagrams inlined on one page must not get the same ids,
// a script shows a hidden step or adds a class, and ARIA points at ids. SVGO sees one file and calls all of it unused.
const preset = (text) => {
  const overrides = {
    cleanupIds: false,
    removeHiddenElems: false,
    removeEmptyContainers: false,
    removeEmptyText: false,
    inlineStyles: false,
    minifyStyles: { usage: false },
    removeUnknownsAndDefaults: { keepRoleAttr: true },
    // a scale baked into a stroked path widens the stroke but not the dashes it inherits
    convertPathData: { applyTransformsStroked: false },
  };
  // selectors such as `.step rect` need the same elements in the same places
  if (/<style\b|\sclass\s*=/i.test(text))
    Object.assign(overrides, {
      collapseGroups: false,
      convertShapeToPath: false,
      mergePaths: false,
    });
  return { name: 'preset-default', params: { overrides } };
};

// decimals are worth more in a small viewBox: three of them in a drawing 1 unit wide move its lines
const precisionFor = (text, base) => {
  const box = text.match(/<svg\b[^>]*?\sviewBox\s*=\s*["']([^"']+)["']/i)?.[1];
  const size = Math.max(
    ...(box ?? '')
      .trim()
      .split(/[\s,]+/)
      .slice(2)
      .map(Number),
  );
  return size > 0 && size < 16 ? Math.min(8, base + Math.ceil(Math.log10(16 / size))) : base;
};

const findings = [];
const unsafeFindings = [];
const sha = (text) => crypto.createHash('sha256').update(Buffer.from(text)).digest('hex');

const protectedFragments = (text) => {
  const fragments = [];
  for (const match of text.matchAll(/<metadata(?:\s[^>]*)?>[\s\S]*?<\/metadata>/gi)) {
    if (/c2pa|rights|licen(?:se|sing)|copyright|provenance|creator/i.test(match[0]))
      fragments.push(match[0]);
  }
  for (const match of text.matchAll(/<!--([\s\S]*?)-->/g)) {
    if (/c2pa|rights|licen(?:se|sing)|copyright|provenance|creator/i.test(match[1]))
      fragments.push(match[0]);
  }
  return [...new Set(fragments)];
};

const preserveRights = (before, result) => {
  const protectedText = protectedFragments(before);
  if (!protectedText.length) return result;
  let data = result;
  for (const fragment of protectedText) {
    if (data.includes(fragment)) continue;
    data = data.replace(/<svg\b[^>]*>/i, (open) => `${open}${fragment}`);
  }
  // SVGO drops the namespaces nothing else uses; without them the metadata would make the file invalid XML
  const root = before.match(/<svg\b[^>]*>/i)?.[0] ?? '';
  for (const [declaration, prefix] of root.matchAll(/\sxmlns:([\w.-]+)=(?:"[^"]*"|'[^']*')/g)) {
    const used = protectedText.some((fragment) => fragment.includes(`${prefix}:`));
    const declared = data.match(/<svg\b[^>]*>/i)?.[0].includes(`xmlns:${prefix}=`);
    if (used && !declared) data = data.replace(/<svg\b/i, (open) => `${open}${declaration}`);
  }
  return data;
};

// adds one entry to a JSON file, which is created when it is missing or unreadable
const recordIn = (file, key, value) => {
  const json = readJson(file);
  json[key] = value;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);
};

const writeBackup = (file, before, after) => {
  if (!backup) return;
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  const backupFile = path.join(process.cwd(), '.ds7', 'svg-backups', rel);
  fs.mkdirSync(path.dirname(backupFile), { recursive: true });
  fs.writeFileSync(backupFile, before);
  recordIn(path.join(process.cwd(), '.ds7', 'svg-manifest.json'), rel, {
    profile,
    beforeSha256: sha(before),
    afterSha256: sha(after),
    backup: path.relative(process.cwd(), backupFile).replace(/\\/g, '/'),
  });
};

const visualProof = async (before, after) => {
  const playwright = optional('playwright');
  const pngjs = optional('pngjs');
  const pixelmatchModule = optional('pixelmatch');
  const pixelmatch =
    pixelmatchModule?.default ??
    pixelmatchModule?.pixelmatch ??
    (typeof pixelmatchModule === 'function' ? pixelmatchModule : null);
  if (!playwright?.chromium || !pngjs?.PNG || !pixelmatch) {
    console.log(
      'ds7 svg --verify needs playwright, pngjs and pixelmatch: npm install --save-dev playwright pngjs pixelmatch && npx playwright install chromium',
    );
    process.exit(process.env.CI ? 1 : 0);
  }

  const browser = await launchBrowser(playwright, 'ds7 svg --verify');
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  const screenshot = async (svg) => {
    const b64 = Buffer.from(svg).toString('base64');
    await page.setContent(
      `<style>html,body{margin:0;width:512px;height:512px;background:white}img{display:block;width:512px;height:512px;object-fit:contain}</style><img alt="" src="data:image/svg+xml;base64,${b64}">`,
    );
    await page.locator('img').waitFor({ state: 'visible' });
    await page.waitForTimeout(100);
    return page.screenshot({ omitBackground: false, type: 'png' });
  };

  let beforePng;
  let afterPng;
  try {
    beforePng = pngjs.PNG.sync.read(await screenshot(before));
    afterPng = pngjs.PNG.sync.read(await screenshot(after));
  } finally {
    await browser.close();
  }
  if (beforePng.width !== afterPng.width || beforePng.height !== afterPng.height)
    return { diffRatio: 1, diffPixels: -1 };

  const diff = Buffer.alloc(beforePng.width * beforePng.height * 4);
  const diffPixels = pixelmatch(
    beforePng.data,
    afterPng.data,
    diff,
    beforePng.width,
    beforePng.height,
    { threshold: 0.1, includeAA: false },
  );
  return {
    diffPixels,
    diffRatio: diffPixels / (beforePng.width * beforePng.height),
  };
};

const sizeless = [];
for (const file of files) {
  const before = fs.readFileSync(file, 'utf8');
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  const open = before.match(/<svg\b[^>]*>/i)?.[0] ?? '';
  // a sprite is never shown by itself
  if (
    open &&
    !/<symbol\b/i.test(before) &&
    !(/\swidth\s*=/i.test(open) && /\sheight\s*=/i.test(open))
  )
    sizeless.push(rel);
  let unsafe = false;
  if (/<!DOCTYPE|<!ENTITY/i.test(before)) {
    const finding = {
      where: rel,
      rule: 'svg-active-markup',
      detail: 'DOCTYPE or ENTITY markup must be reviewed before optimization',
    };
    findings.push(finding);
    unsafeFindings.push(finding);
    unsafe = true;
  }
  if (/\son[a-z]+\s*=|<script\b/i.test(before)) {
    const finding = {
      where: rel,
      rule: 'svg-active-content',
      detail: 'event handlers or script elements must be reviewed or removed',
    };
    findings.push(finding);
    unsafeFindings.push(finding);
    unsafe = true;
  }
  if (unsafe) continue;

  let result;
  try {
    result = mod.optimize(before, {
      multipass: profilePlugins[profile].multipass,
      floatPrecision: precisionFor(before, profilePlugins[profile].floatPrecision),
      // the preset keeps viewBox, width and height; preserveRights puts the rights metadata back
      plugins: [preset(before)],
    });
  } catch (error) {
    const finding = {
      where: rel,
      rule: 'svg-parser-error',
      detail: error?.message?.split('\n')[0] || 'SVG could not be parsed',
    };
    findings.push(finding);
    unsafeFindings.push(finding);
    continue;
  }
  let candidate = preserveRights(before, result.data);
  if (Buffer.byteLength(candidate) >= Buffer.byteLength(before)) continue;

  if (verify) {
    const proof = await visualProof(before, candidate);
    const maxRatio =
      profile === 'brand' || profile === 'lossless'
        ? 0.0001
        : profile === 'balanced'
          ? 0.001
          : 0.01;
    if (proof.diffRatio > maxRatio) {
      const finding = {
        where: rel,
        rule: 'svg-visual-diff',
        detail: `${(proof.diffRatio * 100).toFixed(3)}% pixels differ (limit ${(maxRatio * 100).toFixed(3)}%)`,
      };
      findings.push(finding);
      unsafeFindings.push(finding);
      continue;
    }
  }

  if (write) {
    fs.writeFileSync(file, candidate);
    writeBackup(file, before, candidate);
  }
  if (widths.length) {
    const sourceStem = file.replace(/\.svg$/i, '');
    const viewBox = candidate.match(/viewBox=["']([^\"]+)["']/i)?.[1];
    const ratios = viewBox?.trim().split(/\s+/).slice(2).map(Number);
    const aspect = ratios?.[0] && ratios?.[1] ? ratios[1] / ratios[0] : 1;
    const manifestEntry = [];
    for (const width of widths) {
      const height = Math.round(width * aspect);
      const variant = `${sourceStem}-${width}.svg`;
      manifestEntry.push(width);
      if (check) {
        if (!fs.existsSync(variant) || fs.statSync(variant).mtimeMs < fs.statSync(file).mtimeMs)
          findings.push({
            where: path.relative(process.cwd(), variant).replace(/\\/g, '/'),
            rule: 'svg-responsive-stale',
            detail: `${width}px SVG variant is missing or older than the source`,
          });
      } else if (write) {
        const variantText = candidate.replace(/<svg\b[^>]*>/i, (open) => {
          const cleaned = open.replace(/\s(?:width|height)=["'][^"']*["']/gi, '');
          return cleaned.replace(/>$/, ` width="${width}" height="${height}">`);
        });
        fs.writeFileSync(variant, variantText);
      }
    }
    if (write && cfg.svg.manifest)
      recordIn(path.resolve(cfg.svg.manifest), sourceKey(file), manifestEntry);
  }
  if (!(check && widths.length)) {
    findings.push({
      where: rel,
      rule: write ? 'svg-optimized' : 'svg-optimization',
      detail: write
        ? `${Buffer.byteLength(before)} -> ${Buffer.byteLength(candidate)} bytes`
        : `${Buffer.byteLength(before)} bytes can become ${Buffer.byteLength(candidate)} bytes`,
    });
  }
}

// with a build at hand, only the files a page shows in an <img> without a size: a picture component usually writes both
const built = path.resolve('.output/public');
if (cfg.svg.size && sizeless.length && fs.existsSync(built)) {
  const shown = new Set();
  for (const page of walk(built, ['_nuxt']).filter((f) => f.endsWith('.html')))
    for (const [img] of fs.readFileSync(page, 'utf8').matchAll(/<img\b[^>]*\.svg\b[^>]*>/gi))
      if (!/\swidth\s*=/i.test(img) || !/\sheight\s*=/i.test(img))
        shown.add(img.match(/([^/"'?]+\.svg)\b/i)[1]);
  const kept = sizeless.filter((f) => shown.has(encodeURI(path.basename(f))));
  sizeless.splice(0, Infinity, ...kept);
}
const advice =
  cfg.svg.size && cfg.svg.size !== 'off' && sizeless.length
    ? [
        `svg-size: ${sizeless.length} file(s) have no width and height of their own: in an <img> without a size they shrink to nothing or fill the block. Write the numbers of the viewBox into width and height, or give the <img> both; svg.size false silences this. For example ${sizeless.slice(0, 5).join(', ')}`,
      ]
    : [];

conclude({
  command: 'svg',
  cli: 'svg',
  summary: (n) =>
    write
      ? `svg-check: ${findings.length - unsafeFindings.length} file(s) optimized`
      : `svg-check: ${n} file(s) can be reduced`,
  findings: write ? unsafeFindings : findings,
  show: (fresh) => {
    showByRule(8)(fresh);
    for (const line of advice) console.log(`\nadvice: ${line}`);
  },
  notes: [
    ...(write ? findings.map((finding) => `${finding.where}: ${finding.detail}`) : []),
    ...advice,
  ],
});
