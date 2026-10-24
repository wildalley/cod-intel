import gear from './gear.json';
import type { Lang } from '../dmz/terms';

type Tri = { en: string; hans: string; hant: string };
export type GearCat = 'tactical' | 'lethal' | 'field' | 'streak' | 'perk1' | 'perk2' | 'perk3';

export interface Gear {
  cat: GearCat;
  level: number;
  name: Tri;
  desc: Tri;
  /** A different name the same official post uses in its unlock table. */
  alt?: Partial<Tri>;
  kills?: number;
  recharge?: string;
}

// Multiplayer equipment, Field Upgrades, Killstreaks and Perks from the official
// "Launch: Multiplayer Operators, Weapons, Equipment & Create-a-Class" post in
// en / zh-CN / zh-TW. Names come from each item's detail entry; where the unlock
// table spells it differently, that spelling is kept as `alt`.
export const GEAR = gear as Gear[];

export const GEAR_CATS: { id: GearCat; label: string }[] = [
  { id: 'perk1', label: '特长 1' },
  { id: 'perk2', label: '特长 2' },
  { id: 'perk3', label: '特长 3' },
  { id: 'tactical', label: '战术型装备' },
  { id: 'lethal', label: '杀伤型装备' },
  { id: 'field', label: '战场升级' },
  { id: 'streak', label: '连杀奖励' },
];

const byName = new Map(GEAR.map(item => [item.name.en, item]));
export const gearItem = (en: string): Gear | undefined => byName.get(en);
export const gearName = (en: string, lang: Lang): string => {
  const item = byName.get(en);
  if (!item) return en;
  return lang === 'en' ? item.name.en : item.name[lang];
};

// Official attachment slot names (Gunsmith), from the weapons post.
export const SLOT_NAMES: Record<string, Tri> = {
  Optic: { en: 'Optic', hans: '瞄具', hant: '瞄準鏡' },
  Muzzle: { en: 'Muzzle', hans: '膛口装置', hant: '槍口' },
  Barrel: { en: 'Barrel', hans: '枪管', hant: '槍管' },
  Underbarrel: { en: 'Underbarrel', hans: '枪管下挂', hant: '下掛' },
  Magazine: { en: 'Magazine', hans: '弹匣', hant: '彈匣' },
  'Rear Grip': { en: 'Rear Grip', hans: '后握把', hant: '後握把' },
  Stock: { en: 'Stock', hans: '枪托', hant: '槍托' },
  Laser: { en: 'Laser', hans: '激光指示器', hant: '雷射' },
  Ammunition: { en: 'Ammunition', hans: '弹药', hant: '彈藥' },
  Comb: { en: 'Comb', hans: '腮托', hant: '腮托' },
  'Fire Mods': { en: 'Fire Mods', hans: '射击模组', hant: '開火模組' },
  Bolt: { en: 'Bolt', hans: '枪机', hant: '槍栓' },
  Guard: { en: 'Guard', hans: '护木', hant: '護木' },
  'Trigger Action': { en: 'Trigger Action', hans: '扳机', hant: '扳機' },
  Cylinder: { en: 'Cylinder', hans: '弹巢', hant: '彈巢' },
  Apex: { en: 'Apex', hans: 'Apex', hant: 'Apex' },
};
export const slotName = (slot: string, lang: Lang) => SLOT_NAMES[slot]?.[lang] ?? slot;
