import * as L from 'leaflet';

import {groupPins, overlap, type Rect} from './markerLayout';

const offsets = [
  [0,0],[0,-22],[0,22],[-24,0],[24,0],[-22,-23],[22,-23],[-22,23],[22,23],
  [-36,0],[36,0],[0,38],[0,-38],[-30,35],[30,35],[-30,-35],[30,-35],
  [0,50],[0,-50],[-48,0],[48,0],[-44,24],[44,24],[-44,-24],[44,-24],
] as const;

type Pin = Rect & {node:HTMLElement; marker:L.Marker; priority:number};
type Label = Rect & {root:HTMLElement; node:HTMLElement; priority:number; preferred:number};

// A stack stays on a real pin. Never average coordinates or move a door to
// make room for a different floor. Recompute only after zoom/layer changes.
export function placeLabels(map:L.Map, selected:number | undefined) {
  const pins: Pin[] = [];
  const labels: Label[] = [];
  const stacks = new Map<HTMLElement,L.Marker[]>();
  map.eachLayer(marker=>{
    if (!(marker instanceof L.Marker)) return;
    const node = marker.getElement();
    if (!node) return;
    const {x,y} = map.latLngToLayerPoint(marker.getLatLng());
    if (node.classList.contains('hud-grid-label')) {
      labels.push({x,y,w:6,h:9,root:node,node,priority:0,preferred:0});
    } else if (node.classList.contains('hud-label')) {
      const text = node.querySelector('span');
      if (!text) return;
      const primary = node.classList.contains('primary');
      labels.push({x,y,w:text.offsetWidth/2+2,h:text.offsetHeight/2+2,root:node,node:text,
        priority: Number(text.dataset.id)===selected ? 3 : primary ? 2 : 1,
        preferred:primary ? (map.getZoom()<2.5 ? -20 : -30) : 0});
    } else {
      // Leave space for badges and the hover treatment.
      const radius = Math.ceil(node.offsetWidth/2)+4;
      pins.push({node,marker,x,y,w:radius,h:radius,priority:marker.options.zIndexOffset ?? 0});
    }
  });

  const groups = groupPins(pins);
  for (const pin of pins) {
    const {node,marker} = pin;
    const members = groups.get(pin);
    node.style.visibility = members ? '' : 'hidden';
    if (members && members.length>1) {
      const group = members.map(m=>m.marker);
      stacks.set(node,group);
      node.dataset.stack = String(group.length);
      node.setAttribute('aria-label',group.map(m=>m.options.title).join(' · '));
    } else if (node.dataset.stack) {
      delete node.dataset.stack;
      node.setAttribute('aria-label',marker.options.title ?? '');
    }
  }

  const occupied: Rect[] = [...groups.keys()];
  for (const label of labels.sort((a,b)=>b.priority-a.priority)) {
    const {node,x,y,w,h,preferred,priority} = label;
    let found = false;
    for (const [left,top] of offsets) {
      if (!priority && (left || top)) break;
      const dy = preferred + top;
      if (Math.abs(dy)>54) continue;
      const box = {x:x+left,y:y+dy,w,h};
      if (occupied.some(r=>overlap(box,r))) continue;
      if (priority) {
        node.style.left = left+'px';
        node.style.top = dy+'px';
      }
      occupied.push(box);
      found = true;
      break;
    }
    label.root.style.visibility = found ? '' : 'hidden';
  }
  return stacks;
}
