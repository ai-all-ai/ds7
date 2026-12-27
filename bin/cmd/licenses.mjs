#!/usr/bin/env node
// Licence evidence: the asset register and the licences of the installed dependencies. Every check is opt-in.
//   ds7 audit licenses [--json]
// Settings: "compliance.licenses" in ds7.config.json.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../lib/project.mjs';
import { walk } from '../lib/cli.mjs';
import { conclude, showByRule } from '../lib/report.mjs';
import { loadConfig } from '../lib/config.mjs';
import { registerFindings } from '../lib/evidence.mjs';
import { allowed } from '../lib/spdx.mjs';

const cfg = loadConfig();
const findings = [];
const notes = [
  'DS7 checks a project register and placeholders only; it does not determine licence compatibility or legal rights.',
];

if (!cfg.compliance.off && !cfg.compliance.licenses.off) {
  if (cfg.compliance.licenses.required)
    findings.push(
      ...registerFindings(cfg.compliance.licenses.register, {
        rule: 'license-register',
        what: 'asset licence register',
        placeholders: ['TODO', 'TBD', 'UNKNOWN', 'PLACEHOLDER'],
      }),
    );

  if (cfg.compliance.licenses.verifyFiles) {
    const regFile = path.resolve(ROOT, cfg.compliance.licenses.register);
    if (!fs.existsSync(regFile)) {
      findings.push({
        where: cfg.compliance.licenses.register,
        rule: 'license-register-missing',
        detail: 'asset licence register is required for verifyFiles',
      });
    } else {
      const regText = fs.readFileSync(regFile, 'utf8').replace(/\\/g, '/').toLowerCase();
      for (const relDir of ['public/images', 'public/fonts', 'public/media']) {
        const absDir = path.join(ROOT, relDir);
        if (!fs.existsSync(absDir)) continue;
        for (const file of walk(absDir)) {
          const rel = path.relative(ROOT, file).replace(/\\/g, '/').toLowerCase();
          const base = path.basename(rel);
          const dir = path.posix.dirname(rel);
          const escapedDir = dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const hasFolderRow = new RegExp(`(^|[^\\w/.-])${escapedDir}/(?=$|[\\s|,;:)\\]])`).test(
            regText,
          );
          if (
            base.startsWith('.') ||
            regText.includes(rel) ||
            hasFolderRow ||
            regText.includes(base)
          )
            continue;
          findings.push({
            where: rel,
            rule: 'license-asset-missing',
            detail: 'asset is not listed in the asset licence register',
          });
        }
      }
    }
  }

  const lockFile = path.join(ROOT, 'package-lock.json');
  if (fs.existsSync(lockFile) && cfg.compliance.licenses.allow.length) {
    try {
      const lock = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      for (const [packagePath, entry] of Object.entries(lock.packages ?? {})) {
        if (!packagePath.startsWith('node_modules/')) continue;
        let license = entry.license;
        const packageJson = path.join(ROOT, packagePath, 'package.json');
        if (!license && fs.existsSync(packageJson)) {
          try {
            license = JSON.parse(fs.readFileSync(packageJson, 'utf8')).license;
          } catch {}
        }
        if (!license) {
          findings.push({
            where: packagePath,
            rule: 'dependency-license-missing',
            detail: 'dependency licence is missing',
          });
          continue;
        }
        const text = typeof license === 'string' ? license : (license.type ?? '');
        if (!allowed(text, cfg.compliance.licenses.allow)) {
          findings.push({
            where: packagePath,
            rule: 'dependency-license-not-allowed',
            detail: `${text || 'unknown'} is not in the configured licence allow-list`,
          });
        }
      }
    } catch {
      findings.push({
        where: 'package-lock.json',
        rule: 'dependency-license-lock-invalid',
        detail: 'package-lock.json could not be parsed',
      });
    }
  }
}

conclude({
  command: 'licenses',
  cli: 'audit licenses',
  summary: (n) => `licenses-check: ${n} problems`,
  findings,
  show: showByRule(8),
  notes,
});
