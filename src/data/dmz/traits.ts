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
  desc: string;
}

// The 21 traits the official FOB guide names: six Major traits per tree plus
// the random Minor trait its test Operator rolled. Chinese names are the
// official Simplified Chinese blog's. The other 45 are not public yet.
export const TRAITS: Trait[] = [
  { name: 'Adrenaline Burst', zh: '肾上腺素飙升', tree: 'Warfighter', kind: 'major', desc: '击杀敌人会重置战术冲刺。' },
  { name: 'Equipment Professional', zh: '装备专家', tree: 'Warfighter', kind: 'major', desc: '已装备的杀伤和战术装备用掉后会缓慢回充。' },
  { name: 'Combat Resistance', zh: '战斗抗性', tree: 'Warfighter', kind: 'major', desc: '降低爆炸伤害和敌方战术装备的效果。' },
  { name: 'Viper Sense', zh: '蝮蛇感应', tree: 'Warfighter', kind: 'major', desc: '不被热成像瞄具和 AI 瞄准系统发现。' },
  { name: 'Quick Fix', zh: '越战越勇', tree: 'Warfighter', kind: 'major', desc: '击杀敌方玩家或敌人后缩短回血延迟。' },
  { name: 'Possum', zh: '假死', tree: 'Warfighter', kind: 'major', desc: '每局一次：死亡时自救进入殊死抵抗，并恢复满血。' },
  { name: 'Adaptive Restock', zh: '灵活补给', tree: 'Warfighter', kind: 'minor', desc: '敌人多掉落一件物品。' },
  { name: 'Investor', zh: '投资者', tree: 'Scout', kind: 'major', desc: '撤离时带出的现金略微增加。' },
  { name: 'Hostile Looter', zh: '敌方掠夺者', tree: 'Scout', kind: 'major', desc: '敌人有时掉落优秀打印材料，极小概率掉落稀有材料。' },
  { name: 'Container Looter', zh: '集装箱掠夺者', tree: 'Scout', kind: 'major', desc: '搜刮容器有概率多出一件。' },
  { name: 'Thermal Padding', zh: '反侦察', tree: 'Scout', kind: 'major', desc: '不被无人侦察机发现，并把高级无人侦察机降级为普通侦测。' },
  { name: 'UAV Upgrade', zh: '无人侦察机升级', tree: 'Scout', kind: 'major', desc: '增加无人侦察机的范围和时长，并升级为高级无人侦察机。' },
  { name: 'Overwatch', zh: '战场监控', tree: 'Scout', kind: 'major', desc: '你激活的无人机塔永不过期。' },
  { name: 'Field Crafting', zh: '前线制作', tree: 'Scout', kind: 'minor', desc: '部署中可以直接用普通打印资源制作物品。' },
  { name: 'Air Superiority', zh: '空中优势', tree: 'Survivalist', kind: 'major', desc: '延长无人机塔和防空导弹阵地的持续时间。' },
  { name: 'Faster Revive', zh: '加速复苏', tree: 'Survivalist', kind: 'major', desc: '提高复苏速度。' },
  { name: 'Consumable Duration', zh: '消耗品持续时间', tree: 'Survivalist', kind: 'major', desc: '延长消耗品持续时间。' },
  { name: 'Impact Smokes', zh: '冲击烟雾', tree: 'Survivalist', kind: 'major', desc: '倒地时释放烟雾。' },
  { name: 'Free Revive', zh: '免费复苏', tree: 'Survivalist', kind: 'major', desc: '自动修复你的第一个伤口。' },
  { name: 'Numb the Pain', zh: '麻木痛感', tree: 'Survivalist', kind: 'major', desc: '被复苏时附带镇痛剂和嗅盐效果。' },
  { name: 'Die Hard', zh: '顽强抵抗', tree: 'Survivalist', kind: 'minor', desc: '殊死抵抗状态下靠近撤离点会自动呼叫撤离，并获得无限流血时间。' },
];

export const TREE_RULES = [
  '每棵树 9 层：第一点固定给本树一个随机次要特性，之后主要特性两选一、次要特性三选一交替出现。',
  '解锁上一层的任意一个才能进入下一层，每层只能选一个；选定后不能更换。',
  '18 点可以点满两棵树，或三棵树各点一部分。',
  '特性越多，特遣队员 MIA 后找回越贵。',
];
