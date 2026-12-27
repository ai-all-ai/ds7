import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, cli, put, read } from './helpers.mjs';

test('audit legal fails for a required route missing from the build', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html lang="en"><head><title>Home</title></head><body><main></main></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({ compliance: { legal: { required: ['/privacy', '/terms'] } } }),
  );
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /legal-page-missing/);
  assert.match(r.out, /\/privacy/);
});

test('audit legal passes when configured routes exist', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html lang="en"><head><title>Home</title></head><body><main></main></body></html>',
  );
  put(
    dir,
    '.output/public/privacy/index.html',
    '<!doctype html><html lang="en"><head><title>Privacy</title></head><body><main></main></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({ compliance: { legal: { required: ['/privacy'] } } }),
  );
  assert.equal(cli(dir, ['audit', 'legal']).status, 0);
});

test('audit licenses requires a register and rejects placeholders', (t) => {
  const dir = bare(t);
  put(dir, 'ds7.config.json', JSON.stringify({ compliance: { licenses: { required: true } } }));
  assert.equal(cli(dir, ['audit', 'licenses']).status, 1);
  assert.match(cli(dir, ['audit', 'licenses']).out, /license-register-missing/);

  put(dir, 'docs/ASSETS.md', '# Asset licences\n\n- photo.jpg: TODO\n');
  const r = cli(dir, ['audit', 'licenses']);
  assert.equal(r.status, 1);
  assert.match(r.out, /license-register-placeholder/);
});

test('audit licenses checks the dependency allow-list', (t) => {
  const dir = bare(t);
  put(
    dir,
    'package-lock.json',
    JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': {},
        'node_modules/allowed': {},
        'node_modules/restricted': {},
      },
    }),
  );
  put(dir, 'node_modules/allowed/package.json', JSON.stringify({ license: 'MIT' }));
  put(dir, 'node_modules/restricted/package.json', JSON.stringify({ license: 'GPL-3.0-only' }));
  put(dir, 'ds7.config.json', JSON.stringify({ compliance: { licenses: { allow: ['MIT'] } } }));
  const r = cli(dir, ['audit', 'licenses']);
  assert.equal(r.status, 1);
  assert.match(r.out, /dependency-license-not-allowed/);
  assert.match(r.out, /GPL-3\.0-only/);
});

test('audit legal checks configured urgency and scarcity phrases', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><main>Offer ends tonight. Only 2 left.</main></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        ethics: {
          urgencyWords: ['offer ends tonight', 'only 2 left'],
          urgencyMode: 'require',
        },
      },
    }),
  );
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /fake-urgency-word/);
});

test('audit legal checks configured generic environmental claim words', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><main>This eco-friendly product is climate neutral.</main></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        ethics: {
          required: false,
          claimWords: ['eco', 'climate neutral'],
          claimMode: 'require',
        },
      },
    }),
  );
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /generic-claim-word/);
  assert.match(r.out, /eco|climate neutral/);
});

test('audit legal reports pre-ticked consent and marketing controls', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><form><input type="checkbox" name="marketing" checked><input type="checkbox" id="analytics" aria-checked="true"></form></body></html>',
  );
  put(dir, 'ds7.config.json', JSON.stringify({ compliance: { consent: { required: true } } }));
  put(dir, 'docs/legal/COOKIE.md', '# Cookie policy\n\nList provider and retention.');
  put(dir, 'docs/legal/WITHDRAWAL.md', '# Withdrawal\n\nWorking withdrawal process.');
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /pre-ticked-consent/);
});

test('audit legal checks consent evidence for third-party scripts and browser storage', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><script src="https://analytics.example/app.js"></script><main>Home</main></body></html>',
  );
  put(dir, 'ds7.config.json', JSON.stringify({ compliance: { consent: { required: true } } }));
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /consent-evidence-missing/);

  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><script src="https://analytics.example/app.js"></script><main>Cookie consent settings</main></body></html>',
  );
  put(dir, 'docs/legal/COOKIE.md', '# Cookie policy\n\nProvider and retention are documented.');
  put(
    dir,
    'docs/legal/WITHDRAWAL.md',
    '# Withdrawal\n\nA consent withdrawal process is documented.',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal requires consent policy and withdrawal evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(dir, 'ds7.config.json', JSON.stringify({ compliance: { consent: { required: true } } }));
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /consent-policy-missing/);
  assert.match(r.out, /consent-withdrawal-missing/);

  put(dir, 'docs/legal/COOKIE.md', '# Cookie policy\n\nList real provider and retention.');
  put(dir, 'docs/legal/WITHDRAWAL.md', '# Withdrawal\n\nA working withdrawal process.');
  assert.equal(cli(dir, ['audit', 'legal']).status, 0);
});

test('audit legal matches third-party hostname exactly and ignores script text for consent evidence', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><head><script>cookie consent</script><script src="https://analytics.example.com/app.js"></script></head><body></body></html>',
  );
  put(dir, 'docs/THIRD-PARTY.md', '# Third parties\n\n- analytics.example.com — analytics\n');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { thirdParty: { required: true, register: 'docs/THIRD-PARTY.md' } },
    }),
  );
  assert.equal(cli(dir, ['audit', 'legal']).status, 0);
});

test('audit legal checks third-party origins against a register', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><head><script src="https://analytics.example/app.js"></script></head><body></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { thirdParty: { required: true, register: 'docs/THIRD-PARTY.md' } },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /third-party-register-missing/);

  put(dir, 'docs/THIRD-PARTY.md', '# Third parties\n\n- analytics.example — analytics\n');
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal checks subscription transparency evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        subscriptions: { required: true, register: 'docs/SUBSCRIPTIONS.md' },
      },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /subscriptions-register-missing/);

  put(
    dir,
    'docs/SUBSCRIPTIONS.md',
    '# Subscription evidence\n\nPrice: 12 EUR monthly\nRenewal: monthly\nCancellation: same channel as sign-up',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal checks data-rights and retention evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { dataRights: { required: true, register: 'docs/DATA-RIGHTS.md' } },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /data-rights-register-missing/);

  put(
    dir,
    'docs/DATA-RIGHTS.md',
    '# Data rights\n\nRequest channel: email\nRetention: 12 months\nExport: JSON archive\nDeletion: verified deletion',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit marketing checks marketing consent evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { marketing: { required: true, register: 'docs/MARKETING.md' } },
    }),
  );
  let r = cli(dir, ['audit', 'marketing']);
  assert.equal(r.status, 1);
  assert.match(r.out, /marketing-register-missing/);

  put(
    dir,
    'docs/MARKETING.md',
    '# Marketing\n\nSeparate consent: unticked\nUnsubscribe: link in every message\nRetention: 24 months',
  );
  r = cli(dir, ['audit', 'marketing']);
  assert.equal(r.status, 0);
});

test('audit marketing validates machine-readable marketing metadata', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'docs/MARKETING.md',
    `# Marketing

<!-- ds7:marketing
{"audience":"TBD","consentChannel":"TBD","separateConsent":false,"unsubscribeRoute":null,"retention":"TBD","reviewed":false}
-->

Separate consent: unticked
Unsubscribe: link
Retention: TBD`,
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { marketing: { required: true, register: 'docs/MARKETING.md' } },
    }),
  );
  const invalid = cli(dir, ['audit', 'marketing']);
  assert.equal(invalid.status, 1);
  assert.match(invalid.out, /marketing-register-placeholder/);
  assert.match(invalid.out, /marketing-separate-consent-not-approved/);

  put(
    dir,
    'docs/MARKETING.md',
    `# Marketing

<!-- ds7:marketing
{"audience":"Customers","consentChannel":"Unticked checkbox","separateConsent":true,"unsubscribeRoute":"/unsubscribe","retention":"24 months","reviewed":true,"campaigns":[{"id":"newsletter","channel":"email","separateConsent":true,"unsubscribeEnabled":true,"retentionDays":730}]}
-->

Separate consent: approved
Unsubscribe: link
Retention: 24 months`,
  );
  assert.equal(cli(dir, ['audit', 'marketing']).status, 0);
});

test('audit marketing validates register and unsubscribe route', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'docs/MARKETING.md',
    `# Marketing

<!-- ds7:marketing
{"audience":"Customers","consentChannel":"Unticked checkbox","separateConsent":true,"unsubscribeRoute":"/unsubscribe","retention":"24 months","reviewed":true,"campaigns":[{"id":"newsletter","channel":"email","separateConsent":true,"unsubscribeEnabled":true,"retentionDays":730}]}
-->

Separate consent: approved
Unsubscribe: link
Retention: 24 months`,
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        marketing: {
          required: true,
          register: 'docs/MARKETING.md',
          unsubscribeRoute: '/unsubscribe',
        },
      },
    }),
  );
  let r = cli(dir, ['audit', 'marketing']);
  assert.equal(r.status, 1);
  assert.match(r.out, /marketing-unsubscribe-route-missing/);

  put(
    dir,
    '.output/public/unsubscribe/index.html',
    '<!doctype html><html><body>Unsubscribe</body></html>',
  );
  r = cli(dir, ['audit', 'marketing']);
  assert.equal(r.status, 0);
});

test('audit marketing checks configured marketing unsubscribe route', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'docs/MARKETING.md',
    '# Marketing\n\nSeparate consent: unticked\nUnsubscribe: link in every message\nRetention: 24 months',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        marketing: {
          required: true,
          register: 'docs/MARKETING.md',
          unsubscribeRoute: '/unsubscribe',
        },
      },
    }),
  );
  let r = cli(dir, ['audit', 'marketing']);
  assert.equal(r.status, 1);
  assert.match(r.out, /marketing-unsubscribe-route-missing/);

  put(
    dir,
    '.output/public/unsubscribe/index.html',
    '<!doctype html><html><body>Unsubscribe</body></html>',
  );
  r = cli(dir, ['audit', 'marketing']);
  assert.equal(r.status, 0);
});

test('audit legal checks ethical design and claims evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { ethics: { required: true, register: 'docs/ETHICS.md' } },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /ethics-register-missing/);

  put(
    dir,
    'docs/ETHICS.md',
    '# Ethics\n\nUrgency and scarcity: reviewed\nReviews and rankings: sourced\nPrices and subscriptions: disclosed\nEnvironmental claims: verified',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal checks AI-generated content evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { aiContent: { required: true, register: 'docs/AI-CONTENT.md' } },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /ai-content-register-missing/);

  put(
    dir,
    'docs/AI-CONTENT.md',
    '# AI content\n\nVisible AI disclosure: labelled\nC2PA provenance: retained\nPublic-interest text and chatbot disclosures: reviewed',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal checks security and incident evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        security: { required: true, register: 'docs/SECURITY-EVIDENCE.md' },
      },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /security-evidence-missing/);

  put(
    dir,
    'docs/SECURITY-EVIDENCE.md',
    '# Security evidence\n\nOWASP ASVS: reviewed\nThird-party requests: reviewed\nIncident response: documented\n404 and 500 pages: tested',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal checks children and minors evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { children: { required: true, register: 'docs/CHILDREN.md' } },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /children-register-missing/);

  put(
    dir,
    'docs/CHILDREN.md',
    '# Children\n\nTarget audience: not directed\nGuardian consent: not applicable\nData minimization: enforced\nMarketing restrictions: no child targeting',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal checks cross-border and platform duties evidence', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        crossBorder: { required: true, register: 'docs/CROSS-BORDER.md' },
      },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /cross-border-register-missing/);

  put(
    dir,
    'docs/CROSS-BORDER.md',
    '# Cross-border\n\nJurisdictions: EU and Spain\nTransfer basis: SCC and necessity review\nDSA scope: not an online platform\nDigital Fairness review: not applicable',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit legal checks the compliance closure checklist', (t) => {
  const dir = bare(t);
  put(dir, '.output/public/index.html', '<!doctype html><html><body></body></html>');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        closure: { required: true, register: 'docs/COMPLIANCE-CLOSURE.md' },
      },
    }),
  );
  let r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /compliance-closure-missing/);

  put(
    dir,
    'docs/COMPLIANCE-CLOSURE.md',
    '# Closure\n\nLegal pages: reviewed\nPrivacy: reviewed\nAccessibility: reviewed',
  );
  r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 0);
});

test('audit licenses reads SPDX expressions', (t) => {
  const dir = bare(t);
  put(
    dir,
    'package-lock.json',
    JSON.stringify({
      packages: {
        'node_modules/dual': { license: '(MIT OR GPL-3.0-only)' },
        'node_modules/both': { license: 'MIT AND GPL-3.0-only' },
      },
    }),
  );
  put(dir, 'ds7.config.json', JSON.stringify({ compliance: { licenses: { allow: ['MIT'] } } }));
  const r = cli(dir, ['audit', 'licenses']);
  assert.equal(r.status, 1);
  assert.match(r.out, /node_modules\/both/);
  assert.doesNotMatch(r.out, /node_modules\/dual/);
});

test('audit legal uses Unicode word boundaries and ignores script/style text', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><head><script>const eco = "акция";</script><style>.eco { color: red }</style></head><body><main>récord экологичный</main></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        ethics: {
          required: false,
          claimWords: ['eco', 'акция'],
          claimMode: 'require',
        },
      },
    }),
  );
  assert.equal(cli(dir, ['audit', 'legal']).status, 0);

  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><main>Скидка: акция сегодня</main></body></html>',
  );
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /generic-claim-word/);
});

test('audit legal ignores data-checked="false" and requires exact third-party hostnames', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><head><script src="https://my-analytics.example.com/a.js"></script></head><body><p>Cookie settings</p><input type="checkbox" name="marketing" data-checked="false" aria-checked="false"></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: {
        consent: { required: true },
        thirdParty: { required: true, register: 'docs/THIRD-PARTY.md' },
      },
    }),
  );
  put(dir, 'docs/legal/COOKIE.md', '# Cookie policy\n\nProvider and retention.');
  put(dir, 'docs/legal/WITHDRAWAL.md', '# Withdrawal\n\nWorking withdrawal process.');
  put(dir, 'docs/THIRD-PARTY.md', '# Third parties\n\n- https://analytics.example\n');
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.doesNotMatch(r.out, /pre-ticked-consent/);
  assert.match(r.out, /third-party-unregistered/);
});

test('audit licenses verifyFiles reports unlisted assets in public/', (t) => {
  const dir = bare(t);
  put(dir, 'public/images/hero.webp', 'img');
  put(dir, 'public/images/logo.svg', '<svg/>');
  put(dir, 'docs/ASSETS.md', '# Asset licences\n\n- public/images/logo.svg: MIT\n');
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({ compliance: { licenses: { required: true, verifyFiles: true } } }),
  );
  const r = cli(dir, ['audit', 'licenses']);
  assert.equal(r.status, 1);
  assert.match(r.out, /license-asset-missing/);
  assert.match(r.out, /hero\.webp/);
  assert.doesNotMatch(r.out, /logo\.svg/);
});

test('audit legal footerLinks checks required legal links inside footer', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><main><a href="/privacy">Privacy</a></main><footer></footer></body></html>',
  );
  put(
    dir,
    '.output/public/privacy/index.html',
    '<!doctype html><html><body><footer><a href="/privacy">Privacy</a></footer></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({ compliance: { legal: { required: ['/privacy'], footerLinks: true } } }),
  );
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /legal-footer-link-missing/);
});

test('audit legal companyFields checks configured company details appear in the build', (t) => {
  const dir = bare(t);
  put(
    dir,
    '.output/public/index.html',
    '<!doctype html><html><body><footer>Example SL · info@example.com</footer></body></html>',
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      compliance: { legal: { companyFields: ['Example SL', 'B12345678'] } },
    }),
  );
  const r = cli(dir, ['audit', 'legal']);
  assert.equal(r.status, 1);
  assert.match(r.out, /legal-company-field-missing/);
  assert.match(r.out, /B12345678/);
  assert.doesNotMatch(r.out, /Example SL/);
});
