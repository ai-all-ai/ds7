# Project Onboarding & Brand Intake

How to set up a new web project with DS7 so developers and AI agents can build components and pages without repetitive briefings or circular questions.

---

## 1. The 4-Step Onboarding Flow

```text
Step 1: Install standard & Brand Intake
  └─► npx @ai.all/ds7 init (answers 4 interactive questions or accepts defaults)

Step 2: Review Brand Specification
  └─► docs/BRAND.md (the single source of truth for visual identity & scope)

Step 3: Verify Foundations in Brandbook
  └─► Start dev server (make dev), open /ui, verify tokens & base buttons

Step 4: Build Components-First & Quality Gate
  └─► Add atoms/molecules to /ui with IDs (CARD-01, BTN-01), run "make check" (ds7 check)
```

---

## 2. Brand Specification (`docs/BRAND.md`)

The file `docs/BRAND.md` is created during `init` and replaces endless prompt explanations. Once filled, any AI agent reads it on the first turn to understand the design system context.

### What it covers:
1. **Brand Identity:** Name, tagline, target audience, local geography (e.g. Seville, Spain).
2. **Color Palette:** Semantic role mapping (primary brand color, neutral paper/canvas, dark ink, accent highlights).
3. **Typography:** Font families for display/headings and body prose, font weights, and loading strategy (e.g. `@fontsource/*` or local woff2).
4. **Tone of Voice:** Editorial register (luxurious, authoritative, technical, warm).
5. **Key Screens & Conversion Funnels:** Target pages, primary CTA actions, and contact/lead points.

---

### From a draft to a public site

In a Nuxt project `npx ds7` writes a working `nuxt.config.ts` (or names the line to add to yours). Until the site has an address, every build is a draft that search engines may not index, also on a preview server. For the launch set `NUXT_PUBLIC_SITE_URL` in the deploy job or `seo.site` in `ds7.config.json`; the same build then opens the pages and writes `sitemap.xml` and `robots.txt` (`CONFIG.md`, section `nuxt`).

---

## 3. From a mockup to components

A mockup gives the direction, not the final look. Take its ideas and the list of blocks, then build each block as a component with several looks on `/ui`, each with an ID, and let the owner choose by number (`02-design-system/BRANDBOOK-SANDBOX.md`, section 5). Structure and texts are the same in every look.

While real data is missing, a review may use placeholder records. Mark them in the data and keep them out of the public build (`11-compliance/COMPLIANCE-RULES.md`, section 7.6).

---

## 4. How the work goes on a site

The general order of work for a new project comes with AI.ALL 1.6.0 and later (`.ai/workflows/new-project.md`). On a site it means:

- **Shared parts before pages:** tokens, then components finished on `/ui`, then sections, then pages that only put them together. A page never overrides the styles of a part.
- **One list of pages** for the menu, the search, the breadcrumbs and the metadata: `04-seo-ai-optimization/SEO-CHECKLIST.md`, section 1.
- **Pages as data:** services, cities or articles share one template; a new page is a new record with its texts in the locale file.
- **One language first:** `05-internationalization/I18N-ARCHITECTURE.md`, section 2b.
- **Unconfirmed facts** are placeholder records, which `npx ds7 audit demo` finds in a build: `11-compliance/COMPLIANCE-RULES.md`, section 7.6.
- **Small checks before the build:** `npx ds7 check` reads tokens, class names, languages and the place of every file in seconds, `npx ds7 svg` the drawings. The build and `npx ds7 audit`, which also follows the links, come after them.
- **Before a large change** `npx ds7 compare --save`, after it `npx ds7 compare`.

---

## 5. Technology Independence

DS7 rules are designed to work across any web platform:
- **Design Tokens:** Standard CSS custom properties (`var(--color-primary)`), usable in plain CSS, and in Tailwind CSS, UnoCSS, SCSS, LESS, CSS Modules or CSS-in-JS when a project uses them.
- **Modifier System:** short inner part names under the root (`.model-card .title`), dash-prefixed modifier classes (`.-hor`, `.-compact`) and themes through `data-theme`, compatible with HTML, Vue, React, Svelte, and Astro.
- **Guard Validation:** The built-in validator inspects class patterns in any template markup, enforcing consistent styling regardless of build tooling.
