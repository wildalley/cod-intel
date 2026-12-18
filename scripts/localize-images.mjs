// Download every official image the synced snapshots reference into
// public/img/official/ (≤1600px for the lightbox, plus a 640px .sm copy for cards) and record url → local path in
// src/data/local-images.json, so pages load from this site instead of
// Activision's CDN. Run after arsenal:sync / map:sync; already-downloaded
// files are skipped.
//
//   npm run images:sync
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import sharp from 'sharp';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const SOURCES = ['../src/data/mp/official-arsenal.json', '../src/data/dmz/official-map.json'];
const OUT = new URL('../src/data/local-images.json', import.meta.url);
const DIR = new URL('../public/img/official/', import.meta.url);
const MAX_WIDTH = 1600;

const urls = new Set();
const collect = value => {
  if (typeof value === 'string') { if (/^https:\/\/imgs\.callofduty\.com\/.+\.(webp|png|jpe?g)$/i.test(value) && !value.includes('{')) urls.add(value); return; }
  if (value && typeof value === 'object') Object.values(value).forEach(collect);
};
for (const source of SOURCES) collect(JSON.parse(await readFile(new URL(source, import.meta.url), 'utf8')));

await mkdir(DIR, { recursive: true });
const map = {};
let fetched = 0;
for (const url of [...urls].sort()) {
  const file = url.split('/').pop().replace(/\.(png|jpe?g|webp)$/i, '.webp');
  const path = new URL(file, DIR).pathname;
  map[url] = `/img/official/${file}`;
  const small = path.replace(/\.webp$/, '.sm.webp');
  const exists = file => access(file).then(() => true, () => false);
  if (!(await exists(path))) {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': UA } });
    if (response.status === 404) {
      delete map[url];
      console.warn(`Official image unavailable: ${url}`);
      continue;
    }
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    const input = Buffer.from(await response.arrayBuffer());
    await sharp(input).resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path);
    fetched += 1;
  }
  if (!(await exists(small))) await sharp(path).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 76 }).toFile(small);
}
await writeFile(OUT, JSON.stringify(map, null, 1) + '\n');
console.log(`${urls.size} official images (${fetched} downloaded) -> ${DIR.pathname}`);
