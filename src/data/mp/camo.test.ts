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

  it('completes Divergence automatically once the whole class has Harmonic Break', () => {
    const shotguns = ['rezi-12', 'warlord'];
    const state = done(blankCamo(), ...shotguns.map(id => `${id}:hb`));
    const model = createModel(state);
    const rezi = model.weaponById('rezi-12')!;
    expect(model.isDone(rezi, rezi.challenges.find(c => c.id === 'div')!)).toBe(true);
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
