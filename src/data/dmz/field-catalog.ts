export const TANK_GUIDE = 'https://dmzmap.com/#where-is-the-battle-tank-on-the-dmz-map';
export const TANK_REGIONS = ['Imjin Farmland', 'Cheongun Village', 'Songdo Wharf', 'The Grid'] as const;
export const SAFE_GUIDE = 'https://dmzmap.com/guides/safe-locations';
export const X01_AUDIT_GUIDE = 'https://codcentral.net/blog/mw4-dmz-x01-audit-room-keycard/';
export const PRESTIGE_POOL = 'https://codcentral.net/blog/mw4-dmz-traits/';
export const PRESTIGE_PICKS: Record<string, string[]> = {
  'pve-team': ['Free Revive Pro', 'Quick Fix Pro', 'Possum Pro'],
  'loot-craft': ['Field Crafting Pro', 'Adaptive Restock Pro', 'Possum Pro'],
  looter: ['Viper Sense Pro', 'Free Revive Pro', 'Die Hard Pro'],
  support: ['UAV Upgrade Pro', 'Overwatch Pro', 'Free Revive Pro'],
  pvp: ['Possum Pro', 'Quick Fix Pro', 'Viper Sense Pro'],
  'pve-recovery': ['Free Revive Pro', 'Possum Pro', 'Die Hard Pro'],
  'pve-rad': ['Field Crafting Pro', 'Free Revive Pro', 'Die Hard Pro'],
  'pve-farm': ['Adaptive Restock Pro', 'Quick Fix Pro', 'Field Crafting Pro'],
  'pvp-recovery': ['Free Revive Pro', 'Possum Pro', 'Die Hard Pro'],
  'medic': ['Free Revive Pro', 'Possum Pro', 'Quick Fix Pro'],
  'ghost': ['Viper Sense Pro', 'Possum Pro', 'Field Crafting Pro'],
  'bounty': ['UAV Upgrade Pro', 'Overwatch Pro', 'Quick Fix Pro'],
};
export const PRESTIGE_GUIDE = 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-how-to-play-forward-operating-base-guide';

export const HAJIN_SAFES = [
  { id: 'citadel', name: 'The Citadel', grid: 'B3', hint: '瓷砖办公室，旧电视旁。' },
  { id: 'foxtrot', name: 'Compound Foxtrot', grid: 'B4', hint: '据点办公室的桌旁。' },
  { id: 'deadtown', name: 'Deadtown', grid: 'B7', hint: '住宅客厅，窗下靠近沙发。' },
  { id: 'charlie-main', name: 'Compound Charlie · Main', grid: 'D5', hint: '主楼木质房间，破损屏幕下。' },
  { id: 'charlie-office', name: 'Compound Charlie · Office', grid: 'D5', hint: '第二间办公室，窗外可见天线。' },
  { id: 'haejeok', name: 'Haejeok Radio Station', grid: 'D6', hint: '钥匙门后的服务器室。', key: 'haejeok-radio' },
  { id: 'rice-mill', name: 'Rice Mill · Hoesik', grid: 'D8', hint: '最南办公楼，补给室钥匙门后。', key: 'hoesik-supply' },
  { id: 'array-south', name: 'Cheonwang Peak Array · South', grid: 'E6', hint: '南楼办公室，橘色木地板。' },
  { id: 'array-nw', name: 'Cheonwang Peak Array · Northwest', grid: 'E6', hint: '西北楼办公室，破损显示器墙。' },
  { id: 'array-server', name: 'Cheonwang Peak Array · Server', grid: 'F6', hint: '东南楼的昏暗服务器室。' },
  { id: 'alpha', name: 'Compound Alpha', grid: 'E7', hint: '东北侧大楼的办公室，显示器墙下。' },
  { id: 'bravo-office', name: 'Compound Bravo · Office', grid: 'F8', hint: '楼上办公室，桌子下方靠窗。' },
  { id: 'bravo-container', name: 'Compound Bravo · Container', grid: 'F8', hint: '东侧岗楼下的绿色集装箱。' },
  { id: 'echo-under', name: 'Compound Echo · Underground', grid: 'G7', hint: '沙袋房下方，经绿门进入混凝土储藏间。' },
  { id: 'echo', name: 'Compound Echo · Main', grid: 'G8', hint: '沙袋房内，堆叠箱子旁。' },
  { id: 'delta', name: 'Compound Delta', grid: 'H5', hint: '大营帐入口内左侧。' },
  { id: 'construction', name: 'Construction Zone', grid: 'H6', hint: '公路边木屋，面向停车处的窗口旁。' },
  { id: 'reactor', name: 'Haneul Nuclear Reactor · Southeast', grid: 'I5', hint: '围栏外的绿色地板厂房，楼梯底部。' },
] as const;
export type HajinSafe = (typeof HAJIN_SAFES)[number];

export type Step = { safe: HajinSafe['id'] } | { poi: string } | { marker: number } | { key: string; door?: number };
const CITADEL_GUIDE = 'https://hub.tcno.co/videos/the-citadel-all-keys-puzzles-guide-mw4-dmz-guide/';
const prestigeByBuild = {
  'loot-craft': '巅峰取向：优先保留改善搜刮、资源或撤离收益的已获得特性。',
  'looter': '巅峰取向：优先保留能提高生存、移动或搜刮效率的已获得特性。',
  'support': '巅峰取向：组队可优先保留支援、存活与补给相关的已获得特性。',
  'pve-team': '巅峰取向：组队可优先保留支援、存活与补给相关的已获得特性。',
  'pvp': '巅峰取向：优先保留能提高生存、移动或搜刮效率的已获得特性。',
};

export type FieldPlan = {
  id: string; label: string; group: string; risk: string; team: string;
  build: keyof typeof prestigeByBuild; color: string; note: string; steps: Step[];
  guide?: string; video?: string;
};

// The sequence and risk assessment are editorial. Links cover the relevant area or puzzle.
const plans: FieldPlan[] = [
  { id: 'knife', label: '鬼村 → 农田跑刀', group: '轻装', risk: '低接战', team: '可单排', build: 'looter', color: '#83d9a9',
    guide: SAFE_GUIDE,
    note: '鬼村补甲后只搜住宅。听到再教育中心交火就绕开，沿农田外围补弹，背包满了直接撤。',
    steps: [{ marker: 7012 }, { safe: 'deadtown' }, { marker: 7031 }, { marker: 6920 }] },
  { id: 'village', label: '清云村 → 天线阵 → Alpha', group: '轻装', risk: '中风险', team: '可单排', build: 'looter', color: '#83d9a9',
    guide: SAFE_GUIDE,
    video: 'https://www.bilibili.com/video/BV1NznD63E76/',
    note: '诊所起步，经山口观察天线阵。西北楼有人就跳过，去 Alpha 东北楼找办公室。',
    steps: [{ marker: 7004 }, { marker: 6942 }, { safe: 'array-nw' }, { safe: 'alpha' }] },
  { id: 'air-run', label: '空军基地地表刷枪', group: '轻装', risk: '中风险', team: '可单排', build: 'looter', color: '#83d9a9',
    video: 'https://www.bilibili.com/video/BV1jVnU6nEJU/',
    note: '先搜诊所和弹药点，再看行政楼地面层。无需下地堡，楼梯口交火就从原路退回。',
    steps: [{ marker: 7002 }, { marker: 7010 }, { marker: 6961 }] },
  { id: 'mill', label: '碾米厂屋顶密室', group: '轻装', risk: '中风险', team: '可单排', build: 'looter', color: '#83d9a9',
    guide: 'https://codcentral.net/blog/mw4-dmz-rice-mill-hidden-room/',
    note: '从农田南下，在圆筒仓北楼沿金属楼梯上屋顶，走黄色栈道翻窗进六号通讯站，不用钥匙。离开后去消防站。',
    steps: [{ marker: 7031 }, { marker: 6963 }, { marker: 6994 }] },
  { id: 'wharf', label: '松岛码头沿岸补给', group: '轻装', risk: '低接战', team: '可单排', build: 'looter', color: '#83d9a9',
    note: '沿岸边车站往南，经过加油站补给，在弹药点整备。栈桥没掩体，先确认撤离方向再靠海。',
    steps: [{ marker: 6946 }, { marker: 6982 }, { marker: 7028 }, { marker: 6951 }] },
  { id: 'dam', label: '革命大坝 → 统一村', group: '轻装', risk: '低接战', team: '可单排', build: 'looter', color: '#83d9a9',
    note: '警局只搜开放房间，经过加油站转向统一村诊所。遇车队就放弃警局，从诊所反向走。',
    steps: [{ marker: 6995 }, { marker: 6965 }, { marker: 7000 }] },
  { id: 'safes', label: '天线阵三箱 → Alpha', group: '开箱', risk: '中风险', team: '可单排', build: 'loot-craft', color: '#f5cc69',
    guide: SAFE_GUIDE,
    note: '先查西北楼屏幕墙，再搜南楼和东南服务器室。只剩一个人时放弃 Alpha，优先带出物资。',
    steps: [{ safe: 'array-nw' }, { safe: 'array-south' }, { safe: 'array-server' }, { safe: 'alpha' }] },
  { id: 'radio', label: 'Charlie 双箱 → 电台', group: '开箱', risk: '中风险', team: '可单排', build: 'loot-craft', color: '#f5cc69',
    guide: SAFE_GUIDE,
    note: '先查主楼和窗边办公室，再南下加油站。最后一箱在服务器室，没带电台钥匙就在加油站转撤。',
    steps: [{ safe: 'charlie-main' }, { safe: 'charlie-office' }, { marker: 6975 }, { safe: 'haejeok' }] },
  { id: 'south', label: 'Bravo → Echo 地下箱', group: '开箱', risk: '中风险', team: '可单排', build: 'loot-craft', color: '#f5cc69',
    guide: SAFE_GUIDE,
    note: '从 Bravo 楼上搜到东岗楼下绿箱，再去 Echo 沙袋房。先查地面，确认没人跟随后再走绿门下楼。',
    steps: [{ safe: 'bravo-office' }, { safe: 'bravo-container' }, { safe: 'echo' }, { safe: 'echo-under' }] },
  { id: 'east', label: '工地 → Delta → 核电外围', group: '开箱', risk: '中风险', team: '可单排', build: 'loot-craft', color: '#f5cc69',
    guide: SAFE_GUIDE,
    note: '工地木屋起步，查 Delta 大帐入口左侧。末箱在围栏外厂房楼梯下，遇辐射就回撤。',
    steps: [{ safe: 'construction' }, { safe: 'delta' }, { safe: 'reactor' }] },
  { id: 'casino', label: '清云警局 → 赌场金库', group: '钥匙房', risk: '高风险', team: '建议组队', build: 'pve-team', color: '#8bd1ff',
    guide: 'https://codcentral.net/blog/mw4-dmz-counting-room-vault-key/',
    note: '警局军械库可跳过。赌场南门进员工通道找点钞室，带休息室钥匙才去地下室启动电梯上顶层。',
    steps: [{ key: 'police-armory-pyonghwa', door: 2 }, { marker: 6959 }, { key: 'counting-room' }, { key: 'jin-tae-lounge' }] },
  { id: 'air-keys', label: '军需仓库 → 维修车库 → 司令部', group: '钥匙房', risk: '中风险', team: '可单排', build: 'loot-craft', color: '#8bd1ff',
    guide: 'https://codcentral.net/blog/mw4-dmz-field-depot/',
    note: '三处各用一把钥匙，按背包跳站。东北仓库搜一层，维修车库和行政楼都上二层。',
    steps: [{ key: 'field-depot' }, { key: 'weapons-mod-workshop' }, { key: 'commandant-office' }] },
  { id: 'hospital', label: '医院地下室 → 七楼', group: '钥匙房', risk: '高风险', team: '建议组队', build: 'pve-team', color: '#8bd1ff',
    guide: 'https://codcentral.net/blog/mw4-dmz-mirae-electrical-room-key/',
    note: '先走西北车库 B2，再查停尸间实验室，柜子另需钥匙。没带医生办公室钥匙就别上七楼。',
    steps: [{ key: 'mirae-electrical' }, { key: 'hospital-chemical-lab-key' }, { key: 'doctor-office' }] },
  { id: 'grid', label: '网格区银行 → 萝姿军械库', group: '钥匙房', risk: '高风险', team: '建议组队', build: 'pvp', color: '#8bd1ff',
    guide: 'https://codcentral.net/blog/mw4-dmz-rozes-highrise-armory-key/',
    video: 'https://www.bilibili.com/video/BV1jixt6kEnX/',
    note: '从北侧银行玻璃门转入园区，查绿色安保门。各门独立核对钥匙，楼梯被架就放弃高层军械库。',
    steps: [{ key: 'downtown-branch-lobby-main' }, { key: 'netshin-security-office' }, { key: 'roze-armory' }] },
  { id: 'prison', label: '监狱东翼 → 主控 → 军械库', group: '攻坚', risk: '高风险', team: '建议组队', build: 'pve-team', color: '#ffa29d',
    guide: CITADEL_GUIDE,
    video: 'https://www.bilibili.com/video/BV1gcxy6rEaH/',
    note: '带四枚完整机器犬核心，到东翼一楼尽头办公室找主控钥匙。主控柜台若没出南区钥匙就跳过军械库。',
    steps: [{ key: 'the-citadel-east-wing', door: 1 }, { key: 'the-citadel-main-control-room' }, { key: 'south-block-armory' }] },
  { id: 'south-wing', label: '监狱南翼 → 二楼副控', group: '攻坚', risk: '高风险', team: '建议组队', build: 'pve-team', color: '#ffa29d',
    guide: CITADEL_GUIDE,
    note: '补甲后核对南翼外锁。拿到副控钥匙再沿肖像旁高架走廊找二楼钢门，别在一楼主控室绕圈。',
    steps: [{ marker: 7008 }, { key: 'citadel-south' }, { key: 'the-citadel-secondary-control-room' }] },
  { id: 'bunker', label: '铁壁行动 · 空军地堡', group: '攻坚', risk: '高风险', team: '建议组队', build: 'pve-team', color: '#ffa29d',
    guide: 'https://codcentral.net/blog/mw4-dmz-air-base-armory-card/',
    note: '按任务检查行政楼机房和门卡进度。地堡军械库要刷卡，里面的 DRC 柜另需钥匙，缺卡改走地表。',
    steps: [{ key: 'air-base-card-multi' }, { key: 'air-base-armory-card' }, { key: 'air-base-drc' }] },
  { id: 'mall', label: '商场地下 · 实验室与机房', group: '攻坚', risk: '高风险', team: '建议组队', build: 'pve-team', color: '#ffa29d',
    guide: 'https://codcentral.net/blog/mw4-dmz-jang-uis-converted-power-room-key/',
    note: '跟任务进入地下车库实验室，第二终端旁侧室找白柜。机房在底层训练场旁，两处按钥匙取舍。',
    steps: [{ marker: 6964 }, { key: 'shopping-drc' }, { key: 'jang-ui-power' }] },
  { id: 'reactor', label: '反应堆水池 → 船屋地堡', group: '攻坚', risk: '高风险', team: '建议组队', build: 'pve-team', color: '#ffa29d',
    guide: 'https://codcentral.net/blog/mw4-dmz-the-chemists-secure-armory-key/',
    note: '备好防辐射装备和对应钥匙。查二号堆西侧水池，再去北侧船屋旁右门。防护不足就放弃地堡。',
    steps: [{ marker: 7020 }, { key: 'reactor-drc' }, { key: 'chemist-armory' }] },
  { id: 'hunt', label: '天线阵 → 猎杀军官塔 → 网格', group: '侦察', risk: '高风险', team: '建议组队', build: 'support', color: '#cab4ff',
    note: '先查无人机控制塔，再到 F7 猎杀军官塔确认信号。加油站整备后再决定是否进网格区，军官不保证刷新。',
    steps: [{ marker: 7046 }, { marker: 7053 }, { marker: 6979 }, { marker: 6926 }] },
  { id: 'stadium', label: '高地 → 体育场侦察', group: '侦察', risk: '高风险', team: '建议组队', build: 'pvp', color: '#cab4ff',
    note: '从西侧无人机控制塔确认高地方向，再经警局观察体育场。留一人看后路，场内多队交火就退回高地。',
    steps: [{ marker: 7047 }, { marker: 6929 }, { marker: 6999 }, { marker: 6928 }] },
];
export const FIELD_PLANS = plans.map(plan => ({ ...plan, prestige: prestigeByBuild[plan.build] }));

export const PRESTIGE_EFFECTS: Record<string, string> = {
  'Field Crafting Pro': '每次制作消耗的资源减少 50%。',
  'Adaptive Restock Pro': '额外掉落的那件物品稀有度更高。',
  'Possum Pro': '假死自救后免除止血带的生命值惩罚。每局仍限一次。',
  'Quick Fix Pro': '击杀后立即开始回血，省去等待时间。',
  'Viper Sense Pro': '敌方干员瞄准你时会收到警告。',
  'UAV Upgrade Pro': '额外放大小地图，方便观察周围动向。',
  'Overwatch Pro': '你激活的无人机控制塔侦测范围更大。',
  'Free Revive Pro': '负伤时仍能使用止血带自救。',
  'Die Hard Pro': '在殊死抵抗状态下爬行更快。',
};
