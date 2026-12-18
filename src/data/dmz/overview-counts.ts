import { CLASSES } from '../mp/camo';
import { RECIPES, X01_RECIPES } from './crafting';
import { MATERIALS } from './materials';
import { LIMIT, TREE_IDS, TRAIT_CATALOG } from './trait-planner';
import { TRAIT_BUILDS } from './traits';
import { isPveBuild } from './build-mode';

// Export only numbers to the dashboard's production chunk.
const pve = TRAIT_BUILDS.filter(build=>isPveBuild(build.id)).length;
export default {
  trees:TREE_IDS.length, traits:TRAIT_CATALOG.length, points:LIMIT,
  pve, pvp:TRAIT_BUILDS.length-pve,
  fob:RECIPES.length, x01:X01_RECIPES.length, materials:MATERIALS.length,
  weapons:CLASSES.reduce((n,c)=>n+c.weapons.length,0),
  melee:CLASSES.find(c=>c.id==='melee')!.weapons.length,
};
