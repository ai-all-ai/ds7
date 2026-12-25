#!/usr/bin/env node
// The SVG and image pipelines in one run: ds7 svg, then ds7 images.
//   ds7 media [--check|--write] [--verify]
// Settings: "svg" and "images" in ds7.config.json.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT } from '../lib/project.mjs';
import { loadConfig } from '../lib/config.mjs';

const cfg = loadConfig(ROOT);
if (cfg.svg.off && cfg.images.off) {
  console.log('media: SVG and raster pipelines are off');
  process.exit(0);
}

const argv = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
const run = (name, extra = []) => {
  const r = spawnSync(process.execPath, [path.join(here, `${name}.mjs`), ...extra], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  return r.status ?? 1;
};

let failed = 0;
if (!cfg.svg.off) {
  const args = argv.filter((arg) => ['--check', '--write', '--verify', '--backup'].includes(arg));
  const profile = argv.includes('--profile')
    ? argv.slice(argv.indexOf('--profile') + 1, argv.indexOf('--profile') + 2)
    : [];
  const widths = argv.includes('--widths')
    ? argv.slice(argv.indexOf('--widths') + 1, argv.indexOf('--widths') + 2)
    : [];
  if (
    run('svg', [
      ...args,
      ...profile.flatMap((value) => ['--profile', value]),
      ...widths.flatMap((value) => ['--widths', value]),
    ])
  )
    failed++;
}
if (!cfg.images.off) {
  const imageArgs = argv.includes('--write') ? [] : argv.includes('--check') ? ['--check'] : [];
  if (run('images', imageArgs)) failed++;
}

console.log(
  `media: ${failed ? `${failed} pipeline(s) failed` : 'SVG and raster assets are clean'}`,
);
process.exit(failed ? 1 : 0);
