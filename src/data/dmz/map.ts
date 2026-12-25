import type { Threat } from './threat';
export { THREAT, type Threat } from './threat';
import official from './official-map.json';
import { localImage, smallImage } from '../../lib/images';

export interface OfficialMarker {
  id: number;
  name: string;
  category: string;
  x: number;
  y: number;
}

export interface OfficialDetail {
  paragraphs: string[];
  images: { src: string; alt: string; thumb?: string }[];
}

export const OFFICIAL_MAP = official as {
  source: string;
  fetched: string;
  tiles: string;
  size: number;
  maxZoom: number;
  /** Category → official icon URL, as drawn by the official map page. */
  icons: Record<string, string>;
  markers: OfficialMarker[];
  details: Record<string, OfficialDetail>;
};
// Russian Border Zone additions in the official Season 1 marker feed.
export const RUSSIAN_ZONE = OFFICIAL_MAP.markers.filter(marker => marker.id >= 7055 && marker.id <= 7082);

for (const detail of Object.values(OFFICIAL_MAP.details)) {
  detail.images = detail.images.map(image => ({ ...image, src: localImage(image.src), thumb: smallImage(image.src) }));
}

// The Tac-Map grid: letters west→east, numbers north→south. The official map
// guide does not draw it, so it is measured from the in-game Tac-Map screenshot
// in the official Hajin deep dive (MW4-DMZ-TOUR-OF-HAJIN-015): the C/D/E and
// 6/7 labels sit 446px apart at cell centres, and four official markers in the
// same shot (gas station, clinic, UAV tower, ammo cache) pin the scale to
// 0.5996 map px per screen px → 267.4px cells. Cross-checks: the official "D7
// = Imjin Farmland" example, AllThingsHow's key squares (Mechanic's Shack F5,
// Coin Mining Den G6, Militia Arms Depot G7, Shop Records Room F7) and
// codcentral's five Lieutenant tower squares all match. Squares near a line
// can still be ±1 against hand-reported ones. Column J holds only the easternmost
// Songdo jetties (a player-confirmed exfil sits there); rows stop at 9.
export const GRID = { originX: 705.6, originY: 994.7, cell: 267.4, cols: 10, rows: 9 } as const;
export const GRID_LETTERS = 'ABCDEFGHIJ';

export function gridOf(x: number, y: number): string {
  const col = Math.floor((x - GRID.originX) / GRID.cell);
  // Northern Season 1 Russian Border Zone markers (e.g. Ugolny Mine y=950, Police Station y=991)
  // sit slightly north of the calibrated row-1 top edge; map them into row 1 instead of '—'.
  const row = y >= GRID.originY - 60 && y < GRID.originY ? 1 : Math.floor((y - GRID.originY) / GRID.cell) + 1;
  if (col < 0 || col >= GRID.cols || row < 1 || row > GRID.rows) return '—';
  return `${GRID_LETTERS[col]}${row}`;
}

/** Centre of a grid square such as "G6"; null for anything unparseable. */
export function cellCenter(square: string): { x: number; y: number } | null {
  const match = /^([A-J])(\d)$/.exec(square.trim().toUpperCase());
  if (!match) return null;
  const col = GRID_LETTERS.indexOf(match[1]!);
  const row = Number(match[2]);
  if (row < 1 || row > GRID.rows) return null;
  return { x: GRID.originX + (col + 0.5) * GRID.cell, y: GRID.originY + (row - 0.5) * GRID.cell };
}

export type LayerGroup = 'poi' | 'fortress' | 'utility' | 'combat';

export interface CategoryMeta {
  /** Official English type name (looked up in TERMS), or a Chinese UI label for label layers. */
  name: string;
  group: LayerGroup;
  color: string;
  glyph: string;
  /** Official map icon (self-hosted copy), when the official guide has one. */
  icon?: string;
}

/** Official icon for an official map category (dmz_gasStation, dmz_fortress_riceMill, dmz_exfil …). */
export const officialIcon = (category: string): string | undefined => {
  const url = OFFICIAL_MAP.icons[category];
  return url ? localImage(url) : undefined;
};

// Official marker categories → display, with the official guide's icons; the
// glyph is the fallback when an icon is missing.
export const CATEGORIES: Record<string, CategoryMeta> = {
  poiLabel: { name: '主要地点', group: 'poi', color: '#edeae3', glyph: '' },
  poiLabelSecondary: { name: '次要地点', group: 'poi', color: '#a7ae98', glyph: '' },
  fortress: { name: 'Fortress', group: 'fortress', color: '#e0564c', glyph: '◆', icon: officialIcon('dmz_fortress') },
  dmz_compound: { name: 'Compound', group: 'combat', color: '#e3a840', glyph: '■', icon: officialIcon('dmz_compound') },
  dmz_lieutenantHunt: { name: 'Lieutenant Tower', group: 'combat', color: '#e0564c', glyph: '▲', icon: officialIcon('dmz_lieutenantHunt') },
  dmz_uavTower: { name: 'UAV Tower', group: 'combat', color: '#d6cf6a', glyph: '◎', icon: officialIcon('dmz_uavTower') },
  dmz_ammoCache: { name: 'Ammo Armor Cache', group: 'utility', color: '#d6cf6a', glyph: '+', icon: officialIcon('dmz_ammoCache') },
  dmz_gasStation: { name: 'Gas Station', group: 'utility', color: '#e3a840', glyph: 'G', icon: officialIcon('dmz_gasStation') },
  dmz_marineGasStation: { name: 'Marine Gas Station', group: 'utility', color: '#6cc4c8', glyph: 'M', icon: officialIcon('dmz_marineGasStation') },
  dmz_fireStation: { name: 'Fire Station', group: 'utility', color: '#ef7b5c', glyph: 'F', icon: officialIcon('dmz_fireStation') },
  dmz_policeStation: { name: 'Police Station', group: 'utility', color: '#8a9ff0', glyph: 'P', icon: officialIcon('dmz_policeStation') },
  dmz_clinic: { name: 'Clinic', group: 'utility', color: '#73c08f', glyph: 'C', icon: officialIcon('dmz_clinic') },
};

export function categoryOf(marker: OfficialMarker): CategoryMeta {
  if (marker.category.startsWith('dmz_fortress')) return CATEGORIES.fortress!;
  return CATEGORIES[marker.category] ?? { name: marker.category, group: 'utility', color: '#a7ae98', glyph: '•' };
}

export const GROUP_LABELS: Record<LayerGroup, string> = {
  poi: '地名',
  fortress: '要塞',
  combat: '战斗与侦察',
  utility: '补给与设施',
};

export interface MajorPoi {
  slug: string;
  name: string;
  /** Name of the official poiLabel marker, which differs in casing for NuriGO. */
  marker: string;
  region: string;
  side: 'NK' | 'SK';
  threats: { name: string; level: Threat; note?: string }[];
  summary: string;
}

// Region, former side and expected threat levels: official Hajin deep dive.
// Summaries are our own condensed Chinese notes of that write-up.
export const MAJOR_POIS: MajorPoi[] = [
  {
    slug: 'prison', name: '14th Political Prison', marker: '14th Political Prison', region: '河津西北部', side: 'NK',
    threats: [{ name: 'Prison', level: 'High' }, { name: 'The Fortress Prison Yard', level: 'High' }, { name: 'The Citadel', level: 'Critical' }],
    summary: '森林高原上的混凝土围墙监狱，南侧正门检查站、东侧兵营，四角哨塔。院内 Y 形要塞「城塞」是由走廊、牢房区和熔炉组成的迷宫，极易被包围。',
  },
  {
    slug: 'air-base', name: 'Chang-san Air Base', marker: 'Chang-san Air Base', region: '河津西部', side: 'NK',
    threats: [{ name: 'Air Base Exterior', level: 'Critical' }, { name: 'Air Base Bunker', level: 'Extreme' }],
    summary: '嵌在花岗岩山体里的空军基地，地下掩体比地面设施还大。东侧是悬崖，侦察队多从南侧高处林地渗透；有医院、直升机坪、跑道与指挥楼。',
  },
  {
    slug: 'deadtown', name: 'Deadtown', marker: 'Deadtown', region: '河津西南部', side: 'NK',
    threats: [{ name: 'Deadtown Exterior', level: 'Low' }, { name: 'Re-Education Center', level: 'Medium' }],
    summary: '被军队征用的空城，地下有下水道连通主要建筑。两座再教育中心是敌军集中点；镇两头各有加油站，另有诊所。',
  },
  {
    slug: 'imjin', name: 'Imjin Farmland', marker: 'Imjin Farmland', region: '河津西南偏南', side: 'SK',
    threats: [{ name: 'Farmland Exterior', level: 'Low' }, { name: 'Jeong Loading Dock', level: 'Low' }, { name: 'Rice Mill', level: 'Medium' }],
    summary: '南北边界上的低洼稻田平原，视野开阔、掩体少。碾米厂是制高点，靠仓库群掩护接近，进入后换近战武器。官方网格示例：D7。',
  },
  {
    slug: 'cheongun', name: 'Cheongun Village', marker: 'Cheongun Village', region: '河津北部', side: 'SK',
    threats: [{ name: 'Cheongun Village', level: 'Low' }, { name: 'Russian Border Crossing', level: 'Low' }, { name: 'Cheongun Outskirts', level: 'Low' }, { name: 'Heavenly Luck Casino', level: 'High' }, { name: 'Russian Border', level: 'Low' }],
    summary: '地图最北端的边境村，被俄罗斯边检分成东西两半，1 号高速从南侧穿过。天运赌场是多层综合体，带地下停车场，断电区域建议带夜视仪。',
  },
  {
    slug: 'hospital', name: 'Mirae General Hospital', marker: 'Mirae General Hospital', region: '河津中北部', side: 'SK',
    threats: [{ name: 'Mirae General Hospital', level: 'Low' }],
    summary: '全区主医院，紧邻火车站，东接网格区与商场。外部有分诊帐篷和临时兵营，内部是按颜色区分楼层的病房与急诊区，近战为主；南边木槿山口有狙击手。',
  },
  {
    slug: 'array', name: 'Cheonwang Peak Array', marker: 'Cheonwang Peak Array', region: '河津中部', side: 'SK',
    threats: [{ name: 'Cheonwang Peak Array', level: 'Medium' }],
    summary: '山顶的 DBN 电视台天线阵，被敌军改成兵营，屋顶有直升机坪和远距离视野。西侧巨石群间有小径通往大松岭。',
  },
  {
    slug: 'reactor', name: 'Haneul Nuclear Reactor', marker: 'Haneul Nuclear Reactor', region: '河津东北部', side: 'SK',
    threats: [{ name: 'Reactor', level: 'High', note: '有辐射' }, { name: 'South Korean Border Zone', level: 'Medium' }],
    summary: '核电站被放射性蒸汽笼罩，进入全程需防护服与防毒面具。可从水路渗透，或走 D 据点通往西南的隧道；2 号反应堆安全壳破损，1 号暂时稳定。',
  },
  {
    slug: 'nurigo', name: 'NuriGO Mall', marker: 'NuriGo Mall', region: '河津市东北部', side: 'SK',
    threats: [{ name: 'NuriGO East', level: 'Medium' }, { name: 'NuriGO West', level: 'High' }],
    summary: '摩天楼北侧的购物区，有警察局、诊所、市政厅和单轨车站。旧火车站旁的中庭（凉亭 + 两个采光井）通往大型地下商场，断电，建议夜视仪。',
  },
  {
    slug: 'grid', name: 'The Grid', marker: 'The Grid', region: '河津市中心', side: 'SK',
    threats: [{ name: 'The Grid', level: 'Critical' }, { name: 'Netshin Tech Complex', level: 'Extreme' }, { name: 'DBN Headquarters', level: 'Critical' }, { name: 'Hanex Bank', level: 'Critical' }, { name: 'Minsok Art School', level: 'Critical' }, { name: 'Construction Zone', level: 'Critical' }],
    summary: '铁丝网钢板墙围起的中央商务区，包含全区最高的 DBN 电视塔、红顶双子楼网新科技园、韩士银行和施工区。先打楼顶垂直交战，再逐街推进，地面撤离路线有限。',
  },
  {
    slug: 'songdo', name: 'Songdo Wharf', marker: 'Songdo Wharf', region: '河津市东部', side: 'SK',
    threats: [{ name: 'Songdo Wharf', level: 'Low' }, { name: 'Oamsik Turtle Island', level: 'Low' }, { name: 'Shoreline Station', level: 'Low' }],
    summary: '北接核电站、南到河津河南岔的海滨区，火车与单轨仍在运行。北侧有全区最高的公寓楼 La Grande Vie，东边有帐篷市场、栈桥灯塔和奥姆西克龟岛。',
  },
  {
    slug: 'wolves', name: 'Wolves Stadium', marker: 'Wolves Stadium', region: '河津市中南部', side: 'SK',
    threats: [{ name: 'Wolves Stadium', level: 'Medium' }, { name: 'Theatre', level: 'Medium' }],
    summary: '已成废墟的棒球场，北面是露天剧场，周边有警察局、银行和步行街。与网格区相邻的北缘最危险。',
  },
  {
    slug: 'river-heights', name: 'Hajin River Heights', marker: 'Hajin River Heights', region: '河津东南部', side: 'SK',
    threats: [{ name: 'Hajin River Heights', level: 'Medium' }, { name: 'South Island', level: 'Medium' }, { name: 'Jinseo Park Towers', level: 'Medium' }],
    summary: '体育场以南的住宅区，地势向南升高。沿河往东北有被改成军事据点的公寓楼 E 据点（Compound Echo），再往南是镇西公园大厦和南岛通信塔。',
  },
];

export const officialMarker = (name: string): OfficialMarker | undefined =>
  OFFICIAL_MAP.markers.find(marker => marker.name === name);
