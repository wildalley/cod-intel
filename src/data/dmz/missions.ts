import type { Confidence, SourceId } from '../sources';
import type { Threat } from './map';

export interface StoryMission {
  id: string;
  name: string;
  tier: 1 | 2 | 3;
  poi: string;
  place: string;
  threat: Threat;
  rewards: string[];
  gear: string[];
  confidence: Confidence;
  sources: SourceId[];
}

// Six story missions agree across Game Rant, GamingProMax and DMZTracker
// (2026-10-22/23). Step-by-step objectives are not published reliably yet, so
// the tracker only records completion and your own notes.
export const STORY_MISSIONS: StoryMission[] = [
  { id: 'critical-extraction', name: 'Operation Critical Extraction', tier: 1, poi: 'hospital', place: '未来综合医院', threat: 'Medium', rewards: ['Mirae Electrical Room 钥匙', '除颤器', '25,000 DMZ 现金'], gear: ['2 板护甲背心', '医疗包'], confidence: 'confirmed', sources: ['gamerantMissions'] },
  { id: 'silent-ledger', name: 'Operation Silent Ledger', tier: 1, poi: 'cheongun', place: '清云村 · 天运赌场', threat: 'Medium', rewards: ['金条', 'Counting Room Vault 钥匙', 'Polaris Dagor A1 渗透', '25,000 DMZ 现金'], gear: ['2 板护甲背心', '医疗包'], confidence: 'confirmed', sources: ['gamerantMissions'] },
  { id: 'shopping-hacks', name: 'Operation Shopping Hacks', tier: 1, poi: 'nurigo', place: '努里戈商场', threat: 'Medium', rewards: ['Coin Mining Den 钥匙', '夜视仪', '25,000 DMZ 现金'], gear: ['2 板护甲背心', '医疗包', '夜视仪'], confidence: 'confirmed', sources: ['gamerantMissions'] },
  { id: 'iron-citadel', name: 'Operation Iron Citadel', tier: 2, poi: 'air-base', place: '长山空军基地', threat: 'Critical', rewards: ['Supreme Leader Access Card', 'LTV 渗透', '25,000 DMZ 现金'], gear: ['3 板护甲背心', '医疗包', '弹药箱'], confidence: 'confirmed', sources: ['gamerantMissions'] },
  { id: 'grid-assault', name: 'Operation Grid Assault', tier: 2, poi: 'grid', place: '网格区', threat: 'Critical', rewards: ["Roze's High-Rise Armory 钥匙", '直升机渗透', '25,000 DMZ 现金'], gear: ['3 板护甲背心', '医疗包'], confidence: 'confirmed', sources: ['gamerantMissions'] },
  { id: 'fallen-ember', name: 'Operation Fallen Ember', tier: 3, poi: 'reactor', place: '天空核反应堆', threat: 'Extreme', rewards: ['Reactor DRC Locker 钥匙', '运输机渗透', '25,000 DMZ 现金'], gear: ['3 板护甲背心', '医疗包', '防毒面具', '辐射阻断剂'], confidence: 'confirmed', sources: ['gamerantMissions'] },
];

export const TIER_RULES: Record<1 | 2 | 3, string> = {
  1: '一开始就能做，三个可以任意顺序',
  2: '完成全部 3 个第一梯队任务后解锁',
  3: '最终剧情任务',
};

export const MISSION_NOTES = [
  '剧情任务可以无限重玩，但奖励只发一次（有说法称每周重置，未证实）。',
  '剧情任务页底部有一个随机任务，奖励随机。',
  '有的追踪站把 DMZ 开场的「Breaking New Ground」（带军犬 Rex 回收无人机黑匣子）也算作剧情任务，其他来源不算。',
];

// Activity types named in the official Hajin deep dive.
export const ACTIVITIES: { name: string; zh: string; desc: string }[] = [
  { name: 'Dynamic Operations', zh: '动态行动', desc: '部署前选择，或在河津找到动态行动电话开启。完成给 DMZ 经验和现金，并空投补给箱，同一局内连续完成品质会从普通升到稀有。接「Hunt Operators」会面对一整队敌方玩家。' },
  { name: 'Side Ops', zh: '支线行动', desc: '强度较低：找失落的补给空投、修理卡车、爬受损电台塔定位附近军官、激活无人机塔、夺取防空导弹阵地。' },
  { name: 'Lieutenant Hunts', zh: '猎杀军官', desc: '爬军官猎杀塔、用塔顶电脑显示附近军官大致位置。击杀给大量经验、现金和武器，可能掉落其专属房间钥匙；捡起兵牌箱会向全图暴露位置。' },
  { name: 'Commander Encounters', zh: '指挥官遭遇', desc: '巨像、死亡潜行者、主战坦克在多处游荡，几乎免疫普通武器。击杀后撤离可得珍贵的 3D 打印材料、经验和现金，并推进强敌情报板。' },
  { name: 'DMZ Orders', zh: '无人区命令', desc: '按页组织的主线指引，教学、讲故事、推进前线基地。部署中可在战术地图右侧查看。' },
];
