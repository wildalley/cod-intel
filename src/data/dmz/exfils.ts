import type { SourceId } from '../sources';

// Exfil sites are enabled from a fixed pool each deployment (official Hajin deep
// dive: "Exfil sites are enabled from a pool of locations across Hajin and
// marked by a plume of green smoke"). The official map guide does not publish
// the pool. These are DMZ Codex's 24 exfil pins (2026-10-24); its map uses the
// official 4096px coordinates (13 strongholds and every gas station / police /
// fire station land on the official markers exactly). The two exfils in the
// official deep dive's Tac-Map screenshot match its pins within 15px.
export interface Exfil {
  /** Stable pin id (from the Codex position). */
  id: string;
  x: number;
  y: number;
  /** TERMS key of the place the name refers to. */
  place?: string;
  dir?: 'N' | 'S' | 'W' | 'N-island';
  /** DMZ Codex labels these "Final Exfil". */
  final?: boolean;
  /** Set when a player's in-game sighting moved the pin. */
  seen?: string;
}

export const EXFILS: Exfil[] = [
  { id: 'e1012-1155', x: 1012, y: 1155, final: true },
  { id: 'e1341-1592', x: 1341, y: 1592 },
  { id: 'e1710-1812', x: 1710, y: 1812 },
  { id: 'e1480-2022', x: 1480, y: 2022 },
  { id: 'e1934-2040', x: 1934, y: 2040 },
  { id: 'e2049-2050', x: 2049, y: 2050, final: true },
  { id: 'e1324-2198', x: 1324, y: 2198 },
  { id: 'e1311-2297', x: 1311, y: 2297 },
  { id: 'e2416-2316', x: 2416, y: 2316, place: 'Mirae General Hospital', dir: 'S' },
  { id: 'e2644-2317', x: 2644, y: 2317 },
  { id: 'e1996-2320', x: 1996, y: 2320, place: 'Mujin Pass' },
  { id: 'e1185-2323', x: 1185, y: 2323 },
  { id: 'e3020-2392', x: 3020, y: 2392, place: 'Songdo Wharf', dir: 'N-island', final: true },
  { id: 'e1397-2404', x: 1397, y: 2404 },
  { id: 'e1272-2460', x: 1272, y: 2460, place: 'Deadtown', dir: 'N' },
  { id: 'e2698-2552', x: 2698, y: 2552 },
  { id: 'e1763-2653', x: 1763, y: 2653 },
  { id: 'e1040-2676', x: 1040, y: 2676, place: 'Deadtown', dir: 'W' },
  { id: 'e2412-2700', x: 2412, y: 2700, place: 'Wolves Stadium', dir: 'N' },
  // Codex pin was at the pier head (3070, 2739); in game the smoke is on the
  // easternmost of the three finger jetties.
  { id: 'e3070-2739', x: 3132, y: 2713, place: 'Songdo Pier', seen: '2026-10-24 玩家实地确认：三条栈桥中最右边（最东）那一条' },
  { id: 'e2025-2827', x: 2025, y: 2827 },
  { id: 'e2373-2833', x: 2373, y: 2833 },
  { id: 'e2248-2988', x: 2248, y: 2988, place: 'Wolves Stadium', dir: 'S' },
  { id: 'e2272-3102', x: 2272, y: 3102 },
];

const DIR_ZH = { N: '北', S: '南', W: '西', 'N-island': '北岛' } as const;
const DIR_EN = { N: 'North', S: 'South', W: 'West', 'N-island': 'North Island' } as const;

/** Display name, e.g. 狼队体育场北撤离点 / Wolves Stadium North Exfil / 最终撤离点. */
export function exfilName(exfil: Exfil, place: (name: string) => string, exfilWord: string, english = false): string {
  if (english) {
    const where = exfil.place ? `${place(exfil.place)}${exfil.dir ? ` ${DIR_EN[exfil.dir]}` : ''} ` : '';
    return `${where}${exfil.final ? 'Final ' : ''}${exfilWord}`;
  }
  const where = exfil.place ? `${place(exfil.place)}${exfil.dir ? DIR_ZH[exfil.dir] : ''}` : '';
  return `${where}${exfil.final ? '最终' : ''}${exfilWord}`;
}

export const EXFIL_SOURCES: SourceId[] = ['codexMap'];

export const EXFIL_RULES = [
  '每局只开放撤离点池中的一部分，以战术地图上的绿色烟雾为准。',
  '呼叫双旋翼直升机后要坚守到它降落；也可以用富尔顿气球或撤离信号弹。',
  '撤离点常被其他小队埋伏，信号弹声音很大、很远就能看到。',
  '特性「顽强抵抗」：殊死抵抗状态下靠近撤离点会自动呼叫撤离。',
];
