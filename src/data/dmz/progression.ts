// Everything in this file is from the official FOB deep dive (2026-10-09)
// unless a field says otherwise.

export interface Station {
  name: string;
  zh: string;
  unlock: string;
  /** DMZ level that unlocks it; 0 = available immediately, null = other condition. */
  level: number | null;
  desc: string;
}

export const STATIONS: Station[] = [
  { name: 'Operators (Active Duty)', zh: '特遣队员（现役）', unlock: '立即可用', level: 0, desc: '管理特遣队员、升级特性、选择出战人员。初始 2 个现役槽位，DMZ 等级可再解锁 1 个；Vault 版多 1 个。' },
  { name: 'DMZ Orders', zh: '无人区命令', unlock: '立即可用', level: 0, desc: '按页组织的主线指引，奖励资源、物资和现金。' },
  { name: 'Stash/Loadout', zh: '储物箱 / 作战配置', unlock: '立即可用', level: 0, desc: '初始可存 40 件物品和 12 把武器（分开计算）。资源不占格子。' },
  { name: 'Firing Range', zh: '射击场', unlock: '立即可用', level: 0, desc: '树林里的靶场，靶位从 10 米内到 100 米以上。' },
  { name: 'Survival Kits', zh: '生存包', unlock: '立即可用', level: 0, desc: '主题物资包，打开后内容进储物箱；未开的包可无限堆叠。' },
  { name: 'Bounty Leaderboard', zh: '悬赏排行榜', unlock: '立即可用', level: 0, desc: '每周更新的前 50 通缉玩家与前 50 赏金猎人。' },
  { name: 'DMZ Progression', zh: '无人区进度', unlock: '立即可用', level: 0, desc: '1–70 级专属进度，奖励打印配方、设施解锁和升级。' },
  { name: 'Events', zh: '活动', unlock: '立即可用', level: 0, desc: '限时活动挑战与奖励。' },
  { name: 'Deploy', zh: '部署', unlock: '立即可用', level: 0, desc: '选择剧情任务、动态行动或自由漫游。' },
  { name: '3D Printer', zh: '3D 打印机', unlock: 'DMZ 等级 2', level: 2, desc: '用资源和打印材料制作装备，也用来升级其他设施。' },
  { name: 'Boss Board', zh: '强敌情报板', unlock: '完成第二个无人区命令', level: null, desc: '购买军官情报（单次部署有效），查看指挥官信息。' },
  { name: 'Vendor', zh: '补给商', unlock: 'DMZ 等级 5', level: 5, desc: '用 DMZ 现金买武器和物品，商品按天轮换；可用 3D 打印机升级增加选项。' },
  { name: 'Gunsmith', zh: '军械改造', unlock: 'DMZ 等级 10', level: 10, desc: '用现金买配件、从零组装武器；新武器需先带出该武器的武器手册。' },
  { name: 'Dog Tag Case', zh: '身份牌收纳箱', unlock: 'DMZ 等级 20', level: 20, desc: '展示从敌方玩家身上带出的兵牌，可升级增加赏金收益和格子数。' },
];

export const DOG_TAG_TIERS = ['Steel', 'Bronze', 'Silver', 'Gold', 'Damascus', 'Onyx'] as const;
export const DOG_TAG_ZH: Record<(typeof DOG_TAG_TIERS)[number], string> = {
  Steel: '钢铁', Bronze: '青铜', Silver: '白银', Gold: '黄金', Damascus: '大马士革钢', Onyx: '玛瑙',
};

/** 18 Dog Tag levels, Steel I → Onyx III; each level awards one Trait Point. */
export const DOG_TAG_LEVELS = DOG_TAG_TIERS.flatMap(tier => (['I', 'II', 'III'] as const).map(step => ({ tier, step, label: `${tier} ${step}` })));

export interface PrestigeTier {
  level: string;
  weapons: string;
  rarity: 'Rare' | 'Epic' | 'Legendary';
  cash: number;
}

export const PRESTIGE: PrestigeTier[] = [
  { level: '第 1 次', weapons: '2 把武器，各 3 个配件槽', rarity: 'Rare', cash: 200_000 },
  { level: '第 2 次', weapons: '2 把武器，各 4 个配件槽', rarity: 'Epic', cash: 300_000 },
  { level: '第 3 次及以后', weapons: '2 把武器，各 4 个配件槽', rarity: 'Legendary', cash: 500_000 },
];

export const RARITY_ZH = { Common: '普通', Uncommon: '优秀', Rare: '稀有', Epic: '史诗', Legendary: '传说' } as const;

export const PRESTIGE_RULES = [
  '特遣队员累计获得 18 点特性点数（玛瑙 III）后才能巅峰，点数不必花完；失踪（MIA）状态不能巅峰。',
  '每次巅峰都需要：上表武器、同稀有度的插板背心和背包各 1 个、4 个同稀有度的 3D 打印材料，以及现金。巅峰会消耗这些装备并清空特性。',
  '每次巅峰随机获得 1 个永久巅峰特性，最多 3 个，绑定该特遣队员（解雇、换槽、换外观都保留）。',
  '第 4 次起不再增加：每次给一个新特性，可以替换现有 3 个之一，或放弃新的。',
  '找回 MIA 特遣队员的费用随特性点数增加，回来时不带装备。',
];

export interface Infil {
  name: string;
  zh: string;
  cost: number;
  desc: string;
  unlock?: string;
}

export const INFILS: Infil[] = [
  { name: 'Ground', zh: '地面', cost: 0, desc: '随机位置步行进入。' },
  { name: 'Polaris Dagor A1', zh: 'Dagor 轻型车空投', cost: 5_000, desc: '随机位置，空投一辆轻装甲车。', unlock: '剧情任务 Silent Ledger（社区报告）' },
  { name: 'LTV', zh: 'LTV 空投', cost: 25_000, desc: '随机位置，空投一辆重装甲车。', unlock: '剧情任务 Iron Citadel（社区报告）' },
  { name: 'Helicopter', zh: '直升机', cost: 50_000, desc: '从前线基地乘直升机出发，一人驾驶，到达随机位置。', unlock: '剧情任务 Grid Assault（社区报告）' },
  { name: 'Cargo Plane', zh: '运输机', cost: 100_000, desc: '从运输机跳伞，可以自选落点。', unlock: '剧情任务 Fallen Ember（社区报告）' },
];

export const LEVEL_REWARD_TYPES = [
  '前线基地设施解锁与升级：3D 打印机新装备类型、额外现役槽位、银行上限、军械改造折扣、储物与武器格子、兵牌箱赏金加成、补给商额外商品',
  '3D 打印配方',
  '特遣队员与外观',
  '3D 打印材料（如 Rigid Synthetics）',
  '生存包',
  '火力支援（连杀奖励）',
];

export const QUICK_FACTS: { label: string; value: string }[] = [
  { label: 'DMZ 等级', value: '1–70，独立于 1–55 玩家等级（DMZ 经验也计入后者）' },
  { label: '经验', value: '撤离失败也保留本局 DMZ 经验；多人和战区经验不计入 DMZ 等级' },
  { label: '兵牌', value: '18 级：钢铁 → 青铜 → 白银 → 黄金 → 大马士革钢 → 玛瑙，各 I–III' },
  { label: '特性', value: '66 个，三棵树各 22 个（6 主要 + 16 次要），每个特遣队员最多 18 点' },
  { label: '储物箱', value: '初始 40 件物品 + 12 把武器，可用 3D 打印机扩容' },
  { label: '基础背包', value: '8 格；所有背包都有不占格子的资源袋' },
  { label: '配方 / 武器手册', value: '撤离时自动学会，并各付 5,000 现金' },
  { label: '军械改造', value: '最多 5 个配件 + 1 个 Apex 配件；野外捡到的武器最多 8 个配件。M4 底价约 5,000' },
  { label: '发售武器', value: '32 把：突击步枪 8、冲锋枪 5、霰弹枪 2、轻机枪 3、射手步枪 3、狙击步枪 3、手枪 4、发射器 4' },
  { label: '评级', value: '撤离报告按目标、战斗、搜刮综合评 F 到 S++' },
];
