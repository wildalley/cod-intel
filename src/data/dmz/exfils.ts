import dates from '../sync-dates.json';
import type { SourceId } from '../sources';

import refreshed from './hajin-exfils-update.json';

// The guides report possible landings and final-exfil areas. Live availability
// depends on the deployment. Keep October pin IDs for existing user fixes.
export interface Exfil {
  /** Stable pin id (from the Codex position). */
  id: string;
  x: number;
  y: number;
  /** TERMS key of the place the name refers to. */
  place?: string;
  dir?: 'N' | 'S' | 'E' | 'W' | 'N-island';
  approx?: boolean;
  sourceId?: string;
  /** DMZ Codex labels these "Final Exfil". */
  final?: boolean;
  /** Set when a player's in-game sighting moved the pin. */
  seen?: string;
}

// Retain the original IDs even when a source corrects its coordinates.
export const EXFILS = refreshed as Exfil[];

const DIR_ZH = { N: '北', S: '南', E: '东', W: '西', 'N-island': '北岛' } as const;
const DIR_EN = { N: 'North', S: 'South', E: 'East', W: 'West', 'N-island': 'North Island' } as const;

/** Display name, e.g. 狼队体育场北撤离点 / Wolves Stadium North Exfil / 最终撤离点. */
export function exfilName(exfil: Exfil, place: (name: string) => string, exfilWord: string, english = false): string {
  if (english) {
    const where = exfil.place ? `${place(exfil.place)}${exfil.dir ? ` ${DIR_EN[exfil.dir]}` : ''} ` : '';
    return `${where}${exfil.final ? 'Final ' : ''}${exfilWord}`;
  }
  const where = exfil.place ? `${place(exfil.place)}${exfil.dir ? DIR_ZH[exfil.dir] : ''}` : '';
  return `${where}${exfil.final ? '最终' : ''}${exfilWord}`;
}

export const EXFIL_SOURCES: SourceId[] = ['codexMap', 'dmzmapExfils'];
export const HAJIN_EXFILS_CHECKED = dates.exfils;

export const EXFIL_RULES = [
  '每局可用的常规撤离点以局内战术地图和绿色烟雾为准。',
  '辐射关闭常规撤离点后，留意战术地图上的最终撤离标记。',
  '呼叫双旋翼直升机后要坚守到它降落；也可以用富尔顿气球或撤离信号弹。',
  '争夺部署中，其他小队可能在撤离点交战。',
  '特性「顽强抵抗」：殊死抵抗状态下靠近撤离点会自动呼叫撤离。',
];
