import { describe, expect, it } from 'vitest';
import { CATEGORIES, MAJOR_POIS, OFFICIAL_MAP, cellCenter, gridOf, officialMarker } from './dmz/map';
import { TERMS } from './dmz/terms';
import { EXFILS } from './dmz/exfils';
import { KEYS } from './dmz/keys';
import { BOSSES } from './dmz/bosses';
import { STORY_MISSIONS } from './dmz/missions';
import { blankDmz, normalizeDmz } from './dmz/state';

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
    expect(cellCenter('J1')).toBeNull();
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

  it('places all 24 exfils inside the grid', () => {
    expect(EXFILS).toHaveLength(24);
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
