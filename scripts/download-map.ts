#!/usr/bin/env tsx
// One-click download of the official Hajin Tac-Map.
//
//   npm run map:download                       # maps/hajin.jpg + maps/hajin-labeled-hans.jpg
//   npm run map:download -- --png              # lossless PNG as well (~35 MB each)
//   npm run map:download -- --lang hant        # labels in Traditional Chinese (hans | hant | en | all)
//   npm run map:download -- --tiles            # also save z0–4 tiles to public/tiles/ (webp) — the map page serves these
//   npm run map:download -- --out ~/Pictures   # choose the output folder
//
// Tiles come from the official map guide's CDN; already-downloaded tiles are
// reused from maps/.cache, so re-runs are fast.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { GRID, GRID_LETTERS, OFFICIAL_MAP, categoryOf } from '../src/data/dmz/map';
import { EXFILS } from '../src/data/dmz/exfils';
import { term, type Lang } from '../src/data/dmz/terms';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};

const outDir = resolve(option('out', join(root, 'maps')).replace(/^~(?=\/)/, process.env.HOME ?? '~'));
const langArg = option('lang', 'hans');
const langs: Lang[] = langArg === 'all' ? ['hans', 'hant', 'en'] : [langArg as Lang];
if (!langs.every(l => ['hans', 'hant', 'en'].includes(l))) {
  console.error('--lang must be hans, hant, en or all');
  process.exit(1);
}
const MAX = OFFICIAL_MAP.maxZoom;
const TILE = 256;
const tileVersion = createHash('sha256').update(OFFICIAL_MAP.tiles).digest('hex').slice(0, 12);
const cacheDir = join(root, 'maps', '.cache', tileVersion);
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';

const exists = (path: string) => access(path).then(() => true, () => false);
const tileUrl = (z: number, x: number, y: number) => OFFICIAL_MAP.tiles.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y));

async function fetchTile(z: number, x: number, y: number): Promise<Buffer> {
  const cached = join(cacheDir, String(z), String(x), `${y}.png`);
  if (await exists(cached)) return readFile(cached);
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(tileUrl(z, x, y), { headers: { 'User-Agent': UA } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = Buffer.from(await response.arrayBuffer());
      await mkdir(dirname(cached), { recursive: true });
      await writeFile(cached, body);
      return body;
    } catch (error) {
      if (attempt >= 4) throw new Error(`tile ${z}/${x}/${y}: ${(error as Error).message}`);
      await new Promise(r => setTimeout(r, 500 * attempt));
    }
  }
}

/** Download every tile of zoom z with limited concurrency, reporting progress. */
async function downloadZoom(z: number): Promise<Map<string, Buffer>> {
  const n = 2 ** z;
  const jobs: [number, number][] = [];
  for (let x = 0; x < n; x += 1) for (let y = 0; y < n; y += 1) jobs.push([x, y]);
  const out = new Map<string, Buffer>();
  let done = 0;
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const [x, y] = job;
      out.set(`${x}/${y}`, await fetchTile(z, x, y));
      done += 1;
      if (process.stdout.isTTY) process.stdout.write(`\r  z${z}: ${done}/${n * n} 块瓦片`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  process.stdout.write(process.stdout.isTTY ? '\n' : `  z${z}: ${n * n} 块瓦片\n`);
  return out;
}

const escape = (text: string) => text.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);

/** Grid, place names and key markers as one SVG the size of the map. */
function overlaySvg(lang: Lang, size: number): string {
  const font = lang === 'hant' ? 'Noto Sans CJK TC' : lang === 'hans' ? 'Noto Sans CJK SC' : 'Inter, Noto Sans';
  const parts: string[] = [];
  const { originX, originY, cell, cols, rows } = GRID;
  for (let c = 0; c <= cols; c += 1) parts.push(`<line x1="${originX + c * cell}" y1="${originY}" x2="${originX + c * cell}" y2="${originY + rows * cell}" />`);
  for (let r = 0; r <= rows; r += 1) parts.push(`<line x1="${originX}" y1="${originY + r * cell}" x2="${originX + cols * cell}" y2="${originY + r * cell}" />`);
  const grid = `<g stroke="#edeae3" stroke-opacity="0.45" stroke-width="2">${parts.join('')}</g>`;
  const gridLabels: string[] = [];
  for (let c = 0; c < cols; c += 1) gridLabels.push(`<text x="${originX + (c + 0.5) * cell}" y="${originY + 34}">${GRID_LETTERS[c]}</text>`);
  for (let r = 0; r < rows; r += 1) gridLabels.push(`<text x="${originX + 26}" y="${originY + (r + 0.5) * cell + 10}">${r + 1}</text>`);

  const pins: string[] = [];
  for (const marker of OFFICIAL_MAP.markers) {
    const meta = categoryOf(marker);
    if (meta.group === 'poi' || meta.group === 'utility') continue;
    const shape = meta.group === 'fortress'
      ? `<circle cx="${marker.x}" cy="${marker.y}" r="13" />`
      : `<rect x="${marker.x - 11}" y="${marker.y - 11}" width="22" height="22" />`;
    pins.push(`<g stroke="${meta.color}" stroke-width="3" fill="rgba(10,12,10,0.85)">${shape}</g>`);
  }
  for (const c of EXFILS) {
    pins.push(`<g stroke="#73c08f" stroke-width="3" fill="rgba(15,15,16,0.7)"><circle cx="${c.x}" cy="${c.y}" r="16" /></g><text x="${c.x}" y="${c.y + 7}" fill="#73c08f" font-size="20" font-weight="800" text-anchor="middle">↑</text>`);
  }

  const labels: string[] = [];
  for (const marker of OFFICIAL_MAP.markers) {
    if (marker.category !== 'poiLabel' && marker.category !== 'poiLabelSecondary') continue;
    const primary = marker.category === 'poiLabel';
    const name = escape(term(marker.name, lang));
    labels.push(primary
      ? `<text x="${marker.x}" y="${marker.y - 30}" font-size="44" font-weight="800" fill="#ffffff">${name}</text>`
        + (lang === 'en' ? '' : `<text x="${marker.x}" y="${marker.y + 6}" font-size="22" font-weight="700" fill="#edeae3" letter-spacing="2">${escape(marker.name.toUpperCase())}</text>`)
      : `<text x="${marker.x}" y="${marker.y}" font-size="26" font-weight="600" fill="#d8dcc9">${name}</text>`);
  }

  const legend = [
    ['#e0564c', '●', term('Fortress', lang)],
    ['#e3a840', '■', term('Compound', lang)],
    ['#e0564c', '■', term('Lieutenant Tower', lang)],
    ['#edeae3', '■', term('UAV Tower', lang)],
    ['#73c08f', '◌', lang === 'en' ? 'Exfil (community-marked pool)' : `${term('Exfil', lang)}（社区标注）`],
  ].map(([color, glyph, text], i) => `<text x="${originX}" y="${originY + rows * cell + 70 + i * 36}" font-size="26"><tspan fill="${color}" font-weight="800">${glyph}</tspan><tspan fill="#edeae3" dx="12">${escape(text!)}</tspan></text>`).join('');
  const credit = `<text x="${size - 40}" y="${size - 40}" font-size="22" fill="#aaa69d" text-anchor="end">Base map and markers ©/TM/® 2026 Activision Publishing, Inc. · callofduty.com Hajin guide · grid fitted by COD Intel</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" font-family="${font}">
  <style>text { paint-order: stroke; stroke: #000; stroke-width: 6px; stroke-linejoin: round; }</style>
  ${grid}
  <g fill="#edeae3" font-size="30" font-weight="800" text-anchor="middle">${gridLabels.join('')}</g>
  ${pins.join('')}
  <g text-anchor="middle">${labels.join('')}</g>
  ${legend}
  ${credit}
</svg>`;
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const size = TILE * 2 ** MAX;
  console.log(`下载官方 Hajin 地图（${size}×${size}）→ ${outDir}`);

  const tiles = await downloadZoom(MAX);
  const composites = [...tiles].map(([key, input]) => {
    const [x, y] = key.split('/').map(Number);
    return { input, left: x! * TILE, top: y! * TILE };
  });
  const base = await sharp({ create: { width: size, height: size, channels: 4, background: '#0b0e0c' } })
    .composite(composites).png().toBuffer();
  const png = flag('png');
  const basePath = join(outDir, 'hajin.jpg');
  await sharp(base).jpeg({ quality: 90 }).toFile(basePath);
  if (png) await writeFile(join(outDir, 'hajin.png'), base);
  console.log(`  ✓ ${basePath}${png ? '（另存 hajin.png）' : ''}`);

  for (const lang of langs) {
    const svg = Buffer.from(overlaySvg(lang, size));
    const labeled = sharp(base).composite([{ input: svg }]);
    const path = join(outDir, `hajin-labeled-${lang}.jpg`);
    if (png) {
      const buffer = await labeled.png().toBuffer();
      await writeFile(join(outDir, `hajin-labeled-${lang}.png`), buffer);
      await sharp(buffer).jpeg({ quality: 90 }).toFile(path);
    } else {
      await labeled.jpeg({ quality: 90 }).toFile(path);
    }
    console.log(`  ✓ ${path}`);
  }

  if (flag('tiles')) {
    const tileRoot = join(root, 'public', 'tiles');
    for (let z = 0; z <= MAX; z += 1) {
      const zoomTiles = z === MAX ? tiles : await downloadZoom(z);
      for (const [key, body] of zoomTiles) {
        const [x, y] = key.split('/');
        const path = join(tileRoot, String(z), x!, `${y}.webp`);
        await mkdir(dirname(path), { recursive: true });
        await sharp(body).webp({ quality: 82 }).toFile(path);
      }
    }
    console.log(`  ✓ 瓦片已保存到 ${tileRoot}；页面默认使用本站瓦片，缺失时回退到官方 CDN`);
  }

}

main().catch(error => {
  console.error(`\n下载失败：${(error as Error).message}`);
  process.exit(1);
});
