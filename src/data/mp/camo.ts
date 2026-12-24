import { SEASON_ONE_WEAPONS } from './season-one';

// MW4 camo tracker model, ported from the blog tool. The storage key and the
// state shape are unchanged so backups exported from the blog import as-is.

export const CAMO_STORE = 'mw4-camo-tracker:v1';
export const COMPLETIONIST_TARGET = 33;

export type Mode = 'shared' | 'mp' | 'dmz' | 'wz' | 'pres';
export type Src = 'sheet' | 'reported' | 'inferred' | 'rumor' | 'unknown' | 'custom' | 'official';

export const MODES: Record<Mode, string> = { shared: '通用', mp: '多人', dmz: 'DMZ', wz: '战区', pres: '武器巅峰' };
export const SRC_LABEL: Record<Src, string> = { sheet: '玩家表格', reported: '早期录像', inferred: '同类推断', rumor: '传闻', unknown: '待确认', custom: '已自定义', official: '官方' };

// Weapon roster from the early-build tracker; ids are the storage keys, so never rename them.
export const CLASSES = [
  { id: 'ar', name: '突击步枪', weapons: ['Han 86', 'M4', 'Hyeon Burst', 'Kastov 762', 'Patriot XMR', 'Oden', 'Axion', 'Cronen Squall', 'Cronen Osprey'] },
  { id: 'smg', name: '冲锋枪', weapons: ['ISO Nightshade', 'VEL 46', 'Wz. 55 Striga', 'PPSh-41', 'X-58 Nyx', 'CSG-35'] },
  { id: 'sg', name: '霰弹枪', weapons: ['Rezi 12', 'Warlord', 'JAK 12'] },
  { id: 'lmg', name: '轻机枪', weapons: ['FiNN LMG', 'Type 73', 'APOC-338'] },
  { id: 'mr', name: '射手步枪', weapons: ['MAR-9', 'Oris 8.6', 'Mosin-Nagant'] },
  { id: 'sr', name: '狙击步枪', weapons: ['KG-7 Vulcan', 'Astaroth .57', 'Signal .50'] },
  { id: 'pistol', name: '手枪', weapons: ['Sang 9mm', 'Krait P68', '.50 GS', 'Mojave .357'] },
  { id: 'launcher', name: '发射器', weapons: ['PILA', 'RPG-8', 'JOKR', 'PM-40 Anvil'] },
  { id: 'melee', name: '近战', weapons: ['FSS Carbon Edge 1095', 'ZLR Talonhawk'] },
] as const;
export type ClassId = (typeof CLASSES)[number]['id'];
export const CLASS_NAMES = Object.fromEntries(CLASSES.map(cls => [cls.id, cls.name])) as Record<string, string>;

export const GROUPS = [['base', '基础迷彩'], ['completionist', '完成者迷彩'], ['mastery', '大师迷彩'], ['prestige', '武器巅峰迷彩'], ['extra', '自定义挑战']] as const;

// "黄金 Gold" → "黄金"; "Night Ops" and "特殊 1" stay whole.
const SHORT_NAME = /^([一-鿿]\S*) [A-Za-z].*$/;
export const shortName = (name: string) => name.replace(SHORT_NAME, '$1');
export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SEASONAL_IDS = new Set(SEASON_ONE_WEAPONS.map(w=>slug(w.name.en)));

// Per-weapon specials from the player-compiled sheet: [level, requirement, target].
// Season 1 data from CODMunity's weapon pages. Its missing levels and
// inconsistent DMZ conditions are left unconfirmed.
const SEASON_SPECIALS: Record<string, [name: string, level: number | null, mp: string, target: number, dmz: string][]> = {
  'cronen-osprey': [
    ['In the Weeds', null, '腰射击杀 20 次', 20, 'DMZ：腰射击杀敌人 75 次'],
    ['Dark Ichor', null, '开镜（举枪）击杀 50 次', 50, 'DMZ：开镜击杀敌人 125 次'],
    ['Chained', null, '不换弹连续击杀 2 人，共 25 次', 25, 'DMZ：条件待确认'],
  ],
  'csg-35': [
    ['Polyhedron', null, '不死亡连续击杀 3 人，共 20 次', 20, 'DMZ：不受伤连续击杀 3 名敌人，共 30 次'],
    ['Rind', null, '使用消音器击杀 50 次', 50, 'DMZ：使用消音器击杀敌人 125 次'],
    ['Black Grip', null, '移动中击杀 50 次', 50, 'DMZ：移动中击杀敌人 100 次'],
  ],
  'jak-12': [
    ['Landfall', null, '跳跃中击杀 20 次', 20, 'DMZ：跳跃中击杀敌人 75 次'],
    ['High Woods', null, '静止时击杀 30 次', 30, 'DMZ：静止时击杀敌人 150 次'],
    ['Lowtac', null, '滑铲中击杀 40 次', 40, 'DMZ：条件待确认'],
  ],
  'zlr-talonhawk': [
    ['Chemical Remix', 16, '跳跃中击杀 25 次', 25, 'DMZ：跳跃中击杀敌人 100 次'],
    ['Peat', 31, '重型近战终结击杀 25 次', 25, 'DMZ：重型近战终结击杀敌人 75 次'],
    ['Reef Wash', 46, '5 秒内双杀 25 次', 25, 'DMZ：5 秒内双杀敌人 50 次'],
  ],
};

const SPECIALS: Record<string, [number | null, string, number][]> = {
  'han-86': [[25, '架枪击杀 20 次', 20], [46, '使用消音器击杀 50 次', 50], [72, '不死亡连续击杀 3 人，共 15 次', 15]],
  m4: [[26, '零距离击杀 20 次', 20], [51, '架枪击杀 20 次', 20], [72, '背后击杀 25 次', 25]],
  'hyeon-burst': [[23, '不换弹连续击杀 2 人，共 10 次', 10], [46, '远距离击杀 20 次', 20], [68, '全自动模式击杀 100 次', 100]],
  'kastov-762': [[24, '不死亡连续击杀 3 人，共 10 次', 10], [48, '远距离击杀 20 次', 20], [71, '腰射击杀 30 次', 30]],
  'patriot-xmr': [[14, '腰射击杀 20 次', 20], [49, '使用消音器击杀 50 次', 50], [72, '远距离击杀 30 次', 30]],
  oden: [[25, '40mm 榴弹击杀 25 次', 25], [44, '不换弹连续击杀 2 人，共 10 次', 10], [65, '开镜（举枪）击杀 100 次', 100]],
  axion: [[23, '远距离击杀 20 次', 20], [45, '40mm 榴弹击杀 25 次', 25], [69, '不换弹连续击杀 2 人，共 10 次', 10]],
  'cronen-squall': [[24, '零距离击杀 20 次', 20], [45, '架枪击杀 20 次', 20], [67, '不死亡连续击杀 3 人，共 15 次', 15]],
  'iso-nightshade': [[22, '开镜（举枪）击杀 50 次', 50], [44, '双杀 10 次', 10], [64, '远距离击杀 15 次', 15]],
  'vel-46': [[20, '卧姿击杀 20 次', 20], [40, '卧姿击杀 20 次（与特殊 1 相同，原表如此）', 20], [60, '爆头击杀 20 次', 20]],
  'wz-55-striga': [[20, '使用消音器击杀 50 次', 50], [41, '跳跃中击杀 20 次', 20], [60, '零距离击杀 40 次', 40]],
  'x-58-nyx': [[17, '移动中击杀 20 次', 20], [35, '远距离击杀 20 次', 20], [53, '爆头击杀 40 次', 40]],
  'ppsh-41': [[20, '双杀 10 次', 10], [41, '远距离击杀 20 次', 20], [82, '开镜（举枪）击杀 100 次', 100]],
  'rezi-12': [[22, '零距离击杀 20 次', 20], [42, '远距离击杀 10 次', 10], [60, '跳跃中击杀 40 次', 40]],
  warlord: [[21, '移动中击杀 20 次', 20], [41, '双杀 10 次', 10], [60, '卧姿击杀 50 次', 50]],
  'finn-lmg': [[18, '零距离击杀 20 次', 20], [39, '不换弹连续击杀 2 人，共 10 次', 10], [60, '远距离击杀 30 次', 30]],
  'type-73': [[23, '架枪击杀 20 次', 20], [45, '双杀 10 次', 10], [65, '爆头击杀 40 次', 40]],
  'apoc-338': [[15, '腰射击杀 20 次', 20], [36, '远距离击杀 20 次', 20], [56, '卧姿击杀 100 次', 100]],
  'mar-9': [[26, '架枪击杀 20 次', 20], [49, '蹲姿击杀 25 次', 25], [73, '远距离击杀 30 次', 30]],
  'oris-8-6': [[27, '瞬狙击杀 10 次', 10], [49, '双杀 20 次', 20], [70, '不死亡连续击杀 3 人，共 15 次', 15]],
  'mosin-nagant': [[25, '爆头击杀 25 次', 25], [null, '远距离击杀 15 次（表格未写等级）', 15], [null, '爆头击杀 20 次（表格未写等级）', 20]],
  'kg-7-vulcan': [[22, '腰射击杀 10 次', 10], [47, '爆头击杀 20 次', 20], [75, '不受伤连续击杀 2 人，共 20 次', 20]],
  'astaroth-57': [[20, '不死亡连续击杀 3 人，共 10 次', 10], [37, '架枪击杀 20 次', 20], [54, '5 秒内双杀 20 次', 20]],
  'signal-50': [[28, '5 秒内双杀 10 次', 10], [52, '瞬狙击杀 20 次', 20], [74, '远距离击杀 40 次', 40]],
  'sang-9mm': [[13, '开镜（举枪）击杀 25 次', 25], [25, '不死亡连续击杀 3 人，共 5 次', 5], [38, '双持击杀 50 次', 50]],
  'krait-p68': [[13, '悬挂状态击杀 15 次（表格原文“悬挂”）', 15], [25, '零距离击杀 15 次', 15], [38, '使用消音器击杀 50 次', 50]],
  '50-gs': [[18, '爆头击杀 20 次', 20], [34, '双杀 7 次', 7], [50, '零距离击杀 30 次', 30]],
  'mojave-357': [[16, '一枪击杀 15 次', 15], [30, '不换弹连续击杀 2 人，共 10 次', 10], [44, '零距离击杀 30 次', 30]],
  pila: [[16, '直接命中击杀 10 次', 10], [31, '双杀 5 次', 5], [46, '摧毁连杀奖励或载具 30 次', 30]],
  'rpg-8': [[16, '直接命中击杀 10 次', 10], [31, '远距离击杀 10 次', 10], [46, '摧毁连杀奖励或载具 30 次', 30]],
  jokr: [[16, '双杀 5 次', 5], [31, '远距离击杀 10 次', 10], [46, '摧毁连杀奖励或载具 30 次', 30]],
  'pm-40-anvil': [[16, '直接命中击杀 25 次', 25], [31, '不换弹连续击杀 2 人，共 5 次', 5], [46, '移动中击杀 40 次', 40]],
  'fss-carbon-edge-1095': [[16, '跳跃中击杀 25 次', 25], [31, '强力近战处决 25 次', 25], [46, '5 秒内击杀 2 人，共 25 次', 25]],
};
// Names by slot. Han 86 and Sang 9mm: official launch post. ISO Nightshade, FiNN,
// MAR-9 and the single slots below: CODMunity / AllThingsHow (levels match the sheet).
const SPECIAL_NAMES: Record<string, (string | undefined)[]> = {
  'han-86': ['Smoke', 'Stormwave', 'Red'], m4: ['Myriad', 'Night Ops', 'Green'],
  'hyeon-burst': ['Ponderosa', 'Red Rain', 'Kitty Kaos'], 'kastov-762': ['Samnim', 'Raster Aux', 'Yellow'],
  'patriot-xmr': ['Dune Sea', 'Scorch', 'Disperse'], 'kg-7-vulcan': ['Treeline', 'Spidersilk', 'Tension'],
  'rezi-12': ['Struck Oil', 'Brushstroke', 'White Pine'],
  'iso-nightshade': ['Asphalt', 'Black Topo', 'Brown'], 'finn-lmg': ['Desert Tactics', 'Green Tiger', 'Thunderhead'],
  'mar-9': ['Mangrove', 'Fungal Grid', 'White'], 'sang-9mm': ['Autumn', 'Snakeskin', 'Space Time'],
  'cronen-squall': ['Oni'], 'signal-50': ['Anaconda'], warlord: [undefined, undefined, 'Magma Ire'],
};

// Official per-mode requirements from the launch post (the sheet only had Multiplayer).
const OFFICIAL_SPECIALS: Record<string, [string, string][]> = {
  'han-86': [['架枪击杀玩家 20 次', 'DMZ：架枪击杀 75 次'], ['使用消音器击杀玩家 50 次', 'DMZ：使用消音器击杀敌人 125 次'], ['不死亡连续击杀 3 名玩家（次数以游戏内为准）', 'DMZ：未受伤害连续击杀 3 名敌人 50 次']],
  'sang-9mm': [['开镜击杀玩家 25 次', 'DMZ：开镜击杀敌人 75 次'], ['不死亡连续击杀 3 人，共 5 次', 'DMZ：未受伤害连续击杀 3 名敌人 15 次'], ['双持击杀玩家 50 次', 'DMZ：双持击杀敌人 125 次']],
};

// Military Camo unlock levels. Han 86: official; the others: CODMunity.
export const MILITARY_LEVELS: Record<string, { levels: number[]; src: Src }> = {
  'cronen-osprey': { levels: [9, 13, 16, 20, 23, 26, 29, 33], src: 'reported' },
  'csg-35': { levels: [8, 10, 14, 17, 19, 23, 27, 29], src: 'reported' },
  'jak-12': { levels: [10, 17, 24, 31, 38, 44, 51, 57], src: 'reported' },
  'zlr-talonhawk': { levels: [6, 11, 16, 21, 26, 31, 36, 41], src: 'reported' },
  'han-86': { levels: [10, 18, 25, 34, 42, 50, 57, 65], src: 'official' },
  'kg-7-vulcan': { levels: [13, 22, 31, 38, 47, 54, 61, 69], src: 'reported' },
  'rezi-12': { levels: [11, 18, 26, 30, 38, 42, 47, 54], src: 'reported' },
  'iso-nightshade': { levels: [12, 19, 25, 31, 38, 44, 50, 57], src: 'reported' },
  'finn-lmg': { levels: [12, 18, 24, 31, 37, 42, 48, 53], src: 'reported' },
  'mar-9': { levels: [10, 19, 29, 38, 45, 52, 58, 69], src: 'reported' },
  'sang-9mm': { levels: [9, 13, 17, 21, 25, 28, 31, 35], src: 'reported' },
};
// Platinum and Harmonic Break are shared per class in the sheet: [requirement, target].
const PLATINUM: Record<string, [string, number]> = {
  ar: ['爆头击杀 50 次', 50], smg: ['背后击杀 25 次', 25], sg: ['腰射击杀 125 次', 125],
  lmg: ['不死亡连续击杀 3 人，共 15 次', 15], mr: ['卧姿击杀 75 次', 75], sr: ['卧姿击杀 75 次', 75],
  pistol: ['背后击杀 20 次', 20], launcher: ['不受伤连续击杀 2 人，共 15 次', 15], melee: ['不死亡连续击杀 3 人，共 15 次', 15],
};
const PLATINUM_DMZ: Record<string, string> = {
  ar: 'DMZ：爆头击杀敌人 100 次',
  smg: 'DMZ：背后击杀敌人 75 次',
  sg: 'DMZ：腰射击杀敌人 250 次',
  lmg: 'DMZ：未受伤害连续击杀 3 名敌人 30 次',
  mr: 'DMZ：卧姿击杀敌人 150 次',
  sr: 'DMZ：卧姿击杀敌人 150 次',
  pistol: 'DMZ：背后击杀敌人 60 次',
  launcher: 'DMZ：摧毁敌方载具或连杀装备 30 次',
  melee: 'DMZ：未受伤害连续击杀 3 名敌人 30 次',
};
const PLATINUM_WZ: Record<string, string> = {
  ar: '战区：爆头消灭玩家 20 次',
  smg: '战区：背后消灭玩家 10 次',
  sg: '战区：腰射消灭玩家 40 次',
  lmg: '战区：不死亡连续消灭 2 人，共 10 次',
  mr: '战区：卧姿消灭玩家 25 次',
  sr: '战区：卧姿消灭玩家 25 次',
  pistol: '战区：背后消灭玩家 10 次',
  launcher: '战区：摧毁载具或直接命中消灭 10 次',
  melee: '战区：单局近战消灭 2 人，共 10 次',
};
// Weapon-level overrides where one gun differs from its class.
const PLATINUM_WEAPON: Record<string, [string, number, string, string]> = {
  warlord: ['腰射击杀 50 次', 50, 'DMZ：腰射击杀敌人 125 次', '战区：腰射消灭玩家 20 次'],
};
const HARMONIC: Record<string, [string, number]> = {
  ar: ['双杀 25 次', 25], smg: ['腰射击杀 50 次', 50], sg: ['不换弹连续击杀 2 人，共 25 次', 25],
  lmg: ['不松开扳机连续击杀 2 人，共 25 次', 25], mr: ['一枪击杀 75 次', 75], sr: ['一枪击杀 75 次', 75],
  pistol: ['腰射击杀 40 次', 40], launcher: ['单场击杀 10 人，累计 7 次', 7], melee: ['背后击杀 25 次', 25],
};
const HARMONIC_DMZ: Record<string, string> = {
  ar: 'DMZ：双杀敌人 50 次',
  smg: 'DMZ：腰射击杀敌人 150 次',
  sg: 'DMZ：不换弹连续击杀 3 名敌人 50 次',
  lmg: 'DMZ：不松开扳机连续击杀 3 名敌人 50 次',
  mr: 'DMZ：一枪击杀敌人 150 次',
  sr: 'DMZ：一枪击杀敌人 150 次',
  pistol: 'DMZ：腰射击杀敌人 100 次',
  launcher: 'DMZ：单局击杀 30 名敌人，累计 5 次',
  melee: 'DMZ：背后击杀敌人 75 次',
};
const HARMONIC_WZ: Record<string, string> = {
  ar: '战区：双杀或快速连杀 10 次',
  smg: '战区：腰射消灭玩家 20 次',
  sg: '战区：不换弹连续消灭 2 人，共 10 次',
  lmg: '战区：不松开扳机连续消灭 2 人，共 10 次',
  mr: '战区：爆头或一枪消灭玩家 25 次',
  sr: '战区：爆头或一枪消灭玩家 25 次',
  pistol: '战区：腰射消灭玩家 15 次',
  launcher: '战区：单局消灭 3 人或摧毁 2 辆载具，累计 5 次',
  melee: '战区：背后消灭玩家 10 次',
};

const scaleDmzCount = (n: number) => (n <= 5 ? 15 : n <= 10 ? 30 : n <= 15 ? 50 : n <= 25 ? 75 : n <= 40 ? 100 : n <= 50 ? 125 : 250);
const scaleWzCount = (n: number) => (n <= 5 ? 3 : n <= 10 ? 5 : n <= 15 ? 7 : n <= 25 ? 10 : n <= 40 ? 15 : n <= 50 ? 20 : 40);

function deriveSpecialDmz(mpReq: string, target: number): string {
  const n = scaleDmzCount(target || 20);
  if (mpReq.includes('架枪')) return `DMZ：架枪击杀敌人 ${n} 次`;
  if (mpReq.includes('消音器')) return `DMZ：使用消音器击杀敌人 ${n} 次`;
  if (mpReq.includes('零距离')) return `DMZ：零距离击杀敌人 ${n} 次`;
  if (mpReq.includes('背后')) return `DMZ：背后击杀敌人 ${n} 次`;
  if (mpReq.includes('远距离')) return `DMZ：远距离击杀敌人 ${n} 次`;
  if (mpReq.includes('全自动')) return `DMZ：全自动模式击杀敌人 ${n} 次`;
  if (mpReq.includes('腰射')) return `DMZ：腰射击杀敌人 ${n} 次`;
  if (mpReq.includes('榴弹')) return `DMZ：40mm 榴弹击杀敌人 ${n} 次`;
  if (mpReq.includes('开镜')) return `DMZ：开镜击杀敌人 ${n} 次`;
  if (mpReq.includes('卧姿')) return `DMZ：卧姿击杀敌人 ${n} 次`;
  if (mpReq.includes('爆头')) return `DMZ：爆头击杀敌人 ${n} 次`;
  if (mpReq.includes('跳跃')) return `DMZ：跳跃中击杀敌人 ${n} 次`;
  if (mpReq.includes('移动')) return `DMZ：移动中击杀敌人 ${n} 次`;
  if (mpReq.includes('蹲姿')) return `DMZ：蹲姿击杀敌人 ${n} 次`;
  if (mpReq.includes('瞬狙')) return `DMZ：瞬狙击杀敌人 ${n} 次`;
  if (mpReq.includes('双持')) return `DMZ：双持击杀敌人 ${n} 次`;
  if (mpReq.includes('一枪')) return `DMZ：一枪击杀敌人 ${n} 次`;
  if (mpReq.includes('直接命中')) return `DMZ：直接命中击杀敌人 ${n} 次`;
  if (mpReq.includes('摧毁连杀')) return `DMZ：摧毁敌方载具或连杀装备 ${n} 次`;
  if (mpReq.includes('近战')) return `DMZ：强力近战处决敌人 ${n} 次`;
  if (mpReq.includes('5 秒内')) return `DMZ：5 秒内双杀敌人 ${n} 次`;
  if (mpReq.includes('双杀')) return `DMZ：双杀敌人 ${n} 次`;
  if (mpReq.includes('不换弹')) return `DMZ：不换弹连续击杀 3 名敌人 ${n} 次`;
  if (mpReq.includes('不受伤') || mpReq.includes('不死亡')) return `DMZ：未受伤害连续击杀 3 名敌人 ${n} 次`;
  return `DMZ：同类目标击杀敌人 ${n} 次`;
}

function deriveSpecialWz(mpReq: string, target: number): string {
  const n = scaleWzCount(target || 20);
  if (mpReq.includes('架枪')) return `战区：架枪消灭玩家 ${n} 次`;
  if (mpReq.includes('消音器')) return `战区：使用消音器消灭玩家 ${n} 次`;
  if (mpReq.includes('零距离')) return `战区：零距离消灭玩家 ${n} 次`;
  if (mpReq.includes('背后')) return `战区：背后消灭玩家 ${n} 次`;
  if (mpReq.includes('远距离')) return `战区：远距离消灭玩家 ${n} 次`;
  if (mpReq.includes('全自动')) return `战区：全自动模式消灭玩家 ${n} 次`;
  if (mpReq.includes('腰射')) return `战区：腰射消灭玩家 ${n} 次`;
  if (mpReq.includes('榴弹')) return `战区：40mm 榴弹消灭玩家 ${n} 次`;
  if (mpReq.includes('开镜')) return `战区：开镜消灭玩家 ${n} 次`;
  if (mpReq.includes('卧姿')) return `战区：卧姿消灭玩家 ${n} 次`;
  if (mpReq.includes('爆头')) return `战区：爆头消灭玩家 ${n} 次`;
  if (mpReq.includes('跳跃')) return `战区：跳跃中消灭玩家 ${n} 次`;
  if (mpReq.includes('移动')) return `战区：移动中消灭玩家 ${n} 次`;
  if (mpReq.includes('静止')) return `战区：静止时消灭玩家 ${n} 次`;
  if (mpReq.includes('滑铲')) return `战区：滑铲中消灭玩家 ${n} 次`;
  if (mpReq.includes('蹲姿')) return `战区：蹲姿消灭玩家 ${n} 次`;
  if (mpReq.includes('瞬狙')) return `战区：瞬狙消灭玩家 ${n} 次`;
  if (mpReq.includes('双持')) return `战区：双持消灭玩家 ${n} 次`;
  if (mpReq.includes('一枪')) return `战区：一枪消灭玩家 ${n} 次`;
  if (mpReq.includes('直接命中')) return `战区：直接命中消灭玩家 ${n} 次`;
  if (mpReq.includes('摧毁连杀')) return `战区：摧毁载具或连杀装备 ${n} 次`;
  if (mpReq.includes('近战')) return `战区：近战终结消灭玩家 ${n} 次`;
  if (mpReq.includes('5 秒内')) return `战区：5 秒内双杀玩家 ${n} 次`;
  if (mpReq.includes('双杀')) return `战区：双杀玩家 ${n} 次`;
  if (mpReq.includes('不换弹')) return `战区：不换弹连续消灭 2 人，共 ${n} 次`;
  if (mpReq.includes('不受伤') || mpReq.includes('不死亡')) return `战区：不死亡连续消灭 2 人，共 ${n} 次`;
  return `战区：同类条件消灭玩家 ${n} 次`;
}
// Official Chinese names from the in-game mastery screen; English kept for search and guides.
const MASTERY: [string, string, Mode, string, Src, number?][] = [
  ['mp1', 'Mercurial Drift', 'mp', '获得分歧后开放：单场 10 杀，达成 250 次', 'official'],
  ['mp2', 'Polyatomic Reforged', 'mp', '完成霞流后开放：未受伤害连杀 3 人，达成 300 次', 'official'],
  ['mp3', 'Orion Reforged', 'mp', '完成重铸原子后开放：不死亡连杀 5 人，达成 500 次', 'official'],
  ['dmz1', 'Chiral', 'dmz', '获得分歧后开放：击杀 2,500 名三级及以上敌人', 'official'],
  ['dmz2', 'Ripple Tide', 'dmz', '完成赤流后开放：单次部署带出 2 枚中尉兵牌，达成 50 次', 'official'],
  ['dmz3', 'Helio', 'dmz', '完成涟漪潮后开放：用满级特遣队员持传奇武器击杀 25,000 次', 'official'],
  ['wz1', 'Parallax', 'wz', '单局击杀 5 人，累计 300 次', 'official', 300],
  ['wz2', 'Damascus Reforged', 'wz', '不补充护甲连续击杀 2 人，累计 200 次', 'official', 200],
  ['wz3', 'Empyros', 'wz', '单局至少击杀 6 人并进入前 5 名，累计 75 次', 'official', 75],
];
// Summary tiles count weapons that finished these challenge ids.
export const TIERS: [string, string, Mode][] = [
  ['gold', '黄金', 'shared'], ['plat', '白金', 'shared'], ['hb', '和谐破碎', 'shared'], ['div', '分歧', 'shared'],
  ['mp1', '霞流', 'mp'], ['mp2', '重铸原子', 'mp'], ['mp3', '重铸猎户座', 'mp'],
  ['dmz1', '赤流', 'dmz'], ['dmz2', '涟漪潮', 'dmz'], ['dmz3', '日曜', 'dmz'],
  ['wz1', '幻彩', 'wz'], ['wz2', '重铸大马士革', 'wz'], ['wz3', '炽焰', 'wz'],
  ['p1', '黑曜', 'pres'], ['p2', '暮曜', 'pres'], ['p3', '苔曜', 'pres'], ['p4', '荧曜', 'pres'],
];

// Weapon Prestige camos (official): four stages of the evolving Pyroclast camo.
const PRESTIGE_CAMOS: [string, string, string][] = [
  ['p1', 'Pyroclast', '进入武器巅峰 1 并达到 1 级'],
  ['p2', 'Pyroclast Terminus', '武器巅峰 1 达到满级'],
  ['p3', 'Pyroclast Scatter', '武器巅峰大师等级 150'],
  ['p4', 'Pyroclast Cascade', '武器巅峰大师等级 250'],
];
// Unlock chain: gold after the three specials comes from the sheet; the rest follows the
// usual CoD ladder. Locked rows can still be ticked in case the game differs.
const REQUIRES: Record<string, string[]> = { gold: ['s1', 's2', 's3'], plat: ['gold'], hb: ['plat'], div: ['hb'], mp1: ['div'], mp2: ['mp1'], mp3: ['mp2'], dmz1: ['div'], dmz2: ['dmz1'], dmz3: ['dmz2'], wz1: ['div'], wz2: ['wz1'], wz3: ['wz2'], p2: ['p1'], p3: ['p2'], p4: ['p3'] };
export const STAGES: [string, string[]][] = [['特殊迷彩', ['s1', 's2', 's3']], ['黄金', ['gold']], ['白金', ['plat']], ['赤律', ['hb']], ['分歧', ['div']], ['大师迷彩', ['mp1', 'mp2', 'mp3', 'dmz1', 'dmz2', 'dmz3', 'wz1', 'wz2', 'wz3']], ['武器巅峰', ['p1', 'p2', 'p3', 'p4']]];

export interface Challenge {
  id: string;
  name: string;
  req: string;
  target: number | 'class' | 'all';
  mode: Mode;
  src: Src;
  level?: number | null;
  /** DMZ version of the requirement. */
  dmz?: string;
  /** Warzone version of the requirement. */
  wz?: string;
  auto?: string;
  extra?: boolean;
}
export interface LiveChallenge extends Challenge { key: string }
export interface Weapon { id: string; name: string; cls: string; custom: boolean; challenges: LiveChallenge[] }
export type Status = 'done' | 'active' | 'locked' | 'side';

export interface CamoState {
  v: 1;
  prog: Record<string, { d?: boolean; n?: number }>;
  edits: Record<string, Partial<Challenge>>;
  removed: Record<string, 1>;
  extraWeapons: { id: string; name: string; cls: string }[];
  extraChallenges: Record<string, Challenge[]>;
  focus: Record<string, 1>;
  ui: { modes: Mode[]; cls: string; sel: string; hideDone: boolean };
}

export function ladder(id: string, cls: string): Challenge[] {
  const specials = SPECIALS[id] ?? [];
  const names = SPECIAL_NAMES[id] ?? [];
  const season = SEASON_SPECIALS[id];
  const official = OFFICIAL_SPECIALS[id];
  const military = MILITARY_LEVELS[id];
  const list: Challenge[] = [{
    id: 'mil', name: 'Military Camo 1–8', target: 8, mode: 'shared', src: military?.src ?? 'official',
    req: military ? `武器等级 ${military.levels.join(' / ')} 依次解锁` : '升级武器依次解锁 8 个军用迷彩（各武器等级不同）',
    dmz: 'DMZ：武器经验互通，升级至对应等级自动解锁',
    wz: '战区：第 1 赛季起武器经验互通，升级至对应等级自动解锁',
  }];
  for (let index = 0; index < 3; index += 1) {
    const seasonal = season?.[index];
    if (seasonal) {
      const [name, level, req, target, dmz] = seasonal;
      list.push({
        id: `s${index + 1}`, name, level, req, target, dmz,
        wz: deriveSpecialWz(req, target),
        mode: 'shared', src: 'reported',
      });
      continue;
    }
    const special = specials[index];
    const [level, req, target] = special ?? [null, '条件待游戏内确认', 0];
    const fromBlog = official?.[index];
    const mpReq = fromBlog ? fromBlog[0] : req;
    list.push({
      id: `s${index + 1}`, name: names[index] ?? `Special ${index + 1}`, level, target, mode: 'shared',
      req: mpReq,
      dmz: fromBlog?.[1] ?? (special ? deriveSpecialDmz(mpReq, target) : undefined),
      wz: special || fromBlog ? deriveSpecialWz(mpReq, target) : undefined,
      src: fromBlog ? 'official' : special ? 'sheet' : 'unknown',
    });
  }
  list.push({
    id: 'gold', name: 'Gold',
    req: '完成全部军用与特殊迷彩后开放：单场击杀 15 名玩家',
    dmz: 'DMZ：单局击杀 100 名敌人',
    wz: '战区：单局消灭 5 名玩家',
    target: 15, mode: 'shared', src: 'official',
  });
  const platWeapon = PLATINUM_WEAPON[id];
  const plat = platWeapon ? [platWeapon[0], platWeapon[1]] as const : PLATINUM[cls];
  list.push({
    id: 'plat', name: 'Platinum', req: plat?.[0] ?? '条件待游戏内确认', target: plat?.[1] ?? 0, mode: 'shared',
    dmz: platWeapon?.[2] ?? PLATINUM_DMZ[cls],
    wz: platWeapon?.[3] ?? PLATINUM_WZ[cls],
    src: cls === 'ar' ? 'official' : plat ? 'sheet' : 'unknown',
  });
  const hb = HARMONIC[cls];
  list.push({
    id: 'hb', name: 'Harmonic Break', req: hb?.[0] ?? '条件待游戏内确认', target: hb?.[1] ?? 0, mode: 'shared',
    dmz: HARMONIC_DMZ[cls],
    wz: HARMONIC_WZ[cls],
    src: cls === 'ar' ? 'official' : hb ? 'sheet' : 'unknown',
  });
  list.push({
    id: 'div', name: 'Divergence',
    req: '完成所需数量的赤律挑战后自动获得',
    dmz: 'DMZ：累计完成 33 把武器的赤律后自动解锁',
    wz: '战区：累计完成 33 把武器的赤律后自动解锁',
    target: 'all', auto: 'hb', mode: 'shared', src: 'official',
  });
  for (const [mid, name, mode, req, src, target = 0] of MASTERY) list.push({ id: mid, name, req, target, mode, src });
  for (const [pid, name, req] of PRESTIGE_CAMOS) list.push({ id: pid, name, req, target: 0, mode: 'pres', src: 'official' });
  return list;
}

export const blankCamo = (): CamoState => ({ v: 1, prog: {}, edits: {}, removed: {}, extraWeapons: [], extraChallenges: {}, focus: {}, ui: { modes: ['mp'], cls: 'ar', sel: '', hideDone: false } });

export function normalizeCamo(data: unknown): CamoState {
  if (!data || typeof data !== 'object' || (data as { v?: unknown }).v !== 1) throw new Error('不支持的数据版本');
  const input = data as Record<string, unknown>;
  const base = blankCamo() as unknown as Record<string, unknown>;
  for (const key of Object.keys(base)) {
    if (input[key] !== undefined && typeof input[key] === typeof base[key]) base[key] = input[key];
  }
  const state = base as unknown as CamoState;
  state.ui = { ...blankCamo().ui, ...(typeof input.ui === 'object' && input.ui ? (input.ui as object) : {}) };
  if (state.ui.cls !== 'focus' && !CLASS_NAMES[state.ui.cls]) state.ui.cls = 'ar';
  if (!Array.isArray(state.ui.modes)) state.ui.modes = ['mp'];
  if (!Array.isArray(state.extraWeapons)) state.extraWeapons = [];
  return state;
}

export const percent = (done: number, total: number) => (total ? Math.round((done / total) * 100) : 0);

/** All derived queries over one state snapshot. */
export function createModel(state: CamoState) {
  const list: Weapon[] = [];
  for (const cls of CLASSES) for (const name of cls.weapons) list.push({ id: slug(name), name, cls: cls.id, custom: false, challenges: [] });
  for (const weapon of state.extraWeapons) list.push({ ...weapon, custom: true, challenges: [] });
  const weapons = list.filter(weapon => !state.removed[weapon.id]);
  for (const weapon of weapons) {
    const items: Challenge[] = ladder(weapon.custom ? '' : weapon.id, weapon.cls)
      .concat((state.extraChallenges[weapon.id] ?? []).map(item => ({ ...item, extra: true })));
    weapon.challenges = items
      .filter(item => !state.removed[`${weapon.id}:${item.id}`])
      .map(item => ({ ...item, ...(state.edits[`${weapon.id}:${item.id}`] ?? {}), key: `${weapon.id}:${item.id}` }));
  }

  const weaponById = (id: string) => weapons.find(weapon => weapon.id === id);
  const classSize = (cls: string) => weapons.filter(weapon => weapon.cls === cls).length;
  const targetOf = (weapon: Weapon, item: Challenge) =>
    item.target === 'all' ? (item.id === 'div' ? COMPLETIONIST_TARGET : weapons.length) : item.target === 'class' ? classSize(weapon.cls) : Math.max(0, Number(item.target) || 0);
  const rawDone = (weapon: Weapon, item: LiveChallenge) => {
    const prog = state.prog[item.key] ?? {};
    if (prog.d) return true;
    const target = targetOf(weapon, item);
    return target > 0 && !item.auto && (Number(prog.n) || 0) >= target;
  };
  const officialWeapons = weapons.filter(other => !other.custom);
  const countOf = (weapon: Weapon, item: LiveChallenge): number => {
    if (item.id === 'div' && item.auto === 'hb') return officialWeapons.filter(other => other.challenges.some(c => c.id === 'hb' && rawDone(other, c))).length;
    if (item.auto) return weapons.filter(other => (item.target === 'all' || other.cls === weapon.cls) && other.challenges.some(c => c.id === item.auto && rawDone(other, c))).length;
    return Math.max(0, Number(state.prog[item.key]?.n) || 0);
  };
  const isDone = (weapon: Weapon, item: LiveChallenge) => {
    if (rawDone(weapon, item)) return true;
    const target = targetOf(weapon, item);
    return Boolean(item.auto) && target > 0 && countOf(weapon, item) >= target;
  };
  const visible = (item: Challenge) => item.mode === 'shared' || state.ui.modes.includes(item.mode);
  const doneOn = (other: Weapon, id: string) => other.challenges.some(c => c.id === id && rawDone(other, c));
  const blockers = (weapon: Weapon, item: Challenge): { name: string }[] => {
    const own = (REQUIRES[item.id] ?? []).map(id => weapon.challenges.find(c => c.id === id)).filter((other): other is LiveChallenge => Boolean(other) && !isDone(weapon, other!));
    // Official gates (Ready for Launch blog): Platinum opens once every weapon in the
    // class has Gold; Harmonic Break once all weapons have Platinum.
    if (item.id === 'plat') {
      const baseCount = (CLASSES.find(group => group.id === weapon.cls)?.weapons ?? [])
        .filter(name => !SEASONAL_IDS.has(slug(name))).length;
      const goldCount = officialWeapons.filter(other => other.cls === weapon.cls && doneOn(other, 'gold')).length;
      const missing = Math.max(0, baseCount - goldCount);
      if (missing && !own.length) return [{ name: `本类别还有 ${missing} 把未拿黄金` }];
    }
    if (item.id === 'hb') {
      const missing = Math.max(0, COMPLETIONIST_TARGET - officialWeapons.filter(other => doneOn(other, 'plat')).length);
      if (missing && !own.length) return [{ name: `全部武器中还有 ${missing} 把未拿白金` }];
    }
    return own;
  };
  const statusOf = (weapon: Weapon, item: LiveChallenge): Status => {
    if (isDone(weapon, item)) return 'done';
    if (item.id === 'mil') return 'side';
    return blockers(weapon, item).length ? 'locked' : 'active';
  };
  const stats = (weapon: Weapon) => {
    const items = weapon.challenges.filter(visible);
    const by: Record<Status, LiveChallenge[]> = { done: [], active: [], locked: [], side: [] };
    for (const item of items) by[statusOf(weapon, item)].push(item);
    const stage = STAGES.find(([, ids]) => items.some(item => ids.includes(item.id) && !isDone(weapon, item)));
    return {
      items, done: by.done.length, total: items.length, complete: items.length > 0 && by.done.length === items.length,
      active: by.active, locked: by.locked, side: by.side, doneItems: by.done, stage: stage ? stage[0] : '',
    };
  };
  const classStats = (cls: string) => {
    let done = 0;
    let total = 0;
    for (const weapon of weapons) if (weapon.cls === cls) { const s = stats(weapon); done += s.done; total += s.total; }
    return { done, total };
  };
  const progressText = (weapon: Weapon, item: LiveChallenge) => {
    const target = targetOf(weapon, item);
    return item.auto && target ? `${item.target === 'all' ? '全部' : '本类'} ${Math.min(countOf(weapon, item), target)}/${target}` : '';
  };
  const groupOf = (item: Challenge) => (item.extra ? 'extra' : ['gold', 'plat', 'hb', 'div'].includes(item.id) ? 'completionist' : item.mode === 'pres' ? 'prestige' : item.mode === 'shared' ? 'base' : 'mastery');
  return { weapons, weaponById, classSize, targetOf, countOf, rawDone, isDone, visible, blockers, statusOf, stats, classStats, progressText, groupOf };
}

export type CamoModel = ReturnType<typeof createModel>;
