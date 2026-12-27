# Assets pipeline: tight trim and responsive images

Images are prepared before they reach the code. Raw exports make pages heavy and products small. For SVG optimization, coordinate normalization and profiles (S.C.A.L.E.), see [SVG-OPTIMIZATION.md](SVG-OPTIMIZATION.md).

---

## 1. Tight trim

Typical problem: a product PNG exported on a 1000 × 1000 canvas where most pixels are empty transparent margin.

Costs: extra bytes, off-centre objects in grids, and tiny products on phones.

Rules:
1. **Crop to the object** along its outline, keeping a real soft shadow if the design has one.
2. **Keep transparency** for product cut-outs so they sit on light, dark and coloured backgrounds.
3. **Fix the box.** The container has a stable `aspect-ratio` (`4/3` or `1/1`); the image is centred with `object-fit: contain`.

---

## 2. Responsive images

Every raster image ships in several sizes. The reference component is `UiImg`: it takes a `src` string, builds a `srcset` from the generated variants, and writes `width`, `height` and lazy-loading attributes.

Generated sizes: **400, 800 and 1200 px wide**, WebP. Quality and the other settings of the generator are documented once, in `07-testing/VALIDATORS-AND-GUARDS.md` (`ds7 images`).

```html
<img
  src="/images/p/hero-1200.webp"
  srcset="/images/p/hero-400.webp 400w, /images/p/hero-800.webp 800w, /images/p/hero-1200.webp 1200w"
  sizes="(max-width: 768px) 100vw, 60vw"
  width="1200" height="900"
  alt="Solar installation on a rooftop"
  fetchpriority="high" loading="eager" decoding="async"
>
```

Use `UiImg` rather than writing this by hand in every page. With `images.names` set, `ds7 images` also writes a file that gives every picture by name, so a page needs only the name and the alt text:

```vue
<script setup lang="ts">
import { image } from '~/data/images';
</script>

<template><UiImg v-bind="image('team/anna')" alt="Anna at the workbench" /></template>
```

---

## 3. Loading priorities

| Position | `loading` | `fetchpriority` | `decoding` |
|---|---|---|---|
| The LCP image above the fold | `eager` | `high` | `async` |
| Cards below the fold | `lazy` | `auto` | `async` |
| Footer and late sections | `lazy` | `low` | `async` |

Only one image is the LCP image on a page. Mark it, do not mark several.

A CSS background has no `loading` attribute: it loads at once wherever its block stands, together with the LCP image. Keep backgrounds small, and draw a large one below the first screen with a lazy `<img>`. `ds7 audit perf` advises above `perf.backgroundKB`.

---

## 4. Asset script

`npx ds7 images` writes the variants and `app/data/image-variants.json`, the manifest `UiImg` reads; `--check` fails when one of them is out of date. Commit the manifest with the images it describes. Only what is special to the project, such as taking pictures from a source folder and trimming their transparent margins, stays in a small script in `tools/`.

---

## 5. Licences and metadata

Every font, image, icon set, video and audio file the site ships has a row in the asset register, `docs/ASSETS.md` in the project. One row may cover a folder that shares a source and a licence.

| Column | Content |
| --- | --- |
| Path | file or folder in `public/` or the source folder |
| Source | where it came from: own work, a stock site with the item URL, a designer, a library |
| Author | the creator, as the licence requires it to be credited |
| Licence | SPDX identifier where one exists (`OFL-1.1`, `CC-BY-4.0`, `MIT`), otherwise the licence name and URL |
| Proof | where the licence or invoice is kept (path outside the public folder, or a document reference) |
| Credit | whether attribution is required, and where the site shows it |
| Limits | expiry date, number of uses, print or web only, no AI training, model or property release |
| AI | whether it is AI-generated or AI-altered, and the tool (`11-compliance/COMPLIANCE-RULES.md`, section 8) |

Rules:

- An asset without a row is not shipped. When an agent adds an asset, it adds the row in the same change; when the source is unknown, it asks the owner instead of guessing.
- A licence that needs a credit (`CC-BY-*`, some icon sets) gets it next to the asset or on a credits page linked from the footer.
- Fonts ship with their licence file. Not every desktop font licence covers web self-hosting.
- Stock and commissioned media stay within their licence limits; an expiry date is a release check.
- **Metadata:** copyright, creator and licence fields (IPTC, XMP) and C2PA manifests are rights-management and provenance information. Removing them can breach copyright law (Directive 2001/29 art. 7) and the AI Act labelling duty. `ds7 images strip` collects the rights fields (creator, copyright, credit, licence, usage terms, IPTC digital source type) from XMP, EXIF, IPTC and PNG text into one small XMP block and removes the rest; `ds7 images` and `ds7 images optimize` copy the same fields into the files they write. C2PA provenance (`C2PA` in WebP, `caBX` in PNG, JUMBF in APP11 of JPEG, `<c2pa:manifest>` in SVG) stays as it is. `--strip-rights` removes both. Any edit of a signed file, this one included, breaks the hash its C2PA signature covers, and re-encoding (`ds7 images`, `ds7 images optimize`) drops the manifest: a file whose signature must stay valid is published untouched, outside `images.strip.dirs`. The register is still needed: most files carry no rights fields at all.
- UI's source gallery reads optional `<image>.rights.json` sidecars in the viewer (`@ai.all/ui` 1.6.0+, [UI gallery](https://github.com/ai-all-ai/ui/blob/main/docs/GALLERY.md)); `docs/ASSETS.md` remains the production register checked by `ds7 audit licenses`.
- `ds7 audit licenses` checks that the register exists and holds no placeholder when `compliance.licenses.required` is `true`, verifies every file in `public/images/`, `public/fonts/` and `public/media/` is listed when `compliance.licenses.verifyFiles` is `true`, and checks dependency licences against `compliance.licenses.allow` (`CONFIG.md`).
