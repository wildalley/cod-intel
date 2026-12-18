import { readStored, STORAGE_PREFIX } from './storage';

export const LOADOUT_MODE_KEY = STORAGE_PREFIX+'weapon-mode';
export const MP_LOADOUTS = '/mp/loadouts?mode=mp';
export const DMZ_LOADOUTS = '/mp/loadouts?mode=dmz';

export function loadoutMode(search:string) {
  const mode = new URLSearchParams(search).get('mode');
  if (mode==='dmz' || mode==='mp') return mode;
  return readStored<string>(LOADOUT_MODE_KEY,'mp')==='dmz' ? 'dmz' : 'mp';
}

// Both loadout modes share a pathname. Ignore build anchors and unrelated filters.
export function navigationTarget(path:string,search:string) {
  if (path==='/mp/loadouts') return loadoutMode(search)==='dmz' ? DMZ_LOADOUTS : MP_LOADOUTS;
  if (path==='/dmz/map' && new URLSearchParams(search).has('routes')) return '/dmz/map?routes=all';
  return path;
}
