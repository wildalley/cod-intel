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
  { name: 'Quick Fix', zh: '越战越勇', tree: 'Warfighter', kind: 'major', row: 6, desc: '击杀敌方玩家或电脑控制的敌人后，缩短开始回血前的等待时间。' },
  { name: 'Possum', zh: '假死', tree: 'Warfighter', kind: 'major', row: 9, desc: '每局限一次。死亡后可回到殊死抵抗状态并回满生命，仍需自救或由队友扶起。击杀你的敌队仍在附近时，触发会受限。' },
  { name: 'Adaptive Restock', zh: '灵活补给', tree: 'Warfighter', kind: 'major', row: 9, desc: '敌人多掉落一件物品。' },
  { name: 'Investor', zh: '投资者', tree: 'Scout', kind: 'minor', desc: '撤离时带出的现金略微增加。' },
  { name: 'Hostile Looter', zh: '敌方掠夺者', tree: 'Scout', kind: 'major', row: 3, desc: '敌人有时掉落优秀打印材料，极小概率掉落稀有材料。' },
  { name: 'Container Looter', zh: '集装箱掠夺者', tree: 'Scout', kind: 'major', row: 3, desc: '搜刮容器有概率多出一件。' },
  { name: 'Field Crafting', zh: '前线制作', tree: 'Scout', kind: 'major', row: 6, desc: '部署中可以直接用普通打印资源制作物品。' },
  { name: 'UAV Upgrade', zh: '无人侦察机升级', tree: 'Scout', kind: 'major', row: 6, desc: '扩大无人侦察机的范围并延长持续时间。升级后的无人侦察机和无人机控制塔能显示目标朝向，但仍无法发现使用反侦察、反侦察强化版或镇静吸入剂的玩家。' },
  { name: 'Overwatch', zh: '战场监控', tree: 'Scout', kind: 'major', row: 9, desc: '你激活的无人机控制塔永不过期。' },
  { name: 'Thermal Padding', zh: '反侦察', tree: 'Scout', kind: 'major', row: 9, desc: '可避开无人侦察机和无人机控制塔的扫描，包括能显示朝向的升级版。高级无人侦察机火力支援仍能发现你。' },
  { name: 'Air Superiority', zh: '空中优势', tree: 'Survivalist', kind: 'minor', desc: '延长无人机控制塔和防空导弹阵地的持续时间。' },
  { name: 'Faster Revive', zh: '加速复苏', tree: 'Survivalist', kind: 'major', row: 3, desc: '提高复苏速度。' },
  { name: 'Consumable Duration', zh: '消耗品持续时间', tree: 'Survivalist', kind: 'major', row: 3, desc: '延长消耗品持续时间。' },
  { name: 'Impact Smokes', zh: '冲击烟雾', tree: 'Survivalist', kind: 'major', row: 6, desc: '你倒地时自动释放烟雾。' },
  { name: 'Free Revive', zh: '免费复苏', tree: 'Survivalist', kind: 'major', row: 6, desc: '自动修复你的第一个伤口。' },
  { name: 'Numb the Pain', zh: '麻木痛感', tree: 'Survivalist', kind: 'major', row: 9, desc: '被复苏时附带镇痛剂和嗅盐效果。' },
  { name: 'Die Hard', zh: '顽强抵抗', tree: 'Survivalist', kind: 'major', row: 9, desc: '进入殊死抵抗后不会因流血而死。此时靠近撤离点会自动呼叫撤离。' },
];

export const TREE_RULES = [
  '每棵树 9 层：第 1 层是随机的起始次要特性；第 3、6、9 层是主要特性二选一，其余各层是次要特性三选一。',
  '解锁上一层的任意一个才能进入下一层，每层只能选一个；选定后不能更换。',
  '共可分配 {points} 点，可以集中投入或分配到不同技能树。',
  '特遣队员失踪后，已获得的特性点数越多，找回费用越高。',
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

// Presets combine community recommendations with mode-specific adjustments.
// Minor rolls depend on the Operator. Reserve their points without inventing rolls.
export const TRAIT_BUILDS: TraitBuild[] = [
  {
    id: 'loot-craft', name: '搜刮制作', forWho: '清理 AI · 积累材料',
    picks: { Warfighter: ['Equipment Professional', 'Quick Fix', 'Possum'], Scout: ['Hostile Looter', 'Field Crafting', 'Overwatch'] },
    why: '先点斗士第 6 层的越战越勇，再点侦察兵第 6 层的前线制作。进高威胁区前补出假死。',
    sources: [
      { name: 'DMZ Radar', url: 'https://dmzradar.com/meta-traits.html' },
    ],
  },
  {
    id: 'pve-team', name: '小队攻坚', forWho: '高威胁区 · 组队任务',
    picks: { Warfighter: ['Combat Resistance', 'Quick Fix', 'Possum'], Survivalist: ['Faster Revive', 'Free Revive', 'Numb the Pain'] },
    why: '先点加速复苏和战斗抗性，再补越战越勇，缩短击杀后的回血等待时间。免费复苏会自动修复首个伤口。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'pvp', name: '玩家对抗', forWho: '组队找人打 · 撤离点蹲守',
    picks: { Warfighter: ['Equipment Professional', 'Quick Fix', 'Possum'], Survivalist: ['Faster Revive', 'Impact Smokes', 'Numb the Pain'] },
    why: '先点装备专家和越战越勇，再点冲击烟雾。击杀你的敌队守在附近时，假死无法立即触发。',
    minors: '次要特性优先：插板速度、插板包、连续击杀类。',
    sources: [{ name: 'CODCentral', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'looter', name: '跑刀搜刮', forWho: '避战摸金 · 带货撤离',
    picks: { Scout: ['Container Looter', 'Field Crafting', 'Thermal Padding'], Survivalist: ['Consumable Duration', 'Free Revive', 'Numb the Pain'] },
    why: '集装箱掠夺者有机会让容器多出一件物品。前线制作方便途中补给，免费复苏会修复首个伤口。即使点了反侦察，也要留意高级无人侦察机火力支援。',
    minors: '次要特性优先：潜行、资源口袋、投资者、现金行动。',
    sources: [{ name: 'CODCentral', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'support', name: '团队辅助', forWho: '三排里的情报位',
    picks: { Scout: ['Container Looter', 'UAV Upgrade', 'Overwatch'], Survivalist: ['Faster Revive', 'Impact Smokes', 'Numb the Pain'] },
    why: '优先点无人侦察机升级和战场监控。冲击烟雾在你自己倒地时触发。救队友时需要另备烟雾弹。',
    minors: '遇到补给（Resupply）就拿；快速学习、幸运这类只对自己有用的可以跳过。',
    sources: [{ name: 'CODCentral', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'pve-recovery', name: '单人高容错', forWho: '单排 · 倒地自救与撤离',
    picks: { Warfighter: ['Combat Resistance', 'Quick Fix', 'Possum'], Survivalist: ['Faster Revive', 'Free Revive', 'Die Hard'] },
    why: '先点生存专家 6 层，首个伤口自动修复。斗士 9 层的假死每局一次，死亡后回到倒地状态。最后补顽强抵抗，倒地时不会流血身亡，靠近撤离点可自动呼叫。仍要防补枪。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'pve-rad', name: '辐射搜金', forWho: '核电站 · 延长搜刮时间',
    picks: { Scout: ['Hostile Looter', 'Field Crafting', 'Overwatch'], Survivalist: ['Consumable Duration', 'Free Revive', 'Die Hard'] },
    why: '先拿消耗品持续时间，再补前线制作和免费复苏。辐射防护要看随机选项，进区前照常准备防毒面具和阻断剂。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'pve-farm', name: '材料速刷', forWho: '刷据点 · 制作材料',
    picks: { Warfighter: ['Equipment Professional', 'Quick Fix', 'Adaptive Restock'], Scout: ['Hostile Looter', 'Field Crafting', 'Overwatch'] },
    why: '先拿敌方掠夺者，清据点时留意材料掉落。装备专家与灵活补给适合连续清怪，代价是放弃假死。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'pvp-recovery', name: '倒地保命', forWho: '争夺 · 烟雾掩护撤离',
    picks: { Warfighter: ['Combat Resistance', 'Quick Fix', 'Possum'], Survivalist: ['Faster Revive', 'Impact Smokes', 'Die Hard'] },
    why: '先点冲击烟雾，倒地后借烟雾爬进掩体，再补假死和顽强抵抗。假死每局限一次。冲击烟雾与免费复苏在同一层，只能选一个。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'medic', name: '持续救援', forWho: '组队 · 轮流扶人',
    picks: { Warfighter: ['Equipment Professional', 'Quick Fix', 'Possum'], Survivalist: ['Faster Revive', 'Free Revive', 'Numb the Pain'] },
    why: '先点加速复苏，随机选项优先战地医护和救援者。队友倒地先拖到掩体再扶；自己被扶起后获得镇痛剂和嗅盐效果。多次救援依赖存活的队友和剩余物资。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'ghost', name: '隐形突袭', forWho: '避开侦察 · 侧翼进场',
    picks: { Warfighter: ['Combat Resistance', 'Viper Sense', 'Possum'], Scout: ['Container Looter', 'Field Crafting', 'Thermal Padding'] },
    why: '优先蝮蛇感应和反侦察，减少被热成像和无人机发现的机会。没有越战越勇，交火后先脱离视线再回血。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
  {
    id: 'bounty', name: '追踪猎杀', forWho: '追击 · 连续交战',
    picks: { Warfighter: ['Equipment Professional', 'Quick Fix', 'Adaptive Restock'], Scout: ['Hostile Looter', 'UAV Upgrade', 'Overwatch'] },
    why: '先点无人侦察机升级和越战越勇，再补战场监控。优先选战斗扫描，击倒玩家后留意附近的其他敌人。没有假死，别单人追进楼。',
    sources: [{ name: 'COD Central', url: 'https://codcentral.net/blog/mw4-dmz-traits/' }],
  },
];
