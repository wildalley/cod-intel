import { STORY_MISSIONS } from './dmz/missions';
import { BOSSES } from './dmz/bosses';
import { FIELD_PLANS, HAJIN_SAFES } from './dmz/field-catalog';
import { KEYS } from './dmz/keys';
import { TRAIT_BUILDS } from './dmz/traits';
import { RECIPES, X01_RECIPES } from './dmz/crafting';
import { AREA_HINTS, MAP_MARKERS } from './dmz/landmarks';
import { GRID } from './dmz/map';
import arsenal from './mp/official-arsenal.json';

// Vite serializes this projection at build time. Keep page-only artwork,
// map geometry, guide text and attachment stats out of the search dialog.
const recipeName = ({id, name, zh}: (typeof RECIPES)[number]) => ({id,name,zh});
export default {
  rows: GRID.rows,
  areas: AREA_HINTS,
  missions: STORY_MISSIONS.map(({id,name,place})=>({id,name,place})),
  weapons: arsenal.weapons.map(({name})=>name),
  routes: FIELD_PLANS.map(({id,label,group,team,risk})=>({id,label,group,team,risk})),
  builds: TRAIT_BUILDS.map(({id,name,forWho})=>({id,name,forWho})),
  fob: RECIPES.map(recipeName),
  x01: X01_RECIPES.map(recipeName),
  keys: KEYS.map(({id,name,grid,room,place,pos,poi})=>({id,name,grid,room,place,located:!!(grid||pos||poi)})),
  safes: HAJIN_SAFES.map(({id,name,grid,hint})=>({id,name,grid,hint})),
  bosses: BOSSES.map(({id,name,kind,zh,alias,place,grid,zone})=>({id,name,kind,zh,alias,place,grid,zone})),
  places: MAP_MARKERS.filter(m=>m.category==='poiLabel'||m.category==='poiLabelSecondary'||m.category.startsWith('dmz_fortress'))
    .map(({id,name,category})=>({id,name,category})),
};
