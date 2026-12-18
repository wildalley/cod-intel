import { useCallback } from 'react';
import { useLang } from './lang';
import type { Lang } from '../data/dmz/terms';
import { english } from './english';
import { chineseText } from '../i18n/zh-names';
import { toHant } from './hant';

// Interface and community text are written in Simplified Chinese and looked up
// by that text for English. Traditional is produced from the same Simplified
// text by the page-wide OpenCC pass (lib/hant.ts), so it needs no table.
// `{name}` placeholders are filled from vars after lookup.

const fill = (text: string, vars?: Record<string, string | number>) =>
  vars ? text.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match)) : text;

export function translate(zh: string, lang: Lang, vars?: Record<string, string | number>): string {
  // Traditional is converted here too, for text that never reaches the DOM
  // (alerts, canvas exports, file names); the DOM pass leaves it unchanged.
  if (lang === 'hant') return toHant(fill(chineseText(zh), vars));
  if (lang !== 'en') return fill(chineseText(zh), vars);
  const en = english(zh);
  if (en === undefined && import.meta.env?.DEV && /[\u4e00-\u9fff]/.test(zh)) console.warn(`[i18n] missing English: ${zh}`);
  return fill(en ?? zh, vars);
}

/** `tr('全部隐藏')` → "Hide all" in English, the source text otherwise. */
export function useT() {
  const { lang } = useLang();
  return useCallback((zh: string, vars?: Record<string, string | number>) => translate(zh, lang, vars), [lang]);
}

/** Pick between a Chinese display name and its official English name. */
export const nameFor = (lang: Lang, zh: string | undefined, en: string) => (lang === 'en' ? en : translate(zh || en, lang));
