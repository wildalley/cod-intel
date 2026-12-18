export const DMZ_MAX_LEVEL = 70;
export const DOG_TAG_TIERS = ['Steel', 'Bronze', 'Silver', 'Gold', 'Damascus', 'Onyx'] as const;
export const DOG_TAG_LEVELS = DOG_TAG_TIERS.flatMap(tier => (['I', 'II', 'III'] as const).map(step => ({ tier, step, label: `${tier} ${step}` })));
export const PRESTIGE_SLOTS = 3;
export const STARTING_STASH = {items:40, weapons:12};
export const PRESTIGE_MATERIALS = 4;
