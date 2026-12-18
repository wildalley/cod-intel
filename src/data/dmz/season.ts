import calendar from './event-calendar.json';

export const SEASON_LABEL = 'SEASON 01 RELOADED';
export const DEPLOYMENTS = [
  {
    mode: 'Neutral',
    type: 'PvE',
    title: '中立部署',
    combat: '禁止玩家之间交战，敌对 AI 仍会攻击。',
    activities: '剧情任务、动态行动、自由探索、DMZ 指令、支线行动',
    reward: '军官兵牌的撤离现金价值已下调。敌方防空导弹阵地仍会攻击玩家直升机。',
    fill: '补齐小队时，系统不会优先匹配所选的小队人数。',
  },
  {
    mode: 'Contested',
    type: 'PvPvE',
    title: '争夺部署',
    combat: '允许玩家交战、结盟和追捕悬赏目标。',
    activities: '动态行动、自由探索、DMZ 指令、支线行动',
    reward: '玩家与武器经验 +20%，每局有额外风险津贴，稀有容器战利品及军官武器和钥匙的掉率更高。',
    fill: '系统优先匹配相同规模的小队。',
  },
] as const;

// Preserve editorial translations separately from dates supplied by the community.
const descriptions: Record<string,[string,string]> = {
  'X01 Resupply': ['X01 补给行动', '在 X01 搜集指定物资并提交订单，可获深层金库 406 钥匙卡、大型武器背包、3.5 插板护甲等奖励。完成全部订单可获高级 SERE 套件。'],
  'Threat Briefing: Deathstalker': ['死神无人机威胁情报', '限时活动要求在河津击落死神无人机指挥官，并带着自主搜索核心撤离。'],
  'War on Christmas': ['圣诞行动', '各模式获得的经验均可推进奖励进度，另有 DMZ 专属行动。'],
  'Resolution: Kill': ['击杀排行榜', '各模式击杀均可获得积分，排行榜每四小时结算一次。'],
  'Joint Fire': ['联合火力', '组队参加对局，获取额外活动经验。'],
};

type Entry = {name:string;start:string;end:string|null};
const entries = calendar.map((event:Entry)=>{
  const [name, details] = Object.hasOwn(descriptions,event.name)
    ? descriptions[event.name]! : [event.name, '任务与奖励请查看活动来源。'];
  return {...event, name, details};
});
export const DMZ_EVENTS = entries.filter((e):e is typeof e & {end:string} => !!e.end);
export const ANNOUNCED_EVENTS = entries.filter(e=>!e.end);

export function seasonEvents(day:string) {
  const current = DMZ_EVENTS.filter(e=>e.start<=day && day<=e.end).sort((a,b)=>b.start.localeCompare(a.start));
  const next = DMZ_EVENTS.filter(e=>e.start>day).sort((a,b)=>a.start.localeCompare(b.start));
  const past = DMZ_EVENTS.filter(e=>e.end<day).sort((a,b)=>b.end.localeCompare(a.end));
  return {current,next,past,featured:current.at(0) ?? next.at(0)};
}

export const X01_RULE = '从中立河津或前线基地进入 X01，都会切换为争夺部署。区内禁用无人机和高级无人机。';
export const FAILED_EXFIL = '保留本局 DMZ 经验。非剧情任务还会按搜刮价值和部署时长结算现金。';

export const DMZ_PATCH_UPDATES = [
  '中立部署修复了中立载具伤害玩家的问题，以及 KG-7 钻地炸药超限配件有时无法伤害 AI 的问题。',
  FAILED_EXFIL,
] as const;

export const X01_ORDER_PAGES = [
  [
    { id: 'fresh-start', name: 'Fresh Start', objective: '通过 Hajin 西北的废弃电梯进入 X01。' },
    { id: 'sight-seeing', name: 'Sight Seeing', objective: '在主仓库和控制室各搜查 5 个未开启的容器。' },
    { id: 'first-win', name: 'First Win', objective: '从 X01 成功撤离。' },
  ],
  [
    { id: 'explorer', name: 'Explorer', objective: '在生产装配区找到隐藏物资，在技术实验室搜查 5 个未开启的容器。' },
    { id: 'crafting-material', name: 'Crafting Material', objective: '访问场内 3D 打印机与任一钥匙卡编码站。' },
    { id: 'video-footage', name: 'Video Footage', objective: '在行政办公室的监控室查找 Ri 的录像。' },
  ],
  [
    { id: 'streaming-1', name: 'Streaming Service Ep. 1', objective: '在控制室截取 Ri 的视频信号，并消灭该区域的 10 名敌人。' },
    { id: 'streaming-2', name: 'Streaming Service Ep. 2', objective: '在医疗区截取视频信号，并搜集 10 件治疗物品。' },
    { id: 'streaming-3', name: 'Streaming Service Ep. 3', objective: '从数据中心终端提取录像，并消灭 3 只机器犬。' },
  ],
  [
    { id: 'racing-the-hour', name: 'Racing the Hour', objective: '在生物实验室的储罐隔间完成储罐交互。' },
    { id: 'the-vault', name: 'The Vault', objective: '击败上尉并取走深层金库门禁卡。' },
    { id: 'complete-defusal', name: 'Complete Defusal', objective: '打开金库大门，在中央机柜完成解除目标，并击败 Blix。' },
  ],
  [
    { id: 'door-opener', name: 'Door Opener', objective: '摧毁物流隧道的 Wheelson，再切断发电区电源。' },
    { id: 'water-wading', name: 'Water Wading', objective: '进入补给仓下方被淹的营房，带着超级用户数据门禁卡撤离。' },
    { id: 'source-code', name: 'Source Code', objective: '从数据中心下载三份源码，并在同一局成功撤离。' },
  ],
] as const;
