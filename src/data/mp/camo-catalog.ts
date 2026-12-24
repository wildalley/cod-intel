import type { GameId } from '../../components/GameIcon';

export type LegacyGameId = Exclude<GameId, 'MW4'>;
export type LegacyModeId = 'mp' | 'zm' | 'wz' | 'cp' | 'pres';

export interface BiText {
  zh: string;
  en: string;
}

export interface CamoTierDef {
  id: string;
  zh: string;
  en: string;
  mode: LegacyModeId;
  /** CSS fallback swatch simulating the in-game metallic / animated camo finish. */
  swatch: string;
  /** Localized official HD camo texture under public/img/camos/. */
  image?: string;
  gateZh: string;
  gateEn: string;
  reqZh: string;
  reqEn: string;
  /** Class-specific unlock condition overrides (keyed by weapon class id: ar, br, smg, sg, lmg, mr, sr, pistol, launcher, melee). */
  classReq?: Record<string, BiText>;
  /** Number of weapons required across the roster for auto/gate progress display. */
  targetWeapons?: number;
  /** Automatically unlocked once targetWeapons finish this prerequisite tier id. */
  autoFrom?: string;
  /** Optional prerequisite tier id on the same weapon. */
  requires?: string;
  animated?: boolean;
}

export interface LegacyWeaponClass {
  id: string;
  zh: string;
  en: string;
  weapons: readonly string[];
}

export interface LegacyGameCatalog {
  id: LegacyGameId;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  masteryTarget: number;
  modes: readonly { id: LegacyModeId; zh: string; en: string; capstoneZh: string; capstoneEn: string }[];
  tiers: readonly CamoTierDef[];
  /** Extra global ultimate mastery camo if all modes are completed (e.g., BO7 Nexus Horizon). */
  ultimate?: {
    id: string;
    zh: string;
    en: string;
    swatch: string;
    image?: string;
    reqZh: string;
    reqEn: string;
    requiresModes: readonly LegacyModeId[];
  };
  classes: readonly LegacyWeaponClass[];
  rulesZh: readonly string[];
  rulesEn: readonly string[];
}

export interface LegacyCamoState {
  v: 1;
  /** Key format: `${mode}:${weaponSlug}:${tierId}` -> true */
  done: Record<string, 1>;
  focus: Record<string, 1>;
  extraWeapons: { id: string; name: string; cls: string }[];
}

export const blankLegacyCamo = (): LegacyCamoState => ({
  v: 1,
  done: {},
  focus: {},
  extraWeapons: [],
});

export function normalizeLegacyCamo(data: unknown): LegacyCamoState {
  if (!data || typeof data !== 'object' || (data as { v?: unknown }).v !== 1) {
    throw new Error('不支持的数据版本');
  }
  const raw = data as Partial<LegacyCamoState>;
  return {
    v: 1,
    done: raw.done && typeof raw.done === 'object' ? raw.done : {},
    focus: raw.focus && typeof raw.focus === 'object' ? raw.focus : {},
    extraWeapons: Array.isArray(raw.extraWeapons) ? raw.extraWeapons : [],
  };
}

export const legacyStorageKey = (game: LegacyGameId) => `cod-intel:camo:${game.toLowerCase()}:v1`;
export const legacyWeaponSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function tierRequirementFor(tier: CamoTierDef, cls: string, en: boolean): string {
  const specific = tier.classReq?.[cls];
  if (specific) return en ? specific.en : specific.zh;
  return en ? tier.reqEn : tier.reqZh;
}

// Enriched MW4 encyclopedia metadata (paired with official WebP artwork from arsenal.ts).
export interface Mw4GuideEntry {
  id: string;
  camoKey: string;
  mode: 'shared' | 'mp' | 'dmz' | 'wz' | 'pres';
  gateZh: string;
  gateEn: string;
  reqZh: string;
  reqEn: string;
  altZh?: string;
  altEn?: string;
  wzZh?: string;
  wzEn?: string;
}

export const MW4_CAMO_GUIDE: readonly Mw4GuideEntry[] = [
  {
    id: 'gold', camoKey: 'Gold', mode: 'shared',
    gateZh: '完成本武器全部 8 个军用与 3 个特殊迷彩', gateEn: 'Complete all 8 Military and 3 Special camos on the weapon',
    reqZh: '多人：单场击杀 15 名玩家', reqEn: 'MP: Get 15 player kills in a single match',
    altZh: 'DMZ：单局击杀 100 名敌人', altEn: 'DMZ: Get 100 enemy kills in a single deployment',
    wzZh: '战区：单局消灭 5 名玩家', wzEn: 'Warzone: Get 5 player eliminations in a single match',
  },
  {
    id: 'plat', camoKey: 'Platinum', mode: 'shared',
    gateZh: '同类别全部首发武器均获得黄金后开放', gateEn: 'Unlock Gold on all launch weapons in the class',
    reqZh: '多人：按类别完成挑战（突击步枪爆头 50 / 冲锋枪背后 25 / 狙击卧姿 75）', reqEn: 'MP: Class challenge (AR 50 headshots / SMG 25 behind / SR 75 prone)',
    altZh: 'DMZ：按类别扩容挑战（突击步枪爆头 100 / 冲锋枪背后 75 / 狙击卧姿 150）', altEn: 'DMZ: Scaled class challenge (AR 100 headshots / SMG 75 behind / SR 150 prone)',
    wzZh: '战区：按类别 PvP 挑战（突击步枪爆头 20 / 冲锋枪背后 10 / 狙击卧姿 25）', wzEn: 'Warzone: PvP class challenge (AR 20 headshots / SMG 10 behind / SR 25 prone)',
  },
  {
    id: 'hb', camoKey: 'Harmonic Break', mode: 'shared',
    gateZh: '累计 33 把武器获得白金后开放', gateEn: 'Unlock Platinum on 33 weapons',
    reqZh: '多人：按类别高阶挑战（突击步枪双杀 25 / 射手与狙击一枪击杀 75）', reqEn: 'MP: Class challenge (AR 25 double kills / MR & SR 75 one-shot kills)',
    altZh: 'DMZ：按类别高阶挑战（突击步枪双杀 50 / 射手与狙击一枪击杀 150）', altEn: 'DMZ: Class challenge (AR 50 double kills / MR & SR 150 one-shot kills)',
    wzZh: '战区：按类别高阶挑战（突击步枪双杀 10 / 射手与狙击爆头或一枪 25）', wzEn: 'Warzone: Class challenge (AR 10 double kills / MR & SR 25 headshot or one-shot)',
  },
  {
    id: 'div', camoKey: 'Divergence', mode: 'shared',
    gateZh: '累计 33 把武器完成赤律（和谐破碎）自动解锁', gateEn: 'Auto-unlocks after 33 Harmonic Break camos',
    reqZh: '多人 / DMZ / 战区任意模式累计达成 33 把赤律后自动获得，并开放三路大师迷彩', reqEn: 'Auto-unlocked across MP, DMZ, and Warzone after 33 Harmonic Break camos',
  },
  {
    id: 'mp1', camoKey: 'Mercurial Drift', mode: 'mp',
    gateZh: '解锁分歧后开放', gateEn: 'Requires Divergence',
    reqZh: '多人：单场达成 10 次击杀，累计 250 次', reqEn: 'MP: Get 10 kills in a single match 250 times',
  },
  {
    id: 'mp2', camoKey: 'Polyatomic Reforged', mode: 'mp',
    gateZh: '完成霞流后开放', gateEn: 'Requires Mercurial Drift',
    reqZh: '多人：未受伤害连续击杀 3 名玩家，累计 300 次', reqEn: 'MP: Get 3 kills without taking damage 300 times',
  },
  {
    id: 'mp3', camoKey: 'Orion Reforged', mode: 'mp',
    gateZh: '完成重铸原子后开放', gateEn: 'Requires Polyatomic Reforged',
    reqZh: '多人：不死亡连续击杀 5 名玩家，累计 500 次', reqEn: 'MP: Get 5 kills without dying 500 times',
  },
  {
    id: 'dmz1', camoKey: 'Chiral', mode: 'dmz',
    gateZh: '解锁分歧后开放', gateEn: 'Requires Divergence',
    reqZh: 'DMZ：击杀 2,500 名三级及以上高威胁敌人', reqEn: 'DMZ: Eliminate 2,500 Tier 3+ enemies',
  },
  {
    id: 'dmz2', camoKey: 'Ripple Tide', mode: 'dmz',
    gateZh: '完成赤流后开放', gateEn: 'Requires Chiral',
    reqZh: 'DMZ：单次部署带出 2 枚中尉兵牌，累计 50 次', reqEn: 'DMZ: Extract 2 Lieutenant Dog Tags in one deployment 50 times',
  },
  {
    id: 'dmz3', camoKey: 'Helio', mode: 'dmz',
    gateZh: '完成涟漪潮后开放', gateEn: 'Requires Ripple Tide',
    reqZh: 'DMZ：满级特遣队员持传奇武器累计击杀 25,000 名敌人', reqEn: 'DMZ: 25,000 kills with a Legendary weapon on a maxed Operator',
  },
  {
    id: 'wz1', camoKey: 'Parallax', mode: 'wz',
    gateZh: '解锁分歧后开放（第 1 赛季）', gateEn: 'Requires Divergence (Season 1)',
    reqZh: '战区：单局击杀 5 名玩家，累计 300 次', reqEn: 'Warzone: Get 5 eliminations in a match 300 times',
  },
  {
    id: 'wz2', camoKey: 'Damascus Reforged', mode: 'wz',
    gateZh: '完成幻彩后开放', gateEn: 'Requires Parallax',
    reqZh: '战区：不补充护甲连续击杀 2 人，累计 200 次', reqEn: 'Warzone: Get 2 kills without replating 200 times',
  },
  {
    id: 'wz3', camoKey: 'Empyros', mode: 'wz',
    gateZh: '完成重铸大马士革后开放', gateEn: 'Requires Damascus Reforged',
    reqZh: '战区：单局至少击杀 6 人并进入前 5 名，累计 75 次', reqEn: 'Warzone: 6+ eliminations and Top 5 placement 75 times',
  },
  {
    id: 'p1', camoKey: 'Pyroclast', mode: 'pres',
    gateZh: '武器满级进入巅峰 1', gateEn: 'Weapon Prestige 1, Level 1',
    reqZh: '进入武器巅峰 1 并达到 1 级自动解锁', reqEn: 'Enter Weapon Prestige 1 and reach Level 1',
  },
  {
    id: 'p2', camoKey: 'Pyroclast Terminus', mode: 'pres',
    gateZh: '武器巅峰 1 满级', gateEn: 'Weapon Prestige 1 Max',
    reqZh: '将武器巅峰 1 升至满级自动解锁', reqEn: 'Reach max level in Weapon Prestige 1',
  },
  {
    id: 'p3', camoKey: 'Pyroclast Scatter', mode: 'pres',
    gateZh: '武器巅峰大师 150 级', gateEn: 'Weapon Prestige Master Lv 150',
    reqZh: '武器巅峰大师达到 150 级自动解锁', reqEn: 'Reach Weapon Prestige Master Level 150',
  },
  {
    id: 'p4', camoKey: 'Pyroclast Cascade', mode: 'pres',
    gateZh: '武器巅峰大师 250 级', gateEn: 'Weapon Prestige Master Lv 250',
    reqZh: '武器巅峰大师达到 250 级自动解锁', reqEn: 'Reach Weapon Prestige Master Level 250',
  },
];

// Fallback gradients (official WebP art renders over these).
const SWATCH = {
  military: 'linear-gradient(135deg, #2d343e 0%, #4b5563 50%, #1f242c 100%)',
  special: 'linear-gradient(135deg, #1d3557 0%, #457b9d 55%, #264653 100%)',
  gold: 'linear-gradient(135deg, #7c5206 0%, #f5c84c 45%, #b88014 75%, #ffe694 100%)',
  shatteredGold: 'linear-gradient(125deg, #241908 0%, #eab308 38%, #fde047 52%, #78350f 82%, #f59e0b 100%)',
  arclight: 'linear-gradient(135deg, #0ea5e9 0%, #e0f2fe 45%, #38bdf8 70%, #1e3a8a 100%)',
  tempest: 'linear-gradient(135deg, #0f172a 0%, #06b6d4 40%, #6366f1 75%, #22d3ee 100%)',
  singularity: 'radial-gradient(circle at 30% 35%, #f472b6, #7c3aed 45%, #0f0728 85%)',
  goldenDragon: 'linear-gradient(135deg, #7f1d1d 0%, #f59e0b 48%, #fde047 72%, #991b1b 100%)',
  bloodstone: 'linear-gradient(135deg, #2b060c 0%, #dc2626 48%, #7f1d1d 80%, #fb7185 100%)',
  doomsteel: 'linear-gradient(135deg, #18181b 0%, #52525b 38%, #10b981 74%, #064e3b 100%)',
  infestation: 'radial-gradient(circle at 65% 35%, #a3e635, #16a34a 45%, #052e16 88%)',
  moltenGold: 'linear-gradient(135deg, #431407 0%, #ea580c 42%, #facc15 74%, #9a3412 100%)',
  moonstone: 'linear-gradient(135deg, #1e293b 0%, #cbd5e1 45%, #93c5fd 75%, #334155 100%)',
  chromaFlux: 'linear-gradient(135deg, #06b6d4 0%, #a855f7 50%, #f43f5e 100%)',
  genesis: 'radial-gradient(circle at 35% 30%, #fde68a, #f97316 42%, #4c1d95 86%)',
  goldenDamascus: 'repeating-linear-gradient(125deg, #1e3a5f 0 8px, #eab308 8px 14px, #0f172a 14px 22px)',
  starglass: 'linear-gradient(135deg, #312e81 0%, #67e8f9 45%, #c084fc 80%, #1e1b4b 100%)',
  absoluteZero: 'linear-gradient(135deg, #082f49 0%, #38bdf8 48%, #e0f2fe 80%, #0c4a6e 100%)',
  apocalypse: 'radial-gradient(circle at 40% 35%, #fb923c, #dc2626 45%, #1c0a0a 88%)',
  nexusHorizon: 'conic-gradient(from 135deg at 50% 50%, #06b6d4, #8b5cf6, #ec4899, #f59e0b, #06b6d4)',
  diamond: 'linear-gradient(135deg, #64748b 0%, #f8fafc 35%, #cbd5e1 55%, #f5c84c 82%, #e2e8f0 100%)',
  darkSpine: 'linear-gradient(135deg, #1e1b4b 0%, #6d28d9 45%, #f43f5e 76%, #0f172a 100%)',
  darkMatter: 'radial-gradient(circle at 30% 30%, #e879f9, #6d28d9 48%, #090617 88%)',
  mysticGold: 'linear-gradient(135deg, #78350f 0%, #fbbf24 45%, #d97706 72%, #fef08a 100%)',
  opal: 'linear-gradient(135deg, #99f6e4 0%, #e0e7ff 38%, #fbcfe8 68%, #67e8f9 100%)',
  afterlife: 'linear-gradient(135deg, #042f2e 0%, #14b8a6 46%, #818cf8 78%, #0f172a 100%)',
  nebula: 'radial-gradient(circle at 60% 35%, #38bdf8, #7e22ce 50%, #0b071c 88%)',
  goldTiger: 'repeating-linear-gradient(135deg, #78350f 0 7px, #facc15 7px 14px, #1c1917 14px 19px)',
  kingsRansom: 'linear-gradient(135deg, #422006 0%, #eab308 42%, #22c55e 78%, #14532d 100%)',
  catalyst: 'linear-gradient(135deg, #064e3b 0%, #34d399 45%, #38bdf8 78%, #082f49 100%)',
  abyss: 'radial-gradient(circle at 35% 40%, #22d3ee, #1d4ed8 46%, #04091a 88%)',
  forged: 'linear-gradient(135deg, #334155 0%, #e2e8f0 48%, #94a3b8 76%, #1e293b 100%)',
  priceless: 'linear-gradient(135deg, #1e3a8a 0%, #38bdf8 42%, #f472b6 76%, #4c1d95 100%)',
  interstellar: 'radial-gradient(circle at 35% 30%, #60a5fa, #7c3aed 48%, #090c1f 88%)',
  zircon: 'linear-gradient(135deg, #0f766e 0%, #2dd4bf 48%, #f59e0b 82%, #134e4a 100%)',
  serpentinite: 'linear-gradient(135deg, #14532d 0%, #4ade80 44%, #15803d 75%, #052e16 100%)',
  borealis: 'linear-gradient(135deg, #064e3b 0%, #2dd4bf 36%, #818cf8 68%, #c084fc 100%)',
  platinum: 'linear-gradient(135deg, #475569 0%, #f1f5f9 48%, #94a3b8 78%, #334155 100%)',
  polyatomic: 'linear-gradient(135deg, #3b0764 0%, #a855f7 45%, #ec4899 75%, #1e1b4b 100%)',
  orion: 'radial-gradient(circle at 30% 35%, #38bdf8, #9333ea 45%, #ec4899 72%, #09061a 92%)',
  goldenIvory: 'linear-gradient(135deg, #854d0e 0%, #fef08a 48%, #f59e0b 76%, #422006 100%)',
  spinel: 'linear-gradient(135deg, #881337 0%, #fb7185 45%, #c026d3 78%, #4a044e 100%)',
  arachnida: 'linear-gradient(135deg, #312e81 0%, #818cf8 45%, #f43f5e 78%, #1e1b4b 100%)',
  bioluminescent: 'radial-gradient(circle at 40% 35%, #34d399, #0ea5e9 48%, #051b26 88%)',
  obsidian: 'linear-gradient(135deg, #09090b 0%, #3f3f46 42%, #f97316 76%, #18181b 100%)',
  mercury: 'linear-gradient(135deg, #52525b 0%, #fafafa 48%, #a1a1aa 76%, #27272a 100%)',
};

export const LEGACY_CATALOGS: Record<LegacyGameId, LegacyGameCatalog> = {
  BO7: {
    id: 'BO7',
    titleZh: '黑色行动 7 · 迷彩图鉴与追踪',
    titleEn: 'Black Ops 7 · Camo Tracker',
    subtitleZh: '覆盖多人（奇点）、僵尸（侵染）、战役终局（创世）、战区（天启）四模式独立解锁条件、官方高清纹理与终极迷彩「星界地平线」。',
    subtitleEn: 'Multiplayer (Singularity), Zombies (Infestation), Campaign Endgame (Genesis), Warzone (Apocalypse), per-class requirements, official HD textures, and Nexus Horizon.',
    masteryTarget: 30,
    modes: [
      { id: 'mp', zh: '多人', en: 'Multiplayer', capstoneZh: '奇点', capstoneEn: 'Singularity' },
      { id: 'zm', zh: '僵尸', en: 'Zombies', capstoneZh: '侵染', capstoneEn: 'Infestation' },
      { id: 'cp', zh: '战役终局', en: 'Endgame', capstoneZh: '创世', capstoneEn: 'Genesis' },
      { id: 'wz', zh: '战区', en: 'Warzone', capstoneZh: '天启', capstoneEn: 'Apocalypse' },
    ],
    ultimate: {
      id: 'nexus-horizon',
      zh: '星界地平线',
      en: 'Nexus Horizon',
      swatch: SWATCH.nexusHorizon,
      image: '/img/camos/bo7-nexus-horizon.webp',
      reqZh: '同时解锁多人「奇点」、僵尸「侵染」、战役「创世」与战区「天启」4 套终极大师迷彩后自动获得',
      reqEn: 'Auto-unlocks after completing Singularity, Infestation, Genesis, and Apocalypse across all 4 modes',
      requiresModes: ['mp', 'zm', 'cp', 'wz'],
    },
    tiers: [
      // MP
      {
        id: 'mp-mil', zh: '9 个军用迷彩', en: '9 Military Camos', mode: 'mp', swatch: SWATCH.military, image: '/img/camos/bo7-military-mp.webp',
        gateZh: '初始开放（1 级起计）', gateEn: 'Available from Level 1',
        reqZh: '多人：累计 80 次爆头击杀（霰弹/狙击为一枪击杀，发射器/近战为消灭或摧毁）', reqEn: 'MP: 80 headshots (one-shot kills for SG/SR; eliminations/destroys for Launcher/Melee)',
        classReq: {
          ar: { zh: '多人：累计 80 次爆头击杀', en: 'MP: Get 80 headshot kills' },
          smg: { zh: '多人：累计 80 次爆头击杀', en: 'MP: Get 80 headshot kills' },
          lmg: { zh: '多人：累计 80 次爆头击杀', en: 'MP: Get 80 headshot kills' },
          mr: { zh: '多人：累计 80 次爆头击杀', en: 'MP: Get 80 headshot kills' },
          pistol: { zh: '多人：累计 80 次爆头击杀', en: 'MP: Get 80 headshot kills' },
          sg: { zh: '多人：累计 80 次一枪击杀（或近距离消灭）', en: 'MP: Get 80 one-shot kills (or point-blank kills)' },
          sr: { zh: '多人：累计 80 次一枪击杀', en: 'MP: Get 80 one-shot kills' },
          launcher: { zh: '多人：累计 50 次消灭或摧毁敌方连杀/装备', en: 'MP: Get 50 eliminations or scorestreak/equipment destroys' },
          melee: { zh: '多人：累计 50 次近战击杀', en: 'MP: Get 50 melee eliminations' },
        },
      },
      {
        id: 'mp-spc', zh: '3 个特殊迷彩', en: '3 Special Camos', mode: 'mp', swatch: SWATCH.special, requires: 'mp-mil',
        gateZh: '完成本武器 9 个多人军用迷彩', gateEn: 'Complete all 9 MP Military camos',
        reqZh: '多人：完成该武器 3 项多人专属特殊挑战（滑铲、消音器、战术影响、双杀等）', reqEn: 'MP: Complete 3 weapon-specific MP special challenges',
        classReq: {
          sg: { zh: '多人：完成 3 项霰弹专属特殊挑战（腰射、滑铲、零距离）', en: 'MP: 3 Shotgun special challenges (hip-fire, sliding, point-blank)' },
          sr: { zh: '多人：完成 3 项狙击专属特殊挑战（屏息、瞬狙、无伤连杀）', en: 'MP: 3 Sniper special challenges (focused, quickscope, streaks)' },
          launcher: { zh: '多人：完成 3 项发射器特殊挑战（直接命中、空中连杀、双杀）', en: 'MP: 3 Launcher special challenges (direct hits, aerial streaks, double kills)' },
          melee: { zh: '多人：完成 3 项近战特殊挑战（滑铲、背后击杀、战术影响）', en: 'MP: 3 Melee special challenges (sliding, behind, tactical-affected)' },
        },
      },
      {
        id: 'mp-t1', zh: '破碎黄金', en: 'Shattered Gold', mode: 'mp', swatch: SWATCH.shatteredGold, image: '/img/camos/bo7-shattered-gold.webp', requires: 'mp-spc',
        gateZh: '完成多人军用 + 3 个特殊迷彩', gateEn: 'Complete MP Military + 3 Special camos',
        reqZh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', reqEn: 'MP: Get 3 kills without dying 10 times',
        classReq: {
          launcher: { zh: '多人：单场摧毁 3 个连杀奖励或载具，累计 10 次', en: 'MP: Destroy 3 scorestreaks or vehicles in a match 10 times' },
          melee: { zh: '多人：不死亡连续击杀 2 名敌人，累计 10 次', en: 'MP: Get 2 kills without dying 10 times' },
        },
      },
      {
        id: 'mp-t2', zh: '弧光', en: 'Arclight', mode: 'mp', swatch: SWATCH.arclight, image: '/img/camos/bo7-arclight.webp', requires: 'mp-t1',
        gateZh: '同类别全部武器解锁破碎黄金', gateEn: 'Unlock Shattered Gold on all weapons in class',
        reqZh: '多人：达成双杀或快速连杀 10 次', reqEn: 'MP: Get 10 double kills or rapid kills',
        classReq: {
          launcher: { zh: '多人：达成双杀或单场摧毁 3 个连杀奖励 10 次', en: 'MP: Get 10 double kills or 3 streak destroys in a match' },
          sr: { zh: '多人：快速连续一枪击杀 2 人，累计 10 次', en: 'MP: Get 10 double kills (or rapid one-shot kills)' },
        },
      },
      {
        id: 'mp-t3', zh: '风暴', en: 'Tempest', mode: 'mp', swatch: SWATCH.tempest, image: '/img/camos/bo7-tempest.webp', requires: 'mp-t2', targetWeapons: 30,
        gateZh: '累计 30 把武器解锁弧光', gateEn: 'Unlock Arclight on 30 weapons',
        reqZh: '多人：不死亡连续击杀 5 名敌人，累计 3 次', reqEn: 'MP: Get 5 kills without dying 3 times',
        classReq: {
          launcher: { zh: '多人：单场摧毁 5 个连杀奖励或取得 3 次双杀', en: 'MP: Destroy 5 scorestreaks in a match or get 3 double kills' },
          melee: { zh: '多人：不死亡连续击杀 3 名敌人，累计 5 次', en: 'MP: Get 3 kills without dying 5 times' },
        },
        animated: true,
      },
      {
        id: 'mp-t4', zh: '奇点', en: 'Singularity', mode: 'mp', swatch: SWATCH.singularity, image: '/img/camos/bo7-singularity.webp', requires: 'mp-t3', targetWeapons: 30, autoFrom: 'mp-t3',
        gateZh: '累计 30 把武器完成风暴自动解锁', gateEn: 'Auto-unlocks after 30 Tempest camos',
        reqZh: '多人：完成 30 把武器风暴挑战后自动解锁多人终极动态大师迷彩', reqEn: 'MP: Auto-unlocked upon earning Tempest on 30 weapons',
        animated: true,
      },

      // Zombies
      {
        id: 'zm-mil', zh: '9 个僵尸军用', en: '9 Zombies Military', mode: 'zm', swatch: SWATCH.military, image: '/img/camos/bo6-military-zm.webp',
        gateZh: '初始开放（僵尸模式专属计数）', gateEn: 'Available immediately in Zombies',
        reqZh: '僵尸：累计 1,000 次暴击击杀（霰弹/发射器/近战为直接击杀或零距离击杀）', reqEn: 'Zombies: 1,000 critical kills (kills/point-blank for SG/Launcher/Melee)',
        classReq: {
          ar: { zh: '僵尸：累计 1,000 次暴击击杀', en: 'Zombies: Get 1,000 critical kills' },
          smg: { zh: '僵尸：累计 1,000 次暴击击杀', en: 'Zombies: Get 1,000 critical kills' },
          lmg: { zh: '僵尸：累计 1,000 次暴击击杀', en: 'Zombies: Get 1,000 critical kills' },
          mr: { zh: '僵尸：累计 1,000 次暴击击杀', en: 'Zombies: Get 1,000 critical kills' },
          sr: { zh: '僵尸：累计 1,000 次暴击击杀', en: 'Zombies: Get 1,000 critical kills' },
          pistol: { zh: '僵尸：累计 1,000 次暴击击杀', en: 'Zombies: Get 1,000 critical kills' },
          sg: { zh: '僵尸：累计 1,000 次零距离击杀', en: 'Zombies: Get 1,000 point-blank kills' },
          launcher: { zh: '僵尸：累计 1,000 次僵尸击杀', en: 'Zombies: Get 1,000 zombie eliminations' },
          melee: { zh: '僵尸：累计 1,000 次近战击杀', en: 'Zombies: Get 1,000 melee eliminations' },
        },
      },
      {
        id: 'zm-spc', zh: '3 个僵尸特殊', en: '3 Zombies Special', mode: 'zm', swatch: SWATCH.special, requires: 'zm-mil',
        gateZh: '完成本武器 9 个僵尸军用', gateEn: 'Complete all 9 Zombies Military camos',
        reqZh: '僵尸：完成 3 项僵尸专属特殊条件（强化击杀、指定弹药模组、特殊僵尸等）', reqEn: 'Zombies: Complete 3 weapon-specific Zombies challenges (Pack-a-Punch, Ammo Mods, Special zombies)',
      },
      {
        id: 'zm-t1', zh: '黄金巨龙', en: 'Golden Dragon', mode: 'zm', swatch: SWATCH.goldenDragon, image: '/img/camos/bo7-golden-dragon.webp', requires: 'zm-spc',
        gateZh: '完成僵尸军用 + 3 个特殊', gateEn: 'Complete Zombies Military + 3 Special camos',
        reqZh: '僵尸：快速连续击杀 10 名僵尸，累计 15 次', reqEn: 'Zombies: Get 10 kills rapidly 15 times',
        classReq: {
          launcher: { zh: '僵尸：单发爆炸击杀 3 名以上僵尸，累计 15 次', en: 'Zombies: Get 3+ kills with a single rocket 15 times' },
        },
      },
      {
        id: 'zm-t2', zh: '血石', en: 'Bloodstone', mode: 'zm', swatch: SWATCH.bloodstone, image: '/img/camos/bo7-bloodstone.webp', requires: 'zm-t1',
        gateZh: '同类别全部武器解锁黄金巨龙', gateEn: 'Unlock Golden Dragon on all weapons in class',
        reqZh: '僵尸：不受伤害连续击杀 20 名僵尸，累计 5 次', reqEn: 'Zombies: Get 20 consecutive kills without taking damage 5 times',
      },
      {
        id: 'zm-t3', zh: '末日钢', en: 'Doomsteel', mode: 'zm', swatch: SWATCH.doomsteel, image: '/img/camos/bo7-doomsteel.webp', requires: 'zm-t2', targetWeapons: 30,
        gateZh: '累计 30 把武器解锁血石', gateEn: 'Unlock Bloodstone on 30 weapons',
        reqZh: '僵尸：击杀 10 名精英僵尸', reqEn: 'Zombies: Eliminate 10 Elite zombies',
        animated: true,
      },
      {
        id: 'zm-t4', zh: '侵染', en: 'Infestation', mode: 'zm', swatch: SWATCH.infestation, image: '/img/camos/bo7-infestation.webp', requires: 'zm-t3', targetWeapons: 30, autoFrom: 'zm-t3',
        gateZh: '累计 30 把武器完成末日钢自动解锁', gateEn: 'Auto-unlocks after 30 Doomsteel camos',
        reqZh: '僵尸：完成 30 把武器末日钢后自动解锁僵尸终极动态大师迷彩', reqEn: 'Zombies: Auto-unlocked upon earning Doomsteel on 30 weapons',
        animated: true,
      },

      // Campaign / Endgame
      {
        id: 'cp-mil', zh: '9 个战役军用', en: '9 Campaign Military', mode: 'cp', swatch: SWATCH.military, image: '/img/camos/bo7-military-mp.webp',
        gateZh: '初始开放（合作战役 / 终局模式）', gateEn: 'Available in Co-op Campaign / Endgame',
        reqZh: '战役终局：累计 250 次暴击击杀（霰弹/发射器/近战为消灭数）', reqEn: 'Endgame: 250 critical kills (eliminations for SG/Launcher/Melee)',
        classReq: {
          ar: { zh: '战役终局：累计 250 次暴击击杀', en: 'Endgame: Get 250 critical kills' },
          smg: { zh: '战役终局：累计 250 次暴击击杀', en: 'Endgame: Get 250 critical kills' },
          lmg: { zh: '战役终局：累计 250 次暴击击杀', en: 'Endgame: Get 250 critical kills' },
          mr: { zh: '战役终局：累计 250 次暴击击杀', en: 'Endgame: Get 250 critical kills' },
          sr: { zh: '战役终局：累计 250 次暴击击杀', en: 'Endgame: Get 250 critical kills' },
          pistol: { zh: '战役终局：累计 250 次暴击击杀', en: 'Endgame: Get 250 critical kills' },
          sg: { zh: '战役终局：累计 250 次近距离消灭', en: 'Endgame: Get 250 close-range eliminations' },
          launcher: { zh: '战役终局：累计 150 次消灭或装甲载具摧毁', en: 'Endgame: Get 150 eliminations or armored vehicle destroys' },
          melee: { zh: '战役终局：累计 150 次近战消灭', en: 'Endgame: Get 150 melee eliminations' },
        },
      },
      {
        id: 'cp-spc', zh: '3 个战役特殊', en: '3 Campaign Special', mode: 'cp', swatch: SWATCH.special, requires: 'cp-mil',
        gateZh: '完成本武器 9 个战役军用', gateEn: 'Complete 9 Campaign Military camos',
        reqZh: '战役终局：完成 3 项合作终局专属战斗条件（技能联动、精英破甲、指定区域消灭）', reqEn: 'Endgame: Complete 3 weapon-specific Campaign Endgame challenges',
      },
      {
        id: 'cp-t1', zh: '熔金', en: 'Molten Gold', mode: 'cp', swatch: SWATCH.moltenGold, image: '/img/camos/bo7-molten-gold.webp', requires: 'cp-spc',
        gateZh: '完成战役军用 + 3 个特殊', gateEn: 'Complete Campaign Military + 3 Special camos',
        reqZh: '战役终局：击杀 20 名特殊敌方单位', reqEn: 'Endgame: Eliminate 20 Special enemies',
      },
      {
        id: 'cp-t2', zh: '月石', en: 'Moonstone', mode: 'cp', swatch: SWATCH.moonstone, image: '/img/camos/bo7-moonstone.webp', requires: 'cp-t1',
        gateZh: '同类别全部武器解锁熔金', gateEn: 'Unlock Molten Gold on class',
        reqZh: '战役终局：在高威胁终局区域完成 100 次消灭', reqEn: 'Endgame: Get 100 eliminations in high-tier Endgame zones',
      },
      {
        id: 'cp-t3', zh: '流光涌动', en: 'Chroma Flux', mode: 'cp', swatch: SWATCH.chromaFlux, image: '/img/camos/bo7-chroma-flux.webp', requires: 'cp-t2', targetWeapons: 30,
        gateZh: '累计 30 把武器解锁月石', gateEn: 'Unlock Moonstone on 30 weapons',
        reqZh: '战役终局：击杀 10 名终局精英首领目标', reqEn: 'Endgame: Eliminate 10 Endgame Elite targets',
        animated: true,
      },
      {
        id: 'cp-t4', zh: '创世', en: 'Genesis', mode: 'cp', swatch: SWATCH.genesis, image: '/img/camos/bo7-genesis.webp', requires: 'cp-t3', targetWeapons: 30, autoFrom: 'cp-t3',
        gateZh: '累计 30 把武器完成流光涌动自动解锁', gateEn: 'Auto-unlocks after 30 Chroma Flux camos',
        reqZh: '战役终局：完成 30 把武器流光涌动后自动解锁终局动态大师迷彩', reqEn: 'Endgame: Auto-unlocked upon earning Chroma Flux on 30 weapons',
        animated: true,
      },

      // Warzone
      {
        id: 'wz-mil', zh: '9 个战区军用', en: '9 Warzone Military', mode: 'wz', swatch: SWATCH.military, image: '/img/camos/bo6-military-wz.webp',
        gateZh: '初始开放（战区专属计数）', gateEn: 'Available immediately in Warzone',
        reqZh: '战区：累计消灭 100 名敌人（发射器/近战为 50 次）', reqEn: 'Warzone: Get 100 eliminations (50 for Launchers/Melee)',
        classReq: {
          launcher: { zh: '战区：累计消灭敌人或摧毁载具 50 次', en: 'Warzone: Get 50 eliminations or vehicle destroys' },
          melee: { zh: '战区：累计近战消灭 50 名敌人', en: 'Warzone: Get 50 melee eliminations' },
        },
      },
      {
        id: 'wz-spc', zh: '3 个战区特殊', en: '3 Warzone Special', mode: 'wz', swatch: SWATCH.special, requires: 'wz-mil',
        gateZh: '完成本武器 9 个战区军用', gateEn: 'Complete 9 Warzone Military camos',
        reqZh: '战区：完成 3 项战区专属特殊条件（空降、护甲击破、高地或毒圈消灭等）', reqEn: 'Warzone: Complete 3 weapon-specific Warzone special challenges',
      },
      {
        id: 'wz-t1', zh: '黄金大马士革', en: 'Golden Damascus', mode: 'wz', swatch: SWATCH.goldenDamascus, image: '/img/camos/bo7-golden-damascus.webp', requires: 'wz-spc',
        gateZh: '完成战区军用 + 3 个特殊', gateEn: 'Complete Warzone Military + 3 Special camos',
        reqZh: '战区：单局击杀 3 人，累计 5 次（发射器/近战为单局 2 人 5 次）', reqEn: 'Warzone: Get 3 eliminations in a single match 5 times (2 for Launchers/Melee)',
        classReq: {
          launcher: { zh: '战区：单局消灭 2 人或摧毁 2 辆载具，累计 5 次', en: 'Warzone: Get 2 eliminations or vehicle destroys in a match 5 times' },
          melee: { zh: '战区：单局近战消灭 2 人，累计 5 次', en: 'Warzone: Get 2 melee eliminations in a single match 5 times' },
        },
      },
      {
        id: 'wz-t2', zh: '星镜', en: 'Starglass', mode: 'wz', swatch: SWATCH.starglass, image: '/img/camos/bo7-starglass.webp', requires: 'wz-t1',
        gateZh: '同类别全部武器解锁黄金大马士革', gateEn: 'Unlock Golden Damascus on class',
        reqZh: '战区：不死亡连续击杀 5 人，累计 5 次', reqEn: 'Warzone: Get 5 kills without dying 5 times',
        classReq: {
          launcher: { zh: '战区：单局不死亡消灭 3 人或摧毁载具，累计 3 次', en: 'Warzone: Get 3 kills/destroys without dying 3 times' },
          melee: { zh: '战区：不死亡连续近战消灭 3 人，累计 3 次', en: 'Warzone: Get 3 melee kills without dying 3 times' },
        },
        animated: true,
      },
      {
        id: 'wz-t3', zh: '绝对零度', en: 'Absolute Zero', mode: 'wz', swatch: SWATCH.absoluteZero, image: '/img/camos/bo7-absolute-zero.webp', requires: 'wz-t2', targetWeapons: 30,
        gateZh: '累计 30 把武器解锁星镜', gateEn: 'Unlock Starglass on 30 weapons',
        reqZh: '战区：进入前 10 名时累计消灭 10 名敌人', reqEn: 'Warzone: Get 10 eliminations while in the Top 10',
        animated: true,
      },
      {
        id: 'wz-t4', zh: '天启', en: 'Apocalypse', mode: 'wz', swatch: SWATCH.apocalypse, image: '/img/camos/bo7-apocalypse.webp', requires: 'wz-t3', targetWeapons: 30, autoFrom: 'wz-t3',
        gateZh: '累计 30 把武器完成绝对零度自动解锁', gateEn: 'Auto-unlocks after 30 Absolute Zero camos',
        reqZh: '战区：完成 30 把武器绝对零度后自动解锁战区终极动态大师迷彩', reqEn: 'Warzone: Auto-unlocked upon earning Absolute Zero on 30 weapons',
        animated: true,
      },
    ],
    classes: [
      { id: 'ar', zh: '突击步枪', en: 'Assault Rifles', weapons: ['M15 Mod 0', 'AK-27', 'MXR-17', 'X9 Maverick', 'DS20 Mirage', 'Peacekeeper MK1'] },
      { id: 'smg', zh: '冲锋枪', en: 'SMGs', weapons: ['Ryden 45K', 'RK-9', 'Razor 9mm', 'Dravec 45', 'Carbon 57', 'MPC-25'] },
      { id: 'sg', zh: '霰弹枪', en: 'Shotguns', weapons: ['M10 Breacher', 'Echo 12', 'Akita'] },
      { id: 'lmg', zh: '轻机枪', en: 'LMGs', weapons: ['MK.78', 'XM325'] },
      { id: 'mr', zh: '射手步枪', en: 'Marksman Rifles', weapons: ['M8A1', 'Warden 308', 'M34 Novaline'] },
      { id: 'sr', zh: '狙击步枪', en: 'Sniper Rifles', weapons: ['VS Recon', 'Shadow SK', 'XR-3 Ion'] },
      { id: 'pistol', zh: '手枪', en: 'Pistols', weapons: ['Jäger 45', 'Velox 5.7', 'Coda 9'] },
      { id: 'launcher', zh: '发射器', en: 'Launchers', weapons: ['AAROW 109', 'A.R.C. M1'] },
      { id: 'melee', zh: '近战', en: 'Melee', weapons: ['Knife', 'Flatline MK.II'] },
    ],
    rulesZh: [
      'BO7 拥有四条完全独立的大师迷彩线：多人（奇点）、僵尸（侵染）、战役终局（创世）与战区（天启），各模式军用/特殊/大师挑战条件互不相同。',
      '每把武器在对应模式先完成 9 个军用迷彩 + 3 个特殊迷彩，即可进入该模式的 4 阶大师阶梯（各需 30 把武器完成第 3 阶）。',
      '全部 4 个模式均解锁终极大师迷彩后，自动获得隐藏全局动态迷彩「星界地平线（Nexus Horizon）」。',
    ],
    rulesEn: [
      'BO7 features 4 independent Mastery tracks with distinct unlock rules per mode and weapon class: Multiplayer (Singularity), Zombies (Infestation), Campaign Endgame (Genesis), and Warzone (Apocalypse).',
      'Each weapon completes 9 Military + 3 Special camos per mode before entering its 4-tier Mastery ladder (30 weapons per mode).',
      'Completing all 4 mode masteries automatically unlocks the ultimate global animated camo, Nexus Horizon.',
    ],
  },

  BO6: {
    id: 'BO6',
    titleZh: '黑色行动 6 · 迷彩图鉴与追踪',
    titleEn: 'Black Ops 6 · Camo Tracker',
    subtitleZh: '覆盖多人（暗物质）、僵尸（星云）与战区（深渊）三模式独立条件、按武器类别区分的解锁要求与官方高清纹理。',
    subtitleEn: 'Full Multiplayer (Dark Matter), Zombies (Nebula), and Warzone (Abyss) ladders with per-mode & per-class challenges and official HD camo art.',
    masteryTarget: 33,
    modes: [
      { id: 'mp', zh: '多人', en: 'Multiplayer', capstoneZh: '暗物质', capstoneEn: 'Dark Matter' },
      { id: 'zm', zh: '僵尸', en: 'Zombies', capstoneZh: '星云', capstoneEn: 'Nebula' },
      { id: 'wz', zh: '战区', en: 'Warzone', capstoneZh: '深渊', capstoneEn: 'Abyss' },
    ],
    tiers: [
      // MP
      {
        id: 'mp-mil', zh: '9 个军用迷彩', en: '9 Military Camos', mode: 'mp', swatch: SWATCH.military, image: '/img/camos/bo6-military-mp.webp',
        gateZh: '初始开放（1 级起计）', gateEn: 'Available from Level 1',
        reqZh: '多人：累计 100 次爆头击杀（发射器为摧毁 50 个连杀/装备，近战为 100 次击杀）', reqEn: 'MP: 100 headshots (50 scorestreaks/equipment for Launchers, 100 kills for Melee)',
        classReq: {
          ar: { zh: '多人：累计 100 次爆头击杀', en: 'MP: Get 100 headshot kills' },
          smg: { zh: '多人：累计 100 次爆头击杀', en: 'MP: Get 100 headshot kills' },
          sg: { zh: '多人：累计 100 次爆头击杀', en: 'MP: Get 100 headshot kills' },
          lmg: { zh: '多人：累计 100 次爆头击杀', en: 'MP: Get 100 headshot kills' },
          mr: { zh: '多人：累计 100 次爆头击杀', en: 'MP: Get 100 headshot kills' },
          sr: { zh: '多人：累计 100 次爆头击杀', en: 'MP: Get 100 headshot kills' },
          pistol: { zh: '多人：累计 100 次爆头击杀', en: 'MP: Get 100 headshot kills' },
          launcher: { zh: '多人：摧毁 50 个连杀奖励或敌方装备', en: 'MP: Destroy 50 scorestreaks or enemy equipment' },
          melee: { zh: '多人：累计 100 次近战击杀', en: 'MP: Get 100 melee kills' },
        },
      },
      {
        id: 'mp-spc', zh: '2 个特殊迷彩', en: '2 Special Camos', mode: 'mp', swatch: SWATCH.special, requires: 'mp-mil',
        gateZh: '完成本武器 9 个多人军用迷彩', gateEn: 'Complete all 9 MP Military camos',
        reqZh: '多人：完成该武器 2 项多人专属特殊挑战（完成后全武器通用）', reqEn: 'MP: Complete 2 weapon-specific MP special challenges (universal once unlocked)',
        classReq: {
          sg: { zh: '多人：完成 2 项霰弹特殊挑战（零距离 / 滑铲 / 腰射击杀）', en: 'MP: 2 Shotgun special challenges (point-blank / sliding / hip-fire)' },
          sr: { zh: '多人：完成 2 项狙击特殊挑战（一枪击杀 / 屏息 / 远距离）', en: 'MP: 2 Sniper special challenges (one-shot / focused / longshot)' },
          launcher: { zh: '多人：完成 2 项发射器特殊挑战（直接命中 10 次 / 空中连杀）', en: 'MP: 2 Launcher special challenges (10 direct hits / aerial streaks)' },
          melee: { zh: '多人：完成 2 项近战特殊挑战（切武器后快速击杀 / 背后击杀）', en: 'MP: 2 Melee special challenges (fast kill after swap / kills from behind)' },
        },
      },
      {
        id: 'mp-t1', zh: '黄金', en: 'Gold', mode: 'mp', swatch: SWATCH.gold, image: '/img/camos/bo6-gold.webp', requires: 'mp-spc',
        gateZh: '完成多人军用 + 2 个特殊迷彩', gateEn: 'Complete MP Military + 2 Special camos',
        reqZh: '多人：达成双杀（或快速连杀）10 次', reqEn: 'MP: Get 10 double kills',
        classReq: {
          launcher: { zh: '多人：单场摧毁 3 个连杀奖励或装备，累计 10 次', en: 'MP: Destroy 3 scorestreaks or equipment in a single match 10 times' },
        },
      },
      {
        id: 'mp-t2', zh: '钻石', en: 'Diamond', mode: 'mp', swatch: SWATCH.diamond, image: '/img/camos/bo6-diamond.webp', requires: 'mp-t1',
        gateZh: '同类别武器达到所需黄金数量', gateEn: 'Unlock Gold on required weapons in class',
        reqZh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', reqEn: 'MP: Get 3 kills without dying 10 times',
        classReq: {
          launcher: { zh: '多人：单场摧毁 3 个连杀奖励，累计 10 次', en: 'MP: Destroy 3 scorestreaks in a single match 10 times' },
        },
      },
      {
        id: 'mp-t3', zh: '暗影脊柱', en: 'Dark Spine', mode: 'mp', swatch: SWATCH.darkSpine, image: '/img/camos/bo6-dark-spine.webp', requires: 'mp-t2', targetWeapons: 33,
        gateZh: '累计 33 把武器解锁钻石', gateEn: 'Unlock Diamond on 33 weapons',
        reqZh: '多人：达成三杀（3 次快速连杀），累计 3 次', reqEn: 'MP: Get 3 triple kills',
        classReq: {
          launcher: { zh: '多人：单场摧毁 5 个连杀奖励或装备，累计 3 次', en: 'MP: Destroy 5 scorestreaks or equipment in a single match 3 times' },
        },
        animated: true,
      },
      {
        id: 'mp-t4', zh: '暗物质', en: 'Dark Matter', mode: 'mp', swatch: SWATCH.darkMatter, image: '/img/camos/bo6-dark-matter.webp', requires: 'mp-t3', targetWeapons: 33,
        gateZh: '累计 33 把武器解锁暗影脊柱', gateEn: 'Unlock Dark Spine on 33 weapons',
        reqZh: '多人：不死亡连续击杀 5 名敌人，累计 3 次', reqEn: 'MP: Get 5 kills without dying 3 times',
        classReq: {
          launcher: { zh: '多人：单场摧毁 5 个连杀奖励，累计 3 次', en: 'MP: Destroy 5 scorestreaks in a single match 3 times' },
        },
        animated: true,
      },

      // Zombies
      {
        id: 'zm-mil', zh: '9 个僵尸军用', en: '9 Zombies Military', mode: 'zm', swatch: SWATCH.military, image: '/img/camos/bo6-military-zm.webp',
        gateZh: '初始开放（僵尸模式专属计数）', gateEn: 'Available immediately in Zombies',
        reqZh: '僵尸：累计 2,000 次暴击击杀（发射器/近战为 2,000 次击杀）', reqEn: 'Zombies: 2,000 critical kills (2,000 eliminations for Launchers/Melee)',
        classReq: {
          ar: { zh: '僵尸：累计 2,000 次暴击击杀', en: 'Zombies: Get 2,000 critical kills' },
          smg: { zh: '僵尸：累计 2,000 次暴击击杀', en: 'Zombies: Get 2,000 critical kills' },
          sg: { zh: '僵尸：累计 2,000 次暴击击杀', en: 'Zombies: Get 2,000 critical kills' },
          lmg: { zh: '僵尸：累计 2,000 次暴击击杀', en: 'Zombies: Get 2,000 critical kills' },
          mr: { zh: '僵尸：累计 2,000 次暴击击杀', en: 'Zombies: Get 2,000 critical kills' },
          sr: { zh: '僵尸：累计 2,000 次暴击击杀', en: 'Zombies: Get 2,000 critical kills' },
          pistol: { zh: '僵尸：累计 2,000 次暴击击杀（GS45/LR7.62 建议未强化刷暴击）', en: 'Zombies: Get 2,000 critical kills (keep un-PaP for explosive pistols)' },
          launcher: { zh: '僵尸：累计 2,000 次僵尸击杀', en: 'Zombies: Get 2,000 zombie kills' },
          melee: { zh: '僵尸：累计 2,000 次近战击杀', en: 'Zombies: Get 2,000 melee kills' },
        },
      },
      {
        id: 'zm-spc', zh: '2 个僵尸特殊', en: '2 Zombies Special', mode: 'zm', swatch: SWATCH.special, requires: 'zm-mil',
        gateZh: '完成本武器 9 个僵尸军用', gateEn: 'Complete all 9 Zombies Military camos',
        reqZh: '僵尸：完成 2 项僵尸专属特殊挑战（例：300 次弹药模组 / 强化击杀 / 30 名寄生虫）', reqEn: 'Zombies: Complete 2 weapon-specific Zombies special challenges (Ammo Mod, PaP, Parasites)',
      },
      {
        id: 'zm-t1', zh: '秘金', en: 'Mystic Gold', mode: 'zm', swatch: SWATCH.mysticGold, image: '/img/camos/bo6-mystic-gold.webp', requires: 'zm-spc',
        gateZh: '完成僵尸军用 + 2 个特殊', gateEn: 'Complete Zombies Military + 2 Special camos',
        reqZh: '僵尸：快速连续击杀 10 名僵尸，累计 15 次', reqEn: 'Zombies: Get 10 kills rapidly 15 times',
        classReq: {
          launcher: { zh: '僵尸：单发击杀 3 名以上僵尸，累计 15 次', en: 'Zombies: Get 3+ kills with a single shot 15 times' },
        },
      },
      {
        id: 'zm-t2', zh: '欧泊', en: 'Opal', mode: 'zm', swatch: SWATCH.opal, image: '/img/camos/bo6-opal.webp', requires: 'zm-t1',
        gateZh: '同类别武器达到所需秘金数量', gateEn: 'Unlock Mystic Gold on required weapons in class',
        reqZh: '僵尸：击杀 30 名特殊僵尸（如破坏者、双生怪）', reqEn: 'Zombies: Eliminate 30 Special zombies (Manglers, Doppelghasts)',
      },
      {
        id: 'zm-t3', zh: '来世', en: 'Afterlife', mode: 'zm', swatch: SWATCH.afterlife, image: '/img/camos/bo6-afterlife.webp', requires: 'zm-t2', targetWeapons: 33,
        gateZh: '累计 33 把武器解锁欧泊', gateEn: 'Unlock Opal on 33 weapons',
        reqZh: '僵尸：不受伤害连续击杀 20 名僵尸，累计 10 次', reqEn: 'Zombies: Get 20 consecutive kills without taking damage 10 times',
        animated: true,
      },
      {
        id: 'zm-t4', zh: '星云', en: 'Nebula', mode: 'zm', swatch: SWATCH.nebula, image: '/img/camos/bo6-nebula.webp', requires: 'zm-t3', targetWeapons: 33,
        gateZh: '累计 33 把武器解锁来世', gateEn: 'Unlock Afterlife on 33 weapons',
        reqZh: '僵尸：击杀 10 名精英僵尸（如畸变体、融合怪）', reqEn: 'Zombies: Eliminate 10 Elite zombies (Abominations, Amalgams)',
        animated: true,
      },

      // Warzone
      {
        id: 'wz-mil', zh: '9 个战区军用', en: '9 Warzone Military', mode: 'wz', swatch: SWATCH.military, image: '/img/camos/bo6-military-wz.webp',
        gateZh: '初始开放（战区专属计数）', gateEn: 'Available immediately in Warzone',
        reqZh: '战区：累计消灭 100 名敌人（发射器/近战为 50 次）', reqEn: 'Warzone: Get 100 eliminations (50 for Launchers/Melee)',
        classReq: {
          launcher: { zh: '战区：累计消灭敌人或摧毁载具 50 次', en: 'Warzone: Get 50 eliminations or vehicle destroys' },
          melee: { zh: '战区：累计近战消灭 50 名敌人', en: 'Warzone: Get 50 melee eliminations' },
        },
      },
      {
        id: 'wz-spc', zh: '2 个战区特殊', en: '2 Warzone Special', mode: 'wz', swatch: SWATCH.special, requires: 'wz-mil',
        gateZh: '完成本武器 9 个战区军用', gateEn: 'Complete all 9 Warzone Military camos',
        reqZh: '战区：完成 2 项战区专属特殊挑战（滑铲、高空、受战术影响、无伤等）', reqEn: 'Warzone: Complete 2 weapon-specific Warzone special challenges',
      },
      {
        id: 'wz-t1', zh: '金虎', en: 'Gold Tiger', mode: 'wz', swatch: SWATCH.goldTiger, image: '/img/camos/bo6-gold-tiger.webp', requires: 'wz-spc',
        gateZh: '完成战区军用 + 2 个特殊', gateEn: 'Complete Warzone Military + 2 Special camos',
        reqZh: '战区：成为或击杀头号通缉（Most Wanted）目标累计 5 次', reqEn: 'Warzone: Get 5 eliminations while or against Most Wanted targets',
      },
      {
        id: 'wz-t2', zh: '王者赎金', en: "King's Ransom", mode: 'wz', swatch: SWATCH.kingsRansom, image: '/img/camos/bo6-kings-ransom.webp', requires: 'wz-t1',
        gateZh: '同类别武器达到所需金虎数量', gateEn: 'Unlock Gold Tiger on required weapons in class',
        reqZh: '战区：单局击杀 3 人，累计 5 次（发射器/近战为单局 2 人 5 次）', reqEn: 'Warzone: Get 3 eliminations in a single match 5 times (2 for Launchers/Melee)',
        classReq: {
          launcher: { zh: '战区：单局消灭 2 人或摧毁载具，累计 5 次', en: 'Warzone: Get 2 eliminations/destroys in a single match 5 times' },
          melee: { zh: '战区：单局近战消灭 2 人，累计 5 次', en: 'Warzone: Get 2 melee eliminations in a single match 5 times' },
        },
      },
      {
        id: 'wz-t3', zh: '催化剂', en: 'Catalyst', mode: 'wz', swatch: SWATCH.catalyst, image: '/img/camos/bo6-catalyst.webp', requires: 'wz-t2', targetWeapons: 33,
        gateZh: '累计 33 把武器解锁王者赎金', gateEn: "Unlock King's Ransom on 33 weapons",
        reqZh: '战区：击杀 5 名受震撼弹/闪光弹等战术装备影响的敌人', reqEn: 'Warzone: Get 5 eliminations on enemies affected by tacticals',
        animated: true,
      },
      {
        id: 'wz-t4', zh: '深渊', en: 'Abyss', mode: 'wz', swatch: SWATCH.abyss, image: '/img/camos/bo6-abyss.webp', requires: 'wz-t3', targetWeapons: 33,
        gateZh: '累计 33 把武器解锁催化剂', gateEn: 'Unlock Catalyst on 33 weapons',
        reqZh: '战区：不死亡连续击杀 5 名敌人，累计 2 次', reqEn: 'Warzone: Get 5 kills without dying 2 times',
        classReq: {
          launcher: { zh: '战区：不死亡连续消灭 3 人或摧毁载具，累计 2 次', en: 'Warzone: Get 3 kills/destroys without dying 2 times' },
          melee: { zh: '战区：不死亡连续近战消灭 3 人，累计 2 次', en: 'Warzone: Get 3 melee kills without dying 2 times' },
        },
        animated: true,
      },
    ],
    classes: [
      { id: 'ar', zh: '突击步枪', en: 'Assault Rifles', weapons: ['XM4', 'AK-74', 'AMES 85', 'GPR 91', 'Model L', 'Goblin Mk2', 'AS VAL'] },
      { id: 'smg', zh: '冲锋枪', en: 'SMGs', weapons: ['C9', 'KSV', 'Tanto .22', 'PP-919', 'Jackal PDW', 'Kompakt 92'] },
      { id: 'sg', zh: '霰弹枪', en: 'Shotguns', weapons: ['Marine SP', 'ASG-89'] },
      { id: 'lmg', zh: '轻机枪', en: 'LMGs', weapons: ['PU-21', 'XMG', 'GPMG-7'] },
      { id: 'mr', zh: '射手步枪', en: 'Marksman Rifles', weapons: ['SWAT 5.56', 'Tsarkov 762', 'AEK-973', 'DM-10'] },
      { id: 'sr', zh: '狙击步枪', en: 'Sniper Rifles', weapons: ['LW3A1 Frostline', 'SVD', 'LR 7.62'] },
      { id: 'pistol', zh: '手枪', en: 'Pistols', weapons: ['9mm PM', 'Grekhova', 'GS45', 'Stryder .22'] },
      { id: 'launcher', zh: '发射器', en: 'Launchers', weapons: ['CIGMA 2B', 'HE-1'] },
      { id: 'melee', zh: '近战', en: 'Melee', weapons: ['Knife', 'Baseball Bat'] },
    ],
    rulesZh: [
      'BO6 取消了武器等级限制：1 级即可直接推进军用迷彩，所有模式共享 33 把武器的终极大师门槛（赛季新增武器可替代首发武器）。',
      '多人「暗物质」、僵尸「星云」、战区「深渊」三条路线条件完全不同且彼此独立；每把武器的特殊迷彩完成后全武器通用。',
    ],
    rulesEn: [
      'BO6 removed weapon-level gates: Military camos track from Level 1, with a 33-weapon threshold (DLC weapons can replace launch weapons).',
      'Dark Matter (MP), Nebula (Zombies), and Abyss (Warzone) have separate mode-specific challenges; Special camos become universal once unlocked.',
    ],
  },

  MW3: {
    id: 'MW3',
    titleZh: '现代战争 3 · 迷彩图鉴与追踪',
    titleEn: 'Modern Warfare III · Camo Tracker',
    subtitleZh: '覆盖多人（星际）、MWZ 僵尸（极光）与武器巅峰迷彩（唯一真选 / 熔火黑曜 / 水银 / 星座）完整模式差异条件与官方高清纹理。',
    subtitleEn: 'Full Multiplayer (Interstellar), MWZ Zombies (Borealis), and Weapon Prestige camos with per-mode/class requirements and official HD textures.',
    masteryTarget: 36,
    modes: [
      { id: 'mp', zh: '多人', en: 'Multiplayer', capstoneZh: '星际', capstoneEn: 'Interstellar' },
      { id: 'zm', zh: 'MWZ 僵尸', en: 'MWZ Zombies', capstoneZh: '极光', capstoneEn: 'Borealis' },
      { id: 'pres', zh: '武器巅峰', en: 'Prestige', capstoneZh: '星座', capstoneEn: "Constellation's End" },
    ],
    tiers: [
      // MP
      {
        id: 'mp-base', zh: '4 个多人基础迷彩', en: '4 MP Base Camos', mode: 'mp', swatch: SWATCH.military, image: '/img/camos/mw3-base-mp.webp',
        gateZh: '随武器等级依次解锁', gateEn: 'Unlocks as weapon levels up',
        reqZh: '多人：完成该武器 4 项多人基础挑战（发射器/近战为 1 项基础挑战）', reqEn: 'MP: Complete 4 weapon-specific MP base challenges (1 for Launcher/Melee)',
        classReq: {
          ar: { zh: '多人：50 击杀 · 50 开镜 · 15 爆头 · 25 战术姿态击杀', en: 'MP: 50 kills · 50 ADS · 15 headshots · 25 Tac-Stance kills' },
          br: { zh: '多人：50 击杀 · 50 满配件/半自动 · 15 爆头 · 15 战术姿态击杀', en: 'MP: 50 kills · 50 full-auto/semi · 15 headshots · 15 Tac-Stance' },
          smg: { zh: '多人：50 击杀 · 25 腰射 · 15 爆头 · 15 战术姿态或移动击杀', en: 'MP: 50 kills · 25 hip-fire · 15 headshots · 15 Tac-Stance/moving' },
          sg: { zh: '多人：50 击杀 · 25 腰射 · 15 移动击杀 · 10 双杀', en: 'MP: 50 kills · 25 hip-fire · 15 moving kills · 10 double kills' },
          lmg: { zh: '多人：50 击杀 · 10 穿透击杀 · 15 爆头 · 25 战术姿态或架枪', en: 'MP: 50 kills · 10 penetration · 15 headshots · 25 Tac-Stance/mounted' },
          mr: { zh: '多人：50 击杀 · 50 开镜 · 15 爆头 · 10 远距离/一枪击杀', en: 'MP: 50 kills · 50 ADS · 15 headshots · 10 longshots/one-shots' },
          sr: { zh: '多人：50 击杀 · 50 一枪击杀 · 15 爆头 · 10 屏息/移动击杀', en: 'MP: 50 kills · 50 one-shot kills · 15 headshots · 10 focused kills' },
          pistol: { zh: '多人：50 击杀 · 25 移动开镜 · 15 爆头 · 15 零距离/战术姿态', en: 'MP: 50 kills · 25 moving ADS · 15 headshots · 15 point-blank' },
          launcher: { zh: '多人：满级前累计 25 次直接命中或击杀（1 项基础）', en: 'MP: Get 25 kills with the RGL-80 (1 base challenge)' },
          melee: { zh: '多人：累计 50 次近战击杀（1 项基础）', en: 'MP: Get 50 melee kills (1 base challenge)' },
        },
      },
      {
        id: 'mp-t1', zh: '镀金', en: 'Gilded', mode: 'mp', swatch: SWATCH.gold, image: '/img/camos/mw3-gilded.webp', requires: 'mp-base',
        gateZh: '完成本武器全部多人基础迷彩', gateEn: 'Complete all MP Base camos',
        reqZh: '多人：完成单枪镀金挑战（按武器类别各不相同）', reqEn: 'MP: Complete class/weapon-specific Gilded challenge',
        classReq: {
          ar: { zh: '多人：单弹匣连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills with 1 magazine 10 times' },
          br: { zh: '多人：单弹匣连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills with 1 magazine 10 times' },
          smg: { zh: '多人：不死亡连杀或战术姿态击杀 10 次（各冲锋枪略有差异）', en: 'MP: 10 streak or tactical-affected kills (varies by SMG)' },
          sg: { zh: '多人：单弹匣击杀 2 人或一枪击杀，累计 10 次', en: 'MP: Get 2 kills with 1 mag or one-shot kills 10 times' },
          lmg: { zh: '多人：不松开扳机连杀 2 人或满配件连杀，累计 10 次', en: 'MP: 2 kills without releasing trigger or streak kills 10 times' },
          mr: { zh: '多人：一枪击杀 10–15 次或单弹匣连杀 3 人 10 次', en: 'MP: 10–15 one-shot kills or 3 kills with 1 mag 10 times' },
          sr: { zh: '多人：屏息一枪击杀 10–15 次或 3 秒内双杀', en: 'MP: 10–15 focused kills or rapid one-shot kills' },
          pistol: { zh: '多人：单弹匣击杀 2 人或移动中连杀，累计 10 次', en: 'MP: Get 2 kills with 1 mag 10 times' },
          launcher: { zh: '多人：使用榴弹发射器摧毁 25 个敌方装备（阔剑/地雷等）', en: 'MP: Destroy 25 pieces of enemy equipment with RGL-80' },
          melee: { zh: '多人：不受伤或从背后连续击杀 10–15 次', en: 'MP: 10–15 kills without taking damage or from behind' },
        },
      },
      {
        id: 'mp-t2', zh: '锻造', en: 'Forged', mode: 'mp', swatch: SWATCH.forged, image: '/img/camos/mw3-forged.webp', requires: 'mp-t1',
        gateZh: '同类别达到所需镀金数量', gateEn: 'Unlock Gilded on required weapons in class',
        reqZh: '多人：完成单枪锻造挑战（连杀、穿透、受战术影响、远距离等）', reqEn: 'MP: Complete weapon-specific Forged challenge',
        classReq: {
          ar: { zh: '多人：单枪锻造（多杀、全配件连杀或受战术影响击杀 15–25 次）', en: 'MP: Weapon-specific Forged (multi-kills, full-auto, or tactical kills)' },
          smg: { zh: '多人：击杀 15 名受战术装备影响或滑铲/腰射目标', en: 'MP: 15 tactical-affected or hip-fire/sliding kills' },
          lmg: { zh: '多人：穿透掩体击杀 10 次或连续不换弹双杀', en: 'MP: 10 penetration kills or double kills without reloading' },
          sr: { zh: '多人：穿透击杀 / 3 秒内双杀 / 远距离一枪击杀', en: 'MP: Penetration / rapid double / longshot one-shot kills' },
          launcher: { zh: '多人：单次发射直接命中或双杀，累计 25 次', en: 'MP: Get 25 direct-hit or double kills with RGL-80' },
          melee: { zh: '多人：复仇击杀或背后击杀 15 次', en: 'MP: Get 15 revenge kills or kills from behind' },
        },
      },
      {
        id: 'mp-t3', zh: '无价', en: 'Priceless', mode: 'mp', swatch: SWATCH.priceless, image: '/img/camos/mw3-priceless.webp', requires: 'mp-t2', targetWeapons: 36,
        gateZh: '累计 36 把 MW3 武器解锁锻造', gateEn: 'Unlock Forged on 36 MW3 weapons',
        reqZh: '多人：完成单枪无价挑战（如不死连杀 5 人、15 次爆头、25 次零距离等）', reqEn: 'MP: Complete weapon-specific Priceless challenge (5-kill streak, 15 headshots, etc.)',
        animated: true,
      },
      {
        id: 'mp-t4', zh: '星际', en: 'Interstellar', mode: 'mp', swatch: SWATCH.interstellar, image: '/img/camos/mw3-interstellar.webp', requires: 'mp-t3', targetWeapons: 36, autoFrom: 'mp-t3',
        gateZh: '累计 36 把武器完成无价自动解锁', gateEn: 'Auto-unlocks after 36 Priceless camos',
        reqZh: '多人：完成 36 把 MW3 武器无价挑战后自动获得星际动态迷彩', reqEn: 'MP: Auto-unlocked upon completing 36 Priceless challenges',
        animated: true,
      },

      // MWZ
      {
        id: 'zm-base', zh: '4 个僵尸基础迷彩', en: '4 MWZ Base Camos', mode: 'zm', swatch: SWATCH.military, image: '/img/camos/bo6-military-zm.webp',
        gateZh: '随武器等级依次解锁（MWZ 专属）', gateEn: 'Unlocks by weapon level in MWZ',
        reqZh: 'MWZ：完成 4 项僵尸基础挑战（250 击杀、元素伤害、强化击杀、特殊僵尸等）', reqEn: 'MWZ: 4 base challenges (250 kills, elemental ammo, Pack-a-Punch, Special zombies)',
        classReq: {
          ar: { zh: 'MWZ：250 击杀 · 250 元素伤害 · 250 强化击杀 · 100 暴击或满配件击杀', en: 'MWZ: 250 kills · 250 elemental · 250 PaP kills · 100 critical/kitted' },
          smg: { zh: 'MWZ：250 击杀 · 250 零距离/腰射 · 250 强化击杀 · 10 特殊僵尸', en: 'MWZ: 250 kills · 250 point-blank/hip-fire · 250 PaP · 10 Specials' },
          sg: { zh: 'MWZ：250 击杀 · 250 零距离 · 250 强化击杀 · 10 地狱犬/特殊僵尸', en: 'MWZ: 250 kills · 250 point-blank · 250 PaP · 10 Hellhounds/Specials' },
          sr: { zh: 'MWZ：250 击杀 · 100 暴击 · 250 强化击杀 · 10 门徒/特殊僵尸', en: 'MWZ: 250 kills · 100 critical · 250 PaP · 10 Disciples/Specials' },
          launcher: { zh: 'MWZ：250 次爆炸击杀（1 项基础）', en: 'MWZ: Get 250 zombie kills with RGL-80 (1 base challenge)' },
          melee: { zh: 'MWZ：250 次近战击杀（1 项基础）', en: 'MWZ: Get 250 melee kills in MWZ (1 base challenge)' },
        },
      },
      {
        id: 'zm-t1', zh: '黄金谜团', en: 'Golden Enigma', mode: 'zm', swatch: SWATCH.mysticGold, image: '/img/camos/mw3-golden-enigma.webp', requires: 'zm-base',
        gateZh: '完成本武器全部僵尸基础', gateEn: 'Complete all MWZ Base camos',
        reqZh: 'MWZ：单局击杀 100 名僵尸并成功撤离', reqEn: 'MWZ: Get 100 zombie kills and successfully exfil in a single deployment',
      },
      {
        id: 'zm-t2', zh: '锆鳞', en: 'Zircon Scale', mode: 'zm', swatch: SWATCH.zircon, image: '/img/camos/mw3-zircon-scale.webp', requires: 'zm-t1',
        gateZh: '同类别达到所需黄金谜团数量', gateEn: 'Unlock Golden Enigma on required class weapons',
        reqZh: 'MWZ：使用超猛强化（Pack-a-Punch）后的该武器击杀 300 名僵尸', reqEn: 'MWZ: Get 300 kills with the weapon while Pack-a-Punched',
      },
      {
        id: 'zm-t3', zh: '蛇纹石', en: 'Serpentinite', mode: 'zm', swatch: SWATCH.serpentinite, image: '/img/camos/mw3-serpentinite.webp', requires: 'zm-t2', targetWeapons: 36,
        gateZh: '累计 36 把武器解锁锆鳞', gateEn: 'Unlock Zircon Scale on 36 weapons',
        reqZh: 'MWZ：击杀 10 名特殊或精英僵尸（破坏者、拟态、门徒、巨型憎恶）', reqEn: 'MWZ: Eliminate 10 Special or Elite zombies',
        animated: true,
      },
      {
        id: 'zm-t4', zh: '极光', en: 'Borealis', mode: 'zm', swatch: SWATCH.borealis, image: '/img/camos/mw3-borealis.webp', requires: 'zm-t3', targetWeapons: 36, autoFrom: 'zm-t3',
        gateZh: '累计 36 把武器完成蛇纹石自动解锁', gateEn: 'Auto-unlocks after 36 Serpentinite camos',
        reqZh: 'MWZ：完成 36 把武器蛇纹石后自动获得极光动态迷彩', reqEn: 'MWZ: Auto-unlocked upon completing 36 Serpentinite challenges',
        animated: true,
      },

      // Weapon Prestige
      {
        id: 'pr-1', zh: '唯一真选', en: 'One Trick', mode: 'pres', swatch: SWATCH.gold, image: '/img/camos/mw3-one-trick.webp',
        gateZh: '武器满级后开放（全模式通用 XP）', gateEn: 'Weapon Max Level (XP across MP/MWZ/WZ)',
        reqZh: '武器巅峰：满级后在任意模式累计获取 150,000 武器经验', reqEn: 'Prestige: Earn 150,000 Weapon XP in any mode after max level',
      },
      {
        id: 'pr-2', zh: '熔火黑曜', en: 'Molten Obsidian', mode: 'pres', swatch: SWATCH.obsidian, image: '/img/camos/mw3-molten-obsidian.webp', requires: 'pr-1',
        gateZh: '解锁唯一真选后开放', gateEn: 'Requires One Trick',
        reqZh: '武器巅峰：额外累计获取 200,000 武器经验', reqEn: 'Prestige: Earn an additional 200,000 Weapon XP',
        animated: true,
      },
      {
        id: 'pr-3', zh: '水银', en: 'Mercury', mode: 'pres', swatch: SWATCH.mercury, image: '/img/camos/mw3-mercury.webp', requires: 'pr-2',
        gateZh: '解锁熔火黑曜后开放', gateEn: 'Requires Molten Obsidian',
        reqZh: '武器巅峰：额外累计获取 250,000 武器经验', reqEn: 'Prestige: Earn an additional 250,000 Weapon XP',
        animated: true,
      },
      {
        id: 'pr-4', zh: '星座', en: "Constellation's End", mode: 'pres', swatch: SWATCH.interstellar, image: '/img/camos/mw3-constellations-end.webp', requires: 'pr-3',
        gateZh: '解锁水银后开放', gateEn: 'Requires Mercury',
        reqZh: '武器巅峰：额外累计获取 300,000 武器经验', reqEn: 'Prestige: Earn an additional 300,000 Weapon XP',
        animated: true,
      },
    ],
    classes: [
      { id: 'ar', zh: '突击步枪', en: 'Assault Rifles', weapons: ['SVA 545', 'MTZ-556', 'Holger 556', 'MCW', 'DG-56', 'FR 5.56'] },
      { id: 'br', zh: '战斗步枪', en: 'Battle Rifles', weapons: ['BAS-B', 'Sidewinder', 'MTZ-762'] },
      { id: 'smg', zh: '冲锋枪', en: 'SMGs', weapons: ['Striker', 'WSP Swarm', 'AMR9', 'WSP-9', 'Rival-9', 'Striker 9'] },
      { id: 'sg', zh: '霰弹枪', en: 'Shotguns', weapons: ['Lockwood 680', 'Haymaker', 'Riveter'] },
      { id: 'lmg', zh: '轻机枪', en: 'LMGs', weapons: ['Pulemyot 762', 'DG-58 LSW', 'Holger 26', 'Bruen Mk9', 'TAQ Eradicator'] },
      { id: 'mr', zh: '射手步枪', en: 'Marksman Rifles', weapons: ['KVD Enforcer', 'MCW 6.8', 'DM56', 'MTZ Interceptor'] },
      { id: 'sr', zh: '狙击步枪', en: 'Sniper Rifles', weapons: ['KATT-AMR', 'Longbow', 'KV Inhibitor'] },
      { id: 'pistol', zh: '手枪', en: 'Pistols', weapons: ['COR-45', 'Renetti', 'TYR', 'WSP Stinger'] },
      { id: 'launcher', zh: '发射器', en: 'Launchers', weapons: ['RGL-80'] },
      { id: 'melee', zh: '近战', en: 'Melee', weapons: ['Gutter Knife', 'Karambit'] },
    ],
    rulesZh: [
      'MW3 多人（星际）与 MWZ 僵尸（极光）的基础、镀金/黄金谜团、锻造/锆鳞、无价/蛇纹石条件完全不同，且均以 36 把武器为终极门槛。',
      '武器巅峰迷彩（唯一真选 → 熔火黑曜 → 水银 → 星座）可在多人、MWZ 与战区通用累计满级武器 XP 解锁，不依赖基础迷彩。',
    ],
    rulesEn: [
      'MW3 Multiplayer (Interstellar) and MWZ Zombies (Borealis) use completely separate per-mode and per-class unlock rules, each requiring 36 weapons.',
      'Weapon Prestige camos unlock via post-max Weapon XP across Multiplayer, MWZ, and Warzone, independent of base camos.',
    ],
  },

  MW2: {
    id: 'MW2',
    titleZh: '现代战争 2 · 迷彩图鉴与追踪',
    titleEn: 'Modern Warfare II · Camo Tracker',
    subtitleZh: '覆盖多人经典大师线（猎户座）与 MWZ 继承僵尸线（生物荧光），含完整按武器类别区分的白金/多原子条件与官方高清纹理。',
    subtitleEn: 'Classic Multiplayer mastery (Orion) and MWZ Carry-Forward mastery (Bioluminescent) with per-class Platinum/Polyatomic rules and official HD textures.',
    masteryTarget: 51,
    modes: [
      { id: 'mp', zh: '多人', en: 'Multiplayer', capstoneZh: '猎户座', capstoneEn: 'Orion' },
      { id: 'zm', zh: 'MWZ 僵尸', en: 'MWZ Zombies', capstoneZh: '生物荧光', capstoneEn: 'Bioluminescent' },
    ],
    tiers: [
      // MP
      {
        id: 'mp-base', zh: '4 个基础迷彩', en: '4 Base Camos', mode: 'mp', swatch: SWATCH.military, image: '/img/camos/mw2-base-mp.webp',
        gateZh: '随武器等级解锁', gateEn: 'Unlocks by weapon level',
        reqZh: '多人：完成 4 项单枪基础挑战（发射器/近战为 1 项 40–50 击杀）', reqEn: 'MP: Complete 4 base challenges (1 challenge of 40–50 kills for Launchers/Melee)',
        classReq: {
          launcher: { zh: '多人：升至 11 级并累计 40 次击杀（1 项基础）', en: 'MP: Reach Lv 11 and get 40 kills (1 base challenge)' },
          melee: { zh: '多人：升至 11 级并累计 40–50 次近战击杀（1 项基础）', en: 'MP: Reach Lv 11 and get 40–50 melee kills (1 base challenge)' },
        },
      },
      {
        id: 'mp-t1', zh: '黄金', en: 'Gold', mode: 'mp', swatch: SWATCH.gold, image: '/img/camos/mw2-gold.webp', requires: 'mp-base',
        gateZh: '完成本武器全部基础迷彩', gateEn: 'Complete all Base camos',
        reqZh: '多人：不死亡连续击杀 3 名敌人，累计 10 次（发射器/近战为 2 杀）', reqEn: 'MP: Get 3 kills without dying 10 times (2 kills for Launchers/Melee)',
        classReq: {
          ar: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          br: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          smg: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          sg: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          lmg: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          mr: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          sr: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          pistol: { zh: '多人：不死亡连续击杀 3 名敌人，累计 10 次', en: 'MP: Get 3 kills without dying 10 times' },
          launcher: { zh: '多人：不死亡连续击杀 2 名敌人，累计 5 次', en: 'MP: Get 2 kills without dying 5 times' },
          melee: { zh: '多人：不死亡连续击杀 2 名敌人，累计 10 次', en: 'MP: Get 2 kills without dying 10 times' },
        },
      },
      {
        id: 'mp-t2', zh: '白金', en: 'Platinum', mode: 'mp', swatch: SWATCH.platinum, image: '/img/camos/mw2-platinum.webp', requires: 'mp-t1',
        gateZh: '同类别武器达到所需黄金数量', gateEn: 'Unlock Gold on required class weapons',
        reqZh: '多人：按武器类别完成远距离或摧毁挑战', reqEn: 'MP: Class-specific Longshot or Destruction challenge',
        classReq: {
          ar: { zh: '多人：远距离击杀 25 次（≥ 38m）', en: 'MP: Get 25 longshot kills (38m+)' },
          br: { zh: '多人：远距离击杀 25 次（≥ 38m）', en: 'MP: Get 25 longshot kills (38m+)' },
          smg: { zh: '多人：远距离击杀 25 次（≥ 30m）', en: 'MP: Get 25 longshot kills (30m+)' },
          sg: { zh: '多人：远距离击杀 20 次（≥ 12.5m，推荐独头弹）', en: 'MP: Get 20 longshot kills (12.5m+, slugs recommended)' },
          lmg: { zh: '多人：远距离击杀 25 次（≥ 38m）', en: 'MP: Get 25 longshot kills (38m+)' },
          mr: { zh: '多人：远距离击杀 25 次（≥ 38m）', en: 'MP: Get 25 longshot kills (38m+)' },
          sr: { zh: '多人：远距离击杀 25 次（≥ 50m）', en: 'MP: Get 25 longshot kills (50m+)' },
          pistol: { zh: '多人：远距离击杀 15 次（≥ 20m）', en: 'MP: Get 15 longshot kills (20m+)' },
          launcher: { zh: '多人：摧毁 10–15 个敌方连杀奖励、装备或载具', en: 'MP: Destroy 10–15 enemy killstreaks, equipment, or vehicles' },
          melee: { zh: '多人：10 秒内连续击杀 2 名敌人，累计 10 次', en: 'MP: Get 2 kills within 10 seconds 10 times' },
        },
      },
      {
        id: 'mp-t3', zh: '多原子', en: 'Polyatomic', mode: 'mp', swatch: SWATCH.polyatomic, image: '/img/camos/mw2-polyatomic.webp', requires: 'mp-t2', targetWeapons: 51,
        gateZh: '累计 51 把武器解锁白金', gateEn: 'Unlock Platinum on 51 weapons',
        reqZh: '多人：按武器类别完成爆头、双杀或背后击杀挑战', reqEn: 'MP: Class-specific Headshot, Double Kill, or Behind challenge',
        classReq: {
          ar: { zh: '多人：爆头击杀 25 次', en: 'MP: Get 25 headshot kills' },
          br: { zh: '多人：爆头击杀 25 次', en: 'MP: Get 25 headshot kills' },
          smg: { zh: '多人：爆头击杀 25 次', en: 'MP: Get 25 headshot kills' },
          sg: { zh: '多人：爆头击杀 20 次', en: 'MP: Get 20 headshot kills' },
          lmg: { zh: '多人：爆头击杀 25 次', en: 'MP: Get 25 headshot kills' },
          mr: { zh: '多人：爆头击杀 25 次', en: 'MP: Get 25 headshot kills' },
          sr: { zh: '多人：爆头击杀 25 次', en: 'MP: Get 25 headshot kills' },
          pistol: { zh: '多人：爆头击杀 25 次', en: 'MP: Get 25 headshot kills' },
          launcher: { zh: '多人：达成双杀 15 次', en: 'MP: Get 15 double kills' },
          melee: { zh: '多人：背后击杀 20 次（盾牌为 10 次）', en: 'MP: Get 20 kills from behind (10 for Riot Shield)' },
        },
        animated: true,
      },
      {
        id: 'mp-t4', zh: '猎户座', en: 'Orion', mode: 'mp', swatch: SWATCH.orion, image: '/img/camos/mw2-orion.webp', requires: 'mp-t3', targetWeapons: 51, autoFrom: 'mp-t3',
        gateZh: '累计 51 把武器完成多原子自动解锁', gateEn: 'Auto-unlocks after 51 Polyatomic camos',
        reqZh: '多人：完成 51 把武器多原子挑战后自动获得经典猎户座动态迷彩', reqEn: 'MP: Auto-unlocked upon completing 51 Polyatomic challenges',
        animated: true,
      },

      // MWZ Carry-Forward
      {
        id: 'zm-base', zh: '4 个僵尸基础', en: '4 MWZ Base Camos', mode: 'zm', swatch: SWATCH.military, image: '/img/camos/bo6-military-zm.webp',
        gateZh: '在 MW3 僵尸模式（MWZ）中可用', gateEn: 'Available in MW3 Zombies (MWZ)',
        reqZh: 'MWZ：完成该 MW2 武器的 4 项僵尸基础挑战（发射器/近战为 1 项 250 击杀）', reqEn: 'MWZ: Complete 4 MWZ base challenges (1 challenge of 250 kills for Launcher/Melee)',
        classReq: {
          launcher: { zh: 'MWZ：使用发射器累计击杀 250 名僵尸（1 项基础）', en: 'MWZ: Get 250 zombie kills with launcher (1 base challenge)' },
          melee: { zh: 'MWZ：累计近战击杀 250 名僵尸（1 项基础）', en: 'MWZ: Get 250 melee zombie kills (1 base challenge)' },
        },
      },
      {
        id: 'zm-t1', zh: '黄金象牙', en: 'Golden Ivory', mode: 'zm', swatch: SWATCH.goldenIvory, image: '/img/camos/mw2-golden-ivory.webp', requires: 'zm-base',
        gateZh: '完成本武器僵尸基础', gateEn: 'Complete MWZ Base camos',
        reqZh: 'MWZ：单局击杀 100 名僵尸并成功撤离', reqEn: 'MWZ: Get 100 zombie kills and successfully exfil',
      },
      {
        id: 'zm-t2', zh: '尖晶石壳', en: 'Spinel Husk', mode: 'zm', swatch: SWATCH.spinel, image: '/img/camos/mw2-spinel-husk.webp', requires: 'zm-t1',
        gateZh: '同类别达到所需黄金象牙数量', gateEn: 'Unlock Golden Ivory on class',
        reqZh: 'MWZ：使用超猛强化（Pack-a-Punch）后的武器击杀 300 名僵尸', reqEn: 'MWZ: Get 300 kills while Pack-a-Punched',
      },
      {
        id: 'zm-t3', zh: '蛛网', en: 'Arachnida', mode: 'zm', swatch: SWATCH.arachnida, image: '/img/camos/mw2-arachnida.webp', requires: 'zm-t2', targetWeapons: 51,
        gateZh: '累计 51 把 MW2 武器解锁尖晶石壳', gateEn: 'Unlock Spinel Husk on 51 MW2 weapons',
        reqZh: 'MWZ：击杀 10 名特殊或精英僵尸', reqEn: 'MWZ: Eliminate 10 Special or Elite zombies',
        animated: true,
      },
      {
        id: 'zm-t4', zh: '生物荧光', en: 'Bioluminescent', mode: 'zm', swatch: SWATCH.bioluminescent, image: '/img/camos/mw2-bioluminescent.webp', requires: 'zm-t3', targetWeapons: 51, autoFrom: 'zm-t3',
        gateZh: '累计 51 把武器完成蛛网自动解锁', gateEn: 'Auto-unlocks after 51 Arachnida camos',
        reqZh: 'MWZ：完成 51 把 MW2 武器蛛网挑战后自动解锁生物荧光动态迷彩', reqEn: 'MWZ: Auto-unlocked upon completing 51 Arachnida challenges',
        animated: true,
      },
    ],
    classes: [
      { id: 'ar', zh: '突击步枪', en: 'Assault Rifles', weapons: ['M4', 'TAQ-56', 'Kastov 762', 'Lachmann-556', 'STB 556', 'M16', 'Kastov-74u', 'Kastov 545'] },
      { id: 'br', zh: '战斗步枪', en: 'Battle Rifles', weapons: ['Lachmann-762', 'SO-14', 'TAQ-V', 'FTac Recon'] },
      { id: 'smg', zh: '冲锋枪', en: 'SMGs', weapons: ['VEL 46', 'MX9', 'Lachmann Sub', 'Vaznev-9K', 'FSS Hurricane', 'Minibak', 'PDSW 528', 'Fennec 45'] },
      { id: 'sg', zh: '霰弹枪', en: 'Shotguns', weapons: ['Lockwood 300', 'Expedite 12', 'Bryson 800', 'Bryson 890'] },
      { id: 'lmg', zh: '轻机枪', en: 'LMGs', weapons: ['Sakin MG38', 'HCR 56', '556 Icarus', 'Raal MG', 'RPK', 'Rapp H'] },
      { id: 'mr', zh: '射手步枪', en: 'Marksman Rifles', weapons: ['EBR-14', 'SP-R 208', 'Lockwood MK2', 'LM-S', 'SA-B 50', 'TAQ-M'] },
      { id: 'sr', zh: '狙击步枪', en: 'Sniper Rifles', weapons: ['MCPR-300', 'Signal 50', 'LA-B 330', 'SP-X 80'] },
      { id: 'pistol', zh: '手枪', en: 'Pistols', weapons: ['P890', '.50 GS', 'X12', 'Basilisk', 'X13 Auto'] },
      { id: 'launcher', zh: '发射器', en: 'Launchers', weapons: ['PILA', 'STRELA-P', 'JOKR', 'RPG-7'] },
      { id: 'melee', zh: '近战', en: 'Melee', weapons: ['Riot Shield', 'Combat Knife'] },
    ],
    rulesZh: [
      'MW2 首发 51 把武器，多人模式中白金（远距离距离与次数）及多原子（爆头/双杀/背后）条件按武器类别严格区分。',
      'MW2 武器继承至 MW3 僵尸（MWZ）后解锁独立的生物荧光大师线（黄金象牙 → 尖晶石壳 → 蛛网 → 生物荧光），共需 51 把 MW2 武器。',
    ],
    rulesEn: [
      'MW2 has 51 launch weapons with class-specific Platinum (longshot distance/counts) and Polyatomic (headshots/double kills/behind) challenges.',
      'MW2 weapons carried forward into MW3 Zombies (MWZ) unlock a separate Bioluminescent mastery line across 51 MW2 weapons.',
    ],
  },
};
