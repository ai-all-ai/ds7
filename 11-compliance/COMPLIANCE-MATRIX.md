# Legal, privacy, ethics, accessibility and licensing: audit matrix

> Requirement register. Stage 1 (audit) and Stage 2 (rules in the documentation) are done; the rules themselves are in `COMPLIANCE-RULES.md` in this folder and in the canonical documents it names. Section "Stage 2 status" below is the current state; sections 3 to 5 keep the stage 1 baseline. Stage 3 is in progress: opt-in evidence audits are implemented, the consent banner is `UiConsent` of `@ai.all/ui` (1.3.0 and later), and a full legal determination stays with the owner.
>
> **Not legal advice.** Automated checks prove only what a script can see in the build or a browser session. They never prove legal compliance. Legal texts, the lawful basis of each processing and the final review belong to the site owner and their legal adviser.

## New project closure checklist (proposal)

> **Not legal advice.** What applies depends on the jurisdiction, the business model and the data processed. Use this list to prepare questions for the site owner's lawyer, who decides what each project needs and approves its texts. An automated check, now or planned, never proves legal compliance.
>
> **Status: closure checklist.** The rules behind each row are in `COMPLIANCE-RULES.md` (approved as documentation on 2026-12-09). `ds7 audit legal`, `ds7 audit licenses` and `ds7 audit marketing` implement opt-in evidence checks; `UiConsent` ships with `@ai.all/ui` 1.3.0 and later; `ds7 console --consent` implements opt-in browser evidence for banner, choices and withdrawal storage. No automated check proves legal compliance.

How to use it: before a new site goes live, go through every row. Close it, or record in the project's `docs/DECISIONS.md` why it does not apply. **REQUIRED** rows apply to every new public site within their condition; **CONDITIONAL** rows apply only when their condition is true; **RECOMMENDED** rows are good practice. Legal bases are those checked in section 2 and the matrix; a basis marked *to verify* was not checked for every country. The last column links the matrix rows with the detail.

| ID | Item | Level | Applies when | Legal basis | Evidence in the project | Checked by | Matrix |
| --- | --- | --- | --- | --- | --- | --- | --- |
| NPC-01 | Privacy policy | REQUIRED | Any site with a form, analytics, server logs or embeds, which is nearly every site | GDPR arts. 12–14 | A privacy page per locale, linked from the footer of every public page | Manual; `ds7 audit legal` checks that the page exists (opt-in) | LEG-001 |
| NPC-02 | Company details (imprint) | REQUIRED | Commercial sites; binding for providers established in Spain | Spain: LSSI-CE art. 10; EU: CRD art. 6 | Legal name, address, tax ID and contact on a legal page or in the footer of every locale | Manual; `ds7 audit legal` checks that the page exists (opt-in) | LEG-004 |
| NPC-03 | Cookie policy | REQUIRED | The site sets any non-essential cookie or storage (analytics, embeds, ads); a site with none records that fact | ePrivacy Directive art. 5(3); Spain: LSSI-CE art. 22 and AEPD guide | A cookie page listing every key, its purpose, provider and duration | Manual; planned browser check against a storage register | PRV-001 |
| NPC-04 | Cookie banner | REQUIRED | Same as NPC-03 | AEPD guide; EDPB guidelines 03/2022 | First layer offers accept and reject with the same size and style; no pre-ticked category | Manual, with `UiConsent` as the component; `ds7 console --consent` checks configured controls (opt-in) | PRV-002 |
| NPC-05 | Consent records | REQUIRED | Same as NPC-03 | GDPR arts. 4(11) and 7; EDPB guidelines 05/2020 | Stored category, policy version, time and locale; non-essential scripts load only after consent | Manual; `ds7 console --consent` checks reject-side third-party script requests (opt-in) | PRV-003 |
| NPC-06 | Consent withdrawal | REQUIRED | Same as NPC-03 | GDPR art. 7(3) | A cookie settings link on every page; withdrawing stops the scripts | Manual; `ds7 console --consent` checks configured withdrawal storage (opt-in) | PRV-008 |
| NPC-07 | Third-party register | REQUIRED | The site loads anything from another origin (fonts, maps, video, analytics, SDKs) | GDPR arts. 28 and 44; ePrivacy Directive art. 5(3) | A list of every external origin with its purpose, processor terms and data transfer basis | Manual; `ds7 audit legal` compares the origins in the pages with the register (opt-in) | PRV-005 |
| NPC-08 | Terms and conditions | CONDITIONAL | E-commerce, bookings or user accounts | Spain: LSSI-CE art. 10; EU: CRD arts. 6 and 8 | A terms page per locale, linked from the footer and the checkout | Manual; `ds7 audit legal` checks that the page exists (opt-in) | LEG-002 |
| NPC-09 | Refund and withdrawal, with a withdrawal function | CONDITIONAL | Consumer (B2C) contracts concluded online | CRD arts. 9–16; art. 11a withdrawal function since 19 June 2026 | Refund and withdrawal page; a withdrawal function in two steps with an acknowledgement (`UiWithdrawal` in `@ai.all/ui` 1.6.0+) | Manual; planned browser flow test | LEG-003 |
| NPC-10 | Data subject rights: deletion and export | CONDITIONAL | The site or app stores personal data or user accounts | GDPR arts. 15, 17 and 20 | A request channel named in the privacy policy; the process and an export format documented (`UiDataRequest` in `@ai.all/ui` 1.6.0+) | Manual | PRV-007, PRV-009 |
| NPC-11 | Retention periods | CONDITIONAL | Any stored personal data (forms, orders, accounts, logs) | GDPR arts. 5(1)(e) and 13(2)(a) | A retention period per data category, stated in the privacy policy | Manual | PRV-010 |
| NPC-12 | E-mail unsubscribe and separate marketing consent | CONDITIONAL | Newsletters or marketing e-mail | Spain: LSSI-CE arts. 21–22; GDPR arts. 7 and 21 | Unticked marketing checkbox separate from other consent; an unsubscribe link in every message (`UiUnsubscribe` in `@ai.all/ui` 1.6.0+) | Manual | COM-001, COM-002 |
| NPC-13 | Licences of fonts, images, media and dependencies | CONDITIONAL | The site uses any font, image, video, audio, icon or code it did not create | Copyright law; Directive 2001/29 art. 7; SPDX licence IDs | A licence register with source and licence for each asset; dependency licences on an allow-list | Manual; `ds7 audit licenses` (opt-in) | LIC-001 to LIC-004 |
| NPC-14 | AI-generated content labelling and rights metadata | CONDITIONAL | AI-generated or AI-altered images, video or audio, or AI text on matters of public interest | AI Act art. 50 (deployer duties since 2 August 2026); Directive 2001/29 art. 7 | A visible label next to the content (`UiAiLabel` in `@ai.all/ui` 1.6.0+); `<image>.rights.json` sidecars in UI gallery; C2PA and rights metadata kept in the files | Manual; `ds7 images strip` keeps C2PA and rights fields by default (`--strip-rights` removes them) | EXT-005, LIC-002 |
| NPC-15 | Accessibility statement | CONDITIONAL | Services in scope of the European Accessibility Act, such as B2C e-commerce; micro-enterprises providing services are exempt | EAA (Directive 2019/882) Annex V; Spain: Ley 11/2023 | An accessibility page with the conformance status and a feedback channel | Manual | EXT-007 |
| NPC-16 | Accessibility baseline | RECOMMENDED; REQUIRED in EAA scope | All sites | WCAG 2.2 level AA; EAA where in scope | No axe violations at 390, 820 and 1440 px; keyboard, focus and alt text reviewed | Now: `ds7 audit a11y`, `ds7 lab --axe`, plus a manual review | A11Y-001 to A11Y-009 |
| NPC-17 | Legal texts in the consumer's language | RECOMMENDED | Sites selling to consumers in several countries or languages | Consumer information duties in the consumer's language (*to verify* per country) | Every legal page exists in every locale | Now: locale parity in `ds7 check --strict` | EXT-008 |

## Stage 2 status (2026-12-09)

The owner approved describing the rules in the documentation, in English, in the canonical documents. No code, configuration key or template changed.

**Where each area is described now**

| Area | IDs | Canonical place |
| --- | --- | --- |
| Compliance profile, legal pages, company details, privacy policy, terms, withdrawal function, accessibility statement | LEG-001 to LEG-004, EXT-007, EXT-008 | `COMPLIANCE-RULES.md` sections 0 and 1 |
| Storage register, banner, script gating, consent records, withdrawal, consent-flow test | PRV-001 to PRV-003, PRV-008 | `COMPLIANCE-RULES.md` section 2; summary in `ALL.md` section 6 |
| Third-party register, SRI, field register, privacy by default | PRV-004, PRV-005, EXT-001, EXT-003 | `COMPLIANCE-RULES.md` section 3; `09-security-errors/SECURITY-AND-ERRORS.md` section 1 |
| Requests, deletion, export, retention table | PRV-007, PRV-009, PRV-010, EXT-010 | `COMPLIANCE-RULES.md` section 4 |
| Children | PRV-006 | `COMPLIANCE-RULES.md` section 5 |
| Marketing consent, unsubscribe | COM-001, COM-002 | `COMPLIANCE-RULES.md` section 6 |
| Choices, prices, reviews, urgency, subscriptions, claims | ETH-001 to ETH-006, EXT-011 | `COMPLIANCE-RULES.md` section 7; summary in `ALL.md` section 8.1 |
| AI content labelling and metadata | EXT-005 | `COMPLIANCE-RULES.md` section 8; `03-performance-web-vitals/ASSETS-PIPELINE.md` section 5 |
| Accessibility, manual and automatic | A11Y-001 to A11Y-009, EXT-009, EXT-012 | `04-seo-ai-optimization/SEO-CHECKLIST.md` section 4; summary in `ALL.md` section 8; `07-testing/VALIDATORS-AND-GUARDS.md` section 4 points there |
| Dependency licences, SBOM | LIC-004, EXT-004 | `10-operations/DEPENDENCIES-AND-CHANGES.md` section 1 (the only allow-list) |
| Font, image and media licences, rights metadata | LIC-001 to LIC-003 | `03-performance-web-vitals/ASSETS-PIPELINE.md` section 5; `FONTS-ZERO-CLS.md` section 3; `ALL.md` section 5 |
| Security review depth | EXT-002 | `09-security-errors/SECURITY-AND-ERRORS.md` section 1 (OWASP ASVS 5.0 level 1) |
| Agent behaviour | EXT-006 | `ALL.md` sections 0.1 and 8.1; agent tasks 7 to 9 in `07-testing/TESTING-STRATEGY.md` section 9 |

**Coverage after stage 2.** Same eight dimensions as section 3. A requirement that was missing now has a standard and a rule (S = 1, R = 1) and documentation without an example project (D = ½), usable by hand (U = ½): 38 %. Checks, tests and CI did not change.

| Direction | Stage 1 | Stage 2 | PARTIAL | DOCUMENTED | MISSING |
| --- | --- | --- | --- | --- | --- |
| LEG legal pages | 5 % | **38 %** | 0 | 4 | 0 |
| PRV privacy and consent | 13 % | **43 %** | 1 | 9 | 0 |
| ETH ethical design | 12 % | **39 %** | 1 | 5 | 0 |
| A11Y accessibility | 84 % | **85 %** | 9 | 0 | 0 |
| COM communications | 0 % | **38 %** | 0 | 2 | 0 |
| LIC licensing | 11 % | **41 %** | 0 | 4 | 0 |
| **All 35** | 29 % | **52 %** | 11 | 24 | 0 |

PRV-005 rises to 88 % (rule, register and check instructions on top of the existing `third-party` rule), A11Y-009 to 75 % (targets and reflow are now a rule in `ALL.md` section 8), LIC-004 to 50 % (an SBOM procedure with npm's own `npm sbom`). No requirement is IMPLEMENTED: that needs stage 3.

**Duplications from section 5.4:** 1 (WCAG versions), 2 (overflow claim), 4 (licence allow-list) and 5 (consent in six files) are resolved by pointers. 3 (axe gate not in CI) is documented as an optional CI job. 6 (two a11y checkers) and 7 (image metadata in two packages) need code. 8 (`images strip` and rights metadata): resolved in 2.19.0, `strip` keeps C2PA and the IPTC and XMP rights fields.

**Added since (DS7 2.19.0–2.22.2, `@ai.all/ui` 1.3.0–1.6.2, `@ai.all/aiall` 1.5.0–1.7.1):** the `compliance` block (`CONFIG.md`), `ds7 audit legal` (including pre-ticked controls, configurable `claimWords`/`urgencyWords`, subscription transparency register, opt-in `footerLinks`), `ds7 audit licenses` (including opt-in `verifyFiles`), `ds7 audit marketing`, `ds7 audit seo` (`AggregateRating` source check), `ds7 audit a11y` (`aria-invalid` description check), `ds7 lab --axe` (reflow, hidden keyboard-focus and live-region form-error checks), `ds7 console --consent` (with `settings` opener and unified `data-consent` defaults), legal page and register templates (`templates/legal/`, `docs/ASSETS.md`), `ds7 images strip` rights preservation, `@ai.all/ui` components (`UiConsent` with withdrawal, `UiWithdrawal`, `UiUnsubscribe`, `UiAiLabel`, `UiAgeGate`, `UiDataRequest`, `UiPriceBox` renewal/cancellation evidence), `<image>.rights.json` sidecar viewing and lifecycle in the UI source gallery, and the AI.ALL review/security checklists (`templates/review.md`, `templates/security.md`).

**Still open (stage 3 or owner decisions):**

- Automated runtime verification for full keyboard traversal order, screen-reader announcement wording and complete multi-step withdrawal/deletion backend flows remains owner/project evidence.
- Jurisdictions outside the EU and Spain, platform duties under the DSA, and EN 301 549 clauses beyond the web content of WCAG.

## 1. Scope and what was read (archived Stage 1 baseline, 2026-12-09)

> Sections 1–5 preserve the original Stage 1 audit snapshot before DS7 2.19.0–2.22.0 and `@ai.all/ui` 1.3.0–1.6.0. For the current implemented state, see [New project closure checklist](#new-project-closure-checklist-proposal), [Stage 2 status](#stage-2-status-2026-12-09) and `COMPLIANCE-RULES.md` section 9.

| Package | Version read | Repository | Notes |
| --- | --- | --- | --- |
| `@ai.all/ds7` | 2.13.0 with the 2.14.0 changes | `ai-all-ai/ds7` | Standards, CLI (`bin/`), templates, agent skills, CI |
| `@ai.all/ds` | 0.2.0-beta.0 | `ai-all-ai/ds` | Static build optimiser |
| `@ai.all/ui` | 1.1.0 | `ai-all-ai/ui` | Vue components, tokens, dev tools, media gallery |
| `@ai.all/aiall` | 1.3.0 | `ai-all-ai/aiall` | Agent rules and their delivery |

Read for every requirement: all documents in `01-…` to `10-…`, `ALL.md`, `SPEC.md`, `CONFIG.md`, `ROADMAP.md`, `SECURITY.md`, `bin/cmd/*.mjs`, `bin/lib/*.mjs`, `templates/` (workflows, server configs, skills, `BRAND.md`), `test/*.test.mjs`, `.github/workflows/*`, `examples/static-html/`; the same full-text search over `ds`, `ui` and `aiall`. A requirement counts as present only where a file, rule, function or test is named below. A mention in a README does not count.

### 1.1 Actual split of responsibility (checked, differs from the brief)

| Package | Brief says | What the code does today | Evidence |
| --- | --- | --- | --- |
| DS7 | standards and criteria | standards **and all validation**: `ds7 audit` (html, seo, a11y, perf), `console`, `lab --axe`, `psi`, `check`, `images` | `bin/ds7.js` (`cmdAudit`), `bin/cmd/*.mjs`; `ROADMAP.md`: "DS7 continues to own standards checks and validation; those responsibilities do not transfer to UI or DS" |
| DS | checks, generation, compilation, reports | static build optimisation only (minify, critical CSS, compression, size reports); no compliance or accessibility check | `ds/src/*.mjs`; no hit for privacy, cookie, consent, licence checks, WCAG |
| UI | media, metadata, licences, accessibility of resources | Vue components with ARIA, a dev-only a11y/SEO overlay (`UiDevTools`, `Alt+A`), media gallery; no licence metadata | `ui/components/ui/*.vue`, `ui/components/ui/UiDevTools.vue:11` |
| AI.ALL | agent instructions and control | generic agent rules (git, security, review); nothing on privacy, a11y, ethics | `aiall/templates/security.md:4` (no data to third parties without permission) |

**Consequence:** moving checks into DS would split one working check framework (`bin/lib/report.mjs`, baselines, `--json`, CI template) across two packages. Owner's decision (2026-12-09): new checks extend the existing DS7 commands; DS keeps build work.

## 2. Legal basis: what binds, what is a standard, what is advice

Checked against official or primary sources on 2026-12-09. "Binding" means law where it applies; every row depends on territory, product and business model.

| Source | Kind | Current state (verified) | Applies to a DS7 site when |
| --- | --- | --- | --- |
| GDPR (EU 2016/679) | binding law | in force; Digital Omnibus amendments are **not adopted**: Council mandate 21 Oct 2026, Parliament position expected 2027, no trilogue | it processes personal data of people in the EU (forms, leads, analytics, logs) |
| ePrivacy Directive 2002/58, art. 5(3) | binding (via national law) | in force; the ePrivacy Regulation was withdrawn; the Council's Omnibus mandate keeps cookies in ePrivacy and rewrites 5(3), not law yet | it stores or reads anything on the device that is not strictly necessary |
| LOPDGDD (LO 3/2018) | binding, Spain | art. 7: own consent from 14. A bill on minors in digital environments raising it to 16 is in the Congreso (amendments in committee June 2026); **publication in the BOE not confirmed** | Spanish controller or users |
| LSSI-CE (Ley 34/2002) | binding, Spain | art. 10 provider information, arts. 21–22 commercial e-mail and cookies | an information-society service established in Spain |
| Consumer Rights Directive 2011/83, as amended by 2019/2161 and 2023/2673 | binding | **art. 11a withdrawal function** ("withdraw from contract here" + "confirm withdrawal", acknowledgement on a durable medium) applies since **19 Jun 2026** | B2C distance contracts through the site |
| Unfair Commercial Practices Directive 2005/29 (+ 2019/2161) | binding | fake reviews and undisclosed paid rankings are blacklisted (Annex I) | B2C commercial communication |
| Empowering Consumers Directive 2024/825 | binding | applies since **27 Sep 2026**: generic environmental claims, uncertified labels and offset-based neutrality claims banned. Spain had **not notified transposition** as of Oct 2026 | B2C environmental claims (directly relevant to solar and EV examples in `06-business-conversion/`) |
| European Accessibility Act 2019/882 / Spain Ley 11/2023 | binding | applies since 28 Jun 2025; e-commerce and some services in scope; micro-enterprises providing services are exempt | B2C e-commerce, banking, transport, e-books, etc. Not every brochure site |
| EN 301 549 V4.1.1 | harmonised-standard candidate | published by ETSI 2 Sep 2026, built on WCAG 2.2; **not yet cited in the OJEU for the EAA** (target 22 Jan 2027). Cited only under the Web Accessibility Directive (public sector) | presumption of conformity only after citation |
| WCAG 2.2 AA, WAI-ARIA 1.2 | industry standards (made binding through EN 301 549 where cited) | W3C Recommendations; DS7 targets WCAG 2.2 AA | always as DS7's target |
| Digital Services Act 2022/2065 | binding | art. 25 (dark patterns) binds **online platforms** only | rarely: marketplaces, user content hosting |
| AI Act 2024/1689, art. 50 | binding | deployer disclosure of deepfakes and AI text on public-interest matters applies since **2 Aug 2026**; provider machine-readable marking deferred to 2 Dec 2026 only for systems marketed before 2 Aug 2026 | a site that publishes AI-generated images, video or such text, or runs a chatbot |
| Digital Fairness Act | **proposal, not law** | announced for Q4 2026; adoption by the Commission **not confirmed**; not expected in force before 2028 | watch only (P3) |
| AEPD cookie guide (Jul 2023, enforced from 11 Jan 2024) | regulator guidance | accept and reject at the same level, EDPB 03/2022 deceptive-design criteria | Spanish sites; treat as the enforcement reading of LSSI art. 22 |
| EDPB Guidelines 03/2022 (deceptive design), 2/2023 (scope of art. 5(3)), 05/2020 (consent) | regulator guidance | adopted | EU sites |
| OWASP ASVS 5.0, OWASP Top 10 Privacy Risks | industry standards | ASVS 5.0 released 2025 | security and privacy verification level, voluntary |
| SPDX 3.0 / SPDX licence list | industry standard | current | licence identifiers and SBOM |

Could not confirm: the exact Spanish BOE status of the minors bill; whether the Commission adopted the Digital Fairness Act on 11 Nov 2026; Spanish transposition of 2024/825 after Oct 2026. Re-check before stage 3.

## 3. Method and coverage

Each requirement is scored on eight dimensions from the brief: **S** standard, **R** formal rule (MUST, config key), **I** implementation, **V** automated check, **T** tests, **C** CI, **D** docs and examples, **U** usable by end projects. Each is 1 (present), ½ (partial) or 0. Coverage = sum / 8. **IMPLEMENTED** needs all eight at 1; manual-only parts (meaning of an alt text, legal wording) never count as automated.

| Direction | Requirements | Coverage | IMPLEMENTED | PARTIAL | DOCUMENTED | MISSING |
| --- | --- | --- | --- | --- | --- | --- |
| LEG legal pages | 4 | **5 %** | 0 | 0 | 1 | 3 |
| PRV privacy and consent | 10 | **13 %** | 0 | 1 | 4 | 5 |
| ETH ethical design | 6 | **12 %** | 0 | 1 | 2 | 3 |
| A11Y accessibility | 9 | **84 %** | 0 | 9 | 0 | 0 |
| COM communications | 2 | **0 %** | 0 | 0 | 0 | 2 |
| LIC licensing | 4 | **11 %** | 0 | 0 | 1 | 3 |
| **All 35** | 35 | **29 %** | 0 | 11 | 8 | 16 |

Accessibility is the only direction with real checks. Legal, privacy, ethics, communications and licensing are close to absent: a few sentences written for performance or SEO reasons, no rules, no checks.

## 4. The matrix

Columns S…U are the scores above, in the order S R I V T C D U. "CI" means: DS7's own CI runs the unit tests (`.github/workflows/ci.yml`), and end projects get `npm run audit` through `templates/workflows/ds7.yml`. Packages: DS7, DS, UI, AI.ALL, APP (the end project).

### 4.1 Legal

| ID | Requirement | Standard | Applicability | Spec | Impl | Valid. | Tests | CI | Evidence | Package | Status | Prio | Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LEG-001 | Privacy policy | GDPR arts. 12–14 (binding) | any site with a form, analytics, logs or embeds | 0 | 0 | 0 | 0 | 0 | no hit for privacy, GDPR, RGPD in any package | DS7 spec; DS7 check; APP text | MISSING | P0 | Rule: page exists per locale, linked from every page footer, names controller, purposes, bases, recipients, transfers, retention, rights, DPO/contact. Check: page and link present (`ds7 audit legal`). Text: APP |
| LEG-002 | Terms and conditions | LSSI art. 10, CRD arts. 6 and 8 (binding for B2C online sales); otherwise recommended | e-commerce, bookings, accounts | 0 | 0 | 0 | 0 | 0 | no hit | DS7; APP | MISSING | P1 (P0 for e-commerce) | Config flag `compliance.ecommerce`; rule and page check as LEG-001 |
| LEG-003 | Refund, withdrawal, cancellation | CRD arts. 9–16, **art. 11a withdrawal function since 19 Jun 2026** | B2C distance contracts | 0 | 0 | 0 | 0 | 0 | no hit for refund, withdrawal, desistimiento | DS7 spec; UI component; APP backend | MISSING | P1 (P0 for e-commerce) | Spec of the two-step withdrawal function and labels; UI form pattern; Playwright flow check |
| LEG-004 | Company details | LSSI art. 10 (binding in Spain), CRD art. 6 | every commercial site established in Spain | ½ | 0 | 0 | 0 | 0 | `04-seo-ai-optimization/GOOGLE-LOCAL-EEAT.md:21` (legal name, registration number, address, footer and legal page) as an E-E-A-T tip, not a legal rule; `templates/BRAND.md` has no legal fields | DS7; APP data | DOCUMENTED | P0 | Rule listing art. 10 fields (name, NIF, address, e-mail, registry data, licences, VAT); `compliance.company` in config; check that footer or legal page shows them; reuse the `Organization` structured data |

### 4.2 Privacy, cookies and consent

| ID | Requirement | Standard | Applicability | Spec | Impl | Valid. | Tests | CI | Evidence | Package | Status | Prio | Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PRV-001 | Cookie policy | ePrivacy 5(3), LSSI art. 22, AEPD guide (binding + guidance) | any non-essential cookie or storage | 0 | 0 | 0 | 0 | 0 | no hit | DS7; APP | MISSING | P0 | Rule: one page listing each cookie and storage key (name, owner, purpose, duration, category), generated from the storage registry that `ALL.md` §6 already requires in `docs/ARCHITECTURE.md` |
| PRV-002 | Cookie banner | AEPD guide; EDPB 03/2022 | as PRV-001 | ½ | 0 | 0 | 0 | 0 | banner named only for speed: `03-…/HYDRATION-STRATEGY.md:12,24` (hydrate on idle), `03-…/FONTS-ZERO-CLS.md:58` (no layout shift), `ALL.md:158` | DS7 spec; UI component; DS7 check | DOCUMENTED | P0 | Spec (§6 of the brief): equal accept/reject on the first layer, no pre-ticked boxes, categories, close = reject, keyboard and screen reader. UI `UiConsent` component. Browser check in `ds7 console` |
| PRV-003 | Consent management | GDPR arts. 4(11), 7; EDPB 05/2020 | as PRV-001 | ½ | 0 | 0 | 0 | 0 | `ALL.md:156` (one key, respected by every third-party script); `10-operations/OBSERVABILITY.md:14,41` (no beacon before consent, Playwright as QA gate, test not shipped); `03-…/DELIVERY-AND-CACHING.md:84` (no `prerender` before consent); `09-…/SECURITY-AND-ERRORS.md:11` (CSP origin only for consented feature); `07-testing/TESTING-STRATEGY.md:118` (agent scenario) | DS7 spec; UI runtime; APP log | DOCUMENTED | P0 | One canonical consent rule set: categories, per-purpose state, version, timestamp, locale; script gating API; collected under the existing key. Replace the scattered sentences with pointers |
| PRV-004 | Data minimisation | GDPR art. 5(1)(c), art. 25 | always | ½ | 0 | 0 | 0 | 0 | `OBSERVABILITY.md:26` (no bodies, cookies, full IPs in logs); `06-…/CONTEXTUAL-LEADS.md:37` (ask phone or e-mail, say why); `aiall/templates/security.md:4` | DS7 spec; AI.ALL review | DOCUMENTED | P1 | Rule: each form field has a purpose in a field registry; optional fields marked; static check that personal fields (already detected by `autocomplete` rule in `bin/cmd/a11y.mjs:64`) appear in the registry |
| PRV-005 | Third-party SDK audit | GDPR arts. 28, 44; ePrivacy 5(3) | any external origin | ½ | ½ | ½ | 1 | 1 | rule `third-party` in `bin/cmd/perf.mjs:94` reports every other-origin resource in the built HTML; test `test/perf.test.mjs:96`; runs in `npm run audit` (`templates/workflows/ds7.yml`); facades `HYDRATION-STRATEGY.md:68`; CSP self-only baseline | DS7 | PARTIAL (69 %) | P0 | Add a vendor registry (origin, purpose, category, data, transfer) in config; `third-party` passes only for registered origins; runtime capture in `ds7 console` for scripts injected after load |
| PRV-006 | Parental consent | GDPR art. 8; LOPDGDD art. 7 (14 years; bill to 16 not confirmed) | only services offered directly to children | 0 | 0 | 0 | 0 | 0 | no hit | DS7 spec; APP | MISSING (conditional) | P3 | Config flag `compliance.children`; off by default; spec only |
| PRV-007 | Data deletion on request | GDPR art. 17 | any stored personal data | 0 | 0 | 0 | 0 | ½ (docs) | only client-side: `CONTEXTUAL-LEADS.md:45` (remove queued leads after the server confirms) | DS7 spec; APP backend | MISSING | P1 | Spec: request channel, identity check, 1-month deadline, deletion across stores and processors; APP implements |
| PRV-008 | Consent withdrawal | GDPR art. 7(3) | as PRV-003 | 0 | 0 | 0 | 0 | 0 | no hit | DS7 spec; UI; DS7 check | MISSING | P0 | Persistent "cookie settings" link on every page; withdrawal as easy as giving; check: link present, re-opening works, scripts stop |
| PRV-009 | Data export | GDPR arts. 15, 20 | accounts or stored profiles | 0 | 0 | 0 | 0 | 0 | no hit | DS7 spec; APP | MISSING | P2 | Spec only; APP |
| PRV-010 | Retention | GDPR art. 5(1)(e), art. 13(2)(a) | any stored data | ½ | 0 | 0 | 0 | 0 | `CONTEXTUAL-LEADS.md:45` (queued leads deleted after receipt) only | DS7 spec; APP | DOCUMENTED (6 %) | P1 | Retention column in the storage and field registries; consent records kept per AEPD; check that every registered key has a duration |

### 4.3 Ethical design and consumer fairness

| ID | Requirement | Standard | Applicability | Spec | Impl | Valid. | Tests | CI | Evidence | Package | Status | Prio | Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ETH-001 | No dark patterns | UCPD arts. 5–9 (binding B2C); DSA art. 25 (platforms only); EDPB 03/2022 (guidance); DFA (proposal) | B2C interfaces, consent | ½ | ½ | ½ | 1 | 1 | `ds7 audit legal` pre-ticked consent/marketing/tracking controls; AI.ALL and manual review | DS7 spec; AI.ALL review; DS7 heuristics | PARTIAL | P1 | Add reject obstruction/hidden-reject heuristics and owner-configured dark-pattern review |
| ETH-002 | No hidden payments | CRD art. 6(1)(e), UCPD Annex I; price directive 98/6 | any price shown | ½ | ½ | 0 | 0 | 0 | `ui/components/ui/UiPriceBox.vue:2,34` (base + extras + total, total in `aria-live`); `templates/BRAND.md:47` ("transparent pricing"); `06-…/EV-SOLAR-ECOSYSTEM.md:38` (two prices with source) | DS7 spec; UI | PARTIAL (25 %) | P1 | Rule: total price incl. taxes and fees before the order button; no drip pricing; UiPriceBox documented as the pattern |
| ETH-003 | No fake reviews | UCPD Annex I points 23b–23c (binding) | sites showing reviews or ratings | ½ | ½ | ½ | 1 | 1 | `04-…/GOOGLE-LOCAL-EEAT.md:12` (real reviews); `ds7 audit seo` requires `AggregateRating` rating, count and sourced item | DS7; APP | PARTIAL | P1 | Review authenticity and verification remain owner/manual evidence |
| ETH-004 | No unsupported claims | UCPD arts. 6–7; **2024/825 green-claims bans since 27 Sep 2026** | B2C; environmental claims especially | ½ | ½ | ½ | 1 | 1 | `04-…/AEO-GEO-AI-SEARCH.md:29` (every figure sourced); configurable `compliance.ethics.claimWords` scan in `ds7 audit legal`; AI.ALL review | DS7; AI.ALL | PARTIAL | P1 | Owner/configured legal interpretation, evidence and exceptions for each claim |
| ETH-005 | No fake urgency | UCPD Annex I point 7 (binding) | B2C | ½ | ½ | ½ | 1 | 1 | configurable `compliance.ethics.urgencyWords` scan in `ds7 audit legal`; AI.ALL review | DS7; AI.ALL | PARTIAL | P1 | Owner/configured live stock and countdown evidence; manual review of meaning |
| ETH-006 | Subscription transparency | CRD; 2023/2673 (cancellation); DFA (proposal) | subscription businesses | ½ | ½ | ½ | 1 | 1 | `compliance.subscriptions` register and `ds7 audit legal` evidence; UI owner review | DS7 spec; APP | PARTIAL (conditional) | P2 | Jurisdiction/legal interpretation and cancellation flow remain owner evidence |

### 4.4 Accessibility

| ID | Requirement | Standard | Applicability | Spec | Impl | Valid. | Tests | CI | Evidence | Package | Status | Prio | Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A11Y-001 | Alternative text | WCAG 1.1.1 | all | 1 | 1 | 1 | ½ | 1 | rules `img-alt`, `img-alt-quality`, `svg-name` in `bin/cmd/a11y.mjs:158-170`; test `test/a11y.test.mjs:58` (accepts alt and empty alt; no test for missing alt or file-name alt); `ALL.md:181`; UI `UiImg.vue:7` (`alt` is a required prop) | DS7; UI | PARTIAL (94 %) | P2 | Tests for `img-alt` and `img-alt-quality`; manual review of meaning stays manual |
| A11Y-002 | Colour contrast | WCAG 1.4.3, 1.4.11 | all | 1 | ½ | ½ | 0 | ½ | rule `contrast` and `a11y.exceptions` in `bin/cmd/a11y.mjs:280-375`, `CONFIG.md:111-118`; only pairs declared in one CSS rule; non-text contrast (1.4.11) and text over images not checked; **no test mentions contrast**; axe (`ds7 lab --axe`) covers it but is not in any CI template | DS7 | PARTIAL (69 %) | P1 | Tests for contrast and exception policy; optional axe job in the CI template |
| A11Y-003 | Keyboard | WCAG 2.1.1, 2.1.2 | all | 1 | ½ | ½ | 1 | 1 | rules `tabindex`, `role-keyboard`, `link-target`, `aria-hidden-focusable` (`a11y.mjs:194-260`), tests `a11y.test.mjs:99,170,176`; UI `UiModal.vue:4` (native `<dialog>`); no runtime tab traversal or trap test | DS7; UI | PARTIAL (88 %) | P2 | Playwright keyboard pass in `ds7 lab` (tab through, no trap, order) |
| A11Y-004 | Focus | WCAG 2.4.3, 2.4.7, 2.4.11 | all | 1 | ½ | ½ | 1 | 1 | rule `focus-visible` (presence of a `:focus-visible` rule, `a11y.mjs:276`), test `a11y.test.mjs:107`; 2.4.11 only in manual list `SEO-CHECKLIST.md:49` | DS7 | PARTIAL (88 %) | P2 | Runtime focus-visible and not-obscured check in the keyboard pass |
| A11Y-005 | Screen readers | WCAG 4.1.2, 1.3.1; WAI-ARIA 1.2 | all | 1 | ½ | ½ | 1 | 1 | rules `name-missing`, `aria-reference`, `dialog-name`, `iframe-title`, landmarks (`a11y.mjs:124-225`), tests `a11y.test.mjs:38-99`; no status-message (4.1.3) rule; real AT testing not described | DS7; UI | PARTIAL (81 %) | P2 | Manual AT protocol (NVDA, VoiceOver) in `SEO-CHECKLIST.md` §4; 4.1.3 live-region rule |
| A11Y-006 | Accessible forms and errors | WCAG 1.3.5, 3.3.1–3.3.3, 3.3.7 | sites with forms | 1 | ½ | ½ | 1 | 1 | rules `field-label`, `autocomplete` (`a11y.mjs:198-211`), tests `a11y.test.mjs:68-90`; UI `UiField.vue:34,55` (`aria-invalid`, `aria-describedby` to the error); error text through i18n `SECURITY-AND-ERRORS.md` §4 | DS7; UI | PARTIAL (81 %) | P1 | Browser check that a submitted invalid form exposes the error (role, focus move); 3.3.7 redundant entry rule in spec |
| A11Y-007 | Reduced motion | WCAG 2.3.3, 2.2.2 | all | 1 | 1 | ½ | 1 | 1 | `02-…/TOKENS-SPEC.md:147-152` and `templates/theme.css` (durations from tokens, zero under reduce); rule `reduced-motion` (presence, `a11y.mjs:278`), test `a11y.test.mjs:118`; UI components handle it | DS7; UI | PARTIAL (94 %) | P3 | Pause/stop control rule (2.2.2) for carousels; check stays a presence check |
| A11Y-008 | Semantic HTML | WCAG 1.3.1, 2.4.2, 2.4.6, 3.1.1 | all | 1 | 1 | ½ | 1 | 1 | rules `html-lang`, `title`, `landmark-*`, `list-children`, `skip-link` (`a11y.mjs:110-265`), `h1-count` (`bin/cmd/html.mjs:83`), tests `a11y.test.mjs:19-45,103,132`; no markup validator; UI overlay checks heading order (`UiDevTools.vue:11`), the build audit does not | DS7; UI | PARTIAL (94 %) | P2 | Heading-order rule in `audit a11y` (same rule ID as the UI overlay); no new HTML validator dependency |
| A11Y-009 | Responsive accessibility | WCAG 1.4.4, 1.4.10, 1.4.12, 2.5.8 | all | 1 | ½ | ½ | ½ | ½ | rules `viewport`, `zoom` (`a11y.mjs:114-121`), test `a11y.test.mjs:31`; axe `target-size` via tag `wcag22aa` in `bin/cmd/lab.mjs:55` (optional, no CI); reflow at 320 px not checked; `VALIDATORS-AND-GUARDS.md` §4.3 claims an overflow check that **no code performs** | DS7 | PARTIAL (69 %) | P1 | Overflow check at 320 CSS px and 200 % text in `ds7 lab`; fix the false claim in the doc |

### 4.5 Communications

| ID | Requirement | Standard | Applicability | Spec | Impl | Valid. | Tests | CI | Evidence | Package | Status | Prio | Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| COM-001 | E-mail unsubscribe | LSSI arts. 21–22; GDPR art. 21 | sites that send marketing e-mail | 0 | 0 | 0 | 0 | 0 | no hit for unsubscribe, newsletter | DS7 spec; APP | MISSING (conditional) | P2 (P0 when e-mail is sent) | Flag `compliance.newsletter`; spec: one-click unsubscribe in each message, free, simple |
| COM-002 | Separate marketing consent | LSSI art. 21; GDPR art. 7 | forms that collect contact data | 0 | 0 | 0 | 0 | 0 | no hit; lead forms in `CONTEXTUAL-LEADS.md` have no consent rule | DS7 spec; UI form pattern; DS7 check | MISSING | P1 | Rule: separate, unticked marketing checkbox; static check: no `checked` consent checkbox in built HTML |

### 4.6 Licensing

| ID | Requirement | Standard | Applicability | Spec | Impl | Valid. | Tests | CI | Evidence | Package | Status | Prio | Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LIC-001 | Font licences | copyright law; SPDX (`OFL-1.1`) | self-hosted fonts | 0 | 0 | 0 | 0 | 0 | `03-…/FONTS-ZERO-CLS.md` covers loading only | DS7 spec; UI manifest; DS7 check | MISSING | P1 | Asset licence manifest entry for every file in `public/fonts/`; check fails on unlisted files |
| LIC-002 | Image licences | copyright law; Directive 2001/29 art. 7 (rights-management information) | all images | 0 | 0 | 0 | 0 | 0 | none; **risk:** `ds7 images strip` (`bin/cmd/images.mjs:5,206-261`) removes EXIF, XMP, IPTC and C2PA, and `strip --check` fails while they remain, which can delete copyright and creator data | UI (media owner per `ALL.md:131`); DS7 check | MISSING | P1 | Manifest (source, author, licence, AI-generated yes/no); `strip` keeps copyright, creator and C2PA by default, configurable |
| LIC-003 | Video, audio, icons and other media | copyright law; SPDX | all media | 0 | 0 | 0 | 0 | 0 | none; DS7 brand SVGs are own work | UI; DS7 check | MISSING | P2 | Same manifest as LIC-002 |
| LIC-004 | Dependency licences | SPDX licence IDs; owner policy | all | 1 | 0 | 0 | 0 | 0 | allow-list in `10-operations/DEPENDENCIES-AND-CHANGES.md:8` and again in `09-…/SECURITY-AND-ERRORS.md:36`; no check in any package; all four packages are MIT | DS7 | DOCUMENTED (44 %) | P1 | `ds7 audit licenses`: read `license` of installed packages (or `npm sbom --sbom-format spdx`, built into npm 10) against `licenses.allow` in config; no new dependency |

## 5. Lists

### 5.1 Existing implementations with evidence

- Static WCAG audit `ds7 audit a11y` (`bin/cmd/a11y.mjs`, 25 tests in `test/a11y.test.mjs`), part of `npm run audit` in the project CI template.
- Contrast from CSS tokens with a governed exception list (`a11y.contrast`, `a11y.exceptions`, `a11y.exceptionPolicy` in `CONFIG.md`).
- `ds7 lab --axe` with tags `wcag2a…wcag22aa` at 390, 820, 1440 px (`bin/cmd/lab.mjs:47-84`); optional, needs Playwright and axe-core.
- `ds7 psi` Lighthouse accessibility score target 95 (`bin/cmd/psi.mjs:15`).
- Third-party origin detection in the build (`perf` rule `third-party`), facade rule for embeds, CSP and security headers in `templates/nginx.conf` and `templates/Caddyfile` (test `test/templates.test.mjs:43`).
- UI components with native semantics and ARIA (`UiModal`, `UiField`, `UiPriceBox`, `UiImg` required `alt`), reduced motion in tokens and components.
- Supply chain: npm provenance through trusted publishing (`.github/workflows/publish.yml:91`), Dependabot (`.github/dependabot.yml`), lockfile and `npm audit` policy.

### 5.2 Partial

PRV-005, ETH-002, A11Y-001 … A11Y-009 (section 4). Common gap in accessibility: no runtime keyboard, focus, reflow and form-error checks; contrast without tests; axe not in CI.

### 5.3 Missing

LEG-001, LEG-002, LEG-003, PRV-001, PRV-006, PRV-007, PRV-008, PRV-009, ETH-001, ETH-005, ETH-006, COM-001, COM-002, LIC-001, LIC-002, LIC-003. Documented only: LEG-004, PRV-002, PRV-003, PRV-004, PRV-010, ETH-003, ETH-004, LIC-004.

### 5.4 Duplications and contradictions found

1. **Accessibility rules in three places** with different versions: `ALL.md` §8 and `SEO-CHECKLIST.md` §4 say WCAG 2.2 AA; `07-testing/VALIDATORS-AND-GUARDS.md` §4.3 and §5 say WCAG 2.1 AA and link WCAG 2.1. Keep `SEO-CHECKLIST.md` §4 as the full list, `ALL.md` §8 as the summary, and turn VALIDATORS §4.3 into a pointer.
2. **A claim without code:** VALIDATORS §4.3 says horizontal overflow is verified at 390, 820, 1440 px; neither `lab.mjs` nor `console.mjs` measures overflow.
3. **Gate without CI:** `SPEC.md` gate 7 and `ALL.md:178` require "axe 0 violations"; no CI workflow or template runs `ds7 lab --axe`.
4. **Licence allow-list twice:** `DEPENDENCIES-AND-CHANGES.md:8` and `SECURITY-AND-ERRORS.md:36` (the second also lists "BSD" loosely). Keep one, point from the other.
5. **Consent stated in six files** (`ALL.md` §6, `OBSERVABILITY.md`, `HYDRATION-STRATEGY.md`, `DELIVERY-AND-CACHING.md`, `SECURITY-AND-ERRORS.md`, `TESTING-STRATEGY.md`) with no canonical rule. One canonical section, the rest pointers.
6. **Two a11y checkers** with overlapping rules: `audit a11y` (build) and the UI overlay `UiDevTools` (`Alt+A`, heading order, several h1). Keep both, share rule IDs; add heading order to the build audit, do not move code.
7. **Image metadata owned twice** during the transition: DS7 `images` and UI as target media owner (`ALL.md:131`, `ROADMAP.md`). Licence metadata goes to UI; DS7 only checks.
8. **Conflict with law:** `images strip` removes C2PA manifests and rights metadata, while AI Act art. 50 (marking of AI content) and rights-management protection pull the other way.

## 6. Additional directions (section 9 of the brief)

| ID | Direction | Why | Existing material (no duplication) | Status | Prio | Proposal |
| --- | --- | --- | --- | --- | --- | --- |
| EXT-001 | Privacy by design and by default | GDPR art. 25 (binding) | none | MISSING | P1 | Not a separate standard: the defaults of PRV-002/003/004 (everything off until chosen) |
| EXT-002 | Secure by design, security headers | OWASP ASVS 5.0 (standard) | `SECURITY-AND-ERRORS.md` §1, server templates, test `templates.test.mjs:43`; live headers only by manual `curl` (§6) | PARTIAL | P2 | Extend that file; optional `ds7 audit headers <url>`; map rows to ASVS chapters |
| EXT-003 | Third-party resource integrity (SRI) | W3C SRI (standard) | none; CSP self-only reduces need | MISSING | P2 | Extend `perf` rule `third-party`: other-origin script or style without `integrity` |
| EXT-004 | Supply chain | SLSA, SPDX SBOM | provenance, Dependabot, lockfile | PARTIAL | P2 | `npm sbom` artefact in release; no new tool |
| EXT-005 | AI content transparency, content authenticity | AI Act art. 50 (binding since 2 Aug 2026 for deployers) | none; `images strip` removes C2PA | MISSING, conflict | P1 | Rule: label AI images, video and public-interest text; keep C2PA; AI.ALL agent rule to mark generated assets in the manifest |
| EXT-006 | Responsible AI for agents | AI Act art. 4 literacy; owner policy | `aiall/templates/*` generic rules | PARTIAL | P2 | AI.ALL review checklist items for ETH and PRV |
| EXT-007 | Accessibility statement and EAA information | EAA Annex V, Ley 11/2023 (binding for in-scope services) | none | MISSING | P1 | Page or section describing conformance and a feedback channel; conditional on `compliance.ecommerce` |
| EXT-008 | Internationalisation of legal texts | consumer law information duties in the consumer's language (verify per country) | i18n parity `check --strict`, `I18N-ARCHITECTURE.md` | PARTIAL | P2 | Legal pages are i18n pages: same parity rule, no new mechanism |
| EXT-009 | Accessible authentication | WCAG 3.3.8 | `autocomplete` rule | MISSING (conditional) | P3 | Only with logins: allow paste and password managers |
| EXT-010 | Account deletion, data portability | GDPR arts. 17, 20 | — | covered by PRV-007, PRV-009 | — | No separate item |
| EXT-011 | Transparent pricing, accessible checkout | CRD, EAA | `UiPriceBox` | covered by ETH-002, A11Y-006, LEG-003 | — | No separate item |
| EXT-012 | Accessible error handling | WCAG 3.3.1, 3.3.3 | `SECURITY-AND-ERRORS.md` §5, `UiField` | covered by A11Y-006 | — | No separate item |

## 7. Development plan (stage 2 and 3, for approval)

**Principle:** extend what exists; one new canonical section per gap; every rule generic, configured in `ds7.config.json` and switchable off (owner rule), with applicability flags so a brochure site does not get e-commerce rules.

1. **DS7 standard (docs only).** A `compliance` block in `ds7.config.json` and `CONFIG.md`: `jurisdictions`, `ecommerce`, `subscriptions`, `accounts`, `children`, `newsletter`, `aiContent`, `company` fields, `legalPages` per locale, `vendors`, `licenses.allow`. Canonical rule texts: legal pages and company details, consent and cookies, ethical design, asset licensing, as sections in this folder, linked from `ALL.md` §0.1 and §6. Fix duplications 1–5 in section 5.4.
2. **DS7 checks, existing framework.** `ds7 audit legal` (pages, footer links, company fields, cookie settings link, pre-ticked checkboxes); `ds7 audit licenses` (dependencies, asset manifest); `third-party` against the vendor registry plus SRI; consent flow in `ds7 console --consent` (requests, cookies and storage before consent, after reject, after accept; Playwright already used); reflow and hidden keyboard-focus checks in `ds7 lab --axe`; manual keyboard, focus and form-error evidence remains project-owned; `--axe` as an optional job in `templates/workflows/ds7.yml`. Tests for each rule, `--json` output as today.
3. **UI.** `UiConsent` (dialog plus settings link, equal buttons, categories, i18n, keyboard, screen reader), withdrawal-form pattern, asset licence manifest in the gallery, `UiImg` reading licence and AI flags.
4. **AI.ALL.** Agent rules: no dark patterns, no fake urgency or reviews, sourced claims, no third-party script before consent, label AI content; review checklist items.
5. **DS.** No change unless the owner decides to move checks (section 1.1).
6. **APP.** Legal texts, company data, consent log storage, DSAR handling, retention jobs.

Order: P0 first (LEG-001, LEG-004, PRV-001/002/003/005/008), then P1. One release, no intermediate patch versions (owner rule).

## 8. Decisions needed from the owner

1. **Decided 2026-12-09 by the owner:** compliance checks stay in DS7 and extend its existing commands; DS stays the build optimiser.
2. **Decided 2026-12-09:** documents in English in the canonical documents (repository rule); reports to the owner in Russian in the chat.
3. `11-compliance/` is in the npm package `files` from 2.14.0.

## 9. Readiness criteria (definition of done)

A requirement is **IMPLEMENTED** when all eight dimensions are 1 and its criterion below passes on `examples/static-html` and on one real site. A legal criterion never means "compliant": it means the site has what DS7 can verify, and the owner's legal review is recorded in `docs/DECISIONS.md`.

| ID | Done when |
| --- | --- |
| LEG-001 | Rule in DS7; `audit legal` fails without a privacy page per locale or without its footer link on any public page; tests; in CI template; legal review recorded |
| LEG-002 | Same as LEG-001 for terms, active when `ecommerce` is on |
| LEG-003 | Withdrawal function spec with both labels; Playwright flow test of both steps and the acknowledgement message; UI pattern; on when `ecommerce` is on |
| LEG-004 | `compliance.company` holds the art. 10 fields; check finds each on the legal page or footer of every locale |
| PRV-001 | Cookie page generated from the storage registry; check: every key set in a browser session is in the registry |
| PRV-002 | `UiConsent` passes: reject and accept on the first layer with the same size and style, no pre-ticked category, keyboard-only and axe clean at 3 widths |
| PRV-003 | Consent state stores category, version, time, locale; scripts load only through the gate; `console --consent` proves it |
| PRV-004 | Field registry covers every personal field in built forms; check fails on an unregistered field |
| PRV-005 | Vendor registry; `third-party` fails on unregistered origins in HTML and at runtime |
| PRV-006 | Spec and flag exist; flag off by default; documented when it applies |
| PRV-007 | Spec of the request process; example endpoint contract; APP checklist item |
| PRV-008 | Settings link on every page (static check); reopening and withdrawing stops tagged scripts (browser check) |
| PRV-009 | Spec and data format for export; APP checklist item |
| PRV-010 | Every registry entry has a retention; check fails on a missing one |
| ETH-001 | Rule list in DS7; static heuristics for pre-ticked and hidden reject; AI.ALL review items; manual audit step in the checklist |
| ETH-002 | Rule; `UiPriceBox` documented as the pattern with total incl. taxes; review item |
| ETH-003 | Rule; structured-data ratings require a configured source; check |
| ETH-004 | Rule with 2024/825 bans; configurable word-list check per locale; review item |
| ETH-005 | Rule; review item; manual audit step |
| ETH-006 | Spec under `subscriptions` flag; cancellation flow test when on |
| A11Y-001 | Tests for `img-alt` and `img-alt-quality`; manual alt review step stays |
| A11Y-002 | Contrast rule tests incl. exceptions; axe job in CI template |
| A11Y-003 | Keyboard pass in `ds7 lab` with tests; no trap on example sites |
| A11Y-004 | Runtime focus-visible and not-obscured checks with tests |
| A11Y-005 | Rule for status messages (4.1.3); manual AT protocol documented and recorded per release |
| A11Y-006 | Browser check of an invalid submit: error linked and announced; tests |
| A11Y-007 | Pause control rule for auto-moving content; tests |
| A11Y-008 | Heading-order rule in the build audit with tests |
| A11Y-009 | Reflow at 320 px and 200 % text and target size in `lab`, tests; VALIDATORS claim corrected |
| COM-001 | Spec under `newsletter` flag; APP checklist |
| COM-002 | Rule; static check for checked consent boxes; UI form pattern |
| LIC-001 | Every font file in the manifest with an SPDX licence; check fails otherwise |
| LIC-002 | Every image in the manifest; `strip` keeps rights and C2PA by default; check |
| LIC-003 | Same for video, audio, icons |
| LIC-004 | `audit licenses` fails on a licence outside `licenses.allow`; test; in CI template |

## 10. Sources (checked 2026-12-09)

- Digital Omnibus status: [Obligara, 23 Nov 2026](https://obligara.com/news/2026-11-23-digital-omnibus-gdpr-one-year)
- Withdrawal function, art. 11a CRD: [Hogan Lovells](https://www.hlc.com/en/publications/eu-consumer-protection-law-update-new-mandatory-withdrawal-button-what-online-traders-need-to-know)
- Directive 2024/825: [Mayer Brown, Oct 2026](https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand), [EU transition pathways](https://transition-pathways.europa.eu/legislation/directive-eu-2024825-empowering-consumer-green-transition)
- EN 301 549 V4.1.1 citation status: [usableaccess.io](https://usableaccess.io/en-301-549-eaa-citation-status.html)
- AI Act art. 50: [Morgan Lewis, Aug 2026](https://www.morganlewis.com/blogs/sourcingatmorganlewis/2026/08/eu-ai-acts-transparency-rules-what-went-into-effect-on-2-august)
- Digital Fairness Act: [European Parliament legislative train](https://www.europarl.europa.eu/legislative-train/theme-protecting-our-democracy-upholding-our-values/file-digital-fairness-act), [Continental Brief](https://continentalbrief.org/policy/digital-fairness-act-proposal-november-2026)
- AEPD cookie guide update: [AEPD press release](https://www.aepd.es/prensa-y-comunicacion/notas-de-prensa/aepd-actualiza-guia-cookies-para-adaptarla-a-nuevas-directrices-cepd)
- Spanish minors bill: [Congreso, BOCG 121/000052](https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-52-1.PDF), [Ejaso](https://ejaso.com/conocimiento/aprobado-el-proyecto-de-ley-para-la-proteccion-de-menores-en-entornos-digitales)
- OWASP ASVS: [owasp.org/ASVS](https://owasp.org/www-project-application-security-verification-standard/)

Several sources above are law-firm or specialist summaries; the primary texts on EUR-Lex and the BOE are the reference before any rule is finalised.
