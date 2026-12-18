import { loadEnglish } from './english';
import { useCallback, useSyncExternalStore } from 'react';
import { STORAGE_PREFIX } from './storage';
import { term, type Lang } from '../data/dmz/terms';
import { startHant, stopHant } from './hant';

// Display language: official game names come from TERMS / the official
// trilingual data, interface text from lib/i18n (English) or the page-wide
// OpenCC pass (Traditional). A tiny external store, no provider needed.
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
let requested = current;
export const initialLanguage = current === 'en' ? loadEnglish().catch(() => {
  current = requested = 'hans';
  applyDocument(current);
}) : undefined;

export async function setLang(next: Lang) {
  requested = next;
  if (next === 'en') {
    try { await loadEnglish(); } catch { return; }
    if (requested !== next) return;
  }
  current = next;
  try { localStorage.setItem(KEY, next); } catch { /* keep in memory only */ }
  applyDocument(next);
  listeners.forEach(listener => listener());
}

function applyDocument(lang: Lang) {
  document.documentElement.lang = lang === 'hans' ? 'zh-CN' : lang === 'hant' ? 'zh-TW' : 'en';
  if (lang !== 'hant') { stopHant(); return; }
  void startHant().catch(() => {
    if (current === 'hant') {
      stopHant();
      current = 'hans';
      document.documentElement.lang = 'zh-CN';
      listeners.forEach(listener => listener());
    }
  });
}
if (typeof document !== 'undefined') applyDocument(current);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Current language plus `t(englishName)` for official names (see lib/i18n for interface text). */
export function useLang() {
  const lang = useSyncExternalStore(subscribe, () => current);
  const t = useCallback((name: string) => term(name, lang), [lang]);
  return { lang, t, setLang };
}
