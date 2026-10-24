import type { SourceId } from '../sources';

// Exfil sites are enabled from a fixed pool each deployment (official Hajin deep
// dive: "Exfil sites are enabled from a pool of locations across Hajin and
// marked by a plume of green smoke"). The official map guide does not publish
// the pool, so these are only the grid squares DMZ Codex's map lists for its 24
// exfil pins (2026-10-24) — cell-level, not exact spots. Add the exact places
// you see in game as "撤离点" markers on the map.
export const EXFIL_SQUARES: { square: string; count: number }[] = [
  { square: 'B1', count: 1 }, { square: 'B5', count: 1 }, { square: 'B6', count: 1 },
  { square: 'C2', count: 1 }, { square: 'C4', count: 1 }, { square: 'C5', count: 3 }, { square: 'C6', count: 1 },
  { square: 'D3', count: 1 }, { square: 'D6', count: 1 },
  { square: 'E4', count: 2 }, { square: 'E5', count: 1 }, { square: 'E7', count: 1 },
  { square: 'F7', count: 1 }, { square: 'F8', count: 1 },
  { square: 'G5', count: 1 }, { square: 'G6', count: 1 }, { square: 'G7', count: 1 },
  { square: 'H5', count: 1 }, { square: 'H6', count: 1 },
  { square: 'I5', count: 1 }, { square: 'I7', count: 1 },
];

export const EXFIL_SOURCES: SourceId[] = ['codexMap'];

export const EXFIL_RULES = [
  '每局只开放撤离点池中的一部分，以战术地图上的绿色烟雾为准。',
  '呼叫双旋翼直升机后要坚守到它降落；也可以用富尔顿气球或撤离信号弹。',
  '撤离点常被其他小队埋伏，信号弹声音很大、很远就能看到。',
  '特性「顽强抵抗」：殊死抵抗状态下靠近撤离点会自动呼叫撤离。',
];
