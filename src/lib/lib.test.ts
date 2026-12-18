import { describe, expect, it } from 'vitest';
import { craftable, craftPlan } from './craft';
import { applyPress, solveFlip } from './flip';
import { columnName, crc32 } from './xlsx';

describe('craftable', () => {
  it('counts copies and the shortfall for one more', () => {
    const result = craftable({ Chemicals: 30, Biomaterials: 5 }, { Chemicals: 65, Biomaterials: 12 });
    expect(result.count).toBe(2);
    expect(result.missing).toEqual([['Chemicals', 25], ['Biomaterials', 3]]);
  });

  it('treats missing stock as zero', () => {
    expect(craftable({ Synthetics: 15 }, {}).count).toBe(0);
  });
});

describe('craftPlan', () => {
  const recipes = [
    {id:'a', cost:{metal:3, chemicals:1}},
    {id:'b', cost:{metal:5, chemicals:2}},
  ];
  it('combines shared materials before subtracting inventory', () => {
    expect(craftPlan(recipes, {a:2, b:1}, {metal:7, chemicals:6})).toEqual({
      quantity:3, totals:{metal:11, chemicals:4}, shortfall:[['metal',4]],
    });
  });
  it('ignores deleted recipes, other stations and invalid quantities', () => {
    expect(craftPlan(recipes, {a:-2,b:1.5,removed:3}, {})).toEqual({
      quantity:0, totals:{}, shortfall:[],
    });
  });
});

describe('flip solver', () => {
  it('solves every one of the 512 starting boards', () => {
    for (let mask = 0; mask < 512; mask += 1) {
      const state = [0, ...Array.from({ length: 9 }, (_, i) => (mask >> i) & 1)];
      const presses = solveFlip(state);
      expect(presses).not.toBeNull();
      const end = presses!.reduce(applyPress, state);
      expect(end.slice(1).every(v => v === 0)).toBe(true);
    }
  });
});

describe('xlsx helpers', () => {
  it('names spreadsheet columns', () => {
    expect([0, 25, 26, 701].map(columnName)).toEqual(['A', 'Z', 'AA', 'ZZ']);
  });

  it('computes the standard CRC-32', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });
});
