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
const advice = [];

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
  subscriptions: {
    rule: 'subscriptions-register',
    what: 'subscription transparency register',
    headings: ['Price', 'Renewal', 'Cancellation'],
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

const visibleText = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();

const isPreTicked = (tag) => {
  const consentName = /\b(?:consent|cookie|marketing|newsletter|analytics|tracking)\b/i.test(tag);
  if (!consentName) return false;
  if (/\baria-checked\s*=\s*["']true["']/i.test(tag)) return true;
  if (!/^<input\b/i.test(tag)) return false;
  const isChoice = /\btype\s*=\s*["']?(?:checkbox|radio)["']?(?=[\s/>])/i.test(tag);
  return isChoice && /(?:^|\s)checked(?:\s*=\s*(?:["'][^"']*["']|[^\s/>]+))?(?=[\s/>])/i.test(tag);
};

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
    const preTickedConsent = [...html.matchAll(/<(?:input|button)\b[^>]*>/gi)].some((match) =>
      isPreTicked(match[0]),
    );
    if (preTickedConsent)
      findings.push({
        where: '/',
        rule: 'pre-ticked-consent',
        detail: `${route} contains a checked consent, marketing or tracking control`,
      });
    const thirdParty = [
      ...html.matchAll(/<(?:script|iframe)\b[^>]*(?:src|srcdoc)=["']([^"']+)["']/gi),
    ].some((match) => isRemote(match[1]));
    const browserStorage = /document\.cookie|localStorage|sessionStorage/i.test(html);
    const visible = visibleText(html);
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
  for (const origin of origins) {
    let host = origin.replace(/^https?:\/\//, '');
    try {
      const parsed = new URL(origin);
      host = (parsed.port ? parsed.host : parsed.hostname).toLowerCase();
    } catch {
      // keep fallback host
    }
    const escaped = host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hostRe = new RegExp(`(^|[^a-z0-9.-])${escaped}([^a-z0-9.:-]|$)`, 'i');
    if (!hostRe.test(text))
      findings.push({
        where: '/',
        rule: 'third-party-unregistered',
        detail: `${origin} is loaded by the build but is missing from the third-party register`,
      });
  }
}

function auditConfiguredWords(pages, { words, mode, rule, label }) {
  if (!words.length || cfg.ethics.off || mode === 'off') return;
  const patterns = words
    .map((word) => String(word).trim())
    .filter(Boolean)
    .map((word) => ({
      word,
      re: new RegExp(
        `(?<![\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`,
        'iu',
      ),
    }));
  for (const { route, html } of pages) {
    const visible = visibleText(html);
    for (const { word, re } of patterns)
      if (re.test(visible)) {
        const detail = `${route} contains configured ${label} "${word}"`;
        if (mode === 'require') findings.push({ where: route, rule, detail });
        else advice.push(detail);
      }
  }
}

function auditEthicsClaims(pages) {
  auditConfiguredWords(pages, {
    words: cfg.ethics.claimWords,
    mode: cfg.ethics.claimMode,
    rule: 'generic-claim-word',
    label: 'generic claim word',
  });
}

function auditUrgencyWords(pages) {
  auditConfiguredWords(pages, {
    words: cfg.ethics.urgencyWords,
    mode: cfg.ethics.urgencyMode,
    rule: 'fake-urgency-word',
    label: 'urgency or scarcity phrase',
  });
}

function auditFooterLinks(pages) {
  const required = cfg.legal.required.map(normalRoute);
  if (!required.length) return;
  for (const { route, html } of pages) {
    const footers = [...html.matchAll(/<footer\b[^>]*>([\s\S]*?)<\/footer>/gi)].map((m) => m[1]);
    const footerHtml = footers.join(' ');
    for (const target of required) {
      const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const linkRe = new RegExp(`href\\s*=\\s*["']${escaped}/?(?:[?#][^"']*)?["']`, 'i');
      if (!linkRe.test(footerHtml))
        findings.push({
          where: route,
          rule: 'legal-footer-link-missing',
          detail: `${target} is not linked from the page footer`,
        });
    }
  }
}

function auditCompanyFields(pages) {
  const fields = cfg.legal.companyFields.map((s) => String(s).trim()).filter(Boolean);
  if (!fields.length || !pages.length) return;
  const combined = pages.map(({ html }) => visibleText(html)).join(' ');
  for (const field of fields) {
    if (!combined.includes(field.toLowerCase()))
      findings.push({
        where: '/',
        rule: 'legal-company-field-missing',
        detail: `configured company detail "${field}" is absent from the built pages`,
      });
  }
}

const wanted = (part) => part.required && !part.off;

if (!cfg.off && !cfg.legal.off) {
  const out = buildDir();
  auditPages(out);
  const pages =
    cfg.legal.footerLinks ||
    cfg.legal.companyFields.length ||
    wanted(cfg.consent) ||
    wanted(cfg.thirdParty) ||
    cfg.ethics.claimWords.length ||
    cfg.ethics.urgencyWords.length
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
  if (cfg.legal.footerLinks) auditFooterLinks(pages);
  auditCompanyFields(pages);
  if (wanted(cfg.consent)) auditConsent(pages);
  if (wanted(cfg.thirdParty)) auditThirdParties(pages);
  auditEthicsClaims(pages);
  auditUrgencyWords(pages);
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
    ...advice,
  ],
});
