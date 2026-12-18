import { expect, it } from 'vitest';
import { DMZ_LOADOUTS, MP_LOADOUTS, navigationTarget } from './loadoutMode';

it('distinguishes the two loadout menus even with other filters',()=>{
  expect(navigationTarget('/mp/loadouts','?q=test&mode=dmz')).toBe(DMZ_LOADOUTS);
  expect(navigationTarget('/mp/loadouts','?mode=mp')).toBe(MP_LOADOUTS);
  expect(navigationTarget('/mp/weapons','?mode=dmz')).toBe('/mp/weapons');
});
