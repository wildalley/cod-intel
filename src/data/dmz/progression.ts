import { DOG_TAG_TIERS, STARTING_STASH } from './limits';
export { DOG_TAG_TIERS, DOG_TAG_LEVELS } from './limits';

export interface Station {
  name: string;
  zh: string;
  unlock?: string;
  /** DMZ level that unlocks it; 0 = available immediately, null = other condition. */
  level: number | null;
  desc: string;
}

export const GUNSMITH_LEVEL = 10;
export const STATIONS: Station[] = [
  { name: 'Operators (Active Duty)', zh: '特遣队员（现役）', unlock: '立即可用', level: 0, desc: '管理特遣队员、升级特性、选择出战人员。初始 2 个现役槽位，DMZ 等级可再解锁 1 个；Vault 版多 1 个。' },
  { name: 'DMZ Orders', zh: '无人区命令', unlock: '立即可用', level: 0, desc: '按页组织的主线指引，奖励资源、物资和现金。' },
  { name: 'Stash/Loadout', zh: '储物箱 / 作战配置', unlock: '立即可用', level: 0, desc: '初始可存 {items} 件物品和 {weapons} 把武器，基础资源不占格。' },
  { name: 'Firing Range', zh: '射击场', unlock: '立即可用', level: 0, desc: '树林里的靶场，靶位从 10 米内到 100 米以上。' },
  { name: 'Survival Kits', zh: '生存包', unlock: '立即可用', level: 0, desc: '主题物资包，打开后内容进储物箱；未开的包可无限堆叠。' },
  { name: 'Bounty Leaderboard', zh: '悬赏排行榜', unlock: '立即可用', level: 0, desc: '每周更新的前 50 通缉玩家与前 50 赏金猎人。' },
  { name: 'DMZ Progression', zh: '无人区进度', unlock: '立即可用', level: 0, desc: '账号共享的专属进度，奖励打印配方、设施解锁和升级。' },
  { name: 'Events', zh: '活动', unlock: '立即可用', level: 0, desc: '限时活动挑战与奖励。' },
  { name: 'Deploy', zh: '部署', unlock: '立即可用', level: 0, desc: '河津可选中立或争夺部署。剧情任务需选择中立部署。' },
  { name: '3D Printer', zh: '3D 打印机', level: 2, desc: '用资源和打印材料制作装备，也用来升级其他设施。' },
  { name: 'Boss Board', zh: '强敌情报板', unlock: '完成第二个无人区命令', level: null, desc: '购买军官情报（单次部署有效），查看指挥官信息。' },
  { name: 'Vendor', zh: '补给商', level: 5, desc: '用 DMZ 现金买武器和物品，商品按天轮换；可用 3D 打印机升级增加选项。' },
  { name: 'Gunsmith', zh: '军械改造', level: GUNSMITH_LEVEL, desc: '用现金买配件、从零组装武器；新武器需先带出该武器的武器手册。' },
  { name: 'Dog Tag Case', zh: '身份牌收纳箱', level: 20, desc: '展示从敌方玩家身上带出的兵牌，可升级增加赏金收益和格子数。' },
];

export const DOG_TAG_ZH: Record<(typeof DOG_TAG_TIERS)[number], string> = {
  Steel: '钢铁', Bronze: '青铜', Silver: '白银', Gold: '黄金', Damascus: '大马士革钢', Onyx: '玛瑙',
};

export interface PrestigeTier {
  level: string;
  slots: number;
  rarity: 'Rare' | 'Epic' | 'Legendary';
  cash: number;
}

export const PRESTIGE: PrestigeTier[] = [
  { level: '第 1 次', slots: 3, rarity: 'Rare', cash: 200_000 },
  { level: '第 2 次', slots: 4, rarity: 'Epic', cash: 300_000 },
  { level: '第 3 次及以后', slots: 4, rarity: 'Legendary', cash: 500_000 },
];

export const RARITY_ZH = { Common: '普通', Uncommon: '优秀', Rare: '稀有', Epic: '史诗', Legendary: '传说' } as const;

export const PRESTIGE_RULES = [
  '兵牌满级且未失踪才能巅峰，已获得的特性点数不必花完。',
  '表中稀有度为最低要求，插板背心和背包各需一件。巅峰会消耗现金和随身装备，重置普通特性。请先把要保留的物品移入储物箱。',
  '永久特性绑定当前特遣队员，解雇、换槽或更换外观都能保留。',
  '每次巅峰随机获得一个永久特性，最多保留 {max} 个。满额后可以替换已有特性或放弃新特性。',
  '找回失踪特遣队员的费用随特性点数增加，回来时不带装备。',
];

export interface Infil {
  name: string;
  zh: string;
  cost: number;
  desc: string;
  missionId?: string;
}

export const INFILS: Infil[] = [
  { name: 'Ground', zh: '地面', cost: 0, desc: '随机位置步行进入。' },
  { name: 'Polaris Dagor A1', zh: 'Dagor 轻型车空投', cost: 5_000, desc: '随机位置，空投一辆轻装甲车。', missionId: 'silent-ledger' },
  { name: 'LTV', zh: 'LTV 空投', cost: 25_000, desc: '随机位置，空投一辆重装甲车。', missionId: 'iron-citadel' },
  { name: 'Helicopter', zh: '直升机', cost: 50_000, desc: '从前线基地乘直升机出发，一人驾驶，到达随机位置。', missionId: 'grid-assault' },
  { name: 'Cargo Plane', zh: '运输机', cost: 100_000, desc: '从运输机跳伞，可以自选落点。', missionId: 'fallen-ember' },
];

// Community level track. Printer research and other purchases are excluded.
export const STORAGE_UPGRADES = [
  {level:22,items:18,weapons:0}, {level:35,items:0,weapons:6},
  {level:45,items:18,weapons:0}, {level:60,items:0,weapons:6},
  {level:70,items:18,weapons:0},
];

export function stashAt(level:number) {
  const capacity = {...STARTING_STASH};
  for (const reward of STORAGE_UPGRADES) {
    if (reward.level>level) continue;
    capacity.items += reward.items;
    capacity.weapons += reward.weapons;
  }
  return capacity;
}
