import { expect, it } from 'vitest';
import { groupPins, overlap } from './markerLayout';
import { MAP_MARKERS } from '../../data/dmz/landmarks';
import { mapDoors } from '../../data/dmz/keys';

it('keeps all floors selectable without shifting the selected door',()=>{
  const first = {x:100,y:100,w:16,h:16,priority:0};
  const door = {...first,priority:1100};
  const next = {...first,x:132};
  const groups = groupPins([first,next,door]);
  expect(groups.get(door)).toEqual([door,first]);
  expect(groups.get(next)).toEqual([next]);
  expect(door.x).toBe(100);
});

it('keeps each facility and door reachable at every quarter zoom',()=>{
  const markers = [...MAP_MARKERS.filter(m=>!m.category.startsWith('poi')), ...mapDoors({})];
  for (let z=0;z<=5;z+=.25) {
    const scale = 2 ** (z-4);
    const pins = markers.map(m=>({x:Math.round(m.x*scale),y:Math.round(m.y*scale),w:17,h:17,priority:0}));
    const groups = groupPins(pins);
    const visible = [...groups.keys()];
    expect(visible.some((p,i)=>visible.slice(i+1).some(q=>overlap(p,q)))).toBe(false);
    expect(new Set([...groups.values()].flat()).size).toBe(pins.length);
  }
});
