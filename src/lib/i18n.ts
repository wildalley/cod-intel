import { useCallback } from 'react';
import { useLang } from './lang';
import type { Lang } from '../data/dmz/terms';
import { EN_UI } from '../i18n/en-ui';
import { EN_DATA } from '../i18n/en-data';
import { EN_PATTERNS } from '../i18n/en-patterns';
import { toHant } from './hant';

// Interface and community text are written in Simplified Chinese and looked up
// by that text for English. Traditional is produced from the same Simplified
// text by the page-wide OpenCC pass (lib/hant.ts), so it needs no table.
// `{name}` placeholders are filled from vars after lookup.
const EN: Record<string, string> = { ...EN_DATA, ...EN_UI };

const fill = (text: string, vars?: Record<string, string | number>) =>
  vars ? text.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match)) : text;

const NUMBER = /\d+(?:[.,]\d+)*/g;

/** "爆头击杀 50 次" → EN_PATTERNS["爆头击杀 # 次"] with 50 put back. */
function numbered(zh: string): string | undefined {
  const numbers = zh.match(NUMBER);
  if (!numbers) return undefined;
  const pattern = EN_PATTERNS[zh.replace(NUMBER, '#')];
  if (!pattern) return undefined;
  // "#" takes the next number; "#2" a specific one when English reorders them.
  let i = 0;
  return pattern.replace(/#(\d)?/g, (_, index?: string) => (index ? numbers[Number(index) - 1] : numbers[i++]) ?? '#');
}

export function translate(zh: string, lang: Lang, vars?: Record<string, string | number>): string {
  // Traditional is converted here too, for text that never reaches the DOM
  // (alerts, canvas exports, file names); the DOM pass leaves it unchanged.
  if (lang === 'hant') return toHant(fill(zh, vars));
  if (lang !== 'en') return fill(zh, vars);
  const en = EN[zh] ?? numbered(zh);
  if (en === undefined && import.meta.env?.DEV && /[\u4e00-\u9fff]/.test(zh)) console.warn(`[i18n] missing English: ${zh}`);
  return fill(en ?? zh, vars);
}

/** `tr('全部隐藏')` → "Hide all" in English, the source text otherwise. */
export function useT() {
  const { lang } = useLang();
  return useCallback((zh: string, vars?: Record<string, string | number>) => translate(zh, lang, vars), [lang]);
}

/** Pick between a Chinese display name and its official English name. */
export const nameFor = (lang: Lang, zh: string | undefined, en: string) => (lang === 'en' || !zh ? en : zh);
