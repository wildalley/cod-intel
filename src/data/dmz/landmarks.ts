import { TERMS } from './terms';
import { MAJOR_POIS, OFFICIAL_MAP, type OfficialMarker } from './map';
import type { SourceId } from '../sources';

type Basis = 'crosscheck' | 'community' | 'doors' | 'terrain';
interface Landmark extends OfficialMarker {
  doors: string[];
  officer?: string;
  basis: Basis;
}

// Negative IDs keep shared links stable without modifying the official feed.
// COD Central's map spans [600,3480] × [740,3440] in our 4096px tiles.
// All 22 shared place labels round to the official coordinates with this transform.
function community(id:number, name:string, left:number, top:number, doors:string[]=[]): Landmark {
  return { id, name, category:'poiLabelSecondary', basis:'community', doors,
    x: Math.round(600 + left*28.8), y: Math.round(740 + top*27) };
}

function building(id:number, name:string, x:number, y:number, doors:string[], officer?:string): Landmark {
  return { id, name, x, y, category:'poiLabelSecondary', basis:'doors', doors, officer };
}

// Building estimates are based on permanent door positions, never private corrections.
const additions: Landmark[] = [
  building(-1,'Netshin Tech Complex',2455,2490,['netshin-it','netshin-security-office','roze-armory'],'jang-ui'),
  community(-2,'Hotel Lucera',69.965,69.000,['lucera-703','hotel-lucera-lobby']),
  building(-3,'Air Base Bunker',1035,2416,['air-base-drc','air-base-armory-card']),
  community(-4,'City Hall',70.764,64.259),
  community(-5,'Bubun Yard',8.611,45.519),
  community(-6,'La Grande Vie',80.486,71.074),
  community(-7,'Jinseo Park Towers',71.806,82.481),
  community(-8,'Minsok Art School',63.785,68.333),
  community(-9,'Hanwoori Design Complex',67.882,71.519,['hanwoori-records','design-center-director','hajin-art-center']),
  community(-10,'Eun Pond',10.521,51.296),
  community(-11,'Tank Depot',13.264,62.407),
  building(-12,'Haksan School',1206,2638,['haksan-armory']),
  building(-13,'Haejeok Radio Station',1664,2543,['haejeok-radio']),
  building(-14,'Cheongun Rail Depot',1990,2054,['rail-depot']),
  building(-15,'Gangbyeon Apartments',2554,2861,['gangbyeon-b','gangbyeon-a']),
  building(-16,'Prison Encampment',1381,1709,['prison-encampment']),
  building(-17,'NuriGO Underground Mall',2638,2428,['jang-ui-power','shopping-drc']),
  // The open-air fan-shaped pavilion on tile 4/9/10, north of Wolves Stadium.
  { id:-18, name:'Theatre', x:2325, y:2616, category:'poiLabelSecondary', basis:'terrain', doors:[] },
  // Inside the perimeter wall south of the Y-shaped Citadel, tile 4/4/6.
  { id:-19, name:'The Fortress Prison Yard', x:1224, y:1736, category:'poiLabelSecondary', basis:'terrain', doors:[] },
  // Containment domes on 4/11/7. COD Central places Reactor 01 stores
  // at (2832,1922)/(2850,1905) and the 02 control room at (2865,1841).
  { id:-20, name:'Reactor 01', x:2822, y:1898, category:'poiLabelSecondary', basis:'crosscheck', doors:[] },
  { id:-21, name:'Reactor 02', x:2863, y:1855, category:'poiLabelSecondary', basis:'crosscheck', doors:['reactor-control','reactor-drc'] },
];

export const landmarkSources: Record<Basis, SourceId[]> = {
  crosscheck:['codcentralMap','codMap'], community:['codcentralMap'], doors:['dmzmapKeys','codcentralKeys'], terrain:['codHajin','codMap'],
};
export const LANDMARKS = additions.filter(place=>!OFFICIAL_MAP.markers.some(m=>m.name===place.name));
// The official feed repeats the same air-base clinic (7002/7003).
// Keep both deep links usable, but only count and draw the clinic once.
const officialPins = OFFICIAL_MAP.markers.filter(m=>m.id!==7003 || !OFFICIAL_MAP.markers.some(other=>
  other.id===7002 && other.category===m.category && other.x===m.x && other.y===m.y));

const facilities: Landmark[] = [
  {...community(-22,'Clinic',17.986,73.481),category:'dmz_clinic'},
  {...community(-23,'Clinic',71.111,56.889),category:'dmz_clinic'},
  {...community(-24,'Ammo Armor Cache',61.632,51.593),category:'dmz_ammoCache'},
  {...community(-25,'Ammo Armor Cache',50.556,68.074),category:'dmz_ammoCache'},
  {...community(-26,'Lieutenant Tower',67.014,88.259),category:'dmz_lieutenantHunt'},
  {...community(-27,'Lieutenant Tower',79.340,56.852),category:'dmz_lieutenantHunt'},
];
export const EXTRA_FACILITIES = facilities.filter(place=>!officialPins.some(m=>
  m.category===place.category && Math.hypot(m.x-place.x,m.y-place.y)<30));
export const MAP_MARKERS = [...officialPins, ...LANDMARKS, ...EXTRA_FACILITIES];
export const landmarkFor = (id:number) => LANDMARKS.find(place=>place.id === id) ?? EXTRA_FACILITIES.find(place=>place.id===id);
export const markerById = (id:number) => MAP_MARKERS.find(m=>m.id===id) ?? OFFICIAL_MAP.markers.find(m=>m.id===id);

// Only the parent area is verified for these threat zones. Never fabricate a pin.
export const markerByName = (name:string) => MAP_MARKERS.find(m =>
  m.name.toLowerCase()===name.toLowerCase() || TERMS[m.name]?.aliases?.includes(name));
export const AREA_HINTS = MAJOR_POIS.flatMap(p=>p.threats
  .filter(a=>!markerByName(a.name))
  .map(a=>({name:a.name, area:p.marker, slug:p.slug})));
