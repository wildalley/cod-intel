import { expect, it } from 'vitest';
import { AREA_HINTS, LANDMARKS, MAP_MARKERS, markerByName, markerById, EXTRA_FACILITIES } from './landmarks';
import { gridOf, OFFICIAL_MAP } from './map';
import { mapDoors } from './keys';
import { term } from './terms';
import search from '../search-index';

it('keeps supplementary labels separate from the official feed and searchable', () => {
  expect(new Set(MAP_MARKERS.map(m=>m.id)).size).toBe(MAP_MARKERS.length);
  const doors = mapDoors({});
  for (const place of LANDMARKS) {
    expect(OFFICIAL_MAP.markers.some(m=>m.id===place.id)).toBe(false);
    expect(search.places.some(m=>m.id===place.id)).toBe(true);
    for (const id of place.doors) {
      expect(doors.some(d=>d.key.id===id && Math.hypot(d.x-place.x,d.y-place.y)<55)).toBe(true);
    }
  }
});

it('links the Netshin twin towers to G6', () => {
  const netshin = MAP_MARKERS.find(m=>term(m.name,'hans')==='网新科技园')!;
  expect(gridOf(netshin.x,netshin.y)).toBe('G6');
});

it('calibrates community labels against DBN and Hanex Bank', () => {
  for (const [name,x,y] of [['DBN Headquarters',67.569,64.778],['Hanex Bank',68.681,66.926]] as const) {
    expect(markerByName(name)).toMatchObject({x:Math.round(600+28.8*x),y:Math.round(740+27*y)});
  }
  expect(markerByName('Minsok Art School')).toMatchObject({x:2437,y:2585});
  expect(markerByName('Jinseo Park Towers')).toMatchObject({x:2668,y:2967});
});

it('offers an area result instead of inventing an exact dock pin', () => {
  expect(markerByName('Jeong Loading Dock')).toBeUndefined();
  expect(AREA_HINTS).toContainEqual({name:'Jeong Loading Dock',slug:'imjin',area:'Imjin Farmland'});
  expect(search.areas).toEqual(AREA_HINTS);
  expect(markerByName('Oamsik Turtle Island')?.id).toBe(6944);
  expect(markerByName('Reactor')).toBeUndefined();
});

it('distinguishes the yard from the Citadel and the two reactor buildings',()=>{
  expect(markerByName('Prison Yard')).toMatchObject({id:-19,x:1224,y:1736});
  expect(markerByName('1号反应堆')).toMatchObject({id:-20,x:2822,y:1898});
  expect(markerByName('2号反应堆')).toMatchObject({id:-21,x:2863,y:1855});
  expect(AREA_HINTS.some(area=>area.name==='The Fortress Prison Yard')).toBe(false);
});

it('draws the air-base clinic once and keeps the duplicate link usable',()=>{
  expect(markerById(7003)).toMatchObject({x:1075,y:2258});
  expect(MAP_MARKERS.filter(m=>m.x===1075 && m.y===2258)).toHaveLength(1);
  expect(EXTRA_FACILITIES.map(m=>gridOf(m.x,m.y))).toEqual(['B7','H5','G5','F6','G8','I5']);
});
