import { MAP_MARKERS } from './landmarks';
import { EXFILS } from './exfils';
import { gridOf } from './map';
import { LOCATION_TYPES } from './world';

const facilities = LOCATION_TYPES.map(type=>{
  const pins = type.layer==='exfils'
    ? EXFILS.map(p=>({square:gridOf(p.x,p.y),url:'/dmz/map?exfil='+p.id}))
    : MAP_MARKERS.filter(p=>type.layer==='fortress' ? p.category.startsWith('dmz_fortress') : p.category===type.layer)
      .map(p=>({square:gridOf(p.x,p.y),url:'/dmz/map?marker='+p.id}));
  return {...type,pins:pins.sort((a,b)=>a.square.localeCompare(b.square))};
});

export default facilities;
