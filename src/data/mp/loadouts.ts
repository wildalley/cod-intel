import builds from './builds.json';
import type { GearCat } from './gear';

export type Attachment = [slot: string, name: string, level: number | null];
export interface Build { style: string; updated: string; attachments: Attachment[]; code?: string }
export interface WeaponBuilds { pick: string | null; mp?: Build; dmz?: Build }

// Public CODMunity weapon pages, with per-mode dates and a separate MP ranking.
interface BuildSnapshot {
  source: string;
  fetched: string;
  rankingUpdated: string;
  tiers: Record<string, string[]>;
  weapons: Record<string, WeaponBuilds>;
}

export const BUILDS = builds as unknown as BuildSnapshot;

export const weaponBuilds = (id: string): WeaponBuilds | undefined => BUILDS.weapons[id];

export const STYLE_NAMES: Record<string, string> = {
  Versatile: '全能', 'Close Range': '近距离', 'Long Range': '远距离', Sniper: '狙击',
};

const TIER_LABELS: Record<string, string> = {
  S: '绝对主流', A: '主流', B: '有竞争力', C: '很好用', D: '可用',
};
export const META_TIERS = Object.entries(BUILDS.tiers)
  .filter(([, weapons]) => weapons.length > 0)
  .map(([tier, weapons]) => ({ tier, label: TIER_LABELS[tier] ?? tier, weapons }));

export interface Kit {
  id: string;
  weapon: string;
  role: string;
  summary: string;
  /** Perk 1 / 2 / 3, English official names. */
  perks: [string, string, string];
  tactical: string;
  lethal: string;
  field: string;
  secondary: string;
  streaks: string[];
  /** Alternatives the guides mention. */
  swaps?: string;
  kitSource: { name: string; url: string; date: string };
}

// Full classes: attachments from the CODMunity build above, perks and gear from
// the guide named in kitSource. Only combinations that are legal under the
// official Pick 3 slots are kept (one Perk from each category) — see the test.
export const KITS: Kit[] = [
  {
    id: 'm4-all-round', weapon: 'm4', role: '全能突击',
    summary: 'LePrestore 评为 S 级的全能配置。单兵雷达加高度警戒，先一步发现敌人。',
    perks: ['High Alert', 'Fast Hands', 'Scavenger'], tactical: 'Flash Grenade', lethal: 'Frag Grenade', field: 'Portable Radar',
    secondary: 'krait-p68', streaks: ['UAV', 'Bomb Glider', 'Artillery Beacon'],
    swaps: '想打绕后可把高度警戒换成幽灵（Ghost），把清道夫换成猎物追踪（Tracker）。',
    kitSource: { name: 'LePrestore', url: 'https://leprestore.com/guides/cod-guides/mw4-best-loadouts-class-setups/', date: '2026-10-22' },
  },
  {
    id: 'iso-entry', weapon: 'iso-nightshade', role: '冲点突入',
    summary: '近距离抢点、进门清房。越战越勇击杀后立刻回血，嗜血冲刺击杀回体力，适合连续交火。',
    perks: ['Quick Fix', 'Blood Rush', 'Tracker'], tactical: 'Flash Grenade', lethal: 'Sticky Grenade', field: 'Portable Radar',
    secondary: 'krait-p68', streaks: ['UAV'],
    kitSource: { name: 'Skycoach', url: 'https://skycoach.gg/blog/call-of-duty/articles/mw4-best-loadouts', date: '2026-10-23' },
  },
  {
    id: 'kastov-anchor', weapon: 'kastov-762', role: '中距离压制',
    summary: '守中距离。排弹减少爆炸伤害，身经百战削弱敌方战术装备，主动防御系统拦截投掷物。',
    perks: ['High Alert', 'Bomb Squad', 'Battle Hardened'], tactical: 'Concussion Grenade', lethal: 'Sticky Grenade', field: 'Trophy System',
    secondary: 'krait-p68', streaks: ['Artillery Beacon'],
    kitSource: { name: 'Skycoach', url: 'https://skycoach.gg/blog/call-of-duty/articles/mw4-best-loadouts', date: '2026-10-23' },
  },
  {
    id: 'kg7-sniper', weapon: 'kg-7-vulcan', role: '狙击',
    summary: '守长枪线点人。强硬路线让连杀少一杀，近炸地雷看住身后。',
    perks: ['High Alert', 'Hardline', 'Scavenger'], tactical: 'Snapshot Grenade', lethal: 'Proximity Mine', field: 'Portable Radar',
    secondary: '50-gs', streaks: ['UAV', 'Care Package', 'Artillery Beacon'],
    kitSource: { name: 'LePrestore', url: 'https://leprestore.com/guides/cod-guides/mw4-best-loadouts-class-setups/', date: '2026-10-22' },
  },
  {
    id: 'finn-hold', weapon: 'finn-lmg', role: '据点防守',
    summary: '据点、占点模式守一条线。排弹加身经百战扛投掷物，主动防御系统负责拦截。',
    perks: ['High Alert', 'Bomb Squad', 'Battle Hardened'], tactical: 'Smoke Grenade', lethal: 'Proximity Mine', field: 'Trophy System',
    secondary: 'krait-p68', streaks: ['UAV', 'Artillery Beacon', 'Crossfire'],
    kitSource: { name: 'LePrestore', url: 'https://leprestore.com/guides/cod-guides/mw4-best-loadouts-class-setups/', date: '2026-10-22' },
  },
];

export const KIT_SLOTS: GearCat[] = ['perk1', 'perk2', 'perk3'];
