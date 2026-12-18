import { describe, expect, it } from 'vitest';
import { gridDistance, bearing, routeKeys, HAJIN_SAFES, FIELD_PLANS, PRESTIGE_PICKS, TANK_REGIONS, missionPosition, officerPosition, resolvePlanStep, nearestRegularExfils, safePosition } from './field-plans';
import { BOSSES } from './bosses';
import { STORY_MISSIONS } from './missions';
import { hasKey, normalizeDmz } from './state';
import { KEYS, doorArea, groupDoors, mapDoors } from './keys';
import { GRID, cellCenter, gridOf } from './map';
import { TRAIT_BUILDS } from './traits';
import { X01_PINS } from './x01-map';

describe('DMZ field plans', () => {
  it('tracks unique in-grid safe records and known door keys', () => {
    expect(HAJIN_SAFES).toHaveLength(18);
    expect(new Set(HAJIN_SAFES.map(s => s.id)).size).toBe(HAJIN_SAFES.length);
    for (const safe of HAJIN_SAFES) {
      expect(cellCenter(safe.grid)).not.toBeNull();
      if ('key' in safe) expect(KEYS.some(k => k.id === safe.key)).toBe(true);
    }
  });
  it('makes every route and trait preset resolvable and excludes final exfils from suggestions', () => {
    for (const plan of FIELD_PLANS) {
      expect(TRAIT_BUILDS.some(build => build.id === plan.build)).toBe(true);
      const points = plan.steps.map(step => resolvePlanStep(step));
      expect(points.every(Boolean)).toBe(true);
      expect(points.length).toBeGreaterThanOrEqual(3);
      expect(new Set(points.map(p => p?.param + ':' + p?.id + ':' + p?.door)).size).toBe(points.length);
      expect(points.every(p => p?.param !== 'marker' || Number(p.id) < 7055)).toBe(true);
      const exits = nearestRegularExfils(points[points.length - 1]!);
      expect(exits).toHaveLength(2);
      expect(exits.every(exit => !exit.approx && !exit.final)).toBe(true);
    }
  });
  it('keeps route links unique and follows corrections for the selected door only', () => {
    expect(new Set(FIELD_PLANS.map(p => p.id)).size).toBe(FIELD_PLANS.length);
    const fixes = { 'key:the-citadel-east-wing:1': { x: 1250, y: 1650 } };
    const step = FIELD_PLANS.find(p => p.id === 'prison')!.steps[0]!;
    expect(resolvePlanStep(step, fixes)).toMatchObject({ x: 1250, y: 1650, door: 1 });
    expect(resolvePlanStep({ key: 'the-citadel-east-wing' }, fixes)?.x).not.toBe(1250);
  });
  it('links reported tank areas and three ranked prestige picks per preset', () => {
    for (const poi of TANK_REGIONS) expect(resolvePlanStep({ poi })).toBeDefined();
    for (const build of TRAIT_BUILDS) {
      const picks = PRESTIGE_PICKS[build.id] ?? [];
      expect(new Set(picks).size).toBe(3);
      expect(picks.every(pick => pick.endsWith(' Pro'))).toBe(true);
    }
  });
  it('classifies X01 source safes and Wheelson reports separately', () => {
    expect(X01_PINS.some(p => p.layer === 'safes' && p.kind === 'safes')).toBe(true);
    expect(X01_PINS.some(p => p.layer === 'commanders' && p.kind === 'x01-wheelson')).toBe(true);
    expect(X01_PINS.find(p => p.id === 'x01-2-audit-room')?.floor).toBe(2);
  });
  it('anchors safes, Hajin lieutenants, and story missions to valid in-grid coordinates', () => {
    for (const safe of HAJIN_SAFES) {
      const pos = safePosition(safe);
      expect(pos, safe.id).not.toBeNull();
      expect(gridOf(pos!.x, pos!.y), safe.id).toBe(safe.grid);
    }
    for (const boss of BOSSES.filter(b => !b.zone && b.kind === 'lieutenant' && b.grid)) {
      const pos = officerPosition(boss);
      expect(pos, boss.id).not.toBeNull();
      expect(gridOf(pos!.x, pos!.y), boss.id).not.toBe('—');
    }
    for (const mission of STORY_MISSIONS) {
      const pos = missionPosition(mission);
      expect(pos, mission.id).not.toBeNull();
      expect(gridOf(pos!.x, pos!.y), mission.id).not.toBe('—');
    }
  });
});

describe('Trip planner', () => {
  it('accounts for safe keys and matching doors separately from primary POIs', () => {
    expect(routeKeys(FIELD_PLANS.find(p => p.id === 'radio')!)).toEqual(['haejeok-radio']);
    expect(routeKeys(FIELD_PLANS.find(p => p.id === 'hospital')!)).toEqual(['mirae-electrical','hospital-chemical-lab-key','doctor-office']);
    const key = KEYS.find(k => k.id === 'police-armory-pyonghwa')!;
    expect(doorArea(key, 2)).toBe('cheongun');
    expect(doorArea(key, 3)).toBe('nurigo');
    expect(doorArea(key, 4)).toBe('wolves');
  });
  it('uses corrections for distance, direction and exfil ranking', () => {
    const a = { x: 1200, y: 1500 };
    const b = { x: 1200, y: 1500 + GRID.cell };
    expect(gridDistance(a,b)).toBeCloseTo(1);
    expect(bearing(a,b)).toBe('↓');
    const exits = nearestRegularExfils(a);
    const id = exits[1]!.id;
    expect(nearestRegularExfils(a,{ ['exfil:' + id]:a })[0]).toMatchObject({ ...a, id });
  });
});

describe('Key inventory and zoom levels', () => {
  it('handles old progress, consumed keys and manually counted uses', () => {
    const state = normalizeDmz({v:1, keys:{ a:'have', b:'used', c:'have', d:'have' }, uses:{ b:2, c:0, d:2 }});
    expect(['a','b','c','d'].map(id => hasKey(state,id))).toEqual([true,false,false,true]);
    expect(state.favorites).toEqual([]);
    expect(state.uses.b).toBeUndefined();
  });
  it('expands every clustered door back to its individual map pin', () => {
    const doors = mapDoors({});
    const clusters = groupDoors(doors,90);
    expect(clusters.length).toBeLessThan(doors.length);
    expect(clusters.flat().map(d => d.pin).sort()).toEqual(doors.map(d => d.pin).sort());
    expect(groupDoors(doors,0)).toHaveLength(doors.length);
  });
});
