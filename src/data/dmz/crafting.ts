import fieldRecipes from './x01-recipes.json';
import dates from '../sync-dates.json';
import fobRecipes from './fob-recipes.json';

export { RESOURCES, RESOURCE_ZH, INGREDIENTS, type Resource, type Ingredient } from './materials';

export interface Recipe {
  id: string;
  name: string;
  zh: string;
  category: string;
  desc: string;
  /** Resource or ingredient name → amount. */
  cost: Record<string, number>;
  custom?: boolean;
  rarity?: string;
  unlock?: string | number;
}

export const FOB_RECIPES_CHECKED = dates.recipes;
function normalizeRecipe(recipe: Omit<Recipe, 'cost' | 'desc'> & {cost: Record<string,number|undefined>}): Recipe {
  return {
    ...recipe,
    desc: '',
    cost: Object.fromEntries(Object.entries(recipe.cost).filter((entry): entry is [string, number] => typeof entry[1] === 'number')),
  };
}
export const RECIPES = fobRecipes.map(normalizeRecipe);

export const RECIPE_UNLOCKS: Record<string, string> = {
  start: '初始配方',
  field: '搜集配方并撤离',
  orders: '完成 DMZ 指令',
  critical: '完成剧情任务 Critical Extraction',
  uncommon: '解锁优良材料打印',
  epic: '解锁史诗材料打印',
};

export const X01_RECIPES: Recipe[] = fieldRecipes.map(normalizeRecipe);

export const CRAFT_CATEGORIES = ['升级', '消耗品', '插板背心', '背包', '战术装备', '杀伤装备', '战场升级', '火力支援', '头部装备', '材料'];

export const FOB_UPGRADES = ['银行容量', '储物箱物品格', '找回失踪特遣队员折扣', '储物箱武器格', '更高稀有度材料打印'];

export const CRAFTING_NOTES = [
  '资源（合成材料、电子元件、化学品、金属）在搜刮时自动分解，不占背包格子。',
  '打印材料要完整带出，撤离后放进储物箱。打印机里可以查看某种材料的推荐搜刮地点。',
  '可以在打印机里把配方或材料“追踪”（图钉），部署时捡到会有图钉提示。',
  '武器（主武器、副武器、近战）不能打印。',
];
