# Brand specification

> **Single source of truth for visual identity, typography, and page requirements.**
> AI agents and developers must consult this document before creating or modifying UI components.

## Brand identity

- **Project / Brand Name:** My Brand
- **Tagline / Offer:** Short summary of the main value proposition
- **Primary Audience:** B2C homeowners / luxury bike enthusiasts / corporate B2B
- **Geographic Focus:** Seville, Andalusia, Spain (or global)
- **Languages:** Primary: `es` · Secondary: `en`
- **Dev Server Port:** a free port of the series `3010`, `3020`, ... (never `3000` or `4000`), kept in `ds7.config.json` (`dev.port`)
- **Local Dev URL:** `http://<project>.localhost:<port>` (e.g. `http://my-project.localhost:3010`), started with `npm run dev` (`ds7 dev`)
- **Quick Commands:** `make dev` (start dev server), `make guard` (verify modifiers & atomic layers)

## Color palette (semantic tokens)

Map brand colors to CSS custom properties in `theme.css`:

| Semantic Token | Hex / Value | Role / Usage |
|---|---|---|
| `--color-brand` | `#e5a93c` | Primary brand accent / signature highlight |
| `--color-paper` | `#ffffff` / `#0f0f10` | Canvas and page background |
| `--color-ink` | `#111111` / `#f3f3f3` | Main headings, body text, high contrast |
| `--color-ink-muted` | `#6b7280` | Subtitles, captions, metadata |
| `--color-line` | `rgba(0,0,0,0.1)` | Subtle structural borders |
| `--color-accent` | `#ffd700` | CTA button fills, tags, markers |

**Few colours, few borders:** new shades are mixes of these colours. Blocks are held by the grid and by space, not by frames; neighbouring blocks differ in composition.

## Shape and grid

- **Corners:** one number for the whole site, `--radius-base` (for example `4px`, `1px` or `0px`)
- **Content grid:** 12 columns inside the content container; only backgrounds and photos run the full width

## Typography

- **Display / Headings Font:** e.g. `Noto Serif Display` (serif, elegant) or `Montserrat` (bold, modern)
- **Body / Prose Font:** e.g. `Noto Sans` or system font stack
- **Loading Method:** `@fontsource/*` packages or self-hosted `.woff2` files served from the static assets folder

## Tone of voice and editorial style

- **Tone:** Professional, reliable, elegant, direct.
- **Rules:** Clear numbers, no fake marketing claims, transparent pricing, localized Spanish terminology. A button names the visitor's task, not "Read more" or "Select".

## Scope and pages

- **Home Page (`/`):** Hero, value propositions, service cards, proof of quality, CTA footer.
- **Brandbook / Sandbox (`/ui`):** Component library sandbox (required, unindexed).
- **Secondary Pages:** Portfolio/Gallery (`/galeria`), About, Contact/Booking modal.
