import { DOG_TAG_LEVELS } from './limits';
import minors from './minor-traits.json';
import { TRAITS, TREES, type TraitBuild, type TraitTree } from './traits';

export const TREE_IDS = Object.keys(TREES) as TraitTree[];
export const MAJORS = TRAITS.filter(t => t.kind === 'major');
export const MINORS = minors;
export const TRAIT_CATALOG = [...MAJORS, ...MINORS];
export const iconOf = (name: string) => '/img/traits/' + name.toLowerCase().replaceAll(' ', '-') + '.webp';
export const byName = new Map(TRAIT_CATALOG.map(t => [t.name, t]));
export const TREE_DEPTH = 9;
export const LIMIT = DOG_TAG_LEVELS.length;
export type Plan = Record<TraitTree, string[]>;
export const emptyPlan = (): Plan => ({ Warfighter: [], Scout: [], Survivalist: [] });
export const points = (plan: Plan) => TREE_IDS.reduce((n, tree) => n + plan[tree].length, 0);
export const choices = (tree: TraitTree, row: number) => row % 3 === 0
  ? MAJORS.filter(t => t.tree === tree && t.row === row)
  : MINORS;

// Empty strings reserve a point without guessing the Operator's random roll.
export function preset(build: TraitBuild): Plan {
  const plan = emptyPlan();
  for (const tree of TREE_IDS) {
    const picks = build.picks[tree];
    if (picks) plan[tree] = Array.from({ length: TREE_DEPTH }, (_, i) => i % 3 === 2 ? picks[Math.floor(i / 3)] ?? '' : '');
  }
  return plan;
}

export function normalizePlan(raw: unknown): Plan {
  const plan = emptyPlan();
  if (!raw || typeof raw !== 'object') return plan;
  for (const tree of TREE_IDS) {
    const cells = (raw as Partial<Plan>)[tree];
    if (Array.isArray(cells)) plan[tree] = cells.slice(0, Math.min(TREE_DEPTH, LIMIT - points(plan)))
      .map((name, i) => choices(tree, i + 1).some(t => t.name === name) ? name : '');
  }
  return plan;
}

export function allocate(plan: Plan, tree: TraitTree, row: number, name?: string) {
  const cells = plan[tree];
  if (!Number.isInteger(row) || row < 0 || row > TREE_DEPTH || points(plan) + row - cells.length > LIMIT) return plan;
  if (name !== undefined && (!row || (name && !choices(tree, row).some(t => t.name === name)))) return plan;
  const next = Array.from({ length: name === undefined ? row : Math.max(row, cells.length) }, (_, i) => cells[i] ?? '');
  if (name !== undefined) next[row - 1] = name;
  return { ...plan, [tree]: next };
}

export const priorities: Record<string, string[]> = {
  'loot-craft': ['Resource Pockets', 'Resource Management', 'Plate Speed', 'Cash Ops', 'Objective Oriented', 'Supplied Drops'],
  'pve-team': ['Field Medic', 'Rescuer', 'Resupply', 'Expedited Extraction', 'Plate Organization', 'Quick Regen'],
  pvp: ['Plate Speed', 'Plate Pouch', 'Combat Scanner', 'Operator Tracker', 'Quick Regen', 'Rampage'],
  looter: ['Expedited Extraction', 'Mini Tracker', 'Stealthy', 'Final Intel', 'Investor', 'Cash Ops'],
  support: ['Field Medic', 'Rescuer', 'Resupply', 'Combat Scanner', 'Air Superiority', 'Mini Tracker'],
  'pve-recovery': ['Metabolism', 'Quick Regen', 'Plate Speed', 'Plate Pouch', 'Lucky', 'Expedited Extraction'],
  'pve-rad': ['Rad Blocker', 'Consumable Stacker', 'Metabolism', 'Resource Pockets', 'Quick Regen', 'Expedited Extraction'],
  'pve-farm': ['Combat Scavenger', 'Resource Hoarder', 'Pack Rat', 'Resource Pockets', 'Hostile Ammo', 'Resupply'],
  'pvp-recovery': ['Plate Speed', 'Metabolism', 'Quick Regen', 'Plate Organization', 'Rescuer', 'Expedited Extraction'],
  'medic': ['Field Medic', 'Rescuer', 'Metabolism', 'Resupply', 'Plate Speed', 'Quick Regen'],
  'ghost': ['Stealthy', 'Mini Tracker', 'Operator Tracker', 'Quick Regen', 'Plate Speed', 'Final Intel'],
  'bounty': ['Combat Scanner', 'Operator Tracker', 'Air Superiority', 'Plate Speed', 'Rampage', 'LT Hunter'],
};

export { isPveBuild } from './build-mode';

// Share stable trait names, including reserved slots, without any local profile data.
export function encodePlan(plan: Plan) {
  return TREE_IDS.map(tree => plan[tree].map(name => name || '-').join(',')).join('|');
}

export function decodePlan(value: string | null) {
  if (value === null || value.length > 800) return null;
  const groups = value.split('|');
  if (groups.length !== TREE_IDS.length) return null;
  const raw = Object.fromEntries(TREE_IDS.map((tree, i) => [tree,
    groups[i] ? groups[i]!.split(',').map(name => name === '-' ? '' : name) : []]));
  const plan = normalizePlan(raw);
  return encodePlan(plan) === value ? plan : null;
}

// One-based priority ranks, grouped by role, independent of random rolls.
export const treeRanks: Record<string, Partial<Record<TraitTree, number[]>>> = {
  'loot-craft': { Warfighter: [3,5,6], Scout: [1,2,4] },
  'pve-team': { Warfighter: [3,5,6], Survivalist: [1,2,4] },
  pvp: { Warfighter: [1,3,6], Survivalist: [2,4,5] },
  looter: { Scout: [2,3,4], Survivalist: [1,5,6] },
  support: { Scout: [4,5,6], Survivalist: [1,2,3] },
  'pve-recovery': { Warfighter: [2,3,4], Survivalist: [1,5,6] },
  'pve-rad': { Scout: [4,5,6], Survivalist: [1,2,3] },
  'pve-farm': { Warfighter: [1,5,6], Scout: [2,3,4] },
  'pvp-recovery': { Warfighter: [1,3,4], Survivalist: [2,5,6] },
  medic: { Warfighter: [4,5,6], Survivalist: [1,2,3] },
  ghost: { Warfighter: [1,4,5], Scout: [2,3,6] },
  bounty: { Warfighter: [1,4,5], Scout: [2,3,6] },
};
