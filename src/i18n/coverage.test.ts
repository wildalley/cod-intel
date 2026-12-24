import { loadEnglish } from '../lib/english';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { translate } from '../lib/i18n';
import * as keys from '../data/dmz/keys';
import * as bosses from '../data/dmz/bosses';
import * as missions from '../data/dmz/missions';
import * as progression from '../data/dmz/progression';
import * as crafting from '../data/dmz/crafting';
import * as traits from '../data/dmz/traits';
import * as world from '../data/dmz/world';
import * as map from '../data/dmz/map';
import * as fieldPlans from '../data/dmz/field-plans';
import * as x01Map from '../data/dmz/x01-map';
import * as exfils from '../data/dmz/exfils';
import * as camo from '../data/mp/camo';
import * as loadouts from '../data/mp/loadouts';
import * as gear from '../data/mp/gear';
import * as season from '../data/dmz/season';
import * as seasonalArsenal from '../data/mp/season-one';
import * as sources from '../data/sources';
import * as catalog from '../data/zombies/catalog';

await loadEnglish();

const CJK = /[一-鿿]/;
// Translated when English differs from the source (some English deliberately quotes Chinese names).
const english = (zh: string) => translate(zh, 'en') !== zh;

// Every Chinese string in the data modules, except official trilingual fields
// (hans / hant) and Chinese names that sit next to an official English name.
function dataStrings(): string[] {
  const out = new Set<string>();
  const seen = new Set<unknown>();
  const walk = (value: unknown, key: string, parent: Record<string, unknown> | null) => {
    if (typeof value === 'string') {
      if (!CJK.test(value) || key === 'hans' || key === 'hant') return;
      if (key === 'zh' && typeof parent?.name === 'string' && !CJK.test(parent.name)) return;
      out.add(value);
      return;
    }
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    for (const [k, v] of Object.entries(value)) walk(v, k, value as Record<string, unknown>);
  };
  for (const mod of [keys, bosses, missions, progression, crafting, traits, world, map, x01Map, fieldPlans, exfils, camo, loadouts, gear, season, seasonalArsenal, sources, catalog]) {
    for (const [name, value] of Object.entries(mod)) if (typeof value !== 'function') walk(value, name, null);
  }
  return [...out];
}

// Every Chinese string literal in pages and components.
function uiLiterals(): string[] {
  const out = new Set<string>();
  const files: string[] = [];
  const visit = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) { if (name !== 'solvers') visit(path); }
      else if (/\.tsx?$/.test(name) && !name.endsWith('.test.ts')) files.push(path);
    }
  };
  visit(join(__dirname, '../pages'));
  visit(join(__dirname, '../components'));
  for (const file of files) {
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      if (/^\s*(\/\/|\*)/.test(line)) continue;
      for (const match of line.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) if (CJK.test(match[1]!)) out.add(match[1]!);
    }
  }
  return [...out];
}

describe('English coverage', () => {
  it('translates every community data string', () => {
    expect(dataStrings().filter(s => !english(s))).toEqual([]);
  });

  it('translates every interface string literal', () => {
    expect(uiLiterals().filter(s => !english(s))).toEqual([]);
  });

  it('translates every generated camo challenge', () => {
    const missing = new Set<string>();
    for (const cls of camo.CLASSES) {
      for (const name of cls.weapons) {
        for (const item of camo.ladder(camo.slug(name), cls.id)) {
          for (const text of [item.req, item.dmz, item.wz]) if (text && !english(text)) missing.add(text);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });
});

describe('Chinese display names', () => {
  it('localizes names used by route stops, key doors, orders and trait presets', () => {
    const names = [
      ...keys.KEYS.map(k => k.name),
      ...fieldPlans.HAJIN_SAFES.map(s => s.name),
      ...Object.values(fieldPlans.PRESTIGE_PICKS).flat(),
      ...missions.STORY_MISSIONS.map(m => m.name),
      ...season.X01_ORDER_PAGES.flat().map(order => order.name),
      ...x01Map.X01_PINS.filter(pin => !x01Map.X01_PLACE_NAMES[pin.name]).map(pin => pin.name),
    ];
    for (const name of new Set(names)) {
      expect(translate(name, 'hans'), name).toMatch(CJK);
      expect(translate(name, 'en')).toBe(name);
    }
  });

  it('keeps user-entered names and map codes intact', () => {
    expect(translate('在 Hajin 地图定位', 'hans')).toBe('在河津地图定位');
    expect(translate('点击地图上「{name}」的实际位置', 'hans', { name: 'Hajin D8' }))
      .toBe('点击地图上「Hajin D8」的实际位置');
  });

  it('recognizes every imported attachment slot', () => {
    for (const weapon of Object.values(loadouts.BUILDS.weapons)) {
      for (const build of [weapon.mp, weapon.dmz]) {
        for (const [slot] of build?.attachments ?? []) expect(gear.slotName(slot, 'hans'), slot).toMatch(CJK);
      }
    }
  });
});
