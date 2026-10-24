import { useCallback, useSyncExternalStore } from 'react';
import { STORAGE_PREFIX } from './storage';
import { term, type Lang } from '../data/dmz/terms';

// Display language for official game names (places, threat levels, vehicles…).
// A tiny external store so any component can read it without a provider.
const KEY = `${STORAGE_PREFIX}lang`;
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    const value = localStorage.getItem(KEY);
    if (value === 'hans' || value === 'hant' || value === 'en') return value;
  } catch { /* storage blocked */ }
  return 'hans';
}

let current: Lang = read();

export function setLang(next: Lang) {
  current = next;
  try { localStorage.setItem(KEY, next); } catch { /* keep in memory only */ }
  document.documentElement.lang = next === 'hans' ? 'zh-CN' : next === 'hant' ? 'zh-TW' : 'en';
  listeners.forEach(listener => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Current language plus `t(englishName)` for official names. */
export function useLang() {
  const lang = useSyncExternalStore(subscribe, () => current);
  const t = useCallback((name: string) => term(name, lang), [lang]);
  return { lang, t, setLang };
}
