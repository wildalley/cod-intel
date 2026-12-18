import { EN_UI } from '../i18n/en-ui';
import { EN_DATA } from '../i18n/en-data';
import { EN_PATTERNS } from '../i18n/en-patterns';

const EN: Record<string, string> = { ...EN_DATA, ...EN_UI };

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

export const lookup = (text: string) => EN[text] ?? numbered(text);
