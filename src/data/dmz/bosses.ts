import type { Confidence, SourceId } from '../sources';

export interface Boss {
  id: string;
  name: string;
  kind: 'lieutenant' | 'commander';
  zh?: string;
  alias?: string;
  place: string;
  poi?: string;
  zone?: 'x01';
  grid?: string;
  desc: string;
  key?: string;
  confidence: Confidence;
  sources: SourceId[];
  note?: string;
}

export const BOSSES: Boss[] = [
  // Commanders: official FOB guide.
  { id: 'colossus', name: 'Colossus', zh: '铁卫', alias: '巨像', kind: 'commander', place: '全图游荡', desc: '七英尺高的重甲士兵，装备发射贫铀弹的机枪。', confidence: 'official', sources: ['codFob'] },
  { id: 'deathstalker', name: 'Deathstalker', zh: '死神无人机', alias: '死亡潜行者', kind: 'commander', place: '全图游荡', desc: '直升机大小的自主无人机，双机枪炮塔。夺取防空导弹阵地可以自动攻击它。', confidence: 'official', sources: ['codFob', 'codHajin'], note: '有报告称会和军官 Roze 同时出现在 DBN 总部楼顶。' },
  { id: 'tank', name: 'Tank', zh: '主战坦克', kind: 'commander', place: '全图巡逻', desc: '高度戒备的朝鲜主战坦克。', confidence: 'official', sources: ['codFob'] },

  { id: 'x01-captain', name: 'The Captain', zh: '上尉', kind: 'commander', zone: 'x01', place: 'X01 · 主仓库或物流隧道', desc: '在 X01 内巡逻。击败后可取得进入深层金库的门禁卡，另有概率获得房间钥匙卡。', confidence: 'confirmed', sources: ['codSeasonPatch', 'x01Bosses', 'x01Captain'] },
  { id: 'x01-wheelson', name: 'Wheelson', zh: '遥控战车', kind: 'commander', zone: 'x01', place: 'X01', desc: 'X01 的地面机械指挥官。官方补丁明确提及它可被 DDoS 与电击棒停用。', confidence: 'official', sources: ['codSeasonPatch', 'x01Bosses'] },
  { id: 'x01-knuckle', name: 'Knuckle', kind: 'lieutenant', zone: 'x01', place: 'X01', desc: '由社区攻略记录的 X01 军官。', confidence: 'reported', sources: ['x01Bosses'] },
  { id: 'x01-wrench', name: 'The Wrench', kind: 'lieutenant', zone: 'x01', place: 'X01', desc: '由社区攻略记录的 X01 军官。', confidence: 'reported', sources: ['x01Bosses'] },

  // Lieutenants: names and squares cross-checked across community boss guides.
  { id: 'warden', name: 'The Warden', zh: '典狱长', kind: 'lieutenant', place: '第14号政治监狱（食堂或城塞）', poi: 'prison', grid: 'B3', desc: '持防暴盾。官方故事里在北部山地被狙杀，身上的钥匙指向努里戈商场地下的密室。', confidence: 'confirmed', sources: ['bosses', 'codcentralMap', 'bossesAlt', 'codHajin'], note: '多数来源写食堂 B3，也有来源写城塞，两处都在监狱里。' },
  { id: 'bale', name: 'Bale', zh: '贝尔', kind: 'lieutenant', place: '鬼村再教育中心', poi: 'deadtown', grid: 'B7', desc: '嵌入朝鲜部队的前特种部队老兵，负责训练与督战，带精锐护卫。', confidence: 'conflict', sources: ['bosses', 'codHajin'], note: '社区指南写再教育中心 B7；官方故事里他在长山空军基地等着小队，AllThingsHow 也写他可能在空军基地地堡（单一来源）。' },
  { id: 'gorani', name: 'Gorani', zh: '獐子', kind: 'lieutenant', place: '木槿山口林地 / 天线阵以南林地', grid: 'E6', desc: '披吉利服、戴獐子头骨的林地狙击手，能躲避常规追踪，用 M4。会扔烟雾、放诱饵，像是会瞬移。', confidence: 'conflict', sources: ['bosses', 'codcentralMap', 'bossesAlt', 'codHajin'], note: '多数指南写木槿山口（E6），codcentral 写天线阵以南的林地 F7，官方故事写翰林村上方的高处林地。网格按木槿山口标注。' },
  { id: 'chemist', name: 'The Chemist', zh: '化学家', kind: 'lieutenant', place: '天空核反应堆辐射区', poi: 'reactor', grid: 'H4', desc: '辐射会持续掉血，带辐射阻断剂和防毒面具。', key: "The Chemist's Secure Armory", confidence: 'confirmed', sources: ['bosses'] },
  { id: 'doctor', name: 'The Doctor', zh: '医生', kind: 'lieutenant', place: '未来综合医院停车场', poi: 'hospital', grid: 'F5', desc: '剧情任务 Critical Extraction 中也会出现。', key: "The Doctor's Command Office", confidence: 'confirmed', sources: ['bosses'] },
  { id: 'iskra', name: 'Iskra', kind: 'lieutenant', place: '天王峰天线阵', poi: 'array', grid: 'F6', desc: '', key: "Iskra's Control Room", confidence: 'confirmed', sources: ['bosses'] },
  { id: 'jang-ui', name: 'Jang-ui', kind: 'lieutenant', place: '网新科技园 15 层', poi: 'grid', grid: 'G6', desc: '', key: "Jang-ui's Converted Power Room", confidence: 'confirmed', sources: ['bosses'], note: '楼层可能随补丁变化。' },
  { id: 'roze', name: 'Roze', kind: 'lieutenant', place: 'DBN 总部楼顶', poi: 'grid', grid: 'G6', desc: '可能和死神无人机同时出现在楼顶。', key: "Roze's High-Rise Armory", confidence: 'confirmed', sources: ['bosses'] },
  { id: 'jin-tae', name: 'Jin-Tae', kind: 'lieutenant', place: '天运赌场', poi: 'cheongun', grid: 'F4', desc: '', key: "Jin-Tae's Private Lounge", confidence: 'confirmed', sources: ['bosses', 'codcentralMap', 'bossesAlt'] },
  { id: 'scavenger', name: 'The Scavenger', zh: '拾荒者', kind: 'lieutenant', place: '无固定刷新点（有报告在河津河高地）', desc: '只在已有其他军官被击杀的地点附近出现，用猎杀军官塔找最快。', confidence: 'reported', sources: ['bosses', 'codcentralMap'], note: 'codcentral 等写在河津河高地 G8，另有清单写清云村。' },
];

export const BOSS_RULES = [
  '军官情报在强敌情报板（完成第二个无人区命令后解锁）用现金购买，只对一次部署有效；指挥官情报免费，但不能购买定位。',
  '军官必掉身份牌箱。捡起会向全图广播位置，带着撤离才算推进强敌情报板（抢来的也算）。',
  '军官的标志性武器有概率掉落；没掉时搜尸体找他专属房间的钥匙，武器通常在那里。',
  '每个指挥官首次击杀给一笔现金，击杀并撤离给珍贵的 3D 打印材料。',
];
