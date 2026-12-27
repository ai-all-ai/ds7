# Atomic Design and component levels

Components are organised in five levels, after [Brad Frost's Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/). Each level depends only on the levels below it. The goal is that a block works anywhere: on a page, in a sidebar, in a modal, or nested inside another block.

---

## 1. Levels

```text
[1. Atoms]       indivisible parts: button, icon, badge, field, price
      │
[2. Molecules]   small groups of atoms: product card, plan card, slider controls
      │
[3. Organisms]   self-contained widgets: card slider, feature grid, FAQ, calculator
      │
[4. Templates]   section layouts that compose organisms
      │
[5. Pages]       routes: fetch data, set SEO, pass props
```

---

## 2. Rules per level

### Atoms — `app/components/ui/`
- Examples: `UiButton`, `UiIcon`, `UiPrice`, `UiBadge`, `UiField`, `UiLink`.
- Know nothing about pages, products or application state.
- Styled with a base class and short modifiers: `.btn.-sun`, `.btn.-sm`, `.btn.-outline`.

### Molecules — `app/components/ui/`
- Examples: `UiProductCard`, `UiSectionHeading`, `UiFeatureCard`, `UiPlanCard`, `UiSliderNav`.
- Built only from atoms and plain markup. Typed props and slots. No side effects.
- Must look right in a four-column grid and in a narrow sidebar. Use container queries.

### Organisms — `app/components/ui/`, `sections/`, `site/`
- Examples: `UiCardSlider`, `UiFeatureGrid`, `UiFaq`, `CalcPanel`, `SiteHeader`, `SiteFooter`.
- Own their local state: scroll position, active tab, open accordion item.
- Work through slots. A slider does not know that it shows products; it shows whatever molecules it receives.

### Templates and sections — `app/components/sections/`
- Compose organisms into a complete block of a page.
- No URL-specific logic and no hard-coded page content.

### Pages — `app/pages/`
Pages do three things only:
1. Call composables that read data from `app/data/`.
2. Set page metadata (`usePageSeo`).
3. Pass data to sections as props.

Pages do not contain inline card markup, custom sliders or bespoke grids.

## 3. Migrating `is-*` state classes

An `is-*` class is a legacy mechanism for component state. It is kept for migration but is not
the source of truth. The source of truth stays with native state, an ARIA state or `data-state`.

| Legacy pattern | Migrate to | Reason |
| --- | --- | --- |
| `is-active` on a selected item | `aria-current="page"` or `data-state="active"` | Current location and application state are distinct. |
| `is-open` on a menu or accordion | `aria-expanded="true"` and the native panel state | Screen readers and CSS read the same state. |
| `is-loading` | `aria-busy="true"` and `[data-state='loading']` | The first describes assistive behavior; the second describes styling. |
| `is-disabled` | `disabled`, `aria-disabled="true"` or `:disabled` | Use native controls first. |
| `is-invalid` | `aria-invalid="true"` and the linked error text | An error is described, not only coloured. |
| `is-hidden` | `hidden`, `inert` or `aria-hidden="true"` plus an inert fallback | Hidden content must not retain keyboard focus. |

```html
<!-- Legacy -->
<button class="menu-btn is-open" aria-expanded="true">Menu</button>

<!-- Migrated -->
<button class="menu-btn" aria-expanded="true" data-state="open">Menu</button>
```

```css
/* Use data-state only for styling that ARIA/native state cannot express. */
.menu-btn[aria-expanded='true'] {
  /* accessible open state */
}

.menu-btn[data-state='open'] {
  /* app-specific visual state */
}
```

Migration rules:

1. Use native state first.
2. Use ARIA when the state describes accessible behavior.
3. Use `data-state` for application state that CSS must style.
4. Remove the `is-*` class in the same change that establishes the new state.
5. Add an entry to `ds7/local/RECURRING-RULES.md` only for a project-specific exception.
6. Start with `guard.stateClasses: "warn"`, then move to `"deny"` after migration.

Do not move between mechanisms in separate releases. A temporary migration may keep both
mechanisms, but a button or component must not use two mechanisms as independent sources of truth.

---

## 3. Embedding rule

Every component must be placeable:
1. in normal page flow;
2. inside a modal;
3. inside a tab or a calculator panel;
4. inside a narrow sidebar or a drawer.

Size comes from the parent box (`@container`), not from the screen (`@media`).

---

## 4. Brand first

Levels are built top-down from the brandbook. Atoms come from tokens and the sandbox entries in `02-design-system/BRANDBOOK-SANDBOX.md`. A component that exists only in a page is not finished until it is in the sandbox.
