#!/usr/bin/env node
// Snapshot the official Hajin map markers (callofduty.com strategy guide) into
// src/data/dmz/official-map.json, so the site never calls Activision's API at
// runtime. Re-run after a patch adds markers:  node scripts/sync-official-map.mjs
import { writeFile } from 'node:fs/promises';

const API = 'https://map-vnext-server.infra-ext.activision.com/mapdata';
const MAP_PATH = '/content/atvi/callofduty/guides/web/en/modernwarfare4/dmz-maps/hajin';
const IMG_ORIGIN = 'https://imgs.callofduty.com';
const OUT = new URL('../src/data/dmz/official-map.json', import.meta.url);

async function json(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'cod-intel map sync' } });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

// Strip markup to plain paragraphs; the site renders its own layout.
const text = html => html
  .replace(/<\/(p|h\d|li)>/gi, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
  .split('\n').map(line => line.trim()).filter(Boolean);

const all = await json(`${API}/all?mapPath=${encodeURIComponent(MAP_PATH)}`);
const markers = all.features.map(feature => ({
  id: Number(feature.properties.mapId),
  name: feature.properties.name,
  category: feature.properties.category,
  x: feature.geometry.coordinates[0],
  y: feature.geometry.coordinates[1],
}));

// Only labelled places carry write-ups; utility pins (gas, ammo, UAV) are generic.
const detailed = markers.filter(m => m.category === 'poiLabel' || m.category.startsWith('dmz_fortress'));
const details = {};
for (const marker of detailed) {
  const detail = await json(`${API}/details?mapId=${marker.id}`);
  const paragraphs = [];
  const images = [];
  for (const block of detail.content ?? []) {
    if (block.text) paragraphs.push(...text(block.text));
    for (const item of Object.values(block.mediaItems ?? {})) {
      if (item.imgSrc) images.push({ src: IMG_ORIGIN + item.imgSrc, alt: item.altText ?? '' });
    }
  }
  // The first paragraph repeats the heading.
  if (paragraphs[0] === marker.name) paragraphs.shift();
  details[marker.id] = { paragraphs, images };
  await new Promise(resolve => setTimeout(resolve, 150));
}

const snapshot = {
  source: `https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin`,
  fetched: new Date().toISOString().slice(0, 10),
  // imgs.callofduty.com serves the same tiles as the guide's www host but does not
  // challenge non-browser clients (www's Akamai bot rules block headless Chrome).
  tiles: 'https://imgs.callofduty.com/cdn/blog/guides/maps/mw4/dmz/hajin/baselayer/v1/tiles/{z}/{x}/{y}.png',
  size: 4096,
  maxZoom: 4,
  markers,
  details,
};
await writeFile(OUT, JSON.stringify(snapshot, null, 1) + '\n');
console.log(`${markers.length} markers, ${Object.keys(details).length} details -> ${OUT.pathname}`);
