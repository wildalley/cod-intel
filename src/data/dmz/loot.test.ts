import { expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { LOOT } from './loot';
import { materialImage } from './materials';
import { RECIPES, X01_RECIPES } from './crafting';
import { EN_UI } from '../../i18n/en-ui';

it('covers every printer input with a local icon and a search lead',()=>{
  const names = new Set([...RECIPES,...X01_RECIPES].flatMap(r=>Object.keys(r.cost)));
  expect(new Set(LOOT.map(m=>m.name))).toEqual(names);
  expect(new Set(LOOT.map(m=>m.id)).size).toBe(LOOT.length);
  for(const item of LOOT) {
    expect(existsSync('public'+materialImage(item.name))).toBe(true);
    expect(EN_UI[item.hint]).toBeTruthy();
    expect(item.spots.length>0 || !!item.target).toBe(true);
    for(const spot of item.spots) expect(spot.grid).toMatch(/^[A-J][1-9]$/);
  }
});

it('distinguishes a container lead from an area and a reward',()=>{
  expect(LOOT.find(m=>m.id==='cpu')?.spots[0]).toMatchObject({grid:'G6',container:undefined});
  expect(LOOT.find(m=>m.id==='power-regulator')?.spots[1]).toMatchObject({grid:'I4',container:'化学品储藏柜'});
  expect(LOOT.find(m=>m.id==='sr-16-bio-agent-sample')).toMatchObject({spots:[],target:'orders'});
});
