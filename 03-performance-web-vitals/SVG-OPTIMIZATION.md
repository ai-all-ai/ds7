# SVG optimization and normalization (S.C.A.L.E.)

> **Status:** `TARGET` standard with a baseline implementation in `@ai.all/ds7`. `ds7 svg` provides safe SVGO profiles, metadata preservation, responsive variants, backups and opt-in pixel verification. Advanced normalization and geometry transforms remain target work for `ds7 svg` (`MEDIA-SVG-01` in [Technology profiles](../01-architecture/TECHNOLOGY-PROFILES.md)).

**S.C.A.L.E.** (*Semantic Coordinate Alignment & Layout Engine*) is the single canonical DS7 reference for SVG optimization, coordinate normalization, security, and verification. Other documents and packages link here instead of copying these tables.

## Package boundaries (no duplication)

| Concern | Owner | Role |
| --- | --- | --- |
| Standards, profiles, normalization math, verification gates, agent skill | **DS7** (`@ai.all/ds7`) | This file and the rules routed from `ALL.md`. |
| Optimization of the SVG files in `public/`, geometry transforms, visual diffing | **DS7** (`@ai.all/ds7`) | `ds7 svg` and `ds7 media` (`MEDIA-SVG-01`), using `svgo` as an optional peer. |
| Browsing source files during development | **UI** (`@ai.all/ui`) | The Source Gallery (`MEDIA-OPTIMIZE-01`). It does not optimize SVG for the build. |
| Compression sidecars (`.gz`, `.br`), hashes, manifest, size budgets | **DS** (`@ai.all/ds`) | Static build delivery only. DS does **not** run a second SVG optimizer. |
| Agent routing | **AI.ALL** (`@ai.all/aiall`) | Delivers this guide through the `ds7` pack. |

---

## 1. Optimization methods

| Method | Action | Constraints |
| --- | --- | --- |
| XML minification | Strip unnecessary whitespace, comments and declarations | Preserve significant text whitespace and licence notices |
| Metadata cleanup | Remove editor-specific metadata | Keep required rights, licence and C2PA metadata (`ASSETS-PIPELINE.md` §5) |
| Attribute cleanup | Remove empty and redundant attributes | Check inheritance and external CSS selectors |
| CSS minification | Shorten CSS, colours and numbers | Preserve cascade and public contracts |
| ID cleanup | Shorten internal IDs | Not done by `ds7 svg`: every file would get `a`, `b`, and two SVGs inlined on one page would share gradients and clip paths. Only for files used through `<img>` |
| Defs cleanup | Remove unused definitions | Verify masks, filters, gradients and `use` references |
| Group collapsing | Remove redundant `<g>` wrappers | Preserve `opacity`, CSS hooks, clipping and paint order |
| Path minification | Implicit commands, `H`/`V`, `S`/`T`, compact separators | Preserve exact geometry |
| Delta encoding | Choose relative or absolute coordinates | Pick by measured output size |
| Shape recognition | Convert between primitives (`rect`/`circle`/`ellipse`) and `path` | Compare size and rendering equivalence |
| Segment cleanup | Drop duplicate and collinear points | Respect `marker-*`, joins and stroke caps |
| Transform flattening | Bake matrices into coordinates | Check strokes, gradients and filters |
| Transform simplification | Merge and simplify transform matrices | Preserve operation order |
| Path merging | Combine compatible paths | Check `fill-rule`, overlaps and transparency |
| Geometry deduplication | Reuse repeated shapes via `defs`/`use` | Check CSS, IDs and post-compression size |
| Gradient deduplication | Merge equivalent gradients | Check `gradientUnits` and `gradientTransform` |
| Boolean operations | Union, intersection, difference | May alter contour and fill behaviour |
| Numeric precision | Round coordinates and style numbers | Potentially lossy |
| Adaptive precision | Tune precision per element and scale | Check at the largest rendered size |
| Grid quantization | Snap coordinates to a grid | Potentially lossy |
| Bézier simplification | Reduce curve segments | Bound geometric error |
| Curve fitting | Approximate polylines with curves | Check silhouette and corners |
| Arc recognition | Replace matching curves with arcs | Check precision and arc flags |
| Coordinate-grid search | Test equivalent `viewBox` scales | Do not force one grid purely for bytes |
| Multipass optimization | Repeat optimizer passes | Cap iteration count |
| Candidate selection | Compare multiple engines/configs | Keep only candidates that pass all checks |
| Embedded raster optimization | Lossless recompression of embedded PNGs | Preserve colour profile and transparency |
| Raster format conversion | Convert embedded raster to WebP/AVIF when useful | Verify all target renderers; never run automatically |
| Responsive variants | Simplified logo/icon cuts for small sizes | Only when composition or legibility changes |
| SVG sprites | Shared `symbol`/`use` set | Balance cache, sprite size and accessibility |
| Asset deduplication | Remove project-level duplicates | Combine hashes with semantic checks |
| GZIP / SVGZ | Lossless text compression | Serve with proper `Content-Encoding` |
| Brotli | Lossless HTTP compression | Precompress via DS or configure on the server |
| Zstandard | Alternative lossless compression | Only when client and server support it |
| Caching | Content hash, `immutable` cache, CDN | Never mutate a URL without changing bytes |
| Selective delivery | Load only required icons and variants | Balance requests, cache and bundle size |
| DOM complexity reduction | Reduce node count and expensive filters/effects | Measure actual paint/layout cost |

---

## 2. Libraries and tools

`SVGO`, `svgpath`, `resvg`, `Playwright` and Node.js `zlib` form a sufficient free baseline. Check licences and current release compatibility before adding any optional tool. **SVGO is not a sanitizer.**

| Tool | Purpose | Reference |
| --- | --- | --- |
| SVGO | Primary JS optimizer, plugin pipeline, multipass | https://github.com/svg/svgo |
| SVGOMG | Manual SVGO preview UI | https://jakearchibald.github.io/svgomg/ |
| ImageOptim | Desktop image optimization | https://imageoptim.com/ |
| SVG Cleaner | Alternative optimizer (upstream repository archived) | https://github.com/RazrFalcon/svgcleaner |
| SVGM | Alternative Rust optimizer (benchmark candidate) | https://svgm.dev/ |
| CrushSVG | Alternative optimizer (benchmark candidate) | https://crushsvg.com/ |
| Scour | Python SVG cleanup | https://github.com/scour-project/scour |
| svgpath | Path command and coordinate transforms | https://github.com/fontello/svgpath |
| usvg / resvg | Parsing, normalization and static rendering | https://github.com/linebender/resvg |
| Kurbo | Rust geometry and curves | https://github.com/linebender/kurbo |
| Paper.js | Vector geometry and boolean operations | https://paperjs.org/ |
| PathKit | Skia path operations | https://skia.org/docs/user/modules/pathkit/ |
| Simplify.js | Polyline simplification (not a general curve optimizer) | https://github.com/mourner/simplify-js |
| `DOMMatrix` / `getBBox` / `getScreenCTM` | Native browser geometry measurements | https://developer.mozilla.org/en-US/docs/Web/API/DOMMatrix |
| Playwright | Browser rendering and interaction checks | https://playwright.dev/ |
| Pixelmatch | Pixel-level visual diffing | https://github.com/mapbox/pixelmatch |
| Oxipng | Lossless PNG optimization | https://github.com/shssoichiro/oxipng |
| Node.js `zlib` | GZIP and Brotli compression | https://nodejs.org/api/zlib.html |
| Zstandard | Lossless compression | https://github.com/facebook/zstd |
| DOMPurify | Sanitization of untrusted SVG | https://github.com/cure53/DOMPurify |

---

## 3. SVGO plugins

Verify plugin names and options against the installed SVGO version ([svgo.dev/docs/plugins](https://svgo.dev/docs/plugins/)). Do not copy legacy ImageOptim presets without adapting them.

- **Cleanup:** `cleanupAttrs`, `cleanupNumericValues`, `cleanupListOfValues`, `removeComments`, `removeDoctype`, `removeXMLProcInst`, `removeEditorsNSData`, `removeMetadata`, `removeEmptyAttrs`, `removeEmptyContainers`, `removeEmptyText`.
- **Geometry:** `convertPathData`, `convertShapeToPath`, `convertTransform`, `mergePaths`, `collapseGroups`, `reusePaths`.
- **Styles:** `convertColors`, `convertStyleToAttrs`, `minifyStyles`, `inlineStyles`, `moveGroupAttrsToElems`, `moveElemsAttrsToGroup`, `removeNonInheritableGroupAttrs`, `removeUselessStrokeAndFill`.
- **Structure:** `cleanupIds`, `removeHiddenElems`, `removeUselessDefs`, `removeUnknownsAndDefaults`, `sortAttrs`, `sortDefsChildren`.
- **Dimensions:** `removeDimensions` and `removeViewBox` — **do not enable** without checking the display contract; keep `viewBox` by default.
- **Settings:** `multipass`, `floatPrecision`, `preset-default` with explicit overrides.

---

## 4. Coordinate normalization

- Separate `designGrid`, `viewBox`, `intrinsicSize` and `displayRole`.
- `24×24` is a suggested UI design grid, not a mandatory internal coordinate system. `16`, `20`, `32`, `48`, `96` and custom grids are all valid.
- Preserve aspect ratio, standalone file `width`/`height` and `viewBox`. Logos keep their own aspect ratio.
- Write `width` and `height` into every file that is shown by an `<img>`: with a `viewBox` alone it has no size of its own and shrinks to nothing or fills its block. `ds7 svg` lists such files (`svg.size`).
- Measure both geometry bounds and painted bounds (including `stroke`, `transform`, `clip-path`, `mask` and `filter`).
- For a square canvas `N` with padding `p`: `s = min((N - 2p) / w, (N - 2p) / h)`, `tx = (N - s * w) / 2 - s * x`, `ty = (N - s * h) / 2 - s * y`.
- Treat optical centering, visual weight, stroke width and minimum legibility as family-level decisions; do not force equal area across icons.
- Size inline text icons with `em`/`cap`/`ex`/`lh` and button/nav icons with shared size tokens rather than per-icon CSS overrides.
- Create separate logo cuts only for distinct optical sizes or compositions, not for every CSS width.

---

## 5. Profiles

| Profile | Rules |
| --- | --- |
| `lossless` | Equivalent transforms only; no intentional geometry rounding |
| `balanced` | Bounded numeric precision with visual verification |
| `aggressive` | Geometry simplification only when precision loss is explicitly approved |
| `network` | Minimize real transferred bytes (Brotli / GZIP) |
| `performance` | Reduce DOM nodes and paint cost, verified by measurement |
| `brand` | Strict preservation of approved silhouette, colours, aspect ratio and composition |

---

## 6. Verification workflow

1. Keep the original file untouched (backup or `_processed/` staging); identify asset type and role.
2. For untrusted SVG: parse XML safely, block external entities/resources, sanitize (`DOMPurify` or equivalent), and strip active content per security policy.
3. Verify `viewBox`, dimensions, internal references, IDs, accessibility (`title`/`aria-*`), CSS contracts and `currentColor`.
4. Run `SVGO`; apply secondary engines only when they produce a measured improvement.
5. Compare raw bytes, GZIP, Brotli, DOM element count and path segment count.
6. Verify geometry and rendering at target sizes, DPR 1/2/3, light and dark backgrounds. For complex SVGs, check real browsers, CSS states and animations.
7. Keep the original if a candidate breaks compatibility, degrades quality or produces no meaningful win.
8. Record input/output hashes, engine version, profile/config, sizes, verification results and selection reason.

---

## 7. Agent skills

Potential split: `svg-authoring`, `svg-normalization`, `svg-typography`, `svg-optimization`, `svg-responsive`, `svg-accessibility`, `svg-security`, `svg-validation`, `svg-delivery`, `svg-reuse`.

Start with **one** shared skill (`SKILL.md`), one SVGO configuration and automated checks; split into separate skills only when real usage justifies it. Running deterministic local scripts uses no AI tokens.

---

## 8. Limits

This document consolidates S.C.A.L.E. methods and tooling choices for DS7 without claiming to list every optimizer available. Actual savings depend on input files — there is no universal percentage target. Matching pixels at a few sizes does not prove full functional or interactive equivalence of an SVG.
