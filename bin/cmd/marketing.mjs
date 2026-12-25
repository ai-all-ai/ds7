#!/usr/bin/env node
// Marketing consent evidence: the register docs/MARKETING.md, its machine-readable block and the unsubscribe page. Opt-in.
//   ds7 audit marketing [--json]
// Settings: "compliance.marketing" in ds7.config.json.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../lib/project.mjs';
import { loadConfig } from '../lib/config.mjs';
import { arg } from '../lib/cli.mjs';
import { conclude, showByRule } from '../lib/report.mjs';
import { normalRoute, registerFindings, routesOf } from '../lib/evidence.mjs';

const { off, marketing } = loadConfig().compliance;
const findings = [];
const bad = (rule, detail, where = marketing.register) => findings.push({ where, rule, detail });
const empty = (value) => !value || /^(TBD|PLACEHOLDER)$/i.test(String(value));

function auditCampaign(campaign, name) {
  if (empty(campaign.id)) bad('marketing-campaign-incomplete', `${name} has no id`);
  if (!campaign.channel) bad('marketing-campaign-incomplete', `${name} has no channel`);
  if (campaign.separateConsent !== true)
    bad('marketing-campaign-consent', `${name} does not require separate consent`);
  if (campaign.unsubscribeEnabled !== true)
    bad('marketing-campaign-unsubscribe', `${name} has no unsubscribe mechanism`);
  if (!Number.isInteger(campaign.retentionDays) || campaign.retentionDays < 1)
    bad('marketing-campaign-retention', `${name} has no positive retention period`);
}

// <!-- ds7:marketing { "audience": ..., "campaigns": [...] } -->
function auditMetadata(json) {
  let metadata;
  try {
    metadata = JSON.parse(json);
  } catch {}
  if (!metadata || typeof metadata !== 'object')
    return bad(
      'marketing-register-invalid-json',
      'machine-readable marketing metadata is invalid JSON',
    );
  for (const field of ['audience', 'consentChannel', 'retention'])
    if (empty(metadata[field]))
      bad(
        'marketing-register-incomplete',
        `${field} is missing from machine-readable marketing metadata`,
      );
  if (metadata.separateConsent !== true)
    bad('marketing-separate-consent-not-approved', 'separateConsent is not explicitly approved');
  if (metadata.reviewed !== true)
    bad('marketing-review-not-approved', 'reviewed is not explicitly true');
  if (!Array.isArray(metadata.campaigns) || !metadata.campaigns.length)
    return bad('marketing-campaigns-missing', 'at least one machine-readable campaign is required');
  metadata.campaigns.forEach((campaign, i) => auditCampaign(campaign ?? {}, `campaign ${i + 1}`));
}

if (!off && !marketing.off && marketing.required) {
  findings.push(
    ...registerFindings(marketing.register, {
      rule: 'marketing-register',
      what: 'marketing consent register',
      headings: ['Unsubscribe', 'Separate', 'Retention', 'Consent'],
    }),
  );
  const register = path.resolve(ROOT, marketing.register);
  const block =
    fs.existsSync(register) &&
    fs.readFileSync(register, 'utf8').match(/<!-- ds7:marketing\s+([\s\S]*?)-->/i);
  if (block) auditMetadata(block[1]);

  if (marketing.unsubscribeRoute) {
    const route = normalRoute(marketing.unsubscribeRoute);
    if (!routesOf(path.resolve(arg('out', '.output/public'))).includes(route))
      bad(
        'marketing-unsubscribe-route-missing',
        'configured unsubscribe route is missing from the generated build',
        route,
      );
  }
}

conclude({
  command: 'marketing',
  cli: 'audit marketing',
  summary: (n) => `marketing-check: ${n} problems`,
  findings,
  show: showByRule(8),
  notes: [
    'DS7 checks configured marketing evidence only; it does not determine consent validity or legal compliance.',
  ],
});
