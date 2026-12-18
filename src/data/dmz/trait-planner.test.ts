import { PRESTIGE_PICKS, PRESTIGE_EFFECTS } from './field-plans';
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodePlan, encodePlan, allocate, byName, emptyPlan, iconOf, MAJORS, MINORS, normalizePlan, points, preset, priorities, treeRanks, TRAIT_CATALOG } from './trait-planner';
import { TRAIT_BUILDS } from './traits';

describe('Operator plans', () => {
  it('has one local icon for each of 66 unique traits', () => {
    expect(byName.size).toBe(66);
    expect(MAJORS).toHaveLength(18);
    expect(MINORS).toHaveLength(48);
    for (const { name } of TRAIT_CATALOG) expect(existsSync('public' + iconOf(name)), name).toBe(true);
  });
  it('groups all six recommendations in invested trees and explains each Pro pick', () => {
    for (const build of TRAIT_BUILDS) {
      const ranks = treeRanks[build.id]!;
      expect(Object.keys(ranks).sort()).toEqual(Object.keys(build.picks).sort());
      expect(Object.values(ranks).flat().sort()).toEqual([1,2,3,4,5,6]);
      for (const name of PRESTIGE_PICKS[build.id]!) {
        expect(PRESTIGE_EFFECTS[name]).toBeTruthy();
        expect(byName.get(name.replace(/ Pro$/, ''))?.desc).toBeTruthy();
      }
    }
  });
  it('spends 18 on valid rows without pre-filling random slots', () => {
    for (const build of TRAIT_BUILDS) {
      const plan = preset(build);
      expect(normalizePlan(plan)).toEqual(plan);
      expect(points(plan)).toBe(18);
      expect(Object.values(plan).flat().filter(Boolean)).toHaveLength(6);
      for (const name of priorities[build.id]!) expect(MINORS.some(t => t.name === name)).toBe(true);
    }
  });
  it('reserves prerequisites, rejects wrong picks and enforces the budget', () => {
    const plan = allocate(emptyPlan(), 'Scout', 6, 'Field Crafting');
    expect(points(plan)).toBe(6);
    expect(allocate(plan, 'Scout', 3, 'Possum')).toBe(plan);
    expect(allocate(plan, 'Scout', 4, 'Overwatch')).toBe(plan);
    const next = allocate(plan, 'Survivalist', 9, 'Die Hard');
    expect(allocate(next, 'Warfighter', 4)).toBe(next);
    expect(points(allocate(next, 'Warfighter', 3))).toBe(18);
    expect(allocate(next, 'Scout', 2).Scout).toEqual(['', '']);
  });
});

describe('Shared builds and minor recommendations', () => {
  it('round-trips partial builds, including reserved slots and a minor', () => {
    const plan = allocate(allocate(emptyPlan(), 'Scout', 6, 'Field Crafting'), 'Scout', 2, 'Plate Speed');
    expect(decodePlan(encodePlan(plan))).toEqual(plan);
    expect(decodePlan(encodePlan(emptyPlan()))).toEqual(emptyPlan());
    expect(decodePlan('Possum||')).toBeNull();
    expect(decodePlan('||-|')).toBeNull();
    expect(decodePlan('-,-,-,-,-,-,-,-,-,-||')).toBeNull();
  });
  it('provides six distinct real minor traits per preset', () => {
    for (const build of TRAIT_BUILDS) {
      const items = priorities[build.id]!;
      expect(new Set(items).size, build.id).toBe(6);
      expect(items.every(name => MINORS.some(m => m.name === name))).toBe(true);
    }
  });
});
