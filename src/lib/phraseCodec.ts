import characters from 'opencc-js/dict/STCharacters';

// Most OpenCC phrases convert character by character, but the phrase boundaries
// still matter for segmentation. Omit only redundant values, never the keys.
const table = new Map(characters.split('|').map(row => {
  const [from, to] = row.split(' ');
  return [from!, to!] as const;
}));
const expand = (key: string) => key + ' ' + Array.from(key, ch => table.get(ch) ?? ch).join('');

// OpenCC orders phrases by their first character. A tilde reuses the
// previous leading character. Keep full code points for non-BMP entries.
export function packPhrases(dictionary: string) {
  if (dictionary.includes('~')) throw new Error('Reserved OpenCC phrase delimiter');
  let previous = '';
  return dictionary.split('|').map(row => {
    const key = row.slice(0, row.indexOf(' '));
    const value = expand(key) === row ? key : row;
    const first = String.fromCodePoint(key.codePointAt(0)!);
    if (first === previous) return '~' + value.slice(first.length);
    previous = first;
    return '|' + value;
  }).join('').slice(1);
}

export function unpackPhrases(packed: string) {
  const rows: string[] = [];
  for (const group of packed.split('|')) {
    const first = String.fromCodePoint(group.codePointAt(0)!);
    for (const suffix of group.slice(first.length).split('~')) {
      const row = first + suffix;
      rows.push(row.includes(' ') ? row : expand(row));
    }
  }
  return rows.join('|');
}
