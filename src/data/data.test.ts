import { describe, expect, it } from 'vitest';
import { CATEGORIES, MAJOR_POIS, OFFICIAL_MAP, RUSSIAN_ZONE, cellCenter, gridOf, officialMarker } from './dmz/map';
import { TERMS } from './dmz/terms';
import { EXFILS } from './dmz/exfils';
import { KEYS, keyDoors, mapDoors } from './dmz/keys';
import { markerById } from './dmz/landmarks';
import { X01_PINS } from './dmz/x01-map';
import { INGREDIENTS, RECIPES, RESOURCES } from './dmz/crafting';
import { existsSync } from 'node:fs';
import { BOSSES } from './dmz/bosses';
import { STORY_MISSIONS } from './dmz/missions';
import { blankDmz, normalizeDmz } from './dmz/state';

const hasLocalOfficialMedia = existsSync('public/img/official');
const hasLocalPhoto = (photo: string) =>
  photo.startsWith('/img/official/') ? (!hasLocalOfficialMedia || existsSync('public' + photo)) : existsSync('public' + photo);

const at = (name: string) => {
  const marker = officialMarker(name);
  if (!marker) throw new Error(`no official marker ${name}`);
  return gridOf(marker.x, marker.y);
};

describe('grid calibration', () => {
  // The official blog's example ("D7 … identifies Imjin Farmland") plus squares
  // community guides agree on. The reactor island is column I (AllThingsHow:
  // Hazard Storehouse "column I … rows 4/5").
  it.each([
    ['Imjin Farmland', 'D7'],
    ['Heavenly Luck Casino', 'F4'],
    ['Mirae General Hospital', 'F5'],
    ['The Citadel', 'B3'],
    ['Admin Complex No. 2', 'B5'],
    ['Re-Education Center', 'B7'],
    ['Haneul Nuclear Reactor', 'I4'],
  ])('%s sits in %s', (name, square) => {
    expect(at(name)).toBe(square);
  });

  // Independent checks against the official coordinates.
  it('agrees with codcentral on Lieutenant tower squares', () => {
    const towers = OFFICIAL_MAP.markers.filter(m => m.category === 'dmz_lieutenantHunt').map(m => gridOf(m.x, m.y)).sort();
    expect(towers).toEqual(['B7', 'D3', 'F7', 'G4', 'H8']);
  });

  it.each([
    ["mechanic-shack", 'F5'],
    ['coin-mining-den', 'G6'],
    ['militia-depot', 'G7'],
    ['shop-records', 'F7'],
  ])('agrees with AllThingsHow on key %s in %s', (id, square) => {
    expect(KEYS.find(k => k.id === id)?.grid).toBe(square);
  });

  it('round-trips cell centres', () => {
    for (const square of ['A1', 'D7', 'I8', 'F4']) {
      const center = cellCenter(square)!;
      expect(gridOf(center.x, center.y)).toBe(square);
    }
    expect(cellCenter('K1')).toBeNull();
    expect(cellCenter('A10')).toBeNull();
  });
});

describe('data integrity', () => {
  const pois = new Set(MAJOR_POIS.map(p => p.slug));

  it('links every major POI to an official marker', () => {
    for (const poi of MAJOR_POIS) expect(officialMarker(poi.marker), poi.marker).toBeDefined();
  });

  it('has Simplified and Traditional names for every labelled place and area', () => {
    const labelled = OFFICIAL_MAP.markers.filter(m => m.category.startsWith('poiLabel') || m.category.startsWith('dmz_fortress')).map(m => m.name);
    const areas = MAJOR_POIS.flatMap(p => [p.name, ...p.threats.map(t => t.name)]);
    const categories = Object.values(CATEGORIES).map(c => c.name).filter(name => /^[A-Za-z]/.test(name));
    for (const name of [...labelled, ...areas, ...categories, 'Low', 'Medium', 'High', 'Critical', 'Extreme', 'Exfil']) {
      expect(TERMS[name]?.hans, `${name} (简)`).toBeTruthy();
      expect(TERMS[name]?.hant, `${name} (繁)`).toBeTruthy();
    }
  });

  it('can place every key: exact position, a POI marker or a grid square', () => {
    for (const key of KEYS) {
      if (key.pos || !key.grid && !key.poi) continue;
      const anchored = key.poi && officialMarker(MAJOR_POIS.find(p => p.slug === key.poi)?.marker ?? '');
      expect(anchored || cellCenter(key.grid ?? ''), key.id).toBeTruthy();
    }
  });

  it('keeps unique, in-bounds exfil references and the corrected Songdo pin', () => {
    expect(new Set(EXFILS.map(exfil => exfil.id)).size).toBe(EXFILS.length);
    expect(EXFILS.some(exfil => exfil.approx)).toBe(true);
    expect(EXFILS.find(exfil => exfil.id === 'e3070-2739')).toMatchObject({ x: 3132, y: 2713 });
    for (const exfil of EXFILS) expect(gridOf(exfil.x, exfil.y), `${exfil.x},${exfil.y}`).not.toBe('—');
  });

  it('knows how to draw every official category', () => {
    for (const marker of OFFICIAL_MAP.markers) {
      if (marker.category.startsWith('dmz_fortress')) continue;
      expect(CATEGORIES[marker.category], marker.category).toBeDefined();
    }
  });

  it('keeps key, boss and mission references valid', () => {
    const ids = new Set<string>();
    for (const key of KEYS) {
      expect(ids.has(key.id), `duplicate key ${key.id}`).toBe(false);
      ids.add(key.id);
      if (key.poi) expect(pois.has(key.poi), key.id).toBe(true);
      if (key.grid) expect(cellCenter(key.grid), `${key.id} grid ${key.grid}`).not.toBeNull();
    }
    for (const boss of BOSSES) {
      if (boss.poi) expect(pois.has(boss.poi), boss.id).toBe(true);
      if (boss.grid) expect(cellCenter(boss.grid), boss.id).not.toBeNull();
    }
    for (const mission of STORY_MISSIONS) expect(pois.has(mission.poi), mission.id).toBe(true);
  });

  it('pairs each story mission reward key with a key entry', () => {
    const rewardKeys = ['mirae-electrical', 'counting-room', 'coin-mining-den', 'supreme-leader-card', 'roze-armory', 'reactor-drc'];
    for (const id of rewardKeys) expect(KEYS.find(k => k.id === id), id).toBeDefined();
  });
});

describe('DMZ progress store', () => {
  it('rejects files that are not ours', () => {
    expect(() => normalizeDmz({ v: 2 })).toThrow();
    expect(() => normalizeDmz(null)).toThrow();
  });

  it('keeps pin corrections, clamped to the map', () => {
    const state = normalizeDmz({ ...blankDmz(), fixes: { 'exfil:e1-2': { x: 5000, y: '300' }, bad: 3 } });
    expect(state.fixes).toEqual({ 'exfil:e1-2': { x: 4096, y: 300 } });
    expect(normalizeDmz({ v: 1 }).fixes).toEqual({});
  });

  it('clamps and filters imported values', () => {
    const state = normalizeDmz({ ...blankDmz(), level: 999, dogTag: -3, keys: { a: 'have', b: 'bogus' }, stash: { Metals: '12.4' } });
    expect(state.level).toBe(70);
    expect(state.dogTag).toBe(0);
    expect(state.keys).toEqual({ a: 'have' });
    expect(state.stash.Metals).toBe(12);
  });
});

describe('Map and printer snapshots', () => {
  const doors = KEYS.flatMap(key => keyDoors(key));

  it('exposes the Russian update without mixing major and minor names', () => {
    expect(RUSSIAN_ZONE).toHaveLength(28);
    expect(RUSSIAN_ZONE.filter(m => m.category === 'poiLabel')).toHaveLength(4);
    expect(RUSSIAN_ZONE.filter(m => m.category === 'poiLabelSecondary')).toHaveLength(2);
    for (const marker of RUSSIAN_ZONE) {
      expect(gridOf(marker.x, marker.y), `${marker.name} (${marker.x},${marker.y})`).not.toBe('—');
    }
    expect(at('Ugolny Mine')).toBe('D1');
    expect(BOSSES.find(b => b.id === 'chemist')?.grid).toBe('I4');
  });

  it('keeps linked key relation targets and photos valid', () => {
    const keyIds = new Set(KEYS.map(k => k.id));
    expect(keyDoors(KEYS.find(k => k.id === 'bank-vault')!)).toHaveLength(5);
    for (const key of KEYS) {
      expect(key.obtain, `${key.id} missing obtain`).toBeTruthy();
      for (const rel of key.related ?? []) {
        if (rel.id) expect(keyIds.has(rel.id), `${key.id} -> ${rel.id}`).toBe(true);
        if (rel.markerId !== undefined) expect(markerById(rel.markerId), `${key.id} -> marker ${rel.markerId}`).toBeDefined();
        if (rel.photo) expect(hasLocalPhoto(rel.photo), `${key.id} photo ${rel.photo}`).toBe(true);
      }
      for (const spot of key.pickups ?? []) {
        if (spot.keyId) expect(keyIds.has(spot.keyId), `${key.id} pickup -> ${spot.keyId}`).toBe(true);
        if (spot.markerId !== undefined) expect(markerById(spot.markerId), `${key.id} pickup -> marker ${spot.markerId}`).toBeDefined();
        expect(hasLocalPhoto(spot.photo), `${key.id} pickup photo ${spot.photo}`).toBe(true);
      }
    }
  });

  it('deduplicates only uncorrected depot aliases and distinguishes general videos', () => {
    const visible = mapDoors({});
    expect(visible.some(d => d.key.id === 'traindepot-storageroom')).toBe(false);
    expect(visible.filter(d => d.item.verified).every(d => d.item.media?.video?.startsWith('https://'))).toBe(true);
    expect(visible.find(d => d.pin === 'key:police-armory-pyonghwa:4')?.item.media?.general).toBe(true);
    expect(mapDoors({ 'key:traindepot-storageroom': { x: 1991, y: 2050 } })
      .find(d => d.key.id === 'traindepot-storageroom')?.x).toBe(1991);
    // Never reuse one key door's photo as a placeholder for another distinct key.
    const seenPhotos = new Map<string, string>();
    for (const d of visible) {
      const ph = d.item.media?.photo;
      if (!ph) continue;
      const owner = seenPhotos.get(ph);
      if (owner) expect(owner, `duplicate door photo ${ph} on ${d.key.id} and ${owner}`).toBe(d.key.id);
      seenPhotos.set(ph, d.key.id);
    }
  });

  it('keeps door IDs and media separate across entrances and local fixes', () => {
    expect(new Set(doors.map(d => d.pin)).size).toBe(doors.length);
    expect(KEYS.filter(key => !key.pos).map(key => key.id)).toEqual(['police-station-key']);
    const airbase = doors.filter(d => ['air-base-card-multi', 'air-base-armory-card', 'supreme-leader-card'].includes(d.key.id));
    expect(new Set(airbase.map(d => d.y)).size).toBe(3);
    const gunStore = KEYS.find(key => key.id === 'gun-store-locker')!;
    const [east, west] = keyDoors(gunStore, { 'key:gun-store-locker:1': { x: 2200, y: 1900 } });
    expect(east?.item.grid).toBe('I6');
    expect(west?.item.grid).toBe('F4');
    expect(west?.item.media?.video).toContain('route-cheongun');
    expect(keyDoors(gunStore)[1]?.item.grid).toBe('E4');
    for (const { item } of doors) {
      expect(item.grid).not.toBe('—');
      if (item.media?.photo) expect(existsSync('public' + item.media.photo), item.id).toBe(true);
    }
  });

  it('keeps the X01 door preview on the correct floor', () => {
    const rooms = X01_PINS.filter(pin => pin.layer === 'rooms');
    expect(rooms).toHaveLength(11);
    expect(rooms.find(pin => pin.name === 'Archive Closet')?.floor).toBe(1);
    expect(rooms.find(pin => pin.name === 'Audit Room')?.floor).toBe(2);
    for (const room of rooms) {
      expect(existsSync('public' + room.media?.photo), room.name).toBe(true);
      expect(room.media?.video).toContain('route.mp4');
    }
  });

  it('uses valid inventory materials for every FOB recipe', () => {
    const stock = new Set<string>([...RESOURCES, ...INGREDIENTS.map(i => i.name)]);
    expect(RECIPES.length).toBeGreaterThanOrEqual(99);
    expect(new Set(RECIPES.map(r => r.id)).size).toBe(RECIPES.length);
    for (const recipe of RECIPES) {
      expect(Object.keys(recipe.cost).length).toBeGreaterThan(0);
      for (const [name, amount] of Object.entries(recipe.cost)) {
        expect(stock.has(name), name).toBe(true);
        expect(amount).toBeGreaterThan(0);
      }
    }
  });
});
