import { describe, expect, it } from 'vitest';
import { ladder, TIERS } from '../mp/camo';
import { DMZ_EVENTS, seasonEvents } from './season';
import { localDay } from './useSeasonEvents';
import { STORY_MISSIONS } from './missions';
import { stashAt, STATIONS, INFILS } from './progression';
import { DMZ_MAX_LEVEL, STARTING_STASH } from './limits';
import facilities from './facility-index';
import { EXFILS } from './exfils';

describe('cross-page catalog consistency', () => {
  it('features the next event before launch and retires it after the last local day', () => {
    const events = [...DMZ_EVENTS].sort((a,b)=>a.start.localeCompare(b.start));
    expect(seasonEvents('2000-01-01').featured).toBe(events[0]);
    for (const event of events) {
      expect(seasonEvents(event.start).current).toContain(event);
      expect(seasonEvents(event.end).current).toContain(event);
    }
    const expired = seasonEvents('2099-12-31');
    expect(expired.past).toHaveLength(events.length);
    expect(expired.featured).toBeUndefined();
    expect(localDay(new Date(2027,0,5,0,1))).toBe('2027-01-05');
  });

  it('adds only unlocked storage and labels non-level stations', () => {
    expect(stashAt(21)).toEqual(STARTING_STASH);
    expect(stashAt(22)).toEqual({items:58,weapons:12});
    expect(stashAt(DMZ_MAX_LEVEL)).toEqual({items:94,weapons:24});
    for (const station of STATIONS) {
      if (!station.level) expect(station.unlock).toBeTruthy();
      else expect(station.level).toBeLessThanOrEqual(DMZ_MAX_LEVEL);
    }
  });

  it('links infiltration requirements to existing story missions', () => {
    for (const {missionId} of INFILS) {
      if (missionId) expect(STORY_MISSIONS.some(m=>m.id===missionId)).toBe(true);
    }
  });

  it('matches map layers and exposes unique pin links', () => {
    for (const type of facilities) {
      if (type.layer) expect(type.pins.length, type.name).toBeGreaterThan(0);
      if (type.layer === 'exfils') expect(type.pins).toHaveLength(EXFILS.length);
      expect(new Set(type.pins.map(p=>p.url)).size).toBe(type.pins.length);
    }
  });

  it('keeps the Warzone guide and tracker in the same order', () => {
    const challenges = ladder('m4','ar').filter(c=>c.mode==='wz');
    expect(challenges.map(c=>c.id)).toEqual(TIERS.filter(t=>t[2]==='wz').map(t=>t[0]));
    expect(challenges.map(c=>c.target)).toEqual([300,200,75]);
  });
});
