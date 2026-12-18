import snapshot from './x01-map.json';

export const X01_LAYERS = {
  areas: { label: '区域', color: '#d8e3e5' },
  exits: { label: '撤离电梯与紧急竖井', color: '#78d6a4' },
  rooms: { label: '钥匙门', color: '#f5cd23' },
  services: { label: '打印机与编码站', color: '#8acee7' },
  connections: { label: '楼梯、攀升器与通道', color: '#d1c4f5' },
  safes: { label: '保险箱', color: '#f5cc69' },
  commanders: { label: '指挥官', color: '#f493b1' },
  threats: { label: '威胁与陷阱', color: '#f09689' },
  supplies: { label: '战利品与设施', color: '#a4b6c0' },
  spawns: { label: '出生点', color: '#a4b6c0' },
} as const;

export type X01Layer = keyof typeof X01_LAYERS;
export type X01Floor = 1 | 2;

const LAYER_BY_KIND: Record<string, X01Layer> = {
  'x01-areas': 'areas',
  exfils: 'exits',
  'x01-emergency-exfils': 'exits',
  'key-rooms': 'rooms',
  'x01-printers': 'services',
  'x01-keycard-encoders': 'services',
  'x01-ascenders': 'connections',
  'x01-stairs': 'connections',
  'x01-hidden-passages': 'connections',
  safes: 'safes',
  'x01-wheelson': 'commanders',
  'x01-mine-traps': 'threats',
  'player-spawns': 'spawns',
};

export interface X01Pin {
  id: string;
  floor: X01Floor;
  kind: string;
  name: string;
  x: number;
  y: number;
  grid?: string;
  layer: X01Layer;
  media?: { guide: string; video: string; photo: string };
}

export const X01_PINS: X01Pin[] = snapshot.map(pin => ({
  ...pin,
  floor: pin.floor === 2 ? 2 : 1,
  layer: LAYER_BY_KIND[pin.kind] ?? 'supplies',
}));

export const X01_PLACE_NAMES: Record<string, string> = {
  "Maintenance Room": '维修室',
  "Small Test Chamber": '小型测试室',
  "Audit Room": '审计室',
  "Executive Room": '行政主管室',
  "Deep Vault Room 301": '深层金库 301',
  "Deep Vault 106": '深层金库 106',
  "Deep Vault 406": '深层金库 406',
  "X01 Vault DRC Locker": '金库 DRC 储物柜',
  "Superintendent's Office": '主管办公室',
  "Lt. Chol-Min\u2019s Stash Room": '哲民中尉藏匿室',
  "Archive Closet": '档案柜',
  'Deep Vault': '深层金库',
  'Supply Depot': '补给仓',
  'Pump Station': '泵站',
  'Power Generators': '发电区',
  'T.E.C.H. Lab': '技术实验室',
  'Bio Lab': '生物实验室',
  'Medical Wing': '医疗区',
  'Production Assembly': '生产装配区',
  'Data Center': '数据中心',
  'Cargo Bay': '货运区',
  'Control Room': '控制室',
  'Admin Offices': '行政办公室',
  'Main Warehouse': '主仓库',
  'Motor Pool': '车辆库',
  'Emergency Exfil': '紧急撤离竖井',
  Exit: '撤离电梯',
  '3D Printer': '3D 打印机',
  'Keycard Encoder Station': '钥匙卡编码站',
  Stairs: '楼梯',
  Ascender: '攀升器',
  'Hidden Passage': '隐蔽通道',
};

export const X01_PIN_HINTS: Record<string, string> = {
  'Emergency Exfil': '使用员工紧急撤离钥匙卡开启。',
  Exit: '撤离电梯的可用状态以本局战术地图为准。',
  '3D Printer': '使用背包里的材料进行场内打印。',
  'Keycard Encoder Station': '在此把空白钥匙卡编码为区域门禁卡。',
};
