// The functions the Nuxt module gives to pages: useSchema, useSchemaGraph, useSiteLink, useLocaleData. Nuxt is played by a small file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, tmp } from './helpers.mjs';

// each call is a new app: the two files with `#imports` pointed at the stand-in
async function app(t, { siteUrl = 'https://shop.test', messages = {} } = {}) {
  const dir = tmp(t);
  fs.writeFileSync(
    path.join(dir, 'imports.mjs'),
    `export const heads = [];
const app = {};
export const computed = (get) => ({ get value() { return get(); } });
export const onScopeDispose = () => {};
export const shallowReactive = (x) => x;
export const useHead = (x) => heads.push(x);
export const useNuxtApp = () => app;
export const useRuntimeConfig = () => ({ public: { siteUrl: ${JSON.stringify(siteUrl)} } });
const messages = ${JSON.stringify(messages)};
export const useI18n = () => ({
  tm: (key) => key.split('.').reduce((o, k) => o?.[k], messages) ?? {},
  rt: (v) => (typeof v === 'string' ? v : v.b.s),
});
`,
  );
  for (const file of ['schema', 'locale-data'])
    fs.writeFileSync(
      path.join(dir, `${file}.mjs`),
      fs
        .readFileSync(path.join(root, `nuxt/runtime/${file}.mjs`), 'utf8')
        .replace("'#imports'", "'./imports.mjs'")
        .replaceAll('import.meta.client', 'false'),
    );
  const load = (file) => import(pathToFileURL(path.join(dir, `${file}.mjs`)).href);
  return { ...(await load('schema')), ...(await load('locale-data')), ...(await load('imports')) };
}

test('blocks add their nodes and the page writes one graph', async (t) => {
  const { useSchema, useSchemaGraph, heads } = await app(t);
  useSchema(() => ({ '@type': 'Organization', '@id': '#org', name: 'Shop' }));
  useSchemaGraph();
  useSchema(() => [{ '@id': '#org', name: 'Other', telephone: '1' }, null]);
  useSchema(() => ({ '@type': 'FAQPage', name: '</script><b>' }));
  const [script] = heads[0].script.value;
  assert.equal(script.type, 'application/ld+json');
  assert.ok(!script.innerHTML.includes('<'), 'a text cannot close the script');
  assert.deepEqual(JSON.parse(script.innerHTML)['@graph'], [
    { '@type': 'Organization', '@id': '#org', name: 'Shop', telephone: '1' },
    { '@type': 'FAQPage', name: '</script><b>' },
  ]);
});

test('without a site address there is no graph, and a page without nodes has no script', async (t) => {
  const draft = await app(t, { siteUrl: '' });
  draft.useSchema(() => ({ '@type': 'Thing' }));
  draft.useSchemaGraph();
  assert.equal(draft.heads.length, 0);
  assert.equal(draft.useSiteLink()('/a'), '/a');
  const empty = await app(t);
  empty.useSchemaGraph();
  assert.deepEqual(empty.heads[0].script.value, []);
});

test('useSiteLink writes one form of an address', async (t) => {
  const link = (await app(t, { siteUrl: 'https://shop.test/' })).useSiteLink();
  assert.equal(link('/'), 'https://shop.test/');
  assert.equal(link('/a/'), 'https://shop.test/a');
  assert.equal(link('/a/?x=1'), 'https://shop.test/a?x=1');
  assert.equal(link('https://other.test/'), 'https://other.test/');
});

test('useLocaleData turns compiled messages into plain strings at any depth', async (t) => {
  const { useLocaleData } = await app(t, {
    messages: { cards: [{ title: 'A', type: 'text', points: [{ t: 0, b: { s: 'one' } }, 'two'] }] },
  });
  assert.deepEqual(useLocaleData('cards').value, [
    { title: 'A', type: 'text', points: ['one', 'two'] },
  ]);
});
