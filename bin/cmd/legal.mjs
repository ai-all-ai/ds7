#!/usr/bin/env node
// Legal evidence of the build and of the project's registers (11-compliance/COMPLIANCE-RULES.md). Every check is opt-in.
//   ds7 audit legal [--json]
// Settings: "compliance" in ds7.config.json.
import fs from 'node:fs';
import path from 'node:path';
import { conclude, showByRule } from '../lib/report.mjs';
import { loadConfig } from '../lib/config.mjs';
import { buildDir, walk } from '../lib/cli.mjs';
import { normalRoute, registerFindings, routesOf } from '../lib/evidence.mjs';
import { ROOT } from '../lib/project.mjs';

const cfg = loadConfig().compliance;
const findings = [];

// compliance.<key> of ds7.config.json: { register, required }
const REGISTERS = {
  dataRights: {
    rule: 'data-rights-register',
    what: 'data-subject-rights and retention register',
    headings: ['Request channel', 'Retention', 'Export', 'Deletion'],
  },
  ethics: {
    rule: 'ethics-register',
    what: 'ethical design and claims register',
    headings: [
      'Urgency and scarcity',
      'Reviews and rankings',
      'Prices and subscriptions',
      'Environmental claims',
    ],
  },
  aiContent: {
    rule: 'ai-content-register',
    what: 'AI-generated content register',
    headings: [
      'Visible AI disclosure',
      'C2PA provenance',
      'Public-interest text and chatbot disclosures',
    ],
  },
  security: {
    rule: 'security-evidence',
    what: 'security and incident evidence register',
    headings: ['OWASP ASVS', 'Third-party requests', 'Incident response', '404 and 500 pages'],
  },
  children: {
    rule: 'children-register',
    what: 'children and minors evidence register',
    headings: [
      'Target audience',
      'Guardian consent',
      'Data minimization',
      'Marketing restrictions',
    ],
  },
  crossBorder: {
    rule: 'cross-border-register',
    what: 'cross-border and platform duties register',
    headings: ['Jurisdictions', 'Transfer basis', 'DSA scope', 'Digital Fairness review'],
  },
  closure: { rule: 'compliance-closure', what: 'compliance closure checklist' },
};

function auditPages(out) {
  const routes = routesOf(out);
  for (const route of cfg.legal.required.map(normalRoute))
    if (!routes.includes(route))
      findings.push({
        where: '/',
        rule: 'legal-page-missing',
        detail: `${route} is required but absent from the build`,
      });
}

const isRemote = (url) => /^https?:\/\/(?!localhost)/i.test(url);

function auditConsent(pages) {
  for (const [rule, file] of [
    ['consent-policy', cfg.consent.policy],
    ['consent-withdrawal', cfg.consent.withdrawal],
  ])
    findings.push(
      ...registerFindings(file, {
        rule,
        what: 'consent evidence document',
        placeholders: ['TBD', 'PLACEHOLDER'],
      }),
    );
  for (const { route, html } of pages) {
    const thirdParty = [
      ...html.matchAll(/<(?:script|iframe)\b[^>]*(?:src|srcdoc)=["']([^"']+)["']/gi),
    ].some((match) => isRemote(match[1]));
    const browserStorage = /document\.cookie|localStorage|sessionStorage/i.test(html);
    const visible = html.replace(/<[^>]+>/g, ' ').toLowerCase();
    const evidence = cfg.consent.markers.some((m) => visible.includes(String(m).toLowerCase()));
    if ((thirdParty || browserStorage) && !evidence)
      findings.push({
        where: route,
        rule: 'consent-evidence-missing',
        detail:
          'third-party script/iframe or browser storage is present without configured consent text',
      });
  }
}

function auditThirdParties(pages) {
  const { register } = cfg.thirdParty;
  const missing = registerFindings(register, {
    rule: 'third-party-register',
    what: 'third-party register',
    placeholders: [],
  });
  if (missing.length) return findings.push(...missing);
  const text = fs.readFileSync(path.resolve(ROOT, register), 'utf8').toLowerCase();
  const origins = new Set(
    pages.flatMap(({ html }) =>
      [
        ...html.matchAll(
          /<(?:script|iframe|img|link)\b[^>]*(?:src|href)=["'](https?:\/\/[^/"']+)/gi,
        ),
      ].map((match) => match[1].toLowerCase()),
    ),
  );
  for (const origin of origins)
    if (!text.includes(origin.replace(/^https?:\/\//, '')))
      findings.push({
        where: '/',
        rule: 'third-party-unregistered',
        detail: `${origin} is loaded by the build but is missing from the third-party register`,
      });
}

const wanted = (part) => part.required && !part.off;

if (!cfg.off && !cfg.legal.off) {
  const out = buildDir();
  auditPages(out);
  const pages =
    wanted(cfg.consent) || wanted(cfg.thirdParty)
      ? walk(out)
          .filter((file) => file.endsWith('.html'))
          .map((file) => {
            const rel = path.relative(out, file).replace(/\\/g, '/');
            return {
              route: `/${rel.replace(/(^|\/)index\.html$/, '')}`,
              html: fs.readFileSync(file, 'utf8'),
            };
          })
      : [];
  if (wanted(cfg.consent)) auditConsent(pages);
  if (wanted(cfg.thirdParty)) auditThirdParties(pages);
  for (const [key, register] of Object.entries(REGISTERS))
    if (wanted(cfg[key])) findings.push(...registerFindings(cfg[key].register, register));
}

conclude({
  command: 'legal',
  cli: 'audit legal',
  summary: (n) => `legal-check: ${n} problems`,
  findings,
  show: showByRule(8),
  notes: [
    'DS7 checks the presence of configured evidence only; it does not determine legal applicability or compliance.',
  ],
});
