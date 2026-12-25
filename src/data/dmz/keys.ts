import type { Confidence, SourceId } from '../sources';
import { gridOf } from './map';
import refreshedKeys from './hajin-keys-update.json';

export type KeyRarity = 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Ultra';

export const KEY_RARITY_LABELS: Record<KeyRarity, string> = {
  Uncommon: '罕见',
  Rare: '稀有',
  Epic: '史诗',
  Legendary: '传说',
  Ultra: '终极',
};

export interface KeyPickupSpot {
  /** Short step or pickup location heading. */
  title: string;
  /** Short badge describing the pickup or puzzle step. */
  tag: string;
  /** Grid square where this pickup or step sits. */
  grid?: string;
  /** Optional target key ID for jumping to the pin on the Hajin map. */
  keyId?: string;
  /** Optional target map marker ID for jumping to a building/landmark on the Hajin map. */
  markerId?: number;
  /** Exact floor, room, counter, or desk instructions. */
  detail: string;
  /** Verified in-game screenshot path under /img/keys/. */
  photo: string;
}

export interface KeyRelation {
  /** Target key ID in KEYS when the linked/prerequisite spot is another key door on the map. */
  id?: string;
  /** Optional map marker ID (e.g. -8 Minsok Art School) when the pickup spot is a landmark without a dedicated key pin. */
  markerId?: number;
  /** Display title override when `id` is omitted. */
  title?: string;
  /** Grid square override when `id` is omitted. */
  grid?: string;
  /** Photo path override (otherwise inherits target key's photo). */
  photo?: string;
  /** Short badge describing the relationship. */
  tag: string;
  /** Concise explanation of how the key or clue links to this room. */
  note: string;
}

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
  /** Reference position in the official 4096px coordinate space. */
  pos?: Pos;
  /** Further doors the same key is reported to open. */
  alsoAt?: Pos[];
  cardGrid?: string;
  alternateGrid?: string;
  media?: { general?: boolean; caption?: string; photo?: string; video?: string; guide?: string };
  catalog?: string;
  obtain?: string;
  contents?: string;
  note?: string;
  rarity?: KeyRarity;
  verified?: boolean;
  related?: KeyRelation[];
  pickups?: KeyPickupSpot[];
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
  { id: 'counting-room', name: 'Counting Room Vault', room: '赌场点钞室金库', poi: 'cheongun', place: '由天运赌场南侧正门进入，经收银窗口旁的员工通道到带键盘的木门。', grid: 'F4', obtain: '剧情任务 Silent Ledger 奖励；也有碾米厂走道工业储物柜掉落的报告', contents: 'Zip Gun 配方（储藏室柜子）、核计划文件、加密档案、金骷髅', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantMissions'] },
  { id: 'coin-mining-den', name: 'Coin Mining Den', room: '挖矿机房', poi: 'nurigo', place: '努里戈西区 3 号站台。沿标有 OFFICE 的楼梯到平台，门在红色火警旁。', grid: 'G6', obtain: '剧情任务 Shopping Hacks 奖励', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantMissions'] },
  { id: 'supreme-leader-card', name: 'Supreme Leader Access Card', room: '最高领袖地堡（白色防爆门，刷卡）', poi: 'air-base', place: '长山空军基地第2行政综合楼 02 号楼梯间下方的地堡底层', grid: 'B6', obtain: '剧情任务 Iron Citadel 奖励；军官贝尔（Bale）亦有概率掉落（非必掉）', note: '卡面写 B6；另一来源写 B 列 5/6 行之间。入口尚未完全核实。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantMissions'] },
  { id: 'roze-armory', name: "Roze's High-Rise Armory", room: '高楼军械库（青色门）', poi: 'grid', place: '网新科技园上层办公室。入口可从电梯井、阳台与楼梯抵达，按门牌核对。', grid: 'G6', obtain: '剧情任务 Grid Assault 奖励；军官 Roze 掉落；也可用破门炸药强开', confidence: 'confirmed', sources: ['codexKeys', 'gamerantMissions'] },
  { id: 'reactor-drc', name: 'Reactor DRC Locker', room: '反应堆 DRC 储物柜', poi: 'reactor', place: '2 号反应堆西侧水池', grid: 'H4', obtain: '剧情任务 Fallen Ember 奖励', note: '卡面和多个指南都写 H4；门就在 H/I 分界线东侧。早期的 I4 是和化学家的军械库弄混了。', confidence: 'confirmed', sources: ['codexKeys', 'gamerantMissions', 'dexertoKeys', 'dmzmapKeys'] },

  // Lieutenant rooms.
  { id: 'doctor-office', name: "The Doctor's Command Office", room: '医生指挥办公室（木门）', poi: 'hospital', place: '未来综合医院 7 层', grid: 'F5', obtain: '军官「医生」掉落（不保证）', contents: '军官箱里有 Tempered Armor Vest 配方（观察到）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'chemist-armory', name: "The Chemist's Secure Armory", room: '加固地堡', poi: 'reactor', place: '反应堆北侧道路、船屋旁地堡的右门，周围有辐射。', grid: 'I4', obtain: '军官「化学家」掉落（报告）；也有随机拾取的报告', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys', 'dmzmapKeys'] },
  { id: 'jin-tae-lounge', name: "Jin-Tae's Private Lounge", room: '私人休息室', poi: 'cheongun', place: '天运赌场顶层：先在地下室打开电梯，坐到顶楼套房再往东上楼', grid: 'F4', obtain: '军官「金泰（Jin-Tae）」在天运赌场掉落', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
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
  { id: 'propaganda-store', name: 'Underground Propaganda Store Room', room: '地下宣传品仓库', poi: 'deadtown', place: '再教育中心地下牢房区', obtain: '再教育中心周边容器刷新（高概率本地掉落）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },

  // Imjin.
  { id: 'rice-mill-bunker', name: 'Rice Mill Bunker', room: '碾米厂地堡', poi: 'imjin', place: '临津农场碾米厂谷仓底层绿色地堡门', obtain: '2026 年 12 月初加入掉落池（全图随机，已在 X01 医疗翼遗体搜出）；也可用破门炸药强开', confidence: 'confirmed', sources: ['athKeys', 'codcentralKeys'] },
  { id: 'mill-foreman', name: 'Imjin Mill Foreman\'s Office', room: '工头办公室（一楼）', poi: 'imjin', place: '碾米厂', obtain: '有人在击杀的玩家身上捡到（来源不明）', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'mill-explosives-lab', name: 'Mill Explosives Lab', room: '爆炸物实验室', poi: 'imjin', place: '碾米厂控制室桌上（Comms Station Six）见过钥匙', confidence: 'reported', sources: ['codexKeys'] },
  { id: 'hoesik-supply', name: 'Hoesik Supply Room', room: '补给室', poi: 'imjin', place: '碾米厂南楼楼上的军需储藏室', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },

  // Cheongun.
  { id: 'vault-armory', name: 'Vault Armory', room: '金库军械库', poi: 'cheongun', place: '天运赌场地下停车场', grid: 'F4', obtain: '有在松岛码头行李袋里捡到的报告', contents: '武器柜里有 PPSh-41 武器手册；军用包里有核计划文件', note: '停车场的金库闸门不用钥匙，靠安保系统打开。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'mechanic-shack', name: "Mechanic's Shack", room: '修车棚（白色单门）', poi: 'cheongun', place: '清云村诊所以南', grid: 'F5', obtain: '有在行驶中的客运列车绿色军用柜里找到的报告', contents: 'KG-7 Vulcan、电源调节器、储物箱、步枪箱、护甲箱', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },

  // City.
  { id: 'netshin-it', name: 'Netshin IT Room', room: '服务器机房（高层）', poi: 'grid', place: '网新科技园', grid: 'G6', obtain: '公寓楼储物柜（报告），无固定刷新点', note: 'Game Rant 写在 14 层东侧（与 Roze 军械库同一层的说法，未核实）。', confidence: 'reported', sources: ['codexKeys'] },
  { id: 'executive-auction', name: 'Executive Arms Auction', room: '军火拍卖厅', poi: 'grid', place: 'DBN 总部顶层', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'hanex-guard', name: 'Hanex Guard Station', room: '警卫室（楼上）', poi: 'grid', place: '韩士银行 17 层金库旁（电梯或楼梯上顶层后，金库右侧的警卫室门）', grid: 'G6', obtain: '随机拾取（实体钥匙直接开警卫室，内有保险箱）', note: '同层韩士银行双金库的 6 位随机密码需分头获取：左侧密码在韩宇里设计园顶层（钥匙常刷在民俗艺术学校附近），右侧密码在网新科技园 14 层安保办公室（钥匙常刷在卢塞拉酒店高层）。', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'lucera-703', name: 'Lucera Suite 703 Bedroom', room: '703 套房卧室', poi: 'grid', place: '卢塞拉酒店屋顶下方的最高公寓层', grid: 'H6', note: 'Game Rant 写在 12 层；门正好在 6/7 行分界线上，有的来源写 H7。', confidence: 'reported', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'construction-gas-electrical', name: 'Gas Station Electrical Room', room: '加油站电气室（告示板旁灰门）', poi: 'grid', place: '施工区加油站', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'shopping-drc', name: 'Shopping DRC Locker', room: '核心门侧室', poi: 'nurigo', place: 'Shopping Hacks 实验室旁，需要 8 个核心开门', note: '与 4 核心的门是两道不同的门。', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'shop-records', name: 'Shop Records Room', room: '走廊磨砂玻璃门房间', poi: 'wolves', place: '狼队体育场 Goh24 商店（Game Rant：体育场诊所以南的超市楼上）', grid: 'F7', obtain: '见过一次在 C 据点军用包里', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'police-depository', name: 'Police Weapon Depository', room: '附属军械库', poi: 'wolves', place: '狼队体育场警察局附近', grid: 'G7', note: 'DMZ Codex 写在警察局以北；Game Rant 写在警察局以东、绿门的白色车库。和通用的 Police Station Key 不是同一把。', confidence: 'conflict', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'militia-depot', name: 'Militia Arms Depot', room: '下层军械库', poi: 'river-heights', place: '河津河高地江边 B 公寓（E 据点）', grid: 'G7', obtain: '城塞东翼的行李袋里见过（不是每个都有）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'gangbyeon-b', name: 'Gangbyeon Apartment B', room: '整栋楼入口', poi: 'river-heights', place: 'E 据点，河津河高地', grid: 'G7', obtain: 'E 据点周边公寓松散刷新（曾见于 B 栋西南侧公寓书架）', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },
  { id: 'old-barber', name: 'Old Barber Shop', room: '电话与告示板旁的浅色门', poi: 'songdo', place: '松岛码头南侧', grid: 'I7', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },

  // Reactor.
  { id: 'reactor-control', name: 'Reactor 02 Control Room', room: '控制室', poi: 'reactor', place: '2 号反应堆楼', confidence: 'reported', sources: ['codexKeys'] },
  { id: 'hazard-storehouse', name: 'Hazard Storehouse', room: '白色 STORAGE 棚，浅蓝门', poi: 'reactor', place: '冷却塔以南', grid: 'I5', obtain: '有人在清云郊区加油站撤离点从玩家身上拿到', note: '早期报告写 I7，录到的卡面是 I5。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys'] },

  // Elsewhere.
  { id: 'rail-depot', name: 'Rail Depot Storage', room: '地下室（右侧楼梯）', place: '清云村消防站旁的火车站地下室', grid: 'E5', contents: '储物柜、补给箱、步枪箱、行李（观察到）', confidence: 'conflict', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'police-armory-pyonghwa', name: 'Police Station Armory', room: '警察局地下军械库', place: '平和村、革命大坝、清云村和努里戈北侧警局地下。狼队体育场附近的第五处待核实。', obtain: '警局内固定概率刷新（平和村接待处后桌、革命大坝二楼圆桌、努里戈二楼木柜旁地板）', contents: '基础武器柜、军用包', note: '从警局正门进入，沿楼梯下到地下军械库。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'codcentralKeys'] },
  { id: 'gun-store-locker', name: 'Gun Store Weapons Locker Key', room: '枪店地下储物柜', place: '清云村西部与松岛码头北部的枪店', obtain: '爆炸物装备包（L16）或陷阱装备包（L42）', note: '一把钥匙开一个柜子。', confidence: 'confirmed', sources: ['athKeys', 'codexKeys', 'gamerantKeys'] },
  { id: 'black-market-locker', name: 'Black Market Weapons Locker Key', room: '商店储藏室柜子（柜台后绿色双门）', place: '翰林村', obtain: '侦察装备包（L46）', note: '两处柜子：翰林村东部黑市地下室、鬼村南部（B7）。', confidence: 'confirmed', sources: ['codexKeys', 'gamerantKeys'] },
  { id: 'police-station-key', name: 'Police Station Key', room: '对应警局的门', place: '未确认', obtain: '侦察装备包（L19）；也能随机搜到', note: 'Game Rant 说 5 个警察局通用，DMZ Codex 和 DMZ Map 写对应哪个警局未确认。', confidence: 'unknown', sources: ['codexKeys'] },
  { id: 'haejeok-radio', name: 'Haejeok Radio Station', room: '发射楼里带读卡器的棕色木门（挂相框的走廊尽头）', place: '临津农场最北的中继站，红色天线下的白色发射楼一楼', grid: 'D6', obtain: '随机拾取', confidence: 'confirmed', sources: ['dexertoKeys', 'gamerantKeys'] },
  { id: 'hanwoori-records', name: 'Hanwoori Art Records Room', room: '艺术档案室（一楼东侧左手边的后门）', place: '网格区韩宇里设计园', grid: 'G7', obtain: '随机拾取', confidence: 'confirmed', sources: ['dexertoKeys', 'gamerantKeys'] },
  { id: 'kang-incinerator', name: "Kang's Arms Incinerator", room: '焚化间', poi: 'prison', place: '第14号政治监狱中部', obtain: '军官「典狱长（Kang）」在第 14 号政治监狱掉落', note: '城塞内，留意焚化间门牌。', confidence: 'confirmed', sources: ['gamerantKeys', 'codcentralKeys'] },
  { id: 'bank-vault', name: 'Bank Branch Vault Access', room: '银行分行金库', place: '韩国侧 5 座韩士银行分行（清云、狼队体育场南/北、松岛、网格区北侧市中心）', obtain: '分行室内搜寻金库门禁卡；地下车库找汽车电池接入电箱通电，并在大厅/房间找 3 位密码纸条（第 4 位 0–9 尝试）', confidence: 'confirmed', sources: ['codexKeys', 'codcentralKeys'] },
];

// Exact door positions from DMZ Codex's map, which shares the official map's
// coordinates. Where a position is known its square is recomputed with the
// in-game grid (map.ts), replacing hand-reported squares that used other grids.
type Pos = { general?: boolean; reference?: string; route?: string; caption?: string; x: number; y: number; approx?: boolean; central?: boolean; video?: string; photo?: string };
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
  'rice-mill-bunker': { x: 1684, y: 2944, approx: true },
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
// Entries cross-checked against the December door catalog. The IDs and the
// order of existing doors are kept for saved statuses and user corrections.
const DECEMBER_KEYS: Record<string, Pick<DmzKey, 'room' | 'place' | 'poi' | 'obtain'>> = {
  'traindepot-storageroom': { room: '火车站地下储藏室', place: '清云村消防站附近的火车站', poi: 'cheongun', obtain: '全图容器随机掉落（与 Rail Depot Storage 为同一处）' },
  'the-citadel-main-control-room': { room: '城塞主控制室', place: '城塞东翼，完成四台机器犬核心终端流程后进入', poi: 'prison', obtain: '固定点拾取：城塞东翼终端放 4 枚机器犬核心开门后，在室内架子上拿取' },
  'south-block-armory': { room: '南区军械库', place: '城塞南区，钥匙曾在主控制室柜台出现', poi: 'prison', obtain: '固定点拾取：城塞主控制室电脑后方柜台' },
  'the-citadel-secondary-control-room': { room: '城塞副控制室', place: '城塞南翼的副控制室与安保站', poi: 'prison', obtain: '固定点拾取：城塞南翼架子上拾取' },
  'utility-maintenance-storage': { room: '公用设施维修储藏室', place: '1 号反应堆附近的变压器下方', poi: 'reactor', obtain: '全图容器随机掉落（外套、储物柜、行李袋等，暂无固定刷新点）' },
  'goranis-scout-overlook': { room: '獐子侦察高台', place: '由临津农场碾米厂楼顶前往', poi: 'imjin', obtain: '军官「獐子（Gorani）」掉落（曾见于木槿山口击杀背包）' },
  'the-citadel-east-wing': { room: '城塞东翼门', place: '第14号政治监狱城塞东翼', poi: 'prison', obtain: '全图容器随机掉落；东翼尽头办公室也可由楼梯旁终端放 4 枚完整机器犬核心开启' },
  'hospital-chemical-lab-key': { room: '医院化学实验室', place: '未来综合医院地下停尸间，室内储物柜另需钥匙', poi: 'hospital', obtain: '固定点拾取：未来综合医院 7 层办公桌或同屋靠通风口黑色架子' },
  'hospital-chemical-lockers': { room: '医院化学锁柜（3 个黄色锁柜）', place: '未来综合医院地下停尸间化学实验室内（需先开化学实验室门）', poi: 'hospital', obtain: '院内刷新：地下停尸间不锈钢桌下层、实验台试管架旁' },
  'netshin-security-office': { room: '网新安保办公室', place: '网新科技园 14 层绿色安保办公室门，室内纸条记录韩士银行右侧 6 位金库密码', poi: 'grid', obtain: '常见于卢塞拉酒店高层套房（702 / 703 客房，非 100% 固定）；也可全图容器随机掉落' },
  'downtown-branch-lobby-main': { room: '市中心银行分行主大厅', place: '网新科技园北边的韩士银行分行玻璃门', poi: 'grid', obtain: '全图容器随机掉落（实测建筑后门常处于开启状态）' },
  'fire-station-storage-key': { room: '消防站储藏室', place: '清云、努里戈和临津消防站。清云及努里戈有实际开门记录。', poi: 'cheongun', obtain: '全图容器随机掉落（同一把钥匙通用三处消防站储藏室）' },
  'the-grid-side-access': { room: '科技园侧门', place: '网新科技园外围较低位置的侧门', poi: 'grid', obtain: '全图容器随机掉落（曾见于革命大坝军用储物柜）' },
  'gangbyeon-a': { room: '江边公寓 A 栋入口', place: '河津河高地江边公寓 A 栋（E 据点 B 栋西侧紧邻楼栋）', poi: 'river-heights', obtain: '社区视频已确认门位与开锁提示；钥匙来源暂按全图容器随机掉落记录' },
  'hotel-lucera-lobby': { room: '卢塞拉酒店大厅玻璃门', place: '网格区东南侧卢塞拉酒店临街大厅玻璃门入口', poi: 'grid', obtain: '社区视频已确认门位与开锁提示；钥匙来源暂按全图容器随机掉落记录' },
  'design-center-director': { room: '设计中心主管办公室（左侧金库密码房）', place: '网格区韩宇利设计中心乘电梯顶层，室内桌面纸条给出韩士银行 17 层左侧 6 位金库密码', poi: 'grid', obtain: '高概率刷新：民俗艺术学校顶层与次顶层共 6 个房卡点位（也可在容器随机掉落）' },
  'hajin-art-center': { room: '河津艺术中心（内庭双开玻璃门）', place: '网格区韩宇利设计中心一楼内庭楼梯旁双开玻璃门（B 站 P34 实测门位）', poi: 'grid', obtain: '全图容器随机掉落（外套、储物柜、行李袋等，暂无固定刷新点）' },
};

const updates = new Map(refreshedKeys.map(row => [row.id, row]));
for (const [id, details] of Object.entries(DECEMBER_KEYS)) {
  const latest = updates.get(id);
  if (!latest) continue;
  KEYS.push({ id, name: latest.name, ...details, confidence: latest.guide && latest.codex ? 'confirmed' : 'reported', sources: [] });
}

export const HAJIN_KEYS_CHECKED = '2026-12-21';

// Cross-linked key pickup spots, prerequisite doors, and multi-room vault chains.
const KEY_RELATIONS: Record<string, KeyRelation[]> = {
  'hanex-guard': [
    { id: 'netshin-security-office', tag: '右侧金库密码', note: '韩士银行 17 层右侧 6 位随机密码位于网新科技园 14 层安保办公室内。' },
    { id: 'lucera-703', tag: '右侧前置钥匙', note: '网新安保办公室钥匙常见于卢塞拉酒店高层房间（702 / 703 客房，无需先开 703 卧室）。' },
    { id: 'design-center-director', tag: '左侧金库密码', note: '左侧 6 位随机密码位于韩宇里设计园乘电梯顶层的「设计中心主任办公室」（与一楼艺术档案室为两把不同钥匙）。' },
    { markerId: -8, title: '民俗艺术学校', grid: 'G7', photo: '/img/official/DMZ_Hajin_POI_The_Grid.sm.webp', tag: '左侧前置钥匙', note: '设计中心主任办公室钥匙常在民俗艺术学校屋顶及下一层刷新（非 100% 固定）。' },
    { id: 'downtown-branch-lobby-main', tag: '市中心分行', note: '网新科技园北侧的韩士银行分行主大厅玻璃门入口。' },
    { id: 'bank-vault', tag: '分行金库', note: '清云、狼队体育场与松岛分行金库：装汽车电池通电 + 门禁卡 + 3 位纸条密码。' },
  ],
  'design-center-director': [
    { markerId: -8, title: '民俗艺术学校', grid: 'G7', photo: '/img/official/DMZ_Hajin_POI_The_Grid.sm.webp', tag: '钥匙刷新点', note: '设计中心主任办公室钥匙常在民俗艺术学校屋顶及下一层刷新（非 100% 固定）。' },
    { id: 'hanex-guard', tag: '对应金库', note: '室内桌面纸条给出韩士银行 17 层左侧 6 位金库密码。' },
    { id: 'hanwoori-records', tag: '同栋另一扇门', note: '韩宇里艺术档案室位于同一栋设计园一楼东侧，需另一把钥匙，与金库密码无关。' },
  ],
  'netshin-security-office': [
    { id: 'lucera-703', tag: '钥匙刷新点', note: '本门钥匙常见于卢塞拉酒店高层套房区域（703 附近）拾取。' },
    { id: 'hanex-guard', tag: '对应金库', note: '室内纸条给出韩士银行 17 层右侧 6 位金库密码，可与警卫室一并清理。' },
  ],
  'lucera-703': [
    { id: 'netshin-security-office', tag: '后续钥匙房', note: '卢塞拉酒店高层常刷网新安保办公室钥匙，用于获取韩士银行右侧金库密码。' },
    { id: 'hanex-guard', tag: '终局金库', note: '拿到网新安保办公室密码后，前往韩士银行 17 层开启右侧金库。' },
  ],
  'hanwoori-records': [
    { id: 'design-center-director', tag: '同栋不同门', note: '韩宇利设计中心顶层另有一间「设计中心主管办公室」（韩士银行左侧金库密码房），与本室一楼东侧艺术档案室无关，两把钥匙不可混用。' },
    { id: 'hajin-art-center', tag: '同栋内庭门', note: '同栋韩宇利设计中心一楼内庭楼梯旁还有一扇「河津艺术中心」双开玻璃门。' },
  ],
  'hajin-art-center': [
    { id: 'hanwoori-records', tag: '同栋东侧门', note: '同在韩宇利设计中心一楼东侧，需用「韩宇利艺术档案室钥匙」开启。' },
    { id: 'design-center-director', tag: '同栋顶层房', note: '乘电梯上韩宇利设计中心顶层为「设计中心主管办公室」（韩士银行左侧金库密码房）。' },
  ],
  'downtown-branch-lobby-main': [
    { id: 'hanex-guard', tag: '总行金库', note: '韩士银行主楼 17 层双金库与警卫室位置。' },
    { id: 'bank-vault', tag: '分行金库', note: '各银行分行通用金库解锁流程：汽车电池通电 + 分行门禁卡 + 大厅 3 位密码纸条。' },
  ],
  'bank-vault': [
    { id: 'downtown-branch-lobby-main', tag: '市中心分行', note: '网格区网新科技园北侧的市中心韩士银行分行大厅入口。' },
    { id: 'hanex-guard', tag: '主楼双金库', note: '网格区韩士银行主楼 17 层警卫室与双 6 位密码金库链。' },
  ],
  'the-citadel-east-wing': [
    { id: 'the-citadel-main-control-room', tag: '室内出钥匙', note: '楼梯旁终端放入 4 枚完整机器犬核心开门后，架子上可拾取城塞主控制室钥匙。' },
    { id: 'south-block-armory', tag: '后续军械库', note: '进入主控制室后可在电脑旁继续拾取南区军械库钥匙。' },
  ],
  'the-citadel-main-control-room': [
    { id: 'the-citadel-east-wing', tag: '钥匙拾取点', note: '主控室钥匙刷新在城塞东翼办公室架子上，需先在楼梯旁终端放入 4 枚机器犬核心。' },
    { id: 'south-block-armory', tag: '室内出钥匙', note: '主控室电脑旁柜台上刷新南区军械库钥匙。' },
    { id: 'the-citadel-secondary-control-room', tag: '同楼二层', note: '主控室正上方二层为城塞副控制室。' },
  ],
  'south-block-armory': [
    { id: 'the-citadel-main-control-room', tag: '钥匙拾取点', note: '南区军械库钥匙刷新在城塞主控制室电脑旁柜台上。' },
    { id: 'citadel-south', tag: '相邻南翼', note: '位于城塞南门以北，可与南翼牢房密码门一并搜刮。' },
  ],
  'citadel-south': [
    { id: 'south-block-armory', tag: '相邻军械库', note: '城塞南区军械库就在南翼附近。' },
    { id: 'the-citadel-secondary-control-room', tag: '同区控制室', note: '城塞中央二层副控制室与安保站。' },
  ],
  'the-citadel-secondary-control-room': [
    { id: 'the-citadel-main-control-room', tag: '同楼一层', note: '位于主控制室正上方一层。' },
    { id: 'citadel-south', tag: '南翼入口', note: '从南翼上二层通道可抵达。' },
  ],
  'air-base-card-multi': [
    { id: 'air-base-armory-card', tag: '终端升级', note: '在第 2 行政综合楼服务器机房终端刷卡，可将多次门卡升级为一次性地堡军械库门卡。' },
    { id: 'supreme-leader-card', tag: '同楼下地堡', note: '从第 2 行政综合楼 02 号楼梯间可直达地堡底层最高领袖防爆门。' },
  ],
  'air-base-armory-card': [
    { id: 'air-base-card-multi', tag: '前置门卡', note: '需先在第 2 行政综合楼拾取多次门卡，并在服务器机房终端升级得到本卡。' },
    { id: 'air-base-drc', tag: '室内武器柜', note: '刷卡进入地堡军械库后，可继续开启内部的空军基地 DRC 武器储物柜。' },
  ],
  'air-base-drc': [
    { id: 'air-base-armory-card', tag: '前置门卡', note: '储物柜位于空军基地地堡军械库内，需先用升级后的一次性军械库门卡开门。' },
    { id: 'supreme-leader-card', tag: '同地堡底层', note: '同属长山空军基地地下设施，可与任务 Iron Citadel 顺路完成。' },
  ],
  'supreme-leader-card': [
    { id: 'air-base-card-multi', tag: '同楼入口', note: '由第 2 行政综合楼 02 号楼梯间下地堡底层，与服务器机房位于同一建筑群。' },
    { id: 'air-base-drc', tag: '同地堡区域', note: '地堡军械库及 DRC 储物柜位于相邻通道。' },
  ],
  'counting-room': [
    { id: 'vault-armory', tag: '地下金库', note: '同在天运赌场内，地下停车场还有金库军械库（闸门靠安保系统开启）。' },
    { id: 'jin-tae-lounge', tag: '顶层套房', note: '地下室开电梯上顶层可前往军官 Jin-Tae 的私人休息室。' },
  ],
  'vault-armory': [
    { id: 'counting-room', tag: '同楼点钞室', note: '赌场南侧正门内员工通道可进入点钞室金库。' },
    { id: 'jin-tae-lounge', tag: '顶层套房', note: '由地下室启用电梯后上顶层前往私人休息室。' },
  ],
  'jin-tae-lounge': [
    { id: 'counting-room', tag: '同楼点钞室', note: '赌场一楼收银窗口旁员工通道内。' },
    { id: 'vault-armory', tag: '地下停车场', note: '地下停车场金库军械库，可顺路清理。' },
  ],
  'mirae-electrical': [
    { id: 'hospital-chemical-lab-key', tag: '地下停尸间', note: '同在未来综合医院地下区域，可与 B2 电气室顺路推进。' },
    { id: 'doctor-office', tag: '7 层军官房', note: '未来综合医院 7 层，钥匙由医院停车场军官「医生」概率掉落。' },
  ],
  'hospital-chemical-lab-key': [
    { id: 'hospital-chemical-lockers', tag: '室内化学锁柜', note: '实验室内还有 3 个上锁的黄色化学储物柜，需另带「医院化学锁柜钥匙」开启。' },
    { id: 'mirae-electrical', tag: '地下 B2 电气室', note: '位于医院西北侧地下车库 B2 层。' },
    { id: 'doctor-office', tag: '7 层军官房', note: '同在未来综合医院，可一并清理。' },
  ],
  'hospital-chemical-lockers': [
    { id: 'hospital-chemical-lab-key', tag: '前置实验室门', note: '3 个黄色锁柜位于化学实验室内部，必须先用「医院化学实验室钥匙」开门。' },
    { id: 'mirae-electrical', tag: '地下 B2 电气室', note: '位于医院西北侧地下车库 B2 层。' },
  ],
  'gangbyeon-a': [
    { id: 'gangbyeon-b', tag: '相邻 B 栋', note: '江边公寓 B 栋紧邻东侧，钥匙常在 E 据点周边公寓松散刷新。' },
    { id: 'militia-depot', tag: '下层军械库', note: '位于江边公寓 B 栋下层的民兵军火库。' },
  ],
  'gangbyeon-b': [
    { id: 'gangbyeon-a', tag: '相邻 A 栋', note: '江边公寓 A 栋紧邻西侧，门位已在视频中确认。' },
    { id: 'militia-depot', tag: '同栋军械库', note: '民兵军火库位于江边公寓 B 栋下层。' },
  ],
  'hotel-lucera-lobby': [
    { id: 'lucera-703', tag: '高层 703 套房', note: '卢塞拉酒店高层套房卧室，同楼 702 / 703 客房常刷网新安保办公室钥匙。' },
  ],
  'doctor-office': [
    { id: 'mirae-electrical', tag: '地下 B2 电气室', note: '医院西北侧地下车库 B2 层。' },
    { id: 'hospital-chemical-lab-key', tag: '地下化学室', note: '医院地下停尸间化学实验室。' },
  ],
  'mill-explosives-lab': [
    { id: 'goranis-scout-overlook', tag: '楼顶高台', note: '由碾米厂楼顶前往獐子侦察高台。' },
    { id: 'mill-foreman', tag: '一楼工头室', note: '碾米厂一楼工头办公室。' },
    { id: 'rice-mill-bunker', tag: '筒仓地堡', note: '西南侧筒仓混凝土台阶通往碾米厂地堡。' },
  ],
  'goranis-scout-overlook': [
    { id: 'mill-explosives-lab', tag: '主楼顶层', note: '同在碾米厂顶层区域，通往隐藏房。' },
  ],
  'rice-mill-bunker': [
    { id: 'mill-foreman', tag: '相邻工头室', note: '碾米厂一楼工头办公室就在附近。' },
    { id: 'mill-explosives-lab', tag: '主楼顶层', note: '主楼顶层控制室外的爆炸物实验室。' },
  ],
};

// Verified in-game key pickup spots, code notes, fuse boxes, and step-by-step screenshots.
const BANK_BRANCH_PICKUPS: KeyPickupSpot[] = [
  { title: '河津 5 座韩士银行分行位置与开库流程总图', tag: '分行总览', detail: '标注清云村、狼队体育场北/南、松岛码头及网格区北侧 5 座分行，以及汽车电池 + 门禁卡 + 密码纸条四步流程。', photo: '/img/keys/pickups/bank-branches-map.webp' },
  { title: '狼队体育场分行 · 柜台后拾取门禁卡', tag: '门禁卡实拍', grid: 'G8', keyId: 'bank-vault', detail: '柜员柜台后方饮水机与文件夹旁直接刷出「银行分行金库门禁卡」（清云分行则在柜台后地面散钞旁）。', photo: '/img/keys/pickups/bank-card-wolves.webp' },
  { title: '网格区市中心分行 · 二楼办公桌拾取门禁卡', tag: '门禁卡实拍', grid: 'G6', keyId: 'downtown-branch-lobby-main', detail: '从市中心分行大厅上二楼办公区，在桌面直接拾取银行分行金库门禁卡。', photo: '/img/keys/pickups/bank-card-downtown.webp' },
  { title: '步骤 1 · 侧廊电箱装入汽车电池通电', tag: '汽车电池电箱', grid: 'G8', detail: '自带或在加油站搜汽车电池，装入侧廊/地下车库冒火花的电箱给安保门通电（第一赛季后银行内电池刷新变少）。', photo: '/img/keys/pickups/bank-fuse-box-wolves.webp' },
  { title: '步骤 2 · 红色办公室刷门禁卡开安保门', tag: '刷卡安保门', grid: 'G8', detail: '通电后前往标有 No Public Access 的红色办公室，在右侧安保门读卡器刷分行门禁卡进入下层通道。', photo: '/img/keys/pickups/bank-security-door.webp' },
  { title: '步骤 3 · 大厅桌面 / 地板找 3 位密码纸条', tag: '密码纸条', grid: 'G8', detail: '每局随机生成 4 位密码，大厅茶几、地板纸堆或楼梯附近会刷新一张写有前 3 位数字的纸条。', photo: '/img/keys/pickups/bank-code-note.webp' },
  { title: '步骤 4 · 地下金库键盘穷举最后 1 位', tag: '金库键盘', grid: 'G8', detail: '下楼到金库门前输入纸条上的前 3 位数字，第 4 位从 0 到 9 依次尝试，绿灯亮起即开门（内含 2–3 个保险箱）。', photo: '/img/keys/pickups/bank-keypad.webp' },
];

const AIRBASE_ARMORY_PICKUPS: KeyPickupSpot[] = [
  { title: '前置 1 · 第 2 行政综合楼办公桌拾取多次门卡', tag: '门卡实拍', grid: 'B5', keyId: 'air-base-card-multi', detail: '在长山空军基地第 2 行政综合楼的办公桌上拾取「空军基地多次门卡」（也可在基地外套/容器搜到）。', photo: '/img/keys/pickups/airbase-card-desk.webp' },
  { title: '前置 2 · 服务器机房终端升级一次性军械库门卡', tag: '终端升级', grid: 'B5', keyId: 'air-base-card-multi', detail: '用多次门卡进入第 2 行政综合楼服务器机房，在白色终端互动升级得到一次性地堡军械库门卡。', photo: '/img/keys/pickups/airbase-upgrade-terminal.webp' },
  { title: '密码段 1/3 · 地堡行政办公室桌面纸条', tag: '密码纸条 1/3', grid: 'B6', detail: '进入地堡后先在行政办公室找到第 1 段 2 位数字纸条（每局随机刷新）。', photo: '/img/keys/pickups/airbase-code-1.webp' },
  { title: '密码段 2/3 · 地堡医疗翼候诊室纸条', tag: '密码纸条 2/3', grid: 'B6', detail: '前往地堡医疗翼候诊室，找到第 2 段 2 位数字纸条。', photo: '/img/keys/pickups/airbase-code-2.webp' },
  { title: '密码段 3/3 · 地堡控制室纸条', tag: '密码纸条 3/3', grid: 'B6', detail: '前往地堡控制室取得第 3 段 2 位数字纸条，三段顺序拼接成完整 6 位密码。', photo: '/img/keys/pickups/airbase-code-3.webp' },
  { title: '地堡军械库门 · 刷卡并输入 6 位密码', tag: '刷卡与键盘', grid: 'B6', keyId: 'air-base-armory-card', detail: '在军械库防爆门旁刷升级后的一次性门卡并输入 6 位密码开门，内部即为 DRC 武器储物柜。', photo: '/img/keys/pickups/airbase-keypad.webp' },
];

const CITADEL_CHAIN_PICKUPS: KeyPickupSpot[] = [
  { title: '步骤 1 · 东翼楼梯旁 4 枚机器犬核心终端', tag: '核心终端', grid: 'B3', keyId: 'the-citadel-east-wing', detail: '在城塞东翼楼梯旁终端放入 4 枚完整机器犬核心，即可开启东翼尽头办公室。', photo: '/img/keys/east-wing-terminal.webp' },
  { title: '步骤 2 · 东翼办公室架子上拾取主控制室钥匙', tag: '钥匙实拍', grid: 'B3', keyId: 'the-citadel-main-control-room', detail: '进入东翼办公室后，直接在金属架上拾取「城塞主控制室钥匙」，随后返回中央一层开 Officers Only 锈棕色门。', photo: '/img/keys/the-citadel-main-control-room-0.webp' },
  { title: '步骤 3 · 主控制室电脑旁拾取南区军械库钥匙', tag: '钥匙实拍', grid: 'B3', keyId: 'south-block-armory', detail: '进入主控制室后，在电脑后方柜台拾取「南区军械库钥匙」，前往南门以北开蓝色钢门。', photo: '/img/keys/south-block-armory-0.webp' },
  { title: '城塞南翼架子 · 拾取副控制室钥匙', tag: '钥匙实拍', grid: 'B3', keyId: 'the-citadel-secondary-control-room', detail: '城塞南翼架子上可拾取「城塞副控制室钥匙」，用于开启中央二层高架走廊旁的深色钢门。', photo: '/img/keys/pickups/citadel-secondary-key-shelf.webp' },
];

const KEY_PICKUPS: Record<string, KeyPickupSpot[]> = {
  'hanex-guard': [
    { title: '网格总行双金库 7 步总览路线图（B 站实测标注）', tag: '解谜路线图', grid: 'G6', detail: '顺序 1 卢塞拉酒店顶层 6 点拿网新钥匙 → 2 网新 14 层拿右金库密码 → 3 民俗艺术学校顶层/次顶层 6 点拿主管办公室钥匙 → 4 韩宇利顶层拿左金库密码 → 5 韩士总行 17 层双金库（5 保险箱）→ 6 DBN 顶楼空投。', photo: '/img/keys/pickups/grid-vault-route-map.webp' },
    { title: '步骤 1 · 卢塞拉酒店顶层实拍拾取「网新安保办公室」钥匙', tag: '右侧钥匙实拍', grid: 'H7', keyId: 'lucera-703', detail: '卢塞拉酒店顶层共 6 个刷卡点位（会议室、703、702 客房一带，无需开 703 卧室门），图中直接拾取蓝色「网新安保办公室」钥匙。', photo: '/img/keys/pickups/lucera-netshin-key-pickup.webp' },
    { title: '步骤 2 · 网新科技园 14 层安保办公室 · 右侧 6 位密码纸条实拍', tag: '右侧密码实拍', grid: 'G6', keyId: 'netshin-security-office', detail: '开门后桌上的纸条写有本局韩士银行 17 层右侧金库 6 位随机覆盖码（截屏留存）。', photo: '/img/keys/pickups/netshin-right-vault-code.webp' },
    { title: '步骤 3 · 民俗艺术学校顶层/次顶层实拍拾取「设计中心主管办公室」钥匙', tag: '左侧钥匙实拍', grid: 'G7', markerId: -8, detail: '民俗艺术学校顶层与次顶层共 6 个刷卡点位，图中于工地桌旁直接拾取蓝色「设计中心主管办公室」钥匙。', photo: '/img/keys/pickups/minsok-director-key-pickup.webp' },
    { title: '步骤 4 · 韩宇利设计中心顶层主管办公室 · 左侧 6 位密码纸条实拍', tag: '左侧密码实拍', grid: 'G7', keyId: 'design-center-director', detail: '乘电梯上韩宇利设计中心顶层开「设计中心主管办公室」门，笔记本电脑旁纸条写有本局左侧 6 位金库存取码。', photo: '/img/keys/pickups/design-left-vault-code.webp' },
    { title: '步骤 5 · 韩士银行 17 层双金库键盘实拍（5 个大保险箱）', tag: '17 层双金库', grid: 'H6', keyId: 'hanex-guard', detail: '分别输入左/右 6 位密码开启两座主金库，内含 5 个大保险箱及 1/2、2/2 两段 3 位空投码片段。', photo: '/img/keys/pickups/hanex-17f-twin-vaults.webp' },
  ],
  'netshin-security-office': [
    { title: '钥匙拾取实拍 · 卢塞拉酒店顶层 6 点位拾取「网新安保办公室」钥匙', tag: '钥匙实拍', grid: 'H7', keyId: 'lucera-703', detail: '卢塞拉酒店顶层会议室与 702 / 703 客房共有 6 处刷卡点位（无需先开 703 卧室门），图中为实拍拾取画面。', photo: '/img/keys/pickups/lucera-netshin-key-pickup.webp' },
    { title: '网新科技园正门大招牌入口', tag: '大楼入口', grid: 'G6', detail: '从网新大招牌下方进楼，沿楼梯或电梯前往 14 层 Security Wing 绿色门。', photo: '/img/keys/pickups/netshin-entrance.webp' },
    { title: '14 层安保办公室桌面 · 右侧 6 位金库密码纸条实拍', tag: '右侧密码实拍', grid: 'G6', keyId: 'hanex-guard', detail: '室内桌面纸条给出本局韩士银行 17 层右侧 6 位金库密码，另含 6 个物资容器。', photo: '/img/keys/pickups/netshin-right-vault-code.webp' },
    { title: '网格总行双金库 7 步总览路线图', tag: '解谜路线图', grid: 'G6', keyId: 'hanex-guard', detail: '查看酒店 → 网新 → 学校 → 韩宇利 → 总行双金库 → DBN 顶楼空投全路线。', photo: '/img/keys/pickups/grid-vault-route-map.webp' },
  ],
  'design-center-director': [
    { title: '钥匙拾取实拍 · 民俗艺术学校顶层/次顶层 6 点位拾取本钥匙', tag: '钥匙实拍', grid: 'G7', markerId: -8, detail: '民俗艺术学校顶层与次顶层共有 6 处刷卡点位，图中为实拍拾取蓝色「设计中心主管办公室」钥匙画面。', photo: '/img/keys/pickups/minsok-director-key-pickup.webp' },
    { title: '室内笔记本旁 · 韩士银行左侧 6 位金库密码纸条实拍', tag: '左侧密码实拍', grid: 'G7', keyId: 'hanex-guard', detail: '开门后桌上的纸条写有韩士银行 17 层左侧 6 位随机存取码，建议截屏留存。', photo: '/img/keys/pickups/design-left-vault-code.webp' },
    { title: '韩士银行 17 层双金库密码键盘实拍', tag: '17 层双金库', grid: 'G6', keyId: 'hanex-guard', detail: '拿到左侧密码后前往韩士银行 17 层对应金库输入 6 位数开门。', photo: '/img/keys/pickups/hanex-17f-twin-vaults.webp' },
    { title: '网格总行双金库 7 步总览路线图', tag: '解谜路线图', grid: 'G6', keyId: 'hanex-guard', detail: '查看酒店 → 网新 → 学校 → 韩宇利 → 总行双金库 → DBN 顶楼空投全路线。', photo: '/img/keys/pickups/grid-vault-route-map.webp' },
  ],
  'lucera-703': [
    { title: '卢塞拉酒店正门入口', tag: '大楼入口', grid: 'H7', detail: '网格区东南侧卢塞拉酒店入口，高层 702 / 703 客房同时是网新安保办公室钥匙的常见刷新区。', photo: '/img/keys/pickups/lucera-entrance.webp' },
    { title: '通往 702 / 703 高层套房的楼梯间', tag: '上楼路线', grid: 'H7', detail: '沿酒店楼梯上至最高公寓层找到 703 套房。', photo: '/img/keys/pickups/lucera-stairs.webp' },
    { title: '顶层 6 点位实拍 · 拾取「网新安保办公室」钥匙', tag: '右侧钥匙实拍', grid: 'H7', keyId: 'netshin-security-office', detail: '卢塞拉酒店顶层会议室及 702 / 703 客房共 6 处点位刷新网新安保办公室钥匙。', photo: '/img/keys/pickups/lucera-netshin-key-pickup.webp' },
  ],
  'bank-vault': BANK_BRANCH_PICKUPS,
  'downtown-branch-lobby-main': [
    { title: '市中心分行二楼办公桌 · 金库门禁卡实拍', tag: '门禁卡实拍', grid: 'G6', keyId: 'bank-vault', detail: '从主大厅上二楼办公区，桌面直接可拾取「银行分行金库门禁卡」。', photo: '/img/keys/pickups/bank-card-downtown.webp' },
    { title: '地下车库楼梯旁 · 汽车电池供电电箱实拍', tag: '汽车电池电箱', grid: 'G6', detail: '下楼到市中心分行地下车库楼梯旁，找到需要安装汽车电池的供电电箱。', photo: '/img/keys/pickups/bank-fuse-box-downtown.webp' },
    { title: '银行大厅 3 位密码纸条参考实拍', tag: '密码纸条', grid: 'G6', detail: '在分行大厅及房间内寻找 3 位密码纸条，搭配门禁卡与最后 1 位 0–9 尝试开启地下金库。', photo: '/img/keys/pickups/bank-code-note.webp' },
    { title: '河津 5 座韩士银行分行位置总览图', tag: '分行总览', detail: '网格区北侧市中心分行外，另有清云、狼队体育场南/北、松岛共 5 处分行金库。', photo: '/img/keys/pickups/bank-branches-map.webp' },
  ],
  'air-base-card-multi': [
    { title: '第 2 行政综合楼办公桌 · 多次门卡拾取实拍', tag: '门卡实拍', grid: 'B5', detail: '剧情任务 Iron Citadel 途经的第 2 行政综合楼办公桌上可直接拾取多次门卡（也可在外套等容器搜出）。', photo: '/img/keys/pickups/airbase-card-desk.webp' },
    { title: '服务器机房终端 · 刷卡升级为一次性军械库门卡', tag: '终端升级', grid: 'B5', keyId: 'air-base-armory-card', detail: '用本卡进入第 2 行政综合楼服务器机房，在终端升级即可得到开地堡军械库的一次性门卡。', photo: '/img/keys/pickups/airbase-upgrade-terminal.webp' },
  ],
  'air-base-armory-card': AIRBASE_ARMORY_PICKUPS,
  'air-base-drc': AIRBASE_ARMORY_PICKUPS,
  'hospital-chemical-lab-key': [
    { title: '未来综合医院 7 层办公桌 · 实验室钥匙刷新点 1', tag: '钥匙实拍', grid: 'F5', detail: '未来综合医院 7 层办公桌上可直接拾取「医院化学实验室钥匙」。', photo: '/img/keys/pickups/hospital-lab-key-desk.webp' },
    { title: '医院 7 层同屋黑架子 · 实验室钥匙刷新点 2', tag: '钥匙实拍', grid: 'F5', detail: '同一间 7 层办公室靠通风口一侧的黑色架子上也是常见钥匙刷新位。', photo: '/img/keys/pickups/hospital-lab-key-shelf.webp' },
    { title: '地下停尸间钢桌下层 · 化学储物柜钥匙刷新点 1', tag: '储物柜钥匙', grid: 'F5', detail: '开启实验室内部的 3 个黄色锁柜需要「医院化学储物柜钥匙」，常刷在地下停尸间不锈钢桌下层。', photo: '/img/keys/pickups/hospital-lockers-key-morgue.webp' },
    { title: '实验台试管架旁 · 化学储物柜钥匙刷新点 2', tag: '储物柜钥匙', grid: 'F5', detail: '医院实验台试管架旁同样有概率刷新化学储物柜钥匙。', photo: '/img/keys/pickups/hospital-lockers-key-bench.webp' },
  ],
  'hospital-chemical-lockers': [
    { title: '地下停尸间钢桌下层 · 化学储物柜钥匙刷新点 1', tag: '储物柜钥匙', grid: 'F5', detail: '开启实验室内部的 3 个黄色锁柜需要「医院化学储物柜钥匙」，常刷在地下停尸间不锈钢桌下层。', photo: '/img/keys/pickups/hospital-lockers-key-morgue.webp' },
    { title: '实验台试管架旁 · 化学储物柜钥匙刷新点 2', tag: '储物柜钥匙', grid: 'F5', detail: '医院实验台试管架旁同样有概率刷新化学储物柜钥匙。', photo: '/img/keys/pickups/hospital-lockers-key-bench.webp' },
    { title: '未来综合医院 7 层办公桌 · 前置实验室钥匙刷新点', tag: '前置实验室', grid: 'F5', keyId: 'hospital-chemical-lab-key', detail: '先在 7 层办公桌拾取「医院化学实验室钥匙」打开停尸间实验室大门，才能接触室内的 3 个锁柜。', photo: '/img/keys/pickups/hospital-lab-key-desk.webp' },
  ],
  'rice-mill-bunker': [
    { title: 'X01 医疗翼担架遗体 · 碾米厂地堡钥匙拾取实拍', tag: '钥匙实拍', detail: '该钥匙自 2026 年 12 月初才正式加入掉落池，社区首次实测于 X01 医疗翼担架遗体搜出；无钥匙时也可用破门炸药强开地堡门。', photo: '/img/keys/pickups/mill-bunker-key-x01.webp' },
  ],
  'police-armory-pyonghwa': [
    { title: '平和村警局 · 接待处后办公桌拾取钥匙', tag: '钥匙实拍', grid: 'C5', detail: '平和村警局一楼接待处后方办公室桌面有固定概率刷新军械库钥匙。', photo: '/img/keys/police-armory-pyonghwa-0.webp' },
    { title: '革命大坝警局 · 楼上办公室小圆桌拾取钥匙', tag: '钥匙实拍', grid: 'D3', detail: '革命大坝警局上楼进入办公室，椅子旁的小圆桌上可拾取军械库钥匙。', photo: '/img/keys/pickups/police-key-dam.webp' },
    { title: '努里戈商场警局 · 楼上木柜旁地板纸堆拾取钥匙', tag: '钥匙实拍', grid: 'H6', detail: '努里戈北侧大警局二楼办公室，木质储物柜旁的地板纸堆中可拾取军械库钥匙。', photo: '/img/keys/pickups/police-key-nurigo.webp' },
  ],
  'the-citadel-east-wing': CITADEL_CHAIN_PICKUPS,
  'the-citadel-main-control-room': CITADEL_CHAIN_PICKUPS,
  'south-block-armory': CITADEL_CHAIN_PICKUPS,
  'the-citadel-secondary-control-room': CITADEL_CHAIN_PICKUPS,
};

for (const key of KEYS) {
  const latest = updates.get(key.id);
  const old = KEY_POSITIONS[key.id];
  const previous = old ? (Array.isArray(old) ? old : [old]) : [];
  const pins: Pos[] = latest?.pins.map(pin => ({ ...pin })) ?? [];

  if (latest) {
    if (pins.some(pin => pin.reference?.includes('steamcommunity.com'))) key.sources.push('steamKeys');
    if (pins.some(pin => pin.reference?.includes('portalspin.com'))) key.sources.push('portalKeys');
    if (pins.some(pin => pin.reference?.includes('codstats.net'))) key.sources.push('eastDoors');
    if (pins.some(pin => pin.reference?.includes('dmztracker.com'))) key.sources.push('millDoor');
    if (pins.some(pin => pin.central)) key.sources.push('codcentralMap');
    if (latest.guide && !key.sources.includes('codcentralKeys')) key.sources.push('codcentralKeys');
    if (latest.codex && !key.sources.includes('codexKeys')) key.sources.push('codexKeys');
    if (latest.catalog && !key.sources.includes('dmzmapKeys')) key.sources.push('dmzmapKeys');
    key.cardGrid = latest.cardGrid;
    key.alternateGrid = latest.alternateGrid;
    key.catalog = latest.catalog ?? latest.codex;
    key.media = { photo: latest.photo, video: latest.video, guide: latest.guide };
    if ('rarity' in latest && latest.rarity) key.rarity = latest.rarity as KeyRarity;
    if ('verified' in latest && typeof latest.verified === 'boolean') key.verified = latest.verified;
  }

  if (!key.obtain) key.obtain = '全图容器随机掉落（外套、储物柜、行李袋等，暂无固定刷新点）';

  const ordered = previous.map(point => {
    const nearest = pins.reduce((best, pin, i) => (
      best === -1 || Math.hypot(pin.x - point.x, pin.y - point.y) < Math.hypot(pins[best]!.x - point.x, pins[best]!.y - point.y)
        ? i : best
    ), -1);
    if (nearest !== -1 && (previous.length === 1 && pins.length === 1 || Math.hypot(pins[nearest]!.x - point.x, pins[nearest]!.y - point.y) <= 140)) {
      return pins.splice(nearest, 1)[0]!;
    }
    return point;
  });

  const [pos, ...more] = [...ordered, ...pins];
  if (pos) {
    key.pos = pos;
    key.alsoAt = more;
  }
  if (pos?.route && !more.length) key.place = pos.route;
  if (key.media && pos) {
    key.media.guide = pos.reference ?? key.media.guide;
    key.media.caption = pos.caption;
    key.media.general = pos.general;
  }
  if (more.length && key.media) {
    key.media.video = pos?.video;
    key.media.photo = pos?.photo;
  }
  if (key.id === 'the-citadel-east-wing') key.confidence = 'conflict';
  if (KEY_RELATIONS[key.id]) key.related = KEY_RELATIONS[key.id];
  if (KEY_PICKUPS[key.id]) key.pickups = KEY_PICKUPS[key.id];
  const square = pos && gridOf(pos.x, pos.y);
  key.grid = key.cardGrid ?? (square && square !== '—' ? square : key.grid);
}

// Keep the original pin IDs when selecting another entrance or applying a local correction.
export function keyDoors(key: DmzKey, fixes: Record<string, { x: number; y: number }> = {}) {
  if (!key.pos) return [];
  return [key.pos, ...(key.alsoAt ?? [])].map((point, index) => {
    const pin = index ? `key:${key.id}:${index}` : `key:${key.id}`;
    const { x, y } = fixes[pin] ?? point;
    const grid = gridOf(x, y);
    const media = index ? { guide: point.reference ?? updates.get(key.id)?.guide, general: point.general, caption: point.caption, video: point.video, photo: point.photo } : key.media;
    return { key, pin, index, x, y, approx: Boolean(point.approx), central: point.central,
      item: { ...key, place: point.route ?? key.place, grid, media } };
  });
}

// The train depot was listed under two names. Preserve both saved IDs and deep links.
export function mapDoors(fixes: Record<string, { x: number; y: number }>) {
  return KEYS.flatMap(key => key.id === 'traindepot-storageroom' && !fixes['key:traindepot-storageroom'] ? [] : keyDoors(key, fixes));
}

// Stable door indices match keyDoors and the deep links. Remote villages are
// outside the major POI filter. A match doesn't establish key compatibility.
const doorAreas: Record<string, string[]> = {
  'police-armory-pyonghwa': ['', '', 'cheongun', 'nurigo', 'wolves'],
  'gun-store-locker': ['songdo', 'cheongun'],
  'black-market-locker': ['', 'deadtown'],
  'bank-vault': ['river-heights', 'songdo', 'cheongun', 'grid', 'wolves'],
  'fire-station-storage-key': ['nurigo', 'imjin', 'cheongun'],
};

export function doorArea(key: DmzKey, index: number) {
  return doorAreas[key.id]?.[index] ?? key.poi;
}

// Cluster only at overview zoom. Opening a cluster restores the actual door positions.
export function groupDoors(doors: ReturnType<typeof mapDoors>, radius: number) {
  const groups: (typeof doors)[] = [];
  for (const door of doors) {
    const group = groups.find(([first]) => first && Math.hypot(first.x - door.x, first.y - door.y) < radius);
    if (group) group.push(door);
    else groups.push([door]);
  }
  return groups;
}
