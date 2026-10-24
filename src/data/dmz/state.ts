import { STORAGE_PREFIX } from '../../lib/storage';
import type { Recipe } from './crafting';

export const DMZ_STORE = `${STORAGE_PREFIX}dmz:v1`;

export type KeyStatus = 'have' | 'used';

export type NoteKind = 'note' | 'exfil' | 'loot' | 'danger';

export interface MapNote {
  id: string;
  x: number;
  y: number;
  text: string;
  kind?: NoteKind;
}

export interface DmzState {
  v: 1;
  level: number;
  /** Dog Tag level of the current Operator, 0–18. */
  dogTag: number;
  prestige: number;
  missions: Record<string, { done: boolean; note?: string }>;
  keys: Record<string, KeyStatus>;
  bosses: Record<string, { kills: number; tags: number }>;
  stash: Record<string, number>;
  customRecipes: Recipe[];
  notes: MapNote[];
  /** Your corrections to this site's exfil / key pins, keyed by pin id. */
  fixes: Record<string, { x: number; y: number }>;
  layers: Record<string, boolean>;
}

export const blankDmz = (): DmzState => ({
  v: 1,
  level: 1,
  dogTag: 0,
  prestige: 0,
  missions: {},
  keys: {},
  bosses: {},
  stash: {},
  customRecipes: [],
  notes: [],
  fixes: {},
  layers: {},
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const clampInt = (value: unknown, min: number, max: number, fallback: number) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/** Accepts anything parsed from storage or an imported file; throws on a foreign file. */
export function normalizeDmz(raw: unknown): DmzState {
  if (!isRecord(raw) || raw.v !== 1) throw new Error('不是本站的 DMZ 进度文件');
  const base = blankDmz();
  base.level = clampInt(raw.level, 1, 70, 1);
  base.dogTag = clampInt(raw.dogTag, 0, 18, 0);
  base.prestige = clampInt(raw.prestige, 0, 99, 0);
  if (isRecord(raw.missions)) {
    for (const [id, value] of Object.entries(raw.missions)) {
      if (isRecord(value)) base.missions[id] = { done: Boolean(value.done), note: typeof value.note === 'string' ? value.note.slice(0, 500) : undefined };
    }
  }
  if (isRecord(raw.keys)) {
    for (const [id, value] of Object.entries(raw.keys)) if (value === 'have' || value === 'used') base.keys[id] = value;
  }
  if (isRecord(raw.bosses)) {
    for (const [id, value] of Object.entries(raw.bosses)) {
      if (isRecord(value)) base.bosses[id] = { kills: clampInt(value.kills, 0, 9999, 0), tags: clampInt(value.tags, 0, 9999, 0) };
    }
  }
  if (isRecord(raw.stash)) {
    for (const [name, value] of Object.entries(raw.stash)) base.stash[name] = clampInt(value, 0, 999999, 0);
  }
  if (Array.isArray(raw.customRecipes)) {
    base.customRecipes = raw.customRecipes.filter(isRecord).map((r, i) => ({
      id: typeof r.id === 'string' ? r.id : `custom-${i}`,
      name: String(r.name ?? '自定义配方').slice(0, 60),
      zh: String(r.zh ?? r.name ?? '').slice(0, 60),
      category: String(r.category ?? '自定义').slice(0, 20),
      desc: String(r.desc ?? '').slice(0, 200),
      cost: isRecord(r.cost) ? Object.fromEntries(Object.entries(r.cost).map(([k, v]) => [k.slice(0, 40), clampInt(v, 0, 99999, 0)])) : {},
      custom: true,
    }));
  }
  if (Array.isArray(raw.notes)) {
    base.notes = raw.notes.filter(isRecord).slice(0, 200).map((n, i) => ({
      id: typeof n.id === 'string' ? n.id : `note-${i}`,
      x: clampInt(n.x, 0, 4096, 2048),
      y: clampInt(n.y, 0, 4096, 2048),
      text: String(n.text ?? '').slice(0, 200),
      kind: n.kind === 'exfil' || n.kind === 'loot' || n.kind === 'danger' ? n.kind : 'note',
    }));
  }
  if (isRecord(raw.fixes)) {
    for (const [id, value] of Object.entries(raw.fixes).slice(0, 500)) {
      if (isRecord(value)) base.fixes[id.slice(0, 80)] = { x: clampInt(value.x, 0, 4096, 2048), y: clampInt(value.y, 0, 4096, 2048) };
    }
  }
  if (isRecord(raw.layers)) {
    for (const [name, value] of Object.entries(raw.layers)) base.layers[name] = Boolean(value);
  }
  return base;
}
