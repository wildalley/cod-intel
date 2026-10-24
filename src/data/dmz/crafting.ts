export const RESOURCES = ['Synthetics', 'Electronics', 'Chemicals', 'Metals'] as const;
export type Resource = (typeof RESOURCES)[number];

export const RESOURCE_ZH: Record<Resource, string> = {
  Synthetics: '合成材料', Electronics: '电子元件', Chemicals: '化学品', Metals: '金属',
};

export interface Ingredient {
  name: string;
  zh: string;
  /** Unset where the official guide does not state it. */
  rarity?: 'Uncommon' | 'Rare' | 'Epic';
}

// Printer ingredients named in the official FOB guide. More exist in game; add
// your own on the crafting page. Chinese names are our translations.
export const INGREDIENTS: Ingredient[] = [
  { name: 'Binding Catalyst', zh: '黏合催化剂', rarity: 'Rare' },
  { name: 'Biomaterials', zh: '生物材料', rarity: 'Uncommon' },
  { name: 'Reactive Metals', zh: '活性金属', rarity: 'Uncommon' },
  { name: 'Rigid Synthetics', zh: '硬质合成材料', rarity: 'Uncommon' },
  { name: 'Detonators', zh: '雷管' },
  { name: 'Control Units', zh: '控制单元' },
  { name: 'Alloyed Plating', zh: '合金镀层', rarity: 'Epic' },
];

export interface Recipe {
  id: string;
  name: string;
  zh: string;
  category: string;
  desc: string;
  /** Resource or ingredient name → amount. */
  cost: Record<string, number>;
  custom?: boolean;
}

// The first recipes, unlocked at DMZ level 2 (official FOB guide, exact costs).
export const RECIPES: Recipe[] = [
  { id: 'bandage', name: 'Bandage', zh: '绷带', category: '消耗品', desc: '受伤时暂时恢复生命上限。', cost: { Synthetics: 15, Chemicals: 15 } },
  { id: 'medkit', name: 'Medkit', zh: '医疗包', category: '消耗品', desc: '治疗伤口恢复满血，可在殊死抵抗时用止血带站起来。', cost: { Chemicals: 30, 'Binding Catalyst': 1, Biomaterials: 5 } },
  { id: 'vest-1', name: '1-Plate Armor Vest', zh: '1 板护甲背心', category: '插板背心', desc: '可装 1 块护甲板。', cost: { Synthetics: 25, Metals: 25 } },
  { id: 'vest-2', name: '2-Plate Armor Vest', zh: '2 板护甲背心', category: '插板背心', desc: '更耐用，可装 2 块护甲板。', cost: { Synthetics: 50, 'Reactive Metals': 5 } },
  { id: 'backpack-small', name: 'Small Backpack', zh: '小型背包', category: '背包', desc: '额外物品格。', cost: { Synthetics: 25, Metals: 25 } },
  { id: 'backpack-medium', name: 'Medium Backpack', zh: '中型背包', category: '背包', desc: '更多物品格，带安全格（撤离失败也不丢）。', cost: { Synthetics: 50, 'Rigid Synthetics': 5 } },
];

export const CRAFT_CATEGORIES = ['升级', '消耗品', '插板背心', '背包', '战术装备', '杀伤装备', '战场升级', '火力支援', '头部装备', '材料'];

export const FOB_UPGRADES = ['银行容量', '储物箱物品格', '找回 MIA 折扣', '储物箱武器格', '更高稀有度材料打印'];

export const CRAFTING_NOTES = [
  '资源（合成材料、电子元件、化学品、金属）在搜刮时自动分解，不占背包格子。',
  '打印材料要完整带出，撤离后放进储物箱。打印机里可以查看某种材料的推荐搜刮地点。',
  '可以在打印机里把配方或材料“追踪”（图钉），部署时捡到会有图钉提示。',
  '武器（主武器、副武器、近战）不能打印。',
];
