// `ds7 check`: the five gates. One test per gate, each on its own fresh project.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { project, cli, put, edit } from './helpers.mjs';

const check = (dir) => cli(dir, ['check', '--strict']);

test('a fresh project passes all five gates', (t) => {
  const r = check(project(t));
  assert.equal(r.status, 0, r.out);
  for (const g of [1, 2, 3, 4, 5]) assert.match(r.out, new RegExp(`Gate ${g} \\(`));
});

test('Gate 1 fails on a baked-in modifier', (t) => {
  const dir = project(t);
  put(
    dir,
    'app/components/ui/UiButton.vue',
    '<template><button class="btn-big">x</button></template>\n',
  );
  assert.match(check(dir).out, /✗ Gate 1/);
});

test('Gate 2 fails on a raw colour in a ui component', (t) => {
  const dir = project(t);
  put(
    dir,
    'app/components/ui/UiCard.vue',
    '<template><div class="card">x</div></template>\n<style>\n.card { color: #ff0000 }\n</style>\n',
  );
  const r = check(dir);
  assert.match(r.out, /✗ Gate 2/);
  assert.match(r.out, /raw color #ff0000/);
});

test('Gate 3 fails when a locale lacks a key of another locale', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/es.ts', "export default { hero: { title: 'A', sub: 'B' } }\n");
  put(dir, 'i18n/locales/en.ts', "export default { hero: { title: 'A' } }\n");
  const r = check(dir);
  assert.match(r.out, /✗ Gate 3/);
  assert.match(r.out, /missing in en \(present in es\): hero\.sub/);
});

test('Gate 3 passes when the locales have the same keys', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/es.ts', "export default { hero: { title: 'A' } }\n");
  put(dir, 'i18n/locales/en.ts', "export default { hero: { title: 'B' } }\n");
  assert.match(check(dir).out, /✓ Gate 3 \(Internationalisation\): Clean. 2 locales/);
});

test('Gate 3 does not take words inside strings, templates or comments for keys', (t) => {
  const dir = project(t);
  put(
    dir,
    'i18n/locales/es.ts',
    "export default {\n  // note: a comment\n  a: 'Nota: algo, b: c',\n  t: `x ${'y'} label: z`,\n  list: ['one: two'],\n}\n",
  );
  put(dir, 'i18n/locales/en.ts', "export default { a: 'Note', t: 'x', list: ['one'] }\n");
  assert.match(check(dir).out, /✓ Gate 3 \(Internationalisation\): Clean. 2 locales/);
});

test('Gate 3 reports a key written twice in one object', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/es.ts', "export default { hero: { title: 'A', title: 'B' } }\n");
  put(dir, 'i18n/locales/en.ts', "export default { hero: { title: 'A' } }\n");
  assert.match(check(dir).out, /key written twice in i18n\/locales\/es\.ts: hero\.title/);
});

test('Gate 3 compares locales kept as folders of files', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/es/home.json', '{ "title": "A", "sub": "B" }\n');
  put(dir, 'i18n/locales/en/home.json', '{ "title": "A" }\n');
  assert.match(check(dir).out, /missing in en \(present in es\): home\.sub/);
});

test('Gate 3 says so when there is one locale only', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/es.ts', "export default { a: 'A' }\n");
  assert.match(check(dir).out, /Gate 3 \(Internationalisation\): Clean. One locale/);
});

test('Gate 3 is off when i18n.check is false', (t) => {
  const dir = project(t);
  put(dir, 'i18n/locales/es.ts', "export default { a: 'A', b: 'B' }\n");
  put(dir, 'i18n/locales/en.ts', "export default { a: 'A' }\n");
  edit(dir, 'ds7.config.json', (s) => JSON.stringify({ ...JSON.parse(s), i18n: { check: false } }));
  assert.match(check(dir).out, /✓ Gate 3 \(Internationalisation\): Off/);
});

test('Gate 4 fails when docs/BRAND.md is missing', (t) => {
  const dir = project(t);
  fs.rmSync(path.join(dir, 'docs/BRAND.md'));
  assert.match(check(dir).out, /✗ Gate 4[\s\S]*docs\/BRAND\.md is missing/);
});

test('Gate 5 fails on a file outside every placement rule', (t) => {
  const dir = project(t);
  put(dir, 'app/stray.ts', 'export const x = 1;\n');
  const r = check(dir);
  assert.equal(r.status, 1);
  assert.match(r.out, /✗ Gate 5[\s\S]*app\/stray\.ts: no placement rule/);
});

test('Gate 5 passes a finding that ds7-baseline.json lists as known', (t) => {
  const dir = project(t);
  put(dir, 'app/stray.ts', 'export const x = 1;\n');
  cli(dir, ['layout', '--update-baseline']);
  const r = check(dir);
  assert.equal(r.status, 0, r.out);
});

test('Gate 5 is off without ds7.config.json, so older projects keep passing', (t) => {
  const dir = project(t);
  fs.rmSync(path.join(dir, 'ds7.config.json'));
  put(dir, 'app/stray.ts', 'export const x = 1;\n');
  const r = check(dir);
  assert.equal(r.status, 0, r.out);
  assert.ok(!r.out.includes('Gate 5'));
});

test('check without --strict reports problems but does not fail the exit code of a clean project', (t) => {
  assert.equal(cli(project(t), ['check']).status, 0);
});

const rawColour = (dir) =>
  put(
    dir,
    'app/components/ui/UiCard.vue',
    '<template><div class="card">x</div></template>\n<style>\n.card { color: #ff0000 }\n</style>\n',
  );

test('check --update-baseline accepts the current issues; --strict then passes until a new one appears', (t) => {
  const dir = project(t);
  rawColour(dir);
  assert.equal(cli(dir, ['check', '--strict']).status, 1);
  cli(dir, ['check', '--update-baseline']);
  const r = cli(dir, ['check', '--strict']);
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /Gate 2 \(Token Discipline\): Clean[\s\S]*\(1 known\)/);
  put(dir, 'app/components/ui/UiTag.vue', '<style>\n.tag { color: #00ff00 }\n</style>\n');
  assert.equal(cli(dir, ['check', '--strict']).status, 1);
});

test('check --json prints every gate with its issues', (t) => {
  const dir = project(t);
  rawColour(dir);
  const out = JSON.parse(cli(dir, ['check', '--json']).stdout);
  assert.equal(out.command, 'check');
  assert.equal(out.gates.find((g) => g.name === 'tokens').issues.length, 1);
  assert.equal(out.problems, 1);
});

test('check.gates switches a gate off by name', (t) => {
  const dir = project(t);
  rawColour(dir);
  edit(dir, 'ds7.config.json', (s) =>
    JSON.stringify({ ...JSON.parse(s), check: { gates: { tokens: false } } }),
  );
  const r = cli(dir, ['check', '--strict']);
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /Gate 2 \(Token Discipline\): Off/);
});

test('Gate 3 in phrases mode needs no file for the source language', (t) => {
  const dir = project(t);
  const mode = (s) => JSON.stringify({ ...JSON.parse(s), i18n: { mode: 'phrases', source: 'es' } });
  edit(dir, 'ds7.config.json', mode);
  put(
    dir,
    'i18n/locales/en.ts',
    "// 'Not': 'read'\nexport default {\n  'Hola: ven': 'Hello, come', // note\n  \"Llámanos\": `Call us`,\n}\n",
  );
  assert.match(check(dir).out, /✓ Gate 3 .*2 phrase\(s\) translated into 1 language/);
  put(dir, 'i18n/locales/uk.ts', "export default [['Hola: ven', 'Привіт'], ['Llámanos', '']]\n");
  assert.match(check(dir).out, /empty translation in uk: Llámanos/);
  put(dir, 'i18n/locales/uk.json', '[["Hola: ven", "Привіт"]]');
  put(dir, 'i18n/locales/uk.ts', "export default [['Hola: ven', 'Привіт']]\n");
  const r = check(dir);
  assert.match(r.out, /phrases without a translation in uk: Llámanos/);
  assert.match(r.out, /phrase written twice in i18n\/locales\/uk\.(ts|json): Hola: ven/);
});

const advice = (dir) => JSON.parse(cli(dir, ['check', '--json']).stdout).advice;
const settings = (dir, more) =>
  edit(dir, 'ds7.config.json', (s) => JSON.stringify({ ...JSON.parse(s), ...more }));

test('Gate 2 lists a token that nothing defines, as advice until tokens.undefined is "deny"', (t) => {
  const dir = project(t);
  put(
    dir,
    'app/components/ui/UiNote.vue',
    `<script setup>const tone = 'x'; const s = { '--from-script': tone, ['--tone-' + tone]: 1 }</script>
<template><i :style="s" style="--inline: 1px" class="note">x</i></template>
<style>
.note { --own: 1px; color: var(--no-such-token); margin: var(--own) var(--inline) var(--from-script) var(--tone-red);
  padding: var(--with-fallback, 1px) var(--from-kit); gap: var(--widget-gap); /* var(--in-comment) */ }
</style>
`,
  );
  put(dir, 'package.json', '{ "name": "x", "dependencies": { "kit": "1" } }');
  put(dir, 'node_modules/kit/kit.css', ':root { --from-kit: 1px }');
  settings(dir, { tokens: { known: ['--widget-*'] } });
  assert.deepEqual(
    advice(dir).filter((a) => a.includes('not defined')),
    ['var(--no-such-token) is not defined: app/components/ui/UiNote.vue'],
  );
  assert.match(check(dir).out, /✓ Gate 2[\s\S]*var\(--no-such-token\) is not defined/);
  settings(dir, { tokens: { undefined: 'deny', known: ['--widget-*'] } });
  assert.match(check(dir).out, /Gate 2 \(Token Discipline\): Found 1 issue/);
  settings(dir, { tokens: { undefined: false } });
  assert.ok(!advice(dir).some((a) => a.includes('not defined')));
});

test('Gate 3 lists text keys that the only language does not have', (t) => {
  const dir = project(t);
  put(
    dir,
    'i18n/locales/es.ts',
    "import { shared } from './shared'\nexport default {\n  home: { title: 'Hola', list: ['a', 'b'] },\n  shared,\n  legal: { ...shared },\n}\n",
  );
  put(
    dir,
    'app/pages/index.vue',
    `<script setup>
const { t } = useI18n()
const a = t('home.tittle'), b = t('home.title'), c = ownTexts<string[]>('home.lst'), e = useLocaleData('home.data'), d = t(\`home.\${a}\`)
</script>
<template><p :title="$t('home.list[0]')">{{ $t('home.titl') }} {{ $t('shared.any') }} {{ $t('legal.any') }} {{ $t('home.' + a) }} {{ $t('home') }}</p></template>
`,
  );
  put(dir, 'app/utils/other.ts', "export const x = t('not.a.translation')\n");
  settings(dir, { i18n: { functions: ['ownTexts'] } });
  const keys = () =>
    advice(dir)
      .filter((a) => a.startsWith('text key'))
      .map((a) => a.match(/: (\S+)/)[1]);
  assert.deepEqual(keys().sort(), ['home.data', 'home.lst', 'home.titl', 'home.tittle']);
  assert.match(check(dir).out, /✓ Gate 3[\s\S]*4 text key\(s\)/);
  settings(dir, { i18n: { usedKeys: 'deny' } });
  assert.match(check(dir).out, /Gate 3 \(Internationalisation\): Found 3 issue/);
  settings(dir, { i18n: { usedKeys: false } });
  assert.deepEqual(keys(), []);
});

test('Gate 2 lists colours that do not come from a token, as advice until tokens.colors is "deny"', (t) => {
  const dir = project(t);
  put(
    dir,
    'app/components/ui/UiTint.vue',
    `<template><p class="white" style="color: var(--color-text)">white, #fff</p></template>
<style scoped>
.white:hover { color: White; border: 1px solid hsl(0 0% 50% / 0.5); }
.ok { color: var(--color-text, #fff); background: color-mix(in srgb, var(--color-text), black 10%);
  mask: linear-gradient(#000, transparent); font-family: Teal; fill: currentColor; stroke: CanvasText;
  background-image: url(#abc); outline-color: oklch(from var(--color-text) l c h); /* color: #123456 */ }
</style>
`,
  );
  put(
    dir,
    'app/assets/css/blocks.css',
    `:root { --color-extra: #123456 }
@media (prefers-color-scheme: dark) { [data-theme='dark'] { --color-extra: hsl(1 2% 3%) } }
.hero { --tone: #abcdef; fill: rgb(var(--ink-rgb) / 55%); stroke: #0000; border-color: rgba(1, 2, 3, 0); outline: 1px solid rgb(0 0 0 / 0%); background: linear-gradient(var(--color-extra), #ff0) }
`,
  );
  const colours = () => advice(dir).filter((a) => a.startsWith('colour '));
  assert.deepEqual(colours(), [
    'colour #abcdef without a token in app/assets/css/blocks.css:3 (--tone)',
    'colour #ff0 without a token in app/assets/css/blocks.css:3 (background)',
    'colour White without a token in app/components/ui/UiTint.vue:3 (color)',
    'colour hsl(0 0% 50% / 0.5) without a token in app/components/ui/UiTint.vue:3 (border)',
  ]);
  assert.match(check(dir).out, /✓ Gate 2[\s\S]*colour White without a token/);
  settings(dir, { tokens: { themeFiles: ['app/assets/css/blocks.css'] } });
  assert.equal(colours().length, 2);
  settings(dir, { tokens: { colors: 'deny' } });
  assert.match(check(dir).out, /Gate 2 \(Token Discipline\): Found 4 issue/);
  settings(dir, { tokens: { colors: false } });
  assert.deepEqual(colours(), []);
});

test('Gate 3 lists texts that look untranslated and lists that are shorter, as advice until i18n.untranslated is "deny"', (t) => {
  const dir = project(t);
  put(
    dir,
    'i18n/locales/es.ts',
    `export default {
  title: 'Reparamos tu bici en casa', // 'a comment, with a comma'
  brand: 'La Motilla', short: 'Blog', phone: 'Tel. {n}', mail: 'info@shop.test hola@shop.test',
  cards: [{ 'title': 'Revisión a domicilio, hoy', tags: ['a', 'b'] }, { title: 'Dos' }, 'tres',],
};
`,
  );
  put(
    dir,
    'i18n/locales/en.json',
    JSON.stringify({
      title: 'Reparamos tu bici en casa',
      brand: 'La Motilla',
      short: 'Blog',
      phone: 'Tel. {n}',
      mail: 'info@shop.test hola@shop.test',
      cards: [{ title: 'Revisión a domicilio, hoy', tags: ['a', 'b'] }, { title: 'Two' }],
    }),
  );
  settings(dir, { i18n: { source: 'es' } });
  const lines = () => advice(dir).filter((a) => /^(?:same|shorter)/.test(a));
  assert.deepEqual(lines(), [
    'same text as in es: en title "Reparamos tu bici en casa"',
    'same text as in es: en cards "Revisión a domicilio, hoy"',
    'shorter list than in es: en cards has 2 of 3',
  ]);
  assert.match(check(dir).out, /✓ Gate 3[\s\S]*look untranslated/);
  settings(dir, { i18n: { source: 'es', sameAllowed: ['cards', 'ti*'] } });
  assert.deepEqual(lines(), []);
  settings(dir, { i18n: { source: 'es', untranslated: 'deny' } });
  assert.match(check(dir).out, /Gate 3 \(Internationalisation\): Found 3 issue/);
  settings(dir, { i18n: { untranslated: false } });
  assert.deepEqual(lines(), []);
});

test('Gate 3 takes the source language from nuxt.config, and Gate 5 accepts locale files by topic', (t) => {
  const dir = project(t);
  put(
    dir,
    'nuxt.config.ts',
    "export default defineNuxtConfig({ i18n: { defaultLocale: 'uk' } })\n",
  );
  put(dir, 'i18n/locales/en/home.ts', "export default { a: 'one two', list: [1, 2, 3] }\n");
  put(dir, 'i18n/locales/uk/home.ts', "export default { a: 'one two', list: [1, 2] }\n");
  const r = JSON.parse(cli(dir, ['check', '--json']).stdout);
  assert.deepEqual(r.advice, ['same text as in uk: en home.a "one two"']);
  assert.equal(r.gates.find((g) => g.name === 'layout').issues.length, 0);
});
