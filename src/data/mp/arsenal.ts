import { M4_SEASON_APEX, SEASON_ONE_WEAPONS } from './season-one';
import official from './official-arsenal.json';
import type { Lang } from '../dmz/terms';
import { localImage } from '../../lib/images';

type Tri = { en: string; hans: string; hant: string };

export interface OfficialWeapon {
  name: Tri;
  levels: number;
  rounds: number | null;
  reserve: number | null;
  rpm: number | null;
  unlock: number | null;
  unlockText?: string;
  attachments: { en: string[]; hans: string[]; hant: string[] };
  desc: Tri;
  apex: { name: Tri; desc: Tri } | null;
  image: string | null;
  thumb: string | null;
}

export const ARSENAL = official as {
  source: string;
  progression: string;
  fetched: string;
  weapons: OfficialWeapon[];
  camoImages: Record<string, string>;
  camoThumbs: Record<string, string>;
  galleries: { src: string; alt: string }[];
};
// Serve the self-hosted copies and preserve the source snapshots.
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const byId = new Map([...ARSENAL.weapons, ...SEASON_ONE_WEAPONS].map(weapon => [
  slug(weapon.name.en),
  { ...weapon, image: localImage(weapon.image) },
]));
for (const name of Object.keys(ARSENAL.camoImages)) ARSENAL.camoImages[name] = localImage(ARSENAL.camoImages[name]!);
ARSENAL.galleries = ARSENAL.galleries.map(gallery => ({ ...gallery, src: localImage(gallery.src) }));

export function weaponApex(id: string) {
  const base = byId.get(id)?.apex;
  const attachments = base ? [base] : [];
  if (id === 'm4') attachments.push(M4_SEASON_APEX);
  return attachments;
}

/** Official data for a camo-tracker weapon id (ids are slugs of the English name). */
export const officialWeapon = (id: string): OfficialWeapon | undefined => byId.get(id);

export function weaponName(id: string, fallback: string, lang: Lang): string {
  const weapon = byId.get(id);
  if (!weapon) return fallback;
  return lang === 'en' ? weapon.name.en : weapon.name[lang];
}

export const pick = (text: Tri, lang: Lang) => (lang === 'en' ? text.en : text[lang] || text.en);

// Camo names. Chinese from the official zh-CN / zh-TW editions of the "Ready for
// Launch: Progression and Prestige" post. Note zh-CN calls Harmonic Break 赤律.
export const CAMO_NAMES: Record<string, { hans: string; hant: string }> = {
  'Military Camo': { hans: '军用迷彩', hant: '軍用迷彩' },
  Gold: { hans: '黄金', hant: '黃金' },
  Platinum: { hans: '白金', hant: '白金' },
  'Harmonic Break': { hans: '赤律', hant: '和諧破裂' },
  Divergence: { hans: '分歧', hant: '分歧' },
  'Mercurial Drift': { hans: '霞流', hant: '變幻漂移' },
  'Polyatomic Reforged': { hans: '重铸原子', hant: '原子重鑄' },
  'Orion Reforged': { hans: '重铸猎户座', hant: '獵戶座重鑄' },
  Chiral: { hans: '赤流', hant: '鏡像異構' },
  'Ripple Tide': { hans: '涟漪潮', hant: '漣漪潮汐' },
  Helio: { hans: '日曜', hant: '赫利歐' },
  Parallax: { hans: '幻彩', hant: '視差' },
  'Damascus Reforged': { hans: '重铸大马士革', hant: '大馬士革重鑄' },
  Empyros: { hans: '炽焰', hant: '天火' },
  Pyroclast: { hans: '黑曜', hant: '炎爆碎塊' },
  'Pyroclast Terminus': { hans: '暮曜', hant: '炎爆碎塊終結' },
  'Pyroclast Scatter': { hans: '苔曜', hant: '炎爆碎塊散佈' },
  'Pyroclast Cascade': { hans: '荧曜', hant: '炎爆碎塊屑流' },
  // Special camos the official post names.
  Smoke: { hans: '烟雾', hant: '煙霧' },
  Stormwave: { hans: '风浪', hant: '風暴浪潮' },
  Red: { hans: '红色', hant: '紅色' },
  Autumn: { hans: '秋色', hant: '秋日' },
  Snakeskin: { hans: '蛇纹', hant: '蛇皮' },
  'Space Time': { hans: '时空', hant: '時空' },
};

export function camoName(name: string, lang: Lang): string {
  if (lang === 'en') return name;
  const military = /^Military Camo (\d)(?:–(\d))?$/.exec(name);
  if (military) return `${CAMO_NAMES['Military Camo']![lang]} ${military[1]}${military[2] ? `–${military[2]}` : ''}`;
  const special = /^Special (\d)$/.exec(name);
  if (special) return `特殊迷彩 ${special[1]}`;
  return CAMO_NAMES[name]?.[lang] ?? name;
}

export const camoThumb = (name: string): string | undefined => ARSENAL.camoThumbs[name];
export const camoImage = (name: string): string | undefined => ARSENAL.camoImages[name];
