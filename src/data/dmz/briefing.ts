import { FIELD_PLANS, resolvePlanStep, routeKeys } from './field-plans';
import { hasKey, type DmzState } from './state';
import { MAJOR_POIS, OFFICIAL_MAP, officialMarker } from './map';

type Plan = typeof FIELD_PLANS[number];

export function startingRoute(dmz: DmzState, last: string) {
  const previous = FIELD_PLANS.find(p => p.id === last);
  if (previous) return previous;
  const saved = FIELD_PLANS.find(p => dmz.favorites.includes('route:'+p.id));
  if (saved) return saved;
  const ready = FIELD_PLANS.find(p => {
    const keys = routeKeys(p);
    return keys.length && keys.every(id => hasKey(dmz,id));
  });
  return ready ?? FIELD_PLANS.find(p => p.id === 'mill') ?? FIELD_PLANS[0]!;
}

export function routeStops(plan: Plan, dmz: DmzState) {
  return plan.steps.flatMap(step => {
    const pin = resolvePlanStep(step, dmz.fixes);
    if (!pin) return [];
    const query = new URLSearchParams({ route: plan.id, [pin.param]: pin.id });
    if (pin.door !== undefined) query.set('door',String(pin.door));
    return [{...pin, to:'/dmz/map?'+query}];
  });
}

// A regional backdrop, never presented as a photo of a specific door.
export function regionPhoto(point: {x:number; y:number}) {
  const regions = MAJOR_POIS.flatMap(p => {
    const marker = officialMarker(p.marker);
    const picture = marker && OFFICIAL_MAP.details[String(officialMarker(p.name)?.id ?? marker.id)]?.images[0];
    return marker && picture ? [{src:picture.thumb ?? picture.src, distance:Math.hypot(marker.x-point.x,marker.y-point.y)}] : [];
  });
  return regions.sort((a,b)=>a.distance-b.distance)[0]?.src;
}
