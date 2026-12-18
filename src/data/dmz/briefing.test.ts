import { expect, it } from 'vitest';
import { FIELD_PLANS } from './field-plans';
import { blankDmz } from './state';
import { startingRoute, routeStops, regionPhoto } from './briefing';

it('prefers a previous route, then a favorite, then usable keys', () => {
  const dmz = blankDmz();
  expect(startingRoute(dmz, 'removed').id).toBe('mill');
  dmz.keys['haejeok-radio'] = 'have';
  expect(startingRoute(dmz, '').id).toBe('radio');
  dmz.favorites.push('route:knife');
  expect(startingRoute(dmz, '').id).toBe('knife');
  expect(startingRoute(dmz, 'hospital').id).toBe('hospital');
  dmz.favorites = [];
  dmz.uses['haejeok-radio'] = 0;
  expect(startingRoute(dmz, '').id).toBe('mill');
});

it('links every stop to its route, target and exact door when applicable', () => {
  for (const plan of FIELD_PLANS) {
    const stops = routeStops(plan, blankDmz());
    expect(stops,plan.id).toHaveLength(plan.steps.length);
    for (const stop of stops) {
      const params = new URL(stop.to, 'https://local.test').searchParams;
      expect(params.get('route')).toBe(plan.id);
      expect(params.get(stop.param)).toBe(stop.id);
      if (stop.param === 'key') expect(params.get('door')).toBe(String(stop.door));
    }
  }
});

it('changes the regional image between the rice mill and hospital', () => {
  const cover = (id: string) => regionPhoto(routeStops(startingRoute(blankDmz(), id), blankDmz())[0]!);
  expect(cover('mill')).toBeTruthy();
  expect(cover('hospital')).toBeTruthy();
  expect(cover('hospital')).not.toBe(cover('mill'));
});
