import type { Confidence, SourceId } from '../sources';
import { gridOf } from './map';

export interface DmzKey {
  id: string;
  /** Key item name as it appears in game (English). */
  name: string;
  room: string;
  /** Major POI slug (see map.ts) when the door sits inside one. */
  poi?: string;
  place: string;
  /** Grid square: from `pos` when known, else as reported for the key card. */
  grid?: string;
  /** Door position on the official 4096px map (DMZ Codex pin). */
  pos?: { x: number; y: number };
  /** Further doors the same key is reported to open. */
  alsoAt?: { x: number; y: number }[];
  obtain?: string;
  contents?: string;
  note?: string;
  confidence: Confidence;
  sources: SourceId[];
}

// Merged from AllThingsHow (2026-10-21), DMZ Codex (2026-10-23), Game Rant's
// all-keys list and Dexerto / DMZ Map key pages (2026-10-24/25). Entries two
// independent sources agree on are "confirmed"; one-source entries stay "reported".
// Contents are only listed where a source observed them — loot rolls vary.
export const KEYS: DmzKey[] = [
  // Story mission rewards (Game Rant and DMZ Codex agree on each pairing).
  { id: 'mirae-electrical', name: 'Mirae Electrical Room', room: '电气室', poi: 'hospital', place: '未来综合医院西北侧地下车库 B2 层', grid: 'F5', obtain: '剧情任务 Critical Extraction 奖励', contents: '电子传感器、加密档案、护甲板、电子元件；工具箱、储物箱', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantMissions'] },
  { id: 'counting-room', name: 'Counting Room Vault', room: '赌场点钞室金库', poi: 'cheongun', place: '天运赌场主楼层收银 / 员工区', grid: 'F4', obtain: '剧情任务 Silent Ledger 奖励；也有碾米厂走道工业储物柜掉落的报告', contents: 'Zip Gun 配方（储藏室柜子）、核计划文件、加密档案、金骷髅', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantMissions'] },
  { id: 'coin-mining-den', name: 'Coin Mining Den', room: '挖矿机房', poi: 'nurigo', place: '努里戈西区，3 号平台 OFFICE 标志旁、红色火警旁的灰门', grid: 'G6', obtain: '剧情任务 Shopping Hacks 奖励', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantMissions'] },
  { id: 'supreme-leader-card', name: 'Supreme Leader Access Card', room: '最高领袖地堡（白色防爆门，刷卡）', poi: 'air-base', place: '长山空军基地第2行政综合楼 02 号楼梯间', grid: 'B6', obtain: '剧情任务 Iron Citadel 奖励', note: '卡面写 B6；另一来源写 B 列 5/6 行之间。入口尚未完全核实。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantMissions'] },
  { id: 'roze-armory', name: "Roze's High-Rise Armory", room: '高楼军械库（青色门）', poi: 'grid', place: '网新科技园正门 → 右侧电梯井 → 阳台 → 楼梯，较新的攻略写在 14 层', grid: 'G6', obtain: '剧情任务 Grid Assault 奖励', confidence: 'confirmed', sources: ['codexKeys', 'gamerantMissions'] },
  { id: 'reactor-drc', name: 'Reactor DRC Locker', room: '反应堆 DRC 储物柜', poi: 'reactor', place: '2 号反应堆西侧水池', grid: 'H4', obtain: '剧情任务 Fallen Ember 奖励', note: '卡面和多个指南都写 H4；门就在 H/I 分界线东侧。早期的 I4 是和化学家的军械库弄混了。', confidence: 'confirmed', sources: ['codexKeys', 'gamerantMissions', 'dexertoKeys', 'dmzmapKeys'] },

  // Lieutenant rooms.
  { id: 'doctor-office', name: "The Doctor's Command Office", room: '医生指挥办公室（木门）', poi: 'hospital', place: '未来综合医院 7 层', grid: 'F5', obtain: '军官「医生」掉落（不保证）', contents: '军官箱里有 Tempered Armor Vest 配方（观察到）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'chemist-armory', name: "The Chemist's Secure Armory", room: '加固地堡', poi: 'reactor', place: '核反应堆北侧船屋对面，有辐射', grid: 'I4', obtain: '军官「化学家」掉落（报告）；也有随机拾取的报告', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys', 'dmzmapKeys'] },
  { id: 'jin-tae-lounge', name: "Jin-Tae's Private Lounge", room: '私人休息室', poi: 'cheongun', place: '天运赌场顶层：先在地下室打开电梯，坐到顶楼套房再往东上楼', grid: 'F4', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'jang-ui-power', name: "Jang-ui's Converted Power Room", room: '改造发电机房', poi: 'nurigo', place: '努里戈商场最底层，机器狗训练场旁', grid: 'H6', obtain: '军官 Jang-ui 在网新科技园掉落（报告）', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'iskra-control', name: "Iskra's Control Room", room: '控制室（楼上）', poi: 'array', place: '天王峰天线阵南楼顶层', obtain: '军官 Iskra 掉落（报告）', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys', 'dmzmapKeys'] },

  // Air base.
  { id: 'air-base-drc', name: 'Air Base DRC Weapons Locker', room: '加固军械库', poi: 'air-base', place: '长山空军基地地堡军械库里，经剧情任务 Iron Citadel 进入', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'commandant-office', name: 'Commandant Office', room: '司令办公室（楼上会议室）', poi: 'air-base', place: '第2行政综合楼二层', grid: 'B5', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'weapons-mod-workshop', name: 'Weapons Mod Workshop', room: '军用维修车库（二楼）', poi: 'air-base', place: '长山空军基地中部，诊所以西', grid: 'B5', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys', 'dmzmapKeys'] },
  { id: 'field-depot', name: 'Field Depot', room: '装备维护室（一楼，浅色门带红色面板）', poi: 'air-base', place: '长山空军基地东北的军需仓库', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'air-base-card-multi', name: 'Air Base Access Card – Multi Use', room: '第2行政综合楼服务器机房', poi: 'air-base', place: '长山空军基地，剧情任务 Iron Citadel 中在目标楼的办公桌上', grid: 'B5', obtain: '剧情任务 Iron Citadel 途中拾取', note: '机房里的终端可以把它升级成一次性的军械库门卡。「多次使用」不代表无限次。', confidence: 'confirmed', sources: ['codexKeys', 'dexertoKeys'] },
  { id: 'air-base-armory-card', name: 'Air Base Armory Access Card – Single Use', room: '地堡军械库（门上写 Requires Air Base Armory Access Card）', poi: 'air-base', place: '长山空军基地地堡', grid: 'B5', obtain: '剧情任务 Iron Citadel：在第2行政综合楼服务器机房的终端升级门卡得到', note: '只能用一次。', confidence: 'confirmed', sources: ['dmzmapKeys', 'dexertoKeys'] },

  // Prison.
  { id: 'citadel-south', name: 'The Citadel South Wing', room: '南翼外锁', poi: 'prison', place: '第14号政治监狱城塞；内部牢房密码锁另算', confidence: 'reported', sources: ['codexKeys'] },
  { id: 'prison-encampment', name: 'Prison Encampment Storage', room: '营地储藏室', poi: 'prison', place: '监狱营地东南侧', grid: 'C3', confidence: 'reported', sources: ['codexKeys'] },

  // Deadtown.
  { id: 'haksan-armory', name: 'Haksan School Armory', room: '学校军械库（红色木门，从楼上走道进）', poi: 'deadtown', place: '鬼村再教育中心东北的学校', grid: 'B7', contents: '武器、中型背包、除颤器、3D 打印材料', note: '一来源写 B/C 列、6/7 行之间。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 're-ed-annex', name: 'Re-Education Center Annex', room: '一楼附楼', poi: 'deadtown', place: '再教育中心', contents: '武器柜里见过 2-Plate Ballistic Gel Vest 配方，报告过传说级 Oden（随机）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'propaganda-store', name: 'Underground Propaganda Store Room', room: '地下宣传品仓库', poi: 'deadtown', place: '再教育中心地下牢房区', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },

  // Imjin.
  { id: 'rice-mill-bunker', name: 'Rice Mill Bunker', room: '碾米厂地堡', poi: 'imjin', place: '临津农场碾米厂', note: '只有 AllThingsHow 收录，其他钥匙清单都没有，可能是旧版本或误记。', confidence: 'reported', sources: ['athKeys'] },
  { id: 'mill-foreman', name: 'Imjin Mill Foreman\'s Office', room: '工头办公室（一楼）', poi: 'imjin', place: '碾米厂', obtain: '有人在击杀的玩家身上捡到（来源不明）', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'mill-explosives-lab', name: 'Mill Explosives Lab', room: '爆炸物实验室', poi: 'imjin', place: '碾米厂控制室桌上（Comms Station Six）见过钥匙', note: '门的位置未核实。', confidence: 'reported', sources: ['codexKeys'] },
  { id: 'hoesik-supply', name: 'Hoesik Supply Room', room: '补给室', poi: 'imjin', place: '碾米厂南楼楼上的军需储藏室', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },

  // Cheongun.
  { id: 'vault-armory', name: 'Vault Armory', room: '金库军械库', poi: 'cheongun', place: '天运赌场地下停车场', grid: 'F4', obtain: '有在松岛码头行李袋里捡到的报告', contents: '武器柜里有 PPSh-41 武器手册；军用包里有核计划文件', note: '停车场的金库闸门不用钥匙，靠安保系统打开。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'mechanic-shack', name: "Mechanic's Shack", room: '修车棚（白色单门）', poi: 'cheongun', place: '清云村诊所以南', grid: 'F5', obtain: '有在行驶中的客运列车绿色军用柜里找到的报告', contents: 'KG-7 Vulcan、电源调节器、储物箱、步枪箱、护甲箱', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },

  // City.
  { id: 'netshin-it', name: 'Netshin IT Room', room: '服务器机房（高层）', poi: 'grid', place: '网新科技园', grid: 'G6', obtain: '公寓楼储物柜（报告），无固定刷新点', note: 'Game Rant 写在 14 层东侧（与 Roze 军械库同一层的说法，未核实）。', confidence: 'reported', sources: ['codexKeys'] },
  { id: 'executive-auction', name: 'Executive Arms Auction', room: '军火拍卖厅', poi: 'grid', place: 'DBN 总部顶层', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'hanex-guard', name: 'Hanex Guard Station', room: '警卫室（楼上）', poi: 'grid', place: '韩士银行金库附近', grid: 'G6', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'lucera-703', name: 'Lucera Suite 703 Bedroom', room: '703 套房卧室', poi: 'grid', place: '卢塞拉酒店屋顶下方的最高公寓层', grid: 'H6', note: 'Game Rant 写在 12 层；门正好在 6/7 行分界线上，有的来源写 H7。', confidence: 'reported', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'construction-gas-electrical', name: 'Gas Station Electrical Room', room: '加油站电气室（告示板旁灰门）', poi: 'grid', place: '施工区加油站', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'shopping-drc', name: 'Shopping DRC Locker', room: '核心门侧室', poi: 'nurigo', place: 'Shopping Hacks 实验室旁，需要 8 个核心开门', note: '与 4 核心的门是两道不同的门。', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'shop-records', name: 'Shop Records Room', room: '走廊磨砂玻璃门房间', poi: 'wolves', place: '狼队体育场 Goh24 商店（Game Rant：体育场诊所以南的超市楼上）', grid: 'F7', obtain: '见过一次在 C 据点军用包里', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'police-depository', name: 'Police Weapon Depository', room: '附属军械库', poi: 'wolves', place: '狼队体育场警察局附近', grid: 'G7', note: 'DMZ Codex 写在警察局以北；Game Rant 写在警察局以东、绿门的白色车库。和通用的 Police Station Key 不是同一把。', confidence: 'conflict', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'militia-depot', name: 'Militia Arms Depot', room: '下层军械库', poi: 'river-heights', place: '河津河高地江边 B 公寓（E 据点）', grid: 'G7', obtain: '城塞东翼的行李袋里见过（不是每个都有）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'gangbyeon-b', name: 'Gangbyeon Apartment B', room: '整栋楼入口', poi: 'river-heights', place: 'E 据点，河津河高地', grid: 'G7', obtain: 'E 据点第一栋楼里见过（不保证）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'old-barber', name: 'Old Barber Shop', room: '电话与告示板旁的浅色门', poi: 'songdo', place: '松岛码头南侧', grid: 'I7', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },

  // Reactor.
  { id: 'reactor-control', name: 'Reactor 02 Control Room', room: '控制室', poi: 'reactor', place: '2 号反应堆楼', confidence: 'reported', sources: ['codexKeys'] },
  { id: 'hazard-storehouse', name: 'Hazard Storehouse', room: '白色 STORAGE 棚，浅蓝门', poi: 'reactor', place: '冷却塔以南', grid: 'I5', obtain: '有人在清云郊区加油站撤离点从玩家身上拿到', note: '早期报告写 I7，录到的卡面是 I5。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },

  // Elsewhere.
  { id: 'rail-depot', name: 'Rail Depot Storage', room: '地下室（右侧楼梯）', place: '最西边的火车站场', grid: 'E5', contents: '储物柜、补给箱、步枪箱、行李（观察到）', note: 'Game Rant 写在清云村加油站与消防站之间那栋楼的地下室，和 DMZ Codex 不一致。拾取地点未知。', confidence: 'conflict', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'police-armory-pyonghwa', name: 'Police Station Armory', room: '警察局地下军械库', place: '平和村警察局地下；革命大坝也有一处', contents: '基础武器柜、军用包', note: '用哪把钥匙开尚未确认。', confidence: 'reported', sources: ['athKeys', 'codexKeys'] },
  { id: 'gun-store-locker', name: 'Gun Store Weapons Locker Key', room: '枪店地下储物柜', place: '清云村西部与松岛码头北部的枪店', obtain: '爆炸物装备包（L16）或陷阱装备包（L42）', note: '一把钥匙开一个柜子。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'black-market-locker', name: 'Black Market Weapons Locker Key', room: '商店储藏室柜子（柜台后绿色双门）', place: '翰林村', obtain: '侦察装备包（L46）', note: '两处柜子：翰林村东部黑市地下室、鬼村南部（B7）。', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'police-station-key', name: 'Police Station Key', room: '对应警局的门', place: '未确认', obtain: '侦察装备包（L19）；也能随机搜到', note: 'Game Rant 说 5 个警察局通用，DMZ Codex 和 DMZ Map 写对应哪个警局未确认。', confidence: 'unknown', sources: ['codexKeys'] },
  { id: 'haejeok-radio', name: 'Haejeok Radio Station', room: '发射楼里带读卡器的棕色木门（挂相框的走廊尽头）', place: '临津农场最北的中继站，红色天线下的白色发射楼一楼', grid: 'D6', obtain: '随机拾取', confidence: 'confirmed', sources: ['dexertoKeys', 'gamerantKeys'] },
  { id: 'hanwoori-records', name: 'Hanwoori Art Records Room', room: '艺术档案室（一楼东侧左手边的后门）', place: '网格区韩宇里设计园', grid: 'G7', obtain: '随机拾取', confidence: 'confirmed', sources: ['dexertoKeys', 'gamerantKeys'] },
  { id: 'kang-incinerator', name: "Kang's Arms Incinerator", room: '焚化间', poi: 'prison', place: '第14号政治监狱中部', note: '只有 Game Rant 列出，暂无更多细节。', confidence: 'reported', sources: ['gamerantKeys'] },
  { id: 'bank-vault', name: 'Bank Branch Vault Access', room: '银行分行金库', place: '韩国侧各银行分行', confidence: 'reported', sources: ['codexKeys'] },
];

// Exact door positions from DMZ Codex's map, which shares the official map's
// coordinates. Where a position is known its square is recomputed with the
// in-game grid (map.ts), replacing hand-reported squares that used other grids.
type Pos = { x: number; y: number };
const KEY_POSITIONS: Record<string, Pos | Pos[]> = {
  'counting-room': { x: 2233, y: 1922 },
  'coin-mining-den': { x: 2506, y: 2380 },
  'roze-armory': { x: 2495, y: 2511 },
  'reactor-drc': { x: 2869, y: 1857 },
  'doctor-office': { x: 2237, y: 2211 },
  'jin-tae-lounge': { x: 2191, y: 1909 },
  'iskra-control': { x: 2064, y: 2605 },
  'commandant-office': { x: 1056, y: 2328 },
  'field-depot': { x: 1117, y: 2227 },
  'prison-encampment': { x: 1382, y: 1707 },
  'haksan-armory': { x: 1209, y: 2633 },
  're-ed-annex': { x: 1138, y: 2708 },
  'propaganda-store': { x: 1143, y: 2681 },
  'rice-mill-bunker': { x: 1684, y: 2944 },
  'mill-foreman': { x: 1696, y: 2948 },
  'hoesik-supply': { x: 1717, y: 3046 },
  'vault-armory': { x: 2181, y: 1922 },
  'mechanic-shack': { x: 2078, y: 2110 },
  'netshin-it': { x: 2460, y: 2485 },
  'executive-auction': { x: 2547, y: 2488 },
  'hanex-guard': { x: 2589, y: 2527 },
  'lucera-703': { x: 2610, y: 2597 },
  'construction-gas-electrical': { x: 2710, y: 2717 },
  'shopping-drc': { x: 2663, y: 2379 },
  'gun-store-locker': [{ x: 2906, y: 2546 }, { x: 2028, y: 1897 }],
  'black-market-locker': [{ x: 1464, y: 1403 }, { x: 1109, y: 2779 }],
  'shop-records': { x: 2261, y: 2824 },
  'police-depository': { x: 2437, y: 2772 },
  'militia-depot': { x: 2568, y: 2864 },
  'gangbyeon-b': { x: 2553, y: 2862 },
  'old-barber': { x: 2910, y: 2795 },
};
// Doors a few pixels over a grid line, where the key card and every guide
// agree on the neighbouring square: keep the card's square.
const CARD_GRID = new Set(['reactor-drc']);
for (const key of KEYS) {
  const found = KEY_POSITIONS[key.id];
  if (!found) continue;
  const [pos, ...rest] = Array.isArray(found) ? found : [found];
  key.pos = pos;
  if (!CARD_GRID.has(key.id)) key.grid = gridOf(pos!.x, pos!.y);
  if (rest.length) key.alsoAt = rest;
}
