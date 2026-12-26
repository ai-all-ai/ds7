import type { ComputedRef } from 'vue';

/** A list or an object of the locale file as plain strings, for example `useLocaleData<{ title: string }[]>('home.cards')`. */
export function useLocaleData<T = unknown>(key: string): ComputedRef<T>;
