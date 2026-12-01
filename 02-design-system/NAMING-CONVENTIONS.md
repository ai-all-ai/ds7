# 02 · Naming conventions

Short, semantic class names keep HTML small and CSS readable. The rules are in `CSS-CONVENTIONS.md`, section 1; this page shows them on examples.

---

## 1. Examples

| Long name | DS7 name | Why |
|---|---|---|
| `.catalog-product-card` | `.product-card` or `.model-card` | The root says what reusable role it has, not where it appears |
| `.catalog-product-card--featured` | `.p-card.-top` | A modifier is a separate class |
| `.catalog-product-card__description` | `.product-card > p`, or `.product-card > .desc` when there are several | Use the tag first; a direct part is scoped with `>` |
| `.section-heading-eyebrow` | `.section-head > .kicker` | A short part name stays inside its root |
| `.overlap-panel` | `.panel.-overlap` | The difference is a modifier |
| `.hook-bill-calculator` | `.hook.-bill` | One component, one variant |
| `.button-variant-primary-large` | `.btn.-primary.-big` | Modifiers combine |
| `.menu.is-open` | `.menu-btn[aria-expanded='true']` | The state lives in the attribute the user needs |

---

## 2. Formula (guidance, not a rule)

```
.[component]         root: btn, hero, model-card, info-block
.-[modifier]         what differs from the base: -hor, -sm, -dark, -compact
.[part]              only when the tag is not enough; follow owned DOM levels with >
```

There is no closed list or character limit. Choose the shortest name that stays clear; do not repeat root, page or ancestor context in a part name. Check that a new part name is not already a root or a utility in the project. Nest selectors along the owned DOM hierarchy, and do not reach into slots or nested components.

---

## 3. Build-time minification

- Unused styles are removed when the site is generated. Only classes that appear in the output ship.
- The CSS minifier removes comments and shortens values (`#ffffff` → `#fff`).
- Component styles are inlined per page; global CSS is one cached file with a content hash in its name (`03-performance-web-vitals/CRITICAL-CSS.md`).
