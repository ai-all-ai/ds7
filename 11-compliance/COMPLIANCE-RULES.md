# Compliance rules: legal pages, privacy, consent, fair design and AI content

> Rules for agents and projects. Approved by the owner on 2026-12-09 as documentation (stage 2). The requirement IDs (`LEG-001`, `PRV-003` …) and the legal basis of each are in `COMPLIANCE-MATRIX.md` in this folder; the new project closure checklist (`NPC-01` to `NPC-17`) is at its top.
>
> **Not legal advice.** These rules say what a DS7 site must have and how to build it. The legal texts, the lawful basis of each processing and the final review belong to the site owner and their legal adviser. A passing check proves only what the check can see; it never proves legal compliance.

Accessibility rules stay in `04-seo-ai-optimization/SEO-CHECKLIST.md` section 4 and `ALL.md` section 8; dependency licences in `10-operations/DEPENDENCIES-AND-CHANGES.md`; asset licences and metadata in `03-performance-web-vitals/ASSETS-PIPELINE.md` section 5; security headers in `09-security-errors/SECURITY-AND-ERRORS.md`. This file does not repeat them.

**Kinds of rule.** Each rule names its source: **law** (binding where it applies), **guidance** (a regulator's reading, followed by its enforcement), **standard** (industry), **DS7** (house rule). A law rule applies only where the profile in section 0 says it does.

---

## 0. Compliance profile

Every project records one entry "Compliance profile" in `docs/DECISIONS.md` before launch, and updates it when the business changes:

| Field | Values | Turns on |
| --- | --- | --- |
| Jurisdictions | countries of establishment and of the audience (for example `ES`, `EU`) | Spanish rules (LSSI-CE, LOPDGDD, AEPD guide) for `ES` |
| Audience | B2C, B2B or both | consumer rules (sections 1.3, 1.4, 7) for B2C |
| Non-essential cookies or storage | yes / no | section 2 |
| Online contracts | none, orders, bookings, subscriptions | sections 1.3, 1.4, 7.4 |
| Accounts or stored personal data | yes / no | section 4 |
| Marketing e-mail or messages | yes / no | section 6 |
| Children in the audience | yes / no, and the youngest age | section 5 |
| AI-generated or AI-altered content | yes / no | section 8 |
| European Accessibility Act scope | in scope / exempt micro-enterprise / not a covered service | section 1.5 |

A field left empty counts as "yes": the rule applies until the profile says otherwise. The `compliance` block of `ds7.config.json` does not hold these answers: it lists the pages and registers that `ds7 audit legal`, `licenses` and `marketing` must find (`CONFIG.md`).

---

## 1. Legal pages (LEG-001 to LEG-004, NPC-01, NPC-02, NPC-08, NPC-09, NPC-15, NPC-17)

### 1.1 Where they live

- Every legal page exists in every locale of the site and is an entry of the page registry (`04-seo-ai-optimization/SEO-CHECKLIST.md`, section 1). Its texts come from the i18n layer or from one content file per locale, like any other page. **DS7.**
- The footer of every public page links to: privacy policy, cookie policy (when section 2 applies), legal notice with company details, terms and withdrawal (when the profile has online contracts), accessibility statement (when in EAA scope), and "Cookie settings" (section 2.5). **DS7.**
- Legal pages are readable without consent and without JavaScript, and the cookie banner never covers their text.
- A legal text is translated by a person and reviewed for each locale. Machine translation alone is not enough for a binding text. **DS7.**

### 1.2 Company details (legal notice)

**Law (Spain: LSSI-CE art. 10; EU: CRD art. 6).** The legal notice states: the legal name, the registered address, an e-mail address and another direct contact, the tax ID (NIF), the commercial registry entry, the authorisation or professional body where the activity is regulated, the codes of conduct the company follows, and prices with taxes and delivery costs when it sells.

- **DS7:** these values live in one data file of the project (for example `app/data/company.ts`). The footer, the legal notice and the `Organization` node of the structured data read the same file (`ALL.md` section 9: name, address and phone match everywhere). The standard itself only uses placeholders.

### 1.3 Privacy policy

**Law (GDPR arts. 12–14).** The policy says, in plain language and for each purpose: who the controller is and how to reach them (and the data protection officer if there is one); what data, for which purpose, on which legal basis; the legitimate interest where that is the basis; the recipients, which are the processors in the third-party register (section 3.1); transfers outside the EEA and their safeguard; how long each category is kept (section 4.3); the rights of access, rectification, erasure, restriction, portability and objection, and to withdraw consent; the right to complain to the supervisory authority (in Spain the AEPD); whether a field is required and what happens if it is not given; any automated decision.

- **DS7:** forms show a short first layer next to the submit button (controller, purpose, link to the rights and the full policy), the full policy is the second layer. This is the layered approach of the AEPD.

### 1.4 Terms, withdrawal and refunds (online contracts with consumers)

**Law (CRD arts. 6, 8, 9–16, 11a, 22).**

- Before the order: the main characteristics, the total price with taxes and every mandatory fee, delivery costs, payment and delivery terms, the withdrawal right and its exceptions (art. 16), the legal guarantee, the duration and how to end the contract, the complaint channel.
- The final order button says that the order is binding with an obligation to pay ("Order with obligation to pay" or an unambiguous equivalent in each locale).
- No pre-ticked box adds a payment (art. 22): every extra service is chosen actively.
- **Withdrawal function (art. 11a, since 19 June 2026):** a prominent control labelled "Withdraw from contract here" (or an unambiguous equivalent in each locale), available for the whole withdrawal period. It opens a second step where the consumer gives or confirms their name, identifies the contract and the address for the confirmation, and sends it with a button labelled "Confirm withdrawal". The trader sends an acknowledgement on a durable medium (e-mail) with the content, date and time of the declaration, without undue delay.
- The refund page says when and how money is returned and who pays the return shipping.

### 1.5 Accessibility statement

**Law (EAA, Directive 2019/882 Annex V; Spain: Ley 11/2023), when in scope.** A page says how the service meets the accessibility requirements: the standard targeted (WCAG 2.2 AA in DS7), known parts that are not accessible and the alternative, the date of the last review and a feedback channel. A micro-enterprise that provides services and is exempt records that in the compliance profile. **DS7:** every public DS7 site publishes the statement anyway; it costs one page and the content exists in the release checks.

---

## 2. Cookies, storage and consent (PRV-001, PRV-002, PRV-003, PRV-008, NPC-03 to NPC-06)

### 2.1 Storage register

`ALL.md` section 6 already requires a list of browser storage in `docs/ARCHITECTURE.md`. It is the single register for cookies too. Each row has: key or cookie name, first or third party (and the vendor), purpose, category, duration, and whether it may be set before consent. **DS7.**

Categories: **necessary** (session, cart, load balancing, security, the consent choice itself, a language or currency the visitor chose), **preferences**, **analytics**, **marketing**. Only "necessary" is set without consent. **Law (ePrivacy art. 5(3); Spain: LSSI-CE art. 22).** Treat analytics as needing consent unless a dated legal review in `docs/DECISIONS.md` says otherwise. **Guidance (AEPD).**

The cookie policy page is written from this register, so the two never disagree. A site with no non-essential storage says so on its privacy page and needs no banner.

### 2.2 The banner

**Guidance (AEPD cookie guide 2023, EDPB guidelines 03/2022 and 05/2020).**

- The first layer offers **Accept all**, **Reject all** and **Settings**, with the same size, weight, colour treatment and position level. Rejecting never takes more clicks than accepting.
- Closing the banner (×, Escape) counts as rejecting. Scrolling or browsing never counts as consent.
- In Settings, every category except "necessary" is off until the visitor switches it on. No pre-ticked boxes.
- Plain wording in the visitor's language: what each category does and which vendors it involves, with a link to the cookie policy. No confirmshaming ("No, I don't care about my experience").
- No cookie wall, unless a lawful alternative is offered and the decision is recorded.
- The banner does not ask again before its version changes (section 2.4). It does not reappear on every page view or after a reject.

**Accessibility (WCAG 2.2 AA).** The banner is a named region or a named dialog; if it is modal, focus moves into it and returns afterwards. Its buttons are real `<button>` elements reachable first by keyboard, with a visible focus style. It never hides the focused element (2.4.11) and passes the contrast rule. It hydrates on idle (`03-performance-web-vitals/HYDRATION-STRATEGY.md`) and reserves no layout space that shifts content (`FONTS-ZERO-CLS.md`, section 3). `UiConsent` of `@ai.all/ui` (1.3.0 and later) is the banner; the categories, the texts and the consent-flow test stay with the project.

### 2.3 Loading scripts only after consent

- Nothing in the analytics, preferences or marketing categories runs, sets storage or sends a request before the visitor allows its category: scripts, pixels, iframes, fonts from another origin, beacons. **Law.**
- Every non-necessary script goes through one loader that reads the consent key (`ALL.md` section 6) and loads, or does not load, by category. A third-party embed loads behind its facade after a click and consent (`HYDRATION-STRATEGY.md`, section 3). Speculation rules use `prefetch`, never `prerender` (`DELIVERY-AND-CACHING.md`, section 5). **DS7.**
- When a category is withdrawn, the loader stops it: reload the page without it and delete the cookies of that category that the site can reach.

### 2.4 Consent value and records

- The consent key holds: policy version, categories chosen, time, locale. Example: `{ "v": 3, "at": "2026-12-09T17:00:00Z", "locale": "es", "analytics": false, "marketing": false }`. **DS7.**
- The policy version goes up whenever categories, vendors or purposes change; a stored choice with an older version is asked again.
- If the owner keeps server-side proof of consent (GDPR art. 7(1)), the record holds only: a random consent ID, policy version, categories, time, locale and the banner version. No full IP address, no fingerprint, no user agent string beyond what is needed. Its retention is in the retention table (section 4.3). **Law (minimisation) + DS7.**
- Renew consent after a period recorded in `docs/DECISIONS.md` and checked against the current AEPD guide.

### 2.5 Changing and withdrawing

- A "Cookie settings" link in the footer of every page reopens the same Settings layer. Withdrawing is as easy as giving. **Law (GDPR art. 7(3)).**

### 2.6 How to check

`ds7 audit perf` lists every other-origin resource in the built HTML (rule `third-party`). Scripts added at runtime need a browser test. The reusable browser flow is documented in [CONSENT-FLOW.md](CONSENT-FLOW.md):

1. A fresh browser context opens the home page and one content page: record requests, cookies and `localStorage` before any click. Only first-party necessary entries are allowed.
2. **Reject all**, reload, open two pages: still no analytics or marketing request, cookie or storage key.
3. **Accept all** in a fresh context: only the vendors in the third-party register appear.
4. Open "Cookie settings", withdraw: the scripts stop after reload and the category's cookies are gone.
5. Keyboard only: the banner can be reached and both choices made; axe reports no violation on the open banner.

`10-operations/OBSERVABILITY.md` section 5 ("Consent respected") is the same test for the metrics collector. `ds7 console --consent` or `console.consent` in `ds7.config.json` checks the configured banner, accept/reject controls, third-party script requests after reject and configured withdrawal storage. It is browser evidence, not a legal determination.

---

## 3. Third parties and data minimisation (PRV-004, PRV-005, NPC-07)

### 3.1 Third-party register

Next to the storage register in `docs/ARCHITECTURE.md`, list every other origin the site loads or sends data to: origin, vendor, purpose, consent category, what data it receives, processor contract (yes or no), transfer outside the EEA and its safeguard, and the date and decision that added it (`docs/DECISIONS.md`). **Law (GDPR arts. 28, 44) + DS7.**

- Every origin that `ds7 audit perf` reports as `third-party` must be in the register. With `compliance.thirdParty.required: true`, `ds7 audit legal` reports an origin in the pages that the register (`docs/THIRD-PARTY.md`) does not name.
- Self-host fonts and small libraries instead of loading them from a CDN: it removes a recipient and a transfer. **DS7.**
- A script or stylesheet that must come from another origin carries `integrity` and `crossorigin` (Subresource Integrity), unless the vendor changes the file in place; that exception is recorded. **Standard (W3C SRI).**

### 3.2 Forms and collected data

- Every field that takes personal data has a row in a field register (in `docs/ARCHITECTURE.md`): form, field, purpose, legal basis, required or optional, retention. A field without a purpose is removed. **Law (GDPR art. 5(1)(c), art. 25).**
- Optional fields are marked as optional. Ask for a phone number or an e-mail, not both, unless both are needed, and say why (`06-business-conversion/CONTEXTUAL-LEADS.md`, section 2).
- Do not collect hidden data with a form: no tracking IDs, campaign parameters or device data unless the visitor allowed that category.
- Logs: `10-operations/OBSERVABILITY.md` section 3.
- **Privacy by default:** every optional processing is off until the visitor turns it on. **Law (GDPR art. 25(2)).**

---

## 4. Rights and retention (PRV-007, PRV-009, PRV-010, NPC-10, NPC-11)

Applies when the site or its back end stores personal data. The application implements it; DS7 sets the contract.

### 4.1 Requests

- The privacy policy names one channel for requests (an e-mail address or a form). The owner answers within one month, extendable by two months for complex requests, with a reason. **Law (GDPR art. 12(3)).**
- Identity is checked in proportion to the data: confirming control of the e-mail address on file is usually enough.

### 4.2 Deletion and export

- Deletion reaches every store: the database, files, the e-mail or CRM tool and other processors, and the browser queue of unsent leads (`CONTEXTUAL-LEADS.md`, section 3). Backups expire on their own schedule, stated in the retention table. **Law (GDPR art. 17).**
- Export gives the data the person provided, in JSON or CSV. **Law (GDPR arts. 15, 20).**
- A site with user accounts offers "Delete account" in the account settings, with the same effect as a deletion request. **DS7.**

### 4.3 Retention table

`docs/DECISIONS.md` holds one table: data category (leads, orders, accounts, consent records, server logs, backups), retention period, the legal reason for it, and how deletion happens (job, tool setting, manual). The privacy policy states the same periods. Every row of the storage and field registers points to a category. **Law (GDPR arts. 5(1)(e), 13(2)(a)).**

---

## 5. Children (PRV-006)

Applies only when the compliance profile says children are in the audience.

- Do not target children by default: no profiling, no marketing categories in consent, no behavioural advertising for minors. **Law (GDPR recital 38, DSA art. 28 for platforms).**
- Where a service is offered directly to a child below the national age of digital consent, a parent gives or authorises consent, and the owner makes reasonable efforts to verify it. **Law (GDPR art. 8).** In Spain the age is 14 (LOPDGDD art. 7); a bill to raise it to 16 is before the Cortes. Check the current text before launch.
- Texts for children are written so that they can understand them.

---

## 6. Marketing communications (COM-001, COM-002, NPC-12)

- **Separate consent:** marketing e-mail needs its own unticked checkbox, separate from accepting the terms or the privacy policy, with the text shown next to it. Record the time, the form and the text version. **Law (Spain: LSSI-CE art. 21; GDPR art. 7).** The exception for existing customers (similar products, with an opt-out offered at collection and in every message) is used only with a recorded decision.
- Use double opt-in (a confirmation e-mail) so the record proves the address belongs to the person. **DS7.**
- Every commercial message is clearly identifiable as such and names the sender. **Law (LSSI-CE art. 20).**
- **Unsubscribe:** every message has a free, simple unsubscribe link that works without logging in and takes effect promptly; send the `List-Unsubscribe` and `List-Unsubscribe-Post` headers for one-click unsubscribe. **Law (LSSI-CE art. 22.1, GDPR art. 21) + standard (RFC 8058).**
- Unsubscribing removes the address from marketing lists; it keeps only what is needed to honour the opt-out.

---

## 7. Fair design and honest content (ETH-001 to ETH-006)

The consumer law rules below are binding for B2C sites (UCPD 2005/29, CRD 2011/83, price indication directive 98/6). DS7 applies them to every site.

### 7.1 Choices

- No pre-selected option for anything the visitor would pay for or consent to.
- Accept and decline have equal prominence wherever both exist (consent, upsell, newsletter prompt).
- No confirmshaming, no nagging (the same request again after a "no"), no hiding the way out, no trick questions with double negatives.
- **Guidance (EDPB 03/2022 deceptive design patterns).** DSA art. 25 makes this binding for online platforms.

### 7.2 Prices

- The first price shown is the total price with taxes and every mandatory fee. No fee appears for the first time at checkout (drip pricing). **Law (CRD art. 6(1)(e), directive 98/6).**
- A price reduction shows the lowest price of the last 30 days before the reduction. **Law (directive 98/6 art. 6a).**
- A price with a subsidy shows the price before and after it, names the programme, the year and the source (`06-business-conversion/EV-SOLAR-ECOSYSTEM.md`). `UiPriceBox` from UI is the pattern for base, extras and total.

### 7.3 Reviews and ratings

- Show only real reviews from real customers; never write one for a customer or ask only satisfied customers (`04-seo-ai-optimization/GOOGLE-LOCAL-EEAT.md`). **Law (UCPD Annex I points 23b, 23c).**
- Say whether and how reviews are checked to come from customers. **Law (UCPD art. 7(6)).**
- `AggregateRating` in structured data only from reviews visible on the page, with their source.

### 7.4 Urgency and subscriptions

- Countdown timers only for real deadlines; stock or "people viewing" numbers only from live data. **Law (UCPD Annex I point 7).**
- Subscriptions show the price, the renewal period, the date of the first charge and how to cancel before sign-up. Cancelling online is at least as easy as signing up. A free trial that turns paid says so next to the sign-up button. **Law (CRD) + DS7.** The Digital Fairness Act proposal targets this area; it is not law yet.

### 7.5 Claims

- Every figure has a source, a date and a region in the page or a linked official document (`04-seo-ai-optimization/AEO-GEO-AI-SEARCH.md`, section 3). An estimate (savings, payback) is labelled as an estimate with its assumptions. No promise of a grant that is not approved (`06-business-conversion/B2C-B2B-MODELS.md`). **Law (UCPD arts. 6–7).**
- **Environmental claims (directive 2024/825, applies since 27 September 2026):** no generic claim ("eco", "green", "sustainable", "climate friendly") without recognised excellent environmental performance; no climate neutrality claim based on offsets; no sustainability label that is not certified or set by a public authority; a claim about one part of the product names that part. Spain had not transposed the directive by October 2026; the bans are part of EU consumer law and are followed anyway. **Law.**
- Advertising and paid content are identifiable as such. **Law (LSSI-CE art. 20; UCPD Annex I point 11).**

### 7.6 Placeholder data

Invented prices, reviews, people or numbers may stand in for real ones during a design review, never on the public site. **DS7.**

- The mark is in the data, not on the screen: `demo: true` or `real: false` on the record. On the local site the block looks finished.
- The public build leaves marked records out, in structured data too. Keep them in a file of their own, loaded only in development, so they do not end up in the scripts of the build either:

```ts
import { reviews } from '~/data/reviews';
const demo = import.meta.dev ? (await import('~/data/reviews.demo')).reviews : [];
const shown = [...reviews, ...demo];
```

- An element drawn from such a record can carry `data-demo`, which the audit also finds.
- `ds7 audit demo` searches the pages, payloads and scripts of the build for these marks. It advises by default; `demo.mode: "require"` makes it fail, which suits the last check before a launch.

### 7.7 Review

Before a release, the owner (or an agent, then the owner) checks every changed form, price display, banner and call to action against sections 7.1 to 7.6. `ds7 audit legal` reports pre-ticked consent, marketing, newsletter or tracking controls. Generic environmental words remain a manual or owner-configured review.

---

## 8. AI-generated content (EXT-005, NPC-14)

**Law (AI Act art. 50, deployer duties since 2 August 2026).**

- An image, video or audio that is AI-generated or AI-altered and looks like real people, places or events carries a visible label next to it ("Image generated with AI" in each locale).
- AI-written text published to inform the public on matters of public interest says so, unless a person reviewed it and the owner takes editorial responsibility; record which applies.
- A chatbot on the site tells the visitor that they are talking to an AI.
- Keep the C2PA manifest and the IPTC "digital source type" of AI images. `ds7 images strip` keeps both, but any edit invalidates the C2PA signature: keep a file whose signature must stay valid out of `images.strip.dirs` (`CONFIG.md`).
- The asset register (`03-performance-web-vitals/ASSETS-PIPELINE.md`, section 5) marks every AI asset with the tool used. An agent that generates an asset or a text adds that row in the same change. **DS7.**

---

## 9. What is checked today

| Area | Automatic now | Manual | Planned |
| --- | --- | --- | --- |
| Legal pages and company details | locale parity of their texts (`ds7 check --strict`); required pages in the build, opt-in footer links (`compliance.legal.footerLinks`) and company detail presence (`compliance.legal.companyFields`) via `ds7 audit legal` | page content, legal review | — |
| Cookies and consent | other-origin resources in HTML (`ds7 audit perf`, rule `third-party`); when required, consent documents and the third-party register (`ds7 audit legal`); banner, reject and withdrawal evidence (`ds7 console --consent`) | banner (`UiConsent` of `@ai.all/ui` 1.3.0+; withdrawal action in 1.6.0+), keyboard and owner legal review | browser evidence is not legal compliance |
| Forms and data | `autocomplete` and labels (`ds7 audit a11y`); `aria-invalid` error description reference (`ds7 audit a11y`) | field register, privacy first layer | register check |
| Rights, retention, children, e-mail | — | process and tables; UI building blocks (`UiWithdrawal`, `UiDataRequest`, `UiAgeGate`, `UiUnsubscribe` in `@ai.all/ui` 1.6.0+) | — (application back end) |
| Fair design and claims | marked placeholder records (`ds7 audit demo`, advice); pre-ticked consent/marketing/tracking controls, configurable `claimWords`/`urgencyWords`, subscription register evidence (`ds7 audit legal`); `AggregateRating` source check (`ds7 audit seo`) | section 7.7 review; legal interpretation of claims and live stock/countdowns | manual meaning review |
| AI content | `ds7 images strip` keeps C2PA manifests and the IPTC and XMP rights fields; when required, the register (`ds7 audit legal`) | labels (`UiAiLabel` in `@ai.all/ui` 1.6.0+), `<image>.rights.json` sidecars in UI gallery, register content | — |
| Accessibility | `ds7 audit a11y` (including `aria-invalid` references), `ds7 lab --axe` (including reflow, hidden keyboard-focus and live-region form-error checks) | `SEO-CHECKLIST.md` section 4 (keyboard traversal order, screen readers) | manual AT evidence |
| Licences | dependency allow-list, register evidence and, with `compliance.licenses.verifyFiles: true`, per-file checks in `public/` (`ds7 audit licenses`) | `DEPENDENCIES-AND-CHANGES.md` section 1, `ASSETS-PIPELINE.md` section 5 | legal scope and licence interpretation |
