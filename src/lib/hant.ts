// Traditional Chinese for the whole page: the interface and community text are
// written in Simplified Chinese, so while 繁 is selected every text node and
// a few text attributes under the app root are converted with OpenCC (cn → Taiwan
// phrasing). Official Traditional names are already rendered by term(), and
// converting Traditional text again leaves it unchanged. Loaded on demand.
type Convert = (text: string) => string;

const ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'data-label'];
const CJK = /[\u4e00-\u9fff]/;
let convert: Convert | null = null;
let observer: MutationObserver | null = null;
let active = false;
const done = new WeakMap<Node, string>();

// Taiwan phrasing gets most of the vocabulary right (搜尋, 新增, 匯出, 預設, 資料)
// but misreads some game / site terms; these are put back after conversion.
export const HANT_FIXES: [wrong: string, right: string][] = [
  ['重新整理點', '刷新點'], // spawn point, not browser refresh
  ['重新整理地點', '刷新地點'],
  ['背包重新整理', '背包刷新'],
  ['引數', '參數'], // weapon stats, not a programming argument
  ['型別', '類型'],
  ['地圖示點', '地圖標點'], // 地图标点 split as 地图 + 标点, not 地 + 图标
  ['明瞭', '明了'], // 说明了 = "explained", not 明瞭
  ['重灌甲', '重裝甲'], // heavy armor, not 重灌 (reinstall)
  ['自動執行的', '自動運行的'], // trains run, programs execute
  ['仍在執行', '仍在運行'],
  ['游戲', '遊戲'], // 翻转游戏 segments as 翻转游 + 戏
];

export function makeConverter(base: Convert): Convert {
  return text => HANT_FIXES.reduce((out, [wrong, right]) => out.replaceAll(wrong, right), base(text));
}

async function loadConverter(): Promise<Convert> {
  if (convert) return convert;
  const { Converter } = await import('opencc-js/cn2t');
  convert = makeConverter(Converter({ from: 'cn', to: 'twp' }));
  return convert;
}

/** Convert one string (for canvas exports and other non-DOM text); identity until loaded. */
export const toHant = (text: string) => (convert && CJK.test(text) ? convert(text) : text);

// translate="no" marks text that must stay as written (the 简 / 繁 / EN labels).
const frozen = (el: Element | null) => Boolean(el?.closest('[translate="no"]'));

function fixText(node: Text) {
  const value = node.nodeValue ?? '';
  if (!CJK.test(value) || done.get(node) === value || frozen(node.parentElement)) return;
  const next = convert!(value);
  done.set(node, next);
  if (next !== value) node.nodeValue = next;
}

function fixElement(el: Element) {
  if (frozen(el)) return;
  for (const name of ATTRS) {
    const value = el.getAttribute(name);
    if (value && CJK.test(value)) {
      const next = convert!(value);
      if (next !== value) el.setAttribute(name, next);
    }
  }
}

function sweep(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) { fixText(root as Text); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  fixElement(root as Element);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) fixText(node as Text);
    else fixElement(node as Element);
  }
}

export async function startHant() {
  active = true;
  await loadConverter();
  if (!active || observer) return;
  sweep(document.body);
  document.title = convert!(document.title);
  observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') fixText(record.target as Text);
      else if (record.type === 'attributes') fixElement(record.target as Element);
      else record.addedNodes.forEach(sweep);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

/** Stop converting; the caller remounts the app so React restores the Simplified text. */
export function stopHant() {
  active = false;
  observer?.disconnect();
  observer = null;
}
