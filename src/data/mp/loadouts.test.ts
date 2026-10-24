import { describe, expect, it } from 'vitest';
import { GEAR, gearItem } from './gear';
import { BUILDS, KITS, META_TIERS } from './loadouts';
import { officialWeapon } from './arsenal';
import { TRAITS, TRAIT_BUILDS, type TraitTree } from '../dmz/traits';

describe('official gear', () => {
  it('has the counts the post lists, each named in three languages', () => {
    const count = (cat: string) => GEAR.filter(g => g.cat === cat).length;
    expect([count('tactical'), count('lethal'), count('field'), count('streak')]).toEqual([9, 11, 12, 17]);
    expect([count('perk1'), count('perk2'), count('perk3')]).toEqual([6, 6, 6]);
    for (const g of GEAR) {
      expect(g.name.hans && g.name.hant && g.desc.en && g.desc.hans && g.desc.hant, g.name.en).toBeTruthy();
    }
  });
});

describe('loadout kits', () => {
  it('follow the official Pick 3 slots and use real gear', () => {
    for (const kit of KITS) {
      kit.perks.forEach((perk, i) => expect(gearItem(perk)?.cat, `${kit.id} ${perk}`).toBe(`perk${i + 1}`));
      expect(gearItem(kit.tactical)?.cat, kit.id).toBe('tactical');
      expect(gearItem(kit.lethal)?.cat, kit.id).toBe('lethal');
      expect(gearItem(kit.field)?.cat, kit.id).toBe('field');
      for (const streak of kit.streaks) expect(gearItem(streak)?.cat, `${kit.id} ${streak}`).toBe('streak');
      expect(kit.streaks.length).toBeLessThanOrEqual(3);
      expect(officialWeapon(kit.weapon), kit.weapon).toBeTruthy();
      expect(officialWeapon(kit.secondary), kit.secondary).toBeTruthy();
      expect(BUILDS.weapons[kit.weapon]?.mp, kit.weapon).toBeTruthy();
    }
  });

  it('only reference launch weapons', () => {
    for (const id of [...Object.keys(BUILDS.weapons), ...META_TIERS.flatMap(t => t.weapons)]) {
      expect(officialWeapon(id), id).toBeTruthy();
    }
  });
});

describe('DMZ trait builds', () => {
  it('pick Major traits from the right tree and row, two trees at most', () => {
    for (const build of TRAIT_BUILDS) {
      const trees = Object.keys(build.picks) as TraitTree[];
      expect(trees.length, build.id).toBeLessThanOrEqual(2);
      for (const tree of trees) {
        build.picks[tree]!.forEach((name, i) => {
          if (!name) return;
          const trait = TRAITS.find(t => t.name === name);
          expect(trait?.tree, name).toBe(tree);
          expect(trait?.row, name).toBe([3, 6, 9][i]);
        });
      }
    }
  });

  it('pair two Majors on each of rows 3, 6 and 9', () => {
    for (const tree of ['Warfighter', 'Scout', 'Survivalist'] as const) {
      for (const row of [3, 6, 9]) expect(TRAITS.filter(t => t.tree === tree && t.row === row)).toHaveLength(2);
    }
  });
});
