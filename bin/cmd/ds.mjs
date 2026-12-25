#!/usr/bin/env node
// Static build optimizer, built in: runs the CLI of @ai.all/ds, a dependency of DS7, so a project needs no separate install.
//   ds7 build                    run the project's generator from ds.config.json, then optimize its output
//   ds7 ds init|build|optimize|analyze [...]   any DS command with its own options
// A project that installs its own @ai.all/ds gets that version; otherwise the one shipped with DS7 runs.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import readline from 'node:readline';

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 20 || (major === 20 && minor < 19)) {
  console.error(
    `ds7 build needs Node.js 20.19 or newer for @ai.all/ds (this is ${process.version})`,
  );
  process.exit(1);
}

function dsBin() {
  for (const req of [createRequire(path.resolve('package.json')), createRequire(import.meta.url)]) {
    try {
      const pkgFile = req.resolve('@ai.all/ds/package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
      const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.ds;
      if (bin) return path.join(path.dirname(pkgFile), bin);
    } catch {
      /* try the next place */
    }
  }
  return null;
}

const bin = dsBin();
if (!bin) {
  console.error(
    '@ai.all/ds is missing: reinstall @ai.all/ds7 (npm install --save-dev @ai.all/ds7)',
  );
  process.exit(1);
}

const args = process.argv.slice(2);
const child = spawn(process.execPath, [bin, ...args], { stdio: ['inherit', 'inherit', 'pipe'] });
// Passed on line by line, not collected: a generator can print megabytes of warnings, and they belong next to its output.
// DS names its own commands in hints; inside DS7 they are run through ds7.
readline
  .createInterface({ input: child.stderr, crlfDelay: Infinity })
  .on('line', (line) =>
    process.stderr.write(`${line.replace(/Run "ds init"/g, 'Run "ds7 ds init"')}\n`),
  );
child.on('error', (error) => {
  console.error(`Cannot start DS: ${error.message}`);
  process.exitCode = 1;
});
child.on('close', (code) => {
  process.exitCode = code ?? 1;
});
