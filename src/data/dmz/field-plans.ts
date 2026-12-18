import { GRID, cellCenter, gridOf, MAJOR_POIS, OFFICIAL_MAP, officialMarker } from './map';
import { EXFILS } from './exfils';
import { KEYS, keyDoors } from './keys';
import type { Boss } from './bosses';
import type { StoryMission } from './missions';

import { HAJIN_SAFES, type HajinSafe, type FieldPlan, type Step } from './field-catalog';
export * from './field-catalog';

// Anchor safes, officers, and story missions to their actual official building
// or key-door coordinates rather than raw grid centres or large blind offsets.
// Four POI offsets fell outside the reported safe grids. For those use SAFE_GUIDE's
// original map percentages (not its staggered label circles), aligned to Hajin tiles.
const SAFE_ANCHORS: Record<HajinSafe['id'], { percent: [number, number] } | { marker?: string; key?: string; dx?: number; dy?: number }> = {
  citadel: { marker: 'The Citadel', dx: 24, dy: 16 },
  foxtrot: { marker: 'Compound Foxtrot', dx: 22, dy: 14 },
  deadtown: { percent: [16.3, 65.1] },
  'charlie-main': { marker: 'Compound Charlie', dx: -20, dy: 16 },
  'charlie-office': { marker: 'Compound Charlie', dx: 22, dy: 16 },
  haejeok: { key: 'haejeok-radio', dx: 18, dy: 12 },
  'rice-mill': { key: 'hoesik-supply', dx: 18, dy: 12 },
  'array-nw': { marker: 'Cheonwang Peak Array', dx: -24, dy: -16 },
  'array-south': { marker: 'Cheonwang Peak Array', dx: 0, dy: 30 },
  'array-server': { marker: 'Cheonwang Peak Array', dx: 34, dy: 22 },
  alpha: { marker: 'Compound Alpha', dx: 22, dy: -14 },
  'bravo-office': { marker: 'Compound Bravo', dx: -20, dy: 16 },
  'bravo-container': { marker: 'Compound Bravo', dx: 24, dy: 16 },
  'echo-under': { percent: [71.8, 76.8] },
  echo: { marker: 'Compound Echo', dx: 22, dy: 16 },
  delta: { marker: 'Compound Delta', dx: 22, dy: 14 },
  construction: { percent: [79.3, 62.2] },
  reactor: { percent: [88.2, 34.4] },
};

const OFFICER_ANCHORS: Record<string, { marker?: string; category?: string; key?: string; dx?: number; dy?: number }> = {
  warden: { marker: 'The Citadel', dx: -26, dy: -10 },
  bale: { marker: 'Re-Education Center', dx: -26, dy: -12 },
  gorani: { marker: 'Mujin Pass', dx: 0, dy: 18 },
  chemist: { marker: 'Haneul Nuclear Reactor', dx: -24, dy: 18 },
  doctor: { marker: 'Mirae General Hospital', category: 'dmz_fortress_miraeGeneralHospital', dx: -28, dy: -12 },
  iskra: { marker: 'Cheonwang Peak Array', dx: 24, dy: -14 },
  'jang-ui': { key: 'netshin-it', dx: -20, dy: -14 },
  roze: { marker: 'DBN Headquarters', dx: 22, dy: -16 },
  'jin-tae': { marker: 'Heavenly Luck Casino', dx: -26, dy: -12 },
};

const MISSION_ANCHORS: Record<string, { marker?: string; category?: string; dx?: number; dy?: number }> = {
  'critical-extraction': { marker: 'Mirae General Hospital', category: 'dmz_fortress_miraeGeneralHospital', dx: 28, dy: -12 },
  'silent-ledger': { marker: 'Heavenly Luck Casino', dx: 28, dy: -12 },
  'shopping-hacks': { marker: 'NuriGO Mall', category: 'dmz_fortress_nurigoMall', dx: 28, dy: -12 },
  'iron-citadel': { marker: 'Admin Complex No. 2', dx: 28, dy: -12 },
  'grid-assault': { marker: 'The Grid', dx: 0, dy: 24 },
  'fallen-ember': { marker: 'Haneul Nuclear Reactor', dx: 28, dy: 18 },
};

function findOfficial(name: string, category?: string) {
  if (category) {
    const exact = OFFICIAL_MAP.markers.find(m => m.category === category && m.name === name);
    if (exact) return exact;
  }
  return officialMarker(name);
}

export function safePosition(safe: HajinSafe): { x: number; y: number } | null {
  const anchor = SAFE_ANCHORS[safe.id];
  if ('percent' in anchor) {
    const [x, y] = anchor.percent;
    return { x: Math.round(761 + 2513.6 * x / 100), y: Math.round(1473 + 1802 * y / 100) };
  }
  if (anchor?.key) {
    const pos = KEYS.find(k => k.id === anchor.key)?.pos;
    if (pos) return { x: pos.x + (anchor.dx ?? 0), y: pos.y + (anchor.dy ?? 0) };
  }
  if (anchor?.marker) {
    const pin = findOfficial(anchor.marker);
    if (pin) return { x: pin.x + (anchor.dx ?? 0), y: pin.y + (anchor.dy ?? 0) };
  }
  return cellCenter(safe.grid);
}

export function officerPosition(boss: Boss): { x: number; y: number } | null {
  const anchor = OFFICER_ANCHORS[boss.id];
  if (anchor?.key) {
    const pos = KEYS.find(k => k.id === anchor.key)?.pos;
    if (pos) return { x: pos.x + (anchor.dx ?? 0), y: pos.y + (anchor.dy ?? 0) };
  }
  if (anchor?.marker) {
    const pin = findOfficial(anchor.marker, anchor.category);
    if (pin) return { x: pin.x + (anchor.dx ?? 0), y: pin.y + (anchor.dy ?? 0) };
  }
  const poi = boss.poi ? officialMarker(MAJOR_POIS.find(p => p.slug === boss.poi)?.marker ?? '') : undefined;
  return (boss.grid ? cellCenter(boss.grid) : null) ?? (poi ? { x: poi.x, y: poi.y } : null);
}

export function missionPosition(mission: StoryMission): { x: number; y: number } | null {
  const anchor = MISSION_ANCHORS[mission.id];
  if (anchor?.marker) {
    const pin = findOfficial(anchor.marker, anchor.category);
    if (pin) return { x: pin.x + (anchor.dx ?? 0), y: pin.y + (anchor.dy ?? 0) };
  }
  const poi = MAJOR_POIS.find(p => p.slug === mission.poi);
  const marker = poi && officialMarker(poi.marker);
  return marker ? { x: marker.x, y: marker.y } : null;
}

export function resolvePlanStep(step: Step, fixes: Parameters<typeof keyDoors>[1] = {}) {
  if ('key' in step) {
    const key = KEYS.find(k => k.id === step.key);
    const door = key && keyDoors(key, fixes)[step.door ?? 0];
    return door ? { x: door.x, y: door.y, label: door.item.room, grid: door.item.grid, param: 'key', id: step.key, door: door.index } : undefined;
  }
  if ('safe' in step) {
    const safe = HAJIN_SAFES.find(s => s.id === step.safe);
    const pos = safe && safePosition(safe);
    return safe && pos ? { ...pos, label: safe.name, grid: safe.grid, param: 'safe', id: safe.id } : undefined;
  }
  const pin = OFFICIAL_MAP.markers.find(m => 'poi' in step ? m.category === 'poiLabel' && m.name === step.poi : m.id === step.marker);
  return pin ? { x: pin.x, y: pin.y, label: pin.name, grid: gridOf(pin.x, pin.y), param: 'marker', id: String(pin.id) } : undefined;
}

export function nearestRegularExfils(point: MapPoint, fixes: Record<string, MapPoint> = {}) {
  const distance = ({ x, y }: { x: number; y: number }) => (x - point.x) ** 2 + (y - point.y) ** 2;
  return EXFILS.filter(e => !e.approx && !e.final).map(e => ({ ...e, ...fixes['exfil:' + e.id] })).sort((a, b) => distance(a) - distance(b)).slice(0, 2);
}

export function stepKey(step: Step) {
  if ('key' in step) return step.key;
  const safe = 'safe' in step && HAJIN_SAFES.find(s => s.id === step.safe);
  return safe && 'key' in safe ? safe.key : undefined;
}

export function routeKeys(plan: FieldPlan) {
  return [...new Set(plan.steps.map(stepKey).filter(id => id !== undefined))];
}

export type MapPoint = { x: number; y: number };
export const gridDistance = (from: MapPoint, to: MapPoint) => Math.hypot(to.x - from.x, to.y - from.y) / GRID.cell;
export function bearing(from: MapPoint, to: MapPoint) {
  if (to.x === from.x && to.y === from.y) return '•';
  return ['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) + 8) % 8];
}
