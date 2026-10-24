export type TraitTree = 'Warfighter' | 'Scout' | 'Survivalist';

export const TREES: Record<TraitTree, { zh: string; desc: string }> = {
  Warfighter: { zh: '斗士', desc: '交火、装备回充与生存续航' },
  Scout: { zh: '侦察兵', desc: '搜刮收益、侦察与反侦察' },
  Survivalist: { zh: '生存专家', desc: '复苏、消耗品与撤离保命' },
};

export interface Trait {
  name: string;
  zh: string;
  tree: TraitTree;
  kind: 'major' | 'minor';
  /** Row of a Major trait (3, 6 or 9); the two Majors on a row are an either/or pick. */
  row?: 3 | 6 | 9;
  desc: string;
}

// The 21 traits the official FOB guide names: six Major traits per tree plus
// the random starting Minor trait its test Operator rolled (listed first under
// each tree). The guide does not say which is which or how the Majors pair up;
// rows come from CODCentral and DMZ Radar, which agree. Chinese names are the
// official Simplified Chinese blog's.
export const TRAITS: Trait[] = [
  { name: 'Adrenaline Burst', zh: '肾上腺素飙升', tree: 'Warfighter', kind: 'minor', desc: '击杀敌人会重置战术冲刺。' },
  { name: 'Equipment Professional', zh: '装备专家', tree: 'Warfighter', kind: 'major', row: 3, desc: '已装备的杀伤和战术装备用掉后会缓慢回充。' },
  { name: 'Combat Resistance', zh: '战斗抗性', tree: 'Warfighter', kind: 'major', row: 3, desc: '降低爆炸伤害和敌方战术装备的效果。' },
  { name: 'Viper Sense', zh: '蝮蛇感应', tree: 'Warfighter', kind: 'major', row: 6, desc: '不被热成像瞄具和 AI 瞄准系统发现。' },
  { name: 'Quick Fix', zh: '越战越勇', tree: 'Warfighter', kind: 'major', row: 6, desc: '击杀敌方玩家或敌人后缩短回血延迟。' },
  { name: 'Possum', zh: '假死', tree: 'Warfighter', kind: 'major', row: 9, desc: '每局一次：死亡时自救进入殊死抵抗，并恢复满血。' },
  { name: 'Adaptive Restock', zh: '灵活补给', tree: 'Warfighter', kind: 'major', row: 9, desc: '敌人多掉落一件物品。' },
  { name: 'Investor', zh: '投资者', tree: 'Scout', kind: 'minor', desc: '撤离时带出的现金略微增加。' },
  { name: 'Hostile Looter', zh: '敌方掠夺者', tree: 'Scout', kind: 'major', row: 3, desc: '敌人有时掉落优秀打印材料，极小概率掉落稀有材料。' },
  { name: 'Container Looter', zh: '集装箱掠夺者', tree: 'Scout', kind: 'major', row: 3, desc: '搜刮容器有概率多出一件。' },
  { name: 'Thermal Padding', zh: '反侦察', tree: 'Scout', kind: 'major', row: 9, desc: '不被无人侦察机发现，并把高级无人侦察机降级为普通侦测。' },
  { name: 'UAV Upgrade', zh: '无人侦察机升级', tree: 'Scout', kind: 'major', row: 6, desc: '增加无人侦察机的范围和时长，并升级为高级无人侦察机。' },
  { name: 'Overwatch', zh: '战场监控', tree: 'Scout', kind: 'major', row: 9, desc: '你激活的无人机塔永不过期。' },
  { name: 'Field Crafting', zh: '前线制作', tree: 'Scout', kind: 'major', row: 6, desc: '部署中可以直接用普通打印资源制作物品。' },
  { name: 'Air Superiority', zh: '空中优势', tree: 'Survivalist', kind: 'minor', desc: '延长无人机塔和防空导弹阵地的持续时间。' },
  { name: 'Faster Revive', zh: '加速复苏', tree: 'Survivalist', kind: 'major', row: 3, desc: '提高复苏速度。' },
  { name: 'Consumable Duration', zh: '消耗品持续时间', tree: 'Survivalist', kind: 'major', row: 3, desc: '延长消耗品持续时间。' },
  { name: 'Impact Smokes', zh: '冲击烟雾', tree: 'Survivalist', kind: 'major', row: 6, desc: '倒地时释放烟雾。' },
  { name: 'Free Revive', zh: '免费复苏', tree: 'Survivalist', kind: 'major', row: 6, desc: '自动修复你的第一个伤口。' },
  { name: 'Numb the Pain', zh: '麻木痛感', tree: 'Survivalist', kind: 'major', row: 9, desc: '被复苏时附带镇痛剂和嗅盐效果。' },
  { name: 'Die Hard', zh: '顽强抵抗', tree: 'Survivalist', kind: 'major', row: 9, desc: '殊死抵抗状态下靠近撤离点会自动呼叫撤离，并获得无限流血时间。' },
];

export const TREE_RULES = [
  '每棵树 9 层：第 1 层是随机的起始次要特性；第 3、6、9 层是主要特性二选一，其余各层是次要特性三选一。',
  '解锁上一层的任意一个才能进入下一层，每层只能选一个；选定后不能更换。',
  '18 点可以点满两棵树，或三棵树各点一部分。',
  '特性越多，特遣队员 MIA 后找回越贵。',
];

export interface TraitBuild {
  id: string;
  name: string;
  forWho: string;
  /** Majors per tree, row 3 → 6 → 9; null where the guide leaves the row open. */
  picks: Partial<Record<TraitTree, (string | null)[]>>;
  why: string;
  minors?: string;
  sources: { name: string; url: string }[];
}

// Community builds from the first week (minor traits are random per Operator,
// so builds name only the Majors). 18 points = two full trees.
export const TRAIT_BUILDS: TraitBuild[] = [
  {
    id: 'loot-craft', name: '搜刮制作', forWho: '大多数人 · 单排 / 组队都行',
    picks: { Warfighter: ['Equipment Professional', 'Quick Fix', 'Possum'], Scout: ['Hostile Looter', 'Field Crafting', 'Overwatch'] },
    why: '斗士树让装备自动回充、击杀后更快回血，假死每局多一条命；侦察兵树让 AI 掉打印材料、局内直接制作，激活的无人机塔永不过期。全能型，适合不确定怎么点的时候。',
    sources: [
      { name: 'DMZ Radar', url: 'https://dmzradar.com/meta-traits.html' },
    ],
  },
  {
    id: 'pvp', name: '玩家对抗', forWho: '组队找人打 · 撤离点蹲守',
    picks: { Warfighter: ['Equipment Professional', 'Quick Fix', 'Possum'], Survivalist: ['Faster Revive', 'Impact Smokes', 'Numb the Pain'] },
    why: '装备回充、击杀回血加假死是交火三件套；生存专家树让队友扶人更快，倒地放烟，被扶起直接带镇痛和嗅盐效果。',
    minors: '次要特性优先：插板速度、插板包、连续击杀类。',
    sources: [{ name: 'CODCentral', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'looter', name: '跑刀搜刮', forWho: '避战摸金 · 带货撤离',
    picks: { Scout: ['Container Looter', 'Field Crafting', 'Thermal Padding'], Survivalist: ['Consumable Duration', 'Free Revive', 'Numb the Pain'] },
    why: '容器多出一件、局内制作，反侦察让无人侦察机看不到你；消耗品更持久，第一处伤口自动修复，延长一趟搜刮。',
    minors: '次要特性优先：潜行、资源口袋、投资者、现金行动。',
    sources: [{ name: 'CODCentral', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'support', name: '团队辅助', forWho: '三排里的情报位',
    picks: { Scout: [null, 'UAV Upgrade', 'Overwatch'], Survivalist: ['Faster Revive', 'Impact Smokes', 'Numb the Pain'] },
    why: '高级无人侦察机加永不过期的无人机塔，把敌人位置共享给全队；复苏类特性帮队友。第 3 层两个都行。',
    minors: '遇到补给（Resupply）就拿；快速学习、幸运这类只对自己有用的可以跳过。',
    sources: [{ name: 'CODCentral', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
];

export const TRAIT_BUILD_NOTES = [
  '单排时加速复苏、麻木痛感这类复苏特性没有用，优先斗士和侦察兵。',
  'Dexerto 认为只能拿一个主要特性的话，选假死（Possum）。',
  '次要特性每个特遣队员随机，同一套流派不一定都能点出来；主要特性每个特遣队员都一样。',
];
