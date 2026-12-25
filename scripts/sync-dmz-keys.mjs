#!/usr/bin/env node
/**
 * Sync & audit Hajin DMZ key data against COD Central's live interactive map
 * (https://codcentral.net/blog/mw4-dmz-keys/).
 *
 * Coordinate transform (verified against all 22 shared official place labels in landmarks.ts):
 *   x = Math.round(600 + leftPercent * 28.8)
 *   y = Math.round(740 + topPercent * 27)
 *
 * Usage:
 *   node scripts/sync-dmz-keys.mjs --check   (default: audit diffs without writing)
 *   node scripts/sync-dmz-keys.mjs --dump    (print normalized upstream pins as JSON)
 *   node scripts/sync-dmz-keys.mjs --write   (update verified coords/rarity/bank pins in hajin-keys-update.json)
 */
import fs from 'node:fs';
import path from 'node:path';

const SOURCE_URL = 'https://codcentral.net/blog/mw4-dmz-keys/';
const DATA_PATH = path.resolve('src/data/dmz/hajin-keys-update.json');

// Map COD Central marker slugs -> our stable internal key IDs
const SLUG_TO_ID = {
  'key-air-base-drc-weapons-locker': 'air-base-drc',
  'key-air-base-armory-card': 'air-base-armory-card',
  'key-bank-branch-vault-access-1': 'bank-vault',
  'key-bank-branch-vault-access-2': 'bank-vault',
  'key-bank-branch-vault-access-3': 'bank-vault',
  'key-blackmarket-weapons-locker-1': 'black-market-locker',
  'key-blackmarket-weapons-locker-2': 'black-market-locker',
  'key-coin-mining-den': 'coin-mining-den',
  'key-commandant-office': 'commandant-office',
  'key-counting-room-vault': 'counting-room',
  'key-downtown-branch-lobby-main': 'downtown-branch-lobby-main',
  'key-executive-arms-auction': 'executive-auction',
  'key-field-depot': 'field-depot',
  'key-fire-station-storage-1': 'fire-station-storage-key',
  'key-fire-station-storage-2': 'fire-station-storage-key',
  'key-fire-station-storage-3': 'fire-station-storage-key',
  'key-gangbyeon-apartment-a': 'gangbyeon-a',
  'key-gangbyeon-apartment-b': 'gangbyeon-b',
  'key-gas-station-electrical-room': 'construction-gas-electrical',
  'key-goranis-scout-overlook': 'goranis-scout-overlook',
  'key-gun-store-weapons-locker-1': 'gun-store-locker',
  'key-gun-store-weapons-locker-2': 'gun-store-locker',
  'key-haejeok-radio-station': 'haejeok-radio',
  'key-haksan-school-armory': 'haksan-armory',
  'key-hanex-guard-station': 'hanex-guard',
  'key-hanwoori-art-records-room': 'hanwoori-records',
  'key-hazard-storehouse': 'hazard-storehouse',
  'key-hoesik-supply-room': 'hoesik-supply',
  'key-hospital-chemical-lab': 'hospital-chemical-lab-key',
  'key-hospital-chemical-lockers': 'hospital-chemical-lockers',
  'key-hotel-lucera-entrance': 'hotel-lucera-lobby',
  'key-imjin-mill-foremans-office': 'mill-foreman',
  'key-iskras-control-room': 'iskra-control',
  'key-jang-uis-converted-power-room': 'jang-ui-power',
  'key-jin-taes-private-lounge': 'jin-tae-lounge',
  'key-kangs-arms-incinerator': 'kang-incinerator',
  'key-lucera-suite-703-bedroom': 'lucera-703',
  'key-mechanics-shack': 'mechanic-shack',
  'key-militia-arms-depot': 'militia-depot',
  'key-mill-bunker': 'rice-mill-bunker',
  'key-mill-explosives-lab': 'mill-explosives-lab',
  'key-mirae-electrical-room': 'mirae-electrical',
  'key-netshin-it-room': 'netshin-it',
  'key-netshin-security-office': 'netshin-security-office',
  'key-old-barber-shop': 'old-barber',
  'key-police-station-armory-1': 'police-armory-pyonghwa',
  'key-police-station-armory-2': 'police-armory-pyonghwa',
  'key-police-station-armory-3': 'police-armory-pyonghwa',
  'key-police-station-armory-4': 'police-armory-pyonghwa',
  'key-police-station-armory-5': 'police-armory-pyonghwa',
  'key-police-weapon-depository': 'police-depository',
  'key-prison-encampment-storage': 'prison-encampment',
  'key-rail-depot-storage': 'rail-depot',
  'key-re-education-center-annex': 're-ed-annex',
  'key-reactor-02-control-room': 'reactor-control',
  'key-reactor-drc-locker': 'reactor-drc',
  'key-rozes-highrise-armory': 'roze-armory',
  'key-shop-records-room': 'shop-records',
  'key-shopping-drc-locker': 'shopping-drc',
  'key-south-block-armory': 'south-block-armory',
  'key-supreme-leaders-bunker-access-card': 'supreme-leader-card',
  'key-the-chemists-secure-armory': 'chemist-armory',
  'key-the-citadel-main-control-room': 'the-citadel-main-control-room',
  'key-the-citadel-secondary-control-room': 'the-citadel-secondary-control-room',
  'key-the-citadel-south-wing': 'citadel-south',
  'key-the-doctors-command-office': 'doctor-office',
  'key-the-grid-side-access': 'the-grid-side-access',
  'key-underground-propaganda-store-room': 'propaganda-store',
  'key-utility-maintenance-storage': 'utility-maintenance-storage',
  'key-vault-armory': 'vault-armory',
  'key-weapons-mod-workshop': 'weapons-mod-workshop',
};

function decodeHtml(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function parsePin(tag) {
  const attrs = {};
  for (const m of tag.matchAll(/([a-z-]+)="([^"]*)"/gi)) {
    attrs[m[1]] = decodeHtml(m[2]);
  }
  const left = Number(attrs.style?.match(/left:\s*([\d.]+)%/)?.[1]);
  const top = Number(attrs.style?.match(/top:\s*([\d.]+)%/)?.[1]);
  const x = Number.isFinite(left) ? Math.round(600 + left * 28.8) : null;
  const y = Number.isFinite(top) ? Math.round(740 + top * 27) : null;
  return {
    slug: attrs['data-slug'] || '',
    layer: attrs['data-layer'] || '',
    name: attrs['data-name'] || '',
    grid: attrs['data-grid'] || '',
    rarity: attrs['data-rarity'] || '',
    verified: attrs['data-verified'] === '1',
    link: attrs['data-link'] ? `https://codcentral.net${attrs['data-link']}` : '',
    text: attrs['data-text'] || '',
    sub: attrs['data-sub'] || '',
    x,
    y,
  };
}

async function fetchUpstream() {
  const res = await fetch(SOURCE_URL, { headers: { 'user-agent': 'cod-intel-sync/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${SOURCE_URL}`);
  const html = await res.text();
  const hajin = html.split('data-map="x01"')[0];
  const tags = [...hajin.matchAll(/<button[^>]*class="[^"]*dmzm-pin[^"]*"[^>]*>/gi)].map(m => m[0]);
  const pins = tags.map(parsePin);
  return {
    keys: pins.filter(p => p.layer === 'key'),
    banks: pins.filter(p => p.layer === 'bank'),
    hidden: pins.filter(p => p.layer === 'hidden'),
  };
}

const args = new Set(process.argv.slice(2));
const mode = args.has('--write') ? 'write' : args.has('--dump') ? 'dump' : 'check';

const upstream = await fetchUpstream();
const local = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const localById = new Map(local.map(row => [row.id, row]));

if (mode === 'dump') {
  console.log(JSON.stringify(upstream, null, 2));
  process.exit(0);
}

// Group upstream keys by internal id
const grouped = new Map();
const unmapped = [];
for (const pin of upstream.keys) {
  const id = SLUG_TO_ID[pin.slug];
  if (!id) {
    unmapped.push(pin);
    continue;
  }
  if (!grouped.has(id)) grouped.set(id, []);
  grouped.get(id).push(pin);
}

let missingCount = 0;
let driftCount = 0;
let updatedCount = 0;

console.log(`Upstream COD Central Hajin pins: ${upstream.keys.length} keys (${grouped.size} unique IDs), ${upstream.banks.length} banks, ${upstream.hidden.length} hidden rooms`);
console.log(`Local hajin-keys-update.json entries: ${local.length}\n`);

if (unmapped.length) {
  console.log('Unmapped upstream slugs:');
  for (const p of unmapped) console.log(`  - ${p.slug} (${p.name}) @ (${p.x}, ${p.y}) ${p.grid}`);
  console.log('');
}

for (const [id, pins] of grouped) {
  const row = localById.get(id);
  if (!row) {
    missingCount++;
    const p = pins[0];
    console.log(`[MISSING] ${id} | ${p.name} | (${p.x}, ${p.y}) ${p.grid} | rarity=${p.rarity} | verified=${p.verified}`);
    console.log(`          sub: ${p.sub}`);
    continue;
  }
  const first = pins[0];
  if (mode === 'write') {
    if (first.rarity && row.rarity !== first.rarity) {
      row.rarity = first.rarity;
      updatedCount++;
    }
    if (first.verified && !row.verified) {
      row.verified = true;
      updatedCount++;
    }
    if (first.link && !row.guide) {
      row.guide = first.link;
      updatedCount++;
    }
  }
  // Check coordinate drift per pin (nearest match)
  for (const up of pins) {
    const nearest = row.pins.reduce((best, lp) => {
      const d = Math.hypot(lp.x - up.x, lp.y - up.y);
      return !best || d < best.d ? { lp, d } : best;
    }, null);
    if (!nearest || nearest.d > 10) {
      driftCount++;
      console.log(`[DRIFT] ${id} (${up.name}): upstream (${up.x},${up.y}) ${up.grid} vs local (${nearest?.lp.x},${nearest?.lp.y}) dist=${nearest ? Math.round(nearest.d) : 'none'}px`);
      if (mode === 'write' && nearest && nearest.d <= 120) {
        nearest.lp.x = up.x;
        nearest.lp.y = up.y;
        nearest.lp.central = true;
        if (up.verified && nearest.lp.approx) delete nearest.lp.approx;
        updatedCount++;
      }
    } else if (mode === 'write' && up.verified && nearest.lp.approx) {
      delete nearest.lp.approx;
      nearest.lp.central = true;
      updatedCount++;
    }
  }
}

// Check 5 Hanex Bank branches vs local bank-vault pins
const bankRow = localById.get('bank-vault');
if (bankRow) {
  for (const b of upstream.banks) {
    const match = bankRow.pins.find(p => Math.hypot(p.x - b.x, p.y - b.y) <= 45);
    if (!match) {
      console.log(`[BANK-MISSING] ${b.name} @ (${b.x}, ${b.y}) ${b.grid}`);
    }
  }
}

console.log(`\nSummary: missing=${missingCount}, coordDrifts(>10px)=${driftCount}, unmapped=${unmapped.length}`);

if (mode === 'write') {
  fs.writeFileSync(DATA_PATH, JSON.stringify(local, null, 2) + '\n', 'utf8');
  console.log(`Updated ${DATA_PATH} (${updatedCount} field updates applied).`);
}
