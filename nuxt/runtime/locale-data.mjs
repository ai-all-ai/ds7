// useLocaleData('home.cards'): a list or an object of the locale file as plain strings, for cards, questions and slides whose whole
// text lives in the locale file. tm() of vue-i18n returns compiled messages; every leaf goes through rt().
import { computed, useI18n } from '#imports';

// in a build a message is a function or a tree with a number as its type (short names)
const compiled = (v) =>
  typeof v === 'function' ||
  (!!v &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    (typeof v.type === 'number' || typeof v.t === 'number') &&
    ('body' in v || 'b' in v));

export function useLocaleData(key) {
  const { tm, rt } = useI18n();
  const plain = (v) => {
    if (compiled(v)) return rt(v);
    if (Array.isArray(v)) return v.map(plain);
    if (v && typeof v === 'object')
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]));
    return typeof v === 'string' ? rt(v) : v;
  };
  return computed(() => plain(tm(key)));
}
