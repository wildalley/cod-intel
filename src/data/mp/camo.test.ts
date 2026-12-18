import { describe, expect, it } from 'vitest';
import { blankCamo, createModel, normalizeCamo, type CamoState } from './camo';

const done = (state: CamoState, ...keys: string[]) => ({ ...state, prog: { ...state.prog, ...Object.fromEntries(keys.map(k => [k, { d: true }])) } });

describe('camo model', () => {
  it('keeps gold locked until all three specials are done', () => {
    let state = blankCamo();
    let model = createModel(state);
    const gold = () => model.weaponById('m4')!.challenges.find(c => c.id === 'gold')!;
    expect(model.statusOf(model.weaponById('m4')!, gold())).toBe('locked');
    state = done(state, 'm4:s1', 'm4:s2', 'm4:s3');
    model = createModel(state);
    expect(model.statusOf(model.weaponById('m4')!, gold())).toBe('active');
  });

  it('awards Divergence when 33 weapons have Harmonic Break, with seasonal weapons available', () => {
    const all = createModel(blankCamo()).weapons.map(w => `${w.id}:hb`);
    const partial = createModel(done(blankCamo(), 'rezi-12:hb', 'warlord:hb'));
    const rezi = partial.weaponById('rezi-12')!;
    expect(partial.isDone(rezi, rezi.challenges.find(c => c.id === 'div')!)).toBe(false);
    const oneShort = createModel(done(blankCamo(), ...all.slice(0, 32)));
    const m4Short = oneShort.weaponById('m4')!;
    expect(oneShort.isDone(m4Short, m4Short.challenges.find(c => c.id === 'div')!)).toBe(false);
    const full = createModel(done(blankCamo(), ...all.slice(-33)));
    const m4 = full.weaponById('m4')!;
    expect(full.isDone(m4, m4.challenges.find(c => c.id === 'div')!)).toBe(true);
  });

  it('locks Platinum until every weapon in the class has Gold', () => {
    const model = createModel(done(blankCamo(), 'rezi-12:gold'));
    const rezi = model.weaponById('rezi-12')!;
    expect(model.statusOf(rezi, rezi.challenges.find(c => c.id === 'plat')!)).toBe('locked');
    const both = createModel(done(blankCamo(), 'rezi-12:gold', 'warlord:gold'));
    const rezi2 = both.weaponById('rezi-12')!;
    expect(both.statusOf(rezi2, rezi2.challenges.find(c => c.id === 'plat')!)).toBe('active');
  });

  it('still honours kill counts from old blog saves', () => {
    const model = createModel({ ...blankCamo(), prog: { 'm4:s1': { n: 20 } } });
    const m4 = model.weaponById('m4')!;
    expect(model.isDone(m4, m4.challenges.find(c => c.id === 's1')!)).toBe(true);
  });

  it('imports blog backups and rejects other versions', () => {
    const imported = normalizeCamo({ v: 1, prog: { 'm4:s1': { d: true } }, ui: { cls: 'nope' } });
    expect(imported.prog['m4:s1']).toEqual({ d: true });
    expect(imported.ui.cls).toBe('ar');
    expect(() => normalizeCamo({ v: 2 })).toThrow();
  });
});
