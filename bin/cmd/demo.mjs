#!/usr/bin/env node
// `ds7 audit demo`: placeholder records in the build. A project marks a record it made up for a design review in its data
// (`demo: true`, `real: false`) and leaves such records out of the public build; this audit looks for the mark in what was built:
// the HTML pages (an element with data-demo, structured data), their payloads (_payload.json) and the scripts.
//   ds7 audit demo [--out .output/public] [--json]
// Settings: "demo" in ds7.config.json: mode ("warn" advises, "require" fails), markers ({ key: value }), attribute. false: off.
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig, internalRoutes } from '../lib/config.mjs';
import { conclude, showByRule } from '../lib/report.mjs';
import { buildDir, walk } from '../lib/cli.mjs';
import { parse, all, attr } from '../lib/html.mjs';

const settings = loadConfig();
const cfg = settings.demo;
if (cfg.off) {
  if (process.argv.includes('--json'))
    console.log(JSON.stringify({ command: 'demo', off: true, problems: 0, findings: [] }, null, 2));
  else console.log('demo: off (demo is false in ds7.config.json)');
  process.exit(0);
}
const OUT = buildDir();
const isInternal = internalRoutes(settings);
const markers = Object.entries(cfg.markers);
const findings = [];

// A marked record anywhere in parsed JSON. Nuxt payloads (devalue) are one flat list in which a property holds the index of
// its value, so there the index is followed.
function markedIn(data) {
  const flat = Array.isArray(data) ? data : null;
  const hits = new Set();
  const visit = (v) => {
    if (Array.isArray(v)) return v.forEach(visit);
    if (!v || typeof v !== 'object') return;
    for (const [key, want] of markers) {
      if (!Object.hasOwn(v, key)) continue;
      if (v[key] === want || (flat && Number.isInteger(v[key]) && flat[v[key]] === want))
        hits.add(key);
    }
    Object.values(v).forEach(visit);
  };
  visit(data);
  return [...hits];
}
// the same in JavaScript source; minifiers write true as !0 and false as !1
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const literal = (v) =>
  v === true ? '(?:true|!0)' : v === false ? '(?:false|!1)' : esc(JSON.stringify(v));
const inCode = markers.map(([key, want]) => [
  key,
  new RegExp(`(?<![\\w$.-])["']?${esc(key)}["']?\\s*:\\s*${literal(want)}(?![\\w$])`),
]);

for (const file of walk(OUT)) {
  const rel = path.relative(OUT, file).split(path.sep).join('/');
  const folder = path.posix.dirname(`/${rel}`);
  if (isInternal(folder)) continue;
  const say = (keys, what) => {
    for (const key of keys)
      findings.push({
        rule: 'demo-data',
        where: rel,
        detail: `${what} marked ${key}: ${JSON.stringify(cfg.markers[key])}`,
      });
  };
  if (/\.html$/.test(rel)) {
    const tree = parse(fs.readFileSync(file, 'utf8'));
    const shown = all(tree, (n) => attr(n, cfg.attribute) !== undefined);
    if (shown.length)
      findings.push({
        rule: 'demo-data',
        where: rel,
        detail: `${shown.length} element(s) with ${cfg.attribute}`,
      });
    for (const script of all(tree, (n) => n.tag === 'script' && !attr(n, 'src'))) {
      const body = script.children.map((c) => c.text ?? '').join('');
      try {
        say(markedIn(JSON.parse(body)), 'inline data holds a record');
      } catch {
        say(
          inCode.filter(([, re]) => re.test(body)).map(([key]) => key),
          'an inline script holds a record',
        );
      }
    }
  } else if (/\.json$/.test(rel)) {
    try {
      say(markedIn(JSON.parse(fs.readFileSync(file, 'utf8'))), 'holds a record');
    } catch {
      /* not JSON: nothing to read */
    }
  } else if (/\.m?js$/.test(rel)) {
    const code = fs.readFileSync(file, 'utf8');
    say(
      inCode.filter(([, re]) => re.test(code)).map(([key]) => key),
      'holds a record',
    );
  }
}

conclude({
  command: 'demo',
  cli: 'audit demo',
  advice: cfg.mode !== 'require',
  summary: (n) =>
    n
      ? `demo: ${n} place(s) in the build hold placeholder data${cfg.mode === 'require' ? '' : ' (advice; demo.mode "require" makes it fail)'}`
      : 'demo OK: no placeholder data in the build',
  findings,
  show: showByRule(20),
});
