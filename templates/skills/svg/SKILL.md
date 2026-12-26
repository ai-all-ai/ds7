---
name: svg
description: Create, normalize, optimize, check or ship an SVG icon, illustration or logo following S.C.A.L.E. Use for SVG assets, viewBox/grid normalization, SVGO settings, accessibility, security or sprite decisions.
---

# SVG optimization and normalization (S.C.A.L.E.)

Purpose: keep SVGs compact, accessible, safe and consistent across the site without breaking geometry, `currentColor`, rights metadata or CSS contracts. Full reference: [DS7 SVG optimization (S.C.A.L.E.)](../../../node_modules/@ai.all/ds7/03-performance-web-vitals/SVG-OPTIMIZATION.md); asset licence rules: [DS7 asset pipeline](../../../node_modules/@ai.all/ds7/03-performance-web-vitals/ASSETS-PIPELINE.md), section 5.

Trigger: adding, editing, normalizing, optimizing or reviewing an `.svg` file, an inline `<svg>`, an icon set or a logo.

## Steps

1. Keep the original untouched (backup or staging) and identify the role (`brand`, UI icon, illustration, inline decorative).
2. Add or update the asset's row in the project's asset licence register (source, author, licence, credit, AI status; see `ASSETS-PIPELINE.md`, section 5). Preserve rights and C2PA metadata on files that require them.
3. For untrusted SVGs, sanitize first (`DOMPurify` or equivalent) and block external entities, scripts and active content. SVGO is not a sanitizer.
4. Preserve `viewBox`, aspect ratio, public IDs, ARIA targets (`title`, `aria-*`), CSS hooks, hidden steps that a script shows, and `currentColor`. When SVGs are inlined on one page, their ids differ between files. Do not enable `removeViewBox` or `removeDimensions` without verifying the display contract.
5. Choose one profile from `SVG-OPTIMIZATION.md` section 5 (`lossless`, `balanced`, `aggressive`, `network`, `performance` or `brand`); default to `lossless` or `brand` for logos.
6. Run optimization through SVGO (or the target UI Source Gallery when available). Compare raw, GZIP and Brotli sizes, plus node/segment counts.
7. Verify rendering at target sizes, DPR 1/2/3, light and dark backgrounds; keep the original if quality drops or there is no meaningful saving.
8. For static builds, let `@ai.all/ds` handle `.gz`/`.br` compression sidecars and hashing rather than running a second optimizer pass.

## Fallback

If no SVG optimizer or browser renderer is installed, say which step was not run and do not claim visual equivalence or byte savings from reading markup alone.

## Verification

The asset preserves its `viewBox`, accessibility attributes, licence entry in the asset register and visual silhouette at target sizes without regressions.
