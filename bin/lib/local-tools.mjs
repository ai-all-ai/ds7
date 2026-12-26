// Scripts that projects used to write themselves and the ds7 command that does the same job. Used by `ds7 adopt` and `ds7 doctor`.
import fs from 'node:fs';
import path from 'node:path';

const MAP = [
  [/^guard/, 'ds7 guard --strict'],
  [/^console(-check)?$/, 'ds7 console'],
  [/^css-audit$/, 'ds7 css'],
  [/^css-diff$/, 'ds7 css diff'],
  [/^unused(-assets)?$/, 'ds7 unused'],
  [/^strip-metadata$/, 'ds7 images strip'],
  [/^optimi[sz]e-images$/, 'ds7 images optimize'],
  [/^images$/, 'ds7 images'],
  [/^(site-)?graph$/, 'ds7 graph'],
  [/^layout(-check)?$/, 'ds7 layout'],
  [/^docs(-check)?$/, 'ds7 docs'],
  [/^html(-check)?$/, 'ds7 audit html'],
  [/^a11y(-check)?$/, 'ds7 audit a11y'],
  [/^seo(-check)?$/, 'ds7 audit seo'],
  [/^perf(-check)?$/, 'ds7 audit perf'],
  [/^lab(-check)?$/, 'ds7 lab'],
  [/^psi$/, 'ds7 psi'],
  [/^i18n-check$/, 'ds7 check (Gate 3)'],
];
const commandFor = (stem) => MAP.find(([re]) => re.test(stem))?.[1];

export const stemOf = (tool) => path.basename(tool).replace(/\.\w+$/, '');

// [{ tool: 'tools/images.mjs', cmd: 'ds7 images' }]
export function localTools() {
  return ['tools', 'scripts']
    .filter((d) => fs.existsSync(d))
    .flatMap((d) =>
      fs
        .readdirSync(d)
        .filter((f) => /\.(m?js|ts)$/.test(f))
        .map((f) => `${d}/${f}`),
    )
    .map((tool) => ({ tool, cmd: commandFor(stemOf(tool)) }))
    .filter((t) => t.cmd);
}
