// One JSON-LD graph per page, put together from parts. A block adds its node with useSchema(); the layout (or app.vue) calls
// useSchemaGraph() once and writes all of them. A draft without a site address writes nothing: every @id needs the domain.
import {
  computed,
  onScopeDispose,
  shallowReactive,
  useHead,
  useNuxtApp,
  useRuntimeConfig,
} from '#imports';

// the address of a page with the domain in front; without a site address the path stays as it is
export function useSiteLink() {
  const site = String(useRuntimeConfig().public.siteUrl || '').replace(/\/$/, '');
  return (path = '/') =>
    site && path.startsWith('/')
      ? site + (path === '/' ? '/' : path.replace(/\/(?=$|[?#])/, ''))
      : path;
}

const nodesOf = (app) => (app._ds7Schema ??= shallowReactive(new Set()));

// node: a function that returns one node, a list of nodes or nothing; it may read reactive data
export function useSchema(node) {
  if (!useRuntimeConfig().public.siteUrl) return;
  const nodes = nodesOf(useNuxtApp());
  nodes.add(node);
  if (import.meta.client) onScopeDispose(() => nodes.delete(node));
}

// Nodes with the same @id are one node: the later one fills in what the earlier one lacks.
export function mergeNodes(list) {
  const byId = new Map();
  const out = [];
  for (const node of list.flat().filter(Boolean)) {
    const id = node['@id'];
    const known = id && byId.get(id);
    if (known) {
      for (const [k, v] of Object.entries(node)) known[k] ??= v;
      continue;
    }
    const copy = { ...node };
    if (id) byId.set(id, copy);
    out.push(copy);
  }
  return out;
}

export function useSchemaGraph() {
  if (!useRuntimeConfig().public.siteUrl) return;
  const nodes = nodesOf(useNuxtApp());
  const script = computed(() => {
    const graph = mergeNodes([...nodes].map((node) => node()));
    if (!graph.length) return [];
    // "<" is escaped so that a text can not close the script element
    const text = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    return [
      {
        key: 'ds7-schema',
        type: 'application/ld+json',
        innerHTML: text.replace(/</g, '\\u003c'),
        tagPosition: 'bodyClose',
      },
    ];
  });
  useHead({ script });
}
