// Migrated from the blog's tool catalog (blog/internal/toolcatalog). Slugs are
// kept so the blog can 301 /tools/<slug> straight to this site.

export interface ZombiesMap {
  game: 'BO7' | 'BO6' | 'MW3';
  slug: string;
  file: string;
  title: string;
  docTitle: string;
  season: string;
  difficulty: number;
  summary: string;
  meta: string[];
}

export const ZOMBIES_MAPS: ZombiesMap[] = [
  { slug: 'ashes-of-the-damned', game: 'BO7', file: 'cod-ashes', title: 'Ashes of the Damned', docTitle: '诅咒余烬', season: '发售首图', difficulty: 5, summary: "主线「Dust to Dust」17 步：驾驶皮卡 Ol' Tessie 在七区穿梭，复活机器人 Klaus、充能以太罐、解谜尤里实验室、迷雾三钥匙、火箭发射与闪电三魂。含奇迹武器魔杖、9 遗物与支线彩蛋。", meta: ['主线 17 步', 'Necrofluid Gauntlet', '遗物 9'] },
  { slug: 'astra-malorum', game: 'BO7', file: 'cod-astra', title: 'Astra Malorum', docTitle: '浩劫灾星', season: 'S1', difficulty: 4, summary: '主线 15 步：修复天文台、集 4 部件用三陷阱猎杀精英 O.S.C.A.R. 打造 LGM-1，行星密码、大脑移植、火星神庙最终战 Caltheris。含 6 遗物与支线。', meta: ['主线 15 步', 'LGM-1', '遗物 6'] },
  { slug: 'paradox-junction', game: 'BO7', file: 'cod-paradox', title: 'Paradox Junction', docTitle: '悖论枢纽', season: 'S2 Reloaded', difficulty: 3, summary: 'Nuketown 过去 / 未来双时间线：制作 Blundergat 并升级 Sundergat，钢琴 A-F-G-E-F-E-C-E、末日时钟归零，最终对决 Dark Heart。含墙枪两态对照表与 3 遗物。', meta: ['主线 17 步', 'Blundergat / Sundergat', '遗物 3'] },
  { slug: 'totenreich', game: 'BO7', file: 'cod-totenreich', title: 'Totenreich', docTitle: '帝国亡陵', season: 'S3 Reloaded', difficulty: 5, summary: '北欧渔村与坠毁巨型机器人 Tyr：打造 Jotun Star、三块铀收集、抓娃娃机造 Atomkraft 核心、太阳石与符文解谜，首领 Dravakar。含全 6 件诅咒遗物。', meta: ['主线 14 步', 'Jotun Star', '遗物 6'] },
  { slug: 'kowakujo', game: 'BO7', file: 'cod-kowakujo', title: 'Kowakujō', docTitle: '荒城', season: 'S4 Reloaded', difficulty: 4, summary: '破案式主线：夺回 Ward、造 Nekomancer 猫灵术士、点亮 11 灯笼，收集五组证据，按症状 + 共犯查表与生肖盘推理结案，对决龙形首领 Nyxara。', meta: ['破案主线 14 步', 'Nekomancer', '遗物 6'] },
  { slug: 'rex-infernus', game: 'BO7', file: 'cod-rex-infernus', title: 'Rex Infernus', docTitle: '炼狱雷克斯', season: 'S5 Reloaded', difficulty: 5, summary: '强化机器、四神殿机关、森林三部件、守望者之灾、四件净化供物、虚空魔爪、枢纽核心与神殿净化。含 Her House 玩偶仪式、Boss Rush 与超级彩蛋终局。', meta: ['主线 9 步', '守望者之灾', '超级彩蛋'] },
  { slug: 'liberty-falls', game: 'BO6', file: 'liberty-falls', title: 'Liberty Falls', docTitle: '自由瀑布', season: 'Launch', difficulty: 2, summary: '组装喷气枪，在墓园和加油站捕获两只精英，最后回到教堂防守。', meta: ['Jet Gun', 'LTG', 'HVT'] },
  { slug: 'terminus', game: 'BO6', file: 'terminus', title: 'Terminus', docTitle: '终劫岛', season: 'Launch', difficulty: 4, summary: '修复三台发电机，制作光束粉碎者，解救内森并拆除水下炸弹。', meta: ['Beamsmasher', 'Nathan', 'Patient 13'] },
  { slug: 'citadelle-des-morts', game: 'BO6', file: 'citadelle-des-morts', title: 'Citadelle des Morts', docTitle: '亡者城堡', season: 'S1 Reloaded', difficulty: 5, summary: '从骑士雕像领取四把剑，对照手稿触发陷阱，用咒文完成骑士仪式。', meta: ['Bastard Sword', 'Incantations', 'Guardian'] },
  { slug: 'the-tomb', game: 'BO6', file: 'the-tomb', title: 'The Tomb', docTitle: '古墓', season: 'S2', difficulty: 4, summary: '点亮壁画、升级冰杖，再通过四座雕像的试炼，夺取哨兵神器。', meta: ['Ice Staff', 'Sentinel Artifact'] },
  { slug: 'shattered-veil', game: 'BO6', file: 'shattered-veil', title: 'Shattered Veil', docTitle: '破碎帷幕', season: 'S3', difficulty: 5, summary: '解读软盘密码，切换射线枪三种改型完成仪式，迎战变异暴龙。', meta: ['Ray Gun Mark II', 'Z-Rex'] },
  { slug: 'reckoning', game: 'BO6', file: 'reckoning', title: 'Reckoning', docTitle: '清算', season: 'S5', difficulty: 5, summary: '在双塔之间收集研究材料，破解实验室密码，选择最终对手。', meta: ['Gorgofex', 'S.A.M.', 'Richtofen'] },
  { slug: 'mwz-urzikstan', game: 'MW3', file: 'mwz-urzikstan', title: 'Urzikstan', docTitle: '乌兹克斯坦', season: 'MWZ', difficulty: 2, summary: '从低威胁区合同到带图纸撤离，规划首局装备、强化顺序和撤离时间。', meta: ['Contracts', 'Pack-a-Punch', 'Exfil'] },
  { slug: 'mwz-story', game: 'MW3', file: 'mwz-story', title: 'Operation Deadbolt', docTitle: '死栓行动', season: 'Act I–III', difficulty: 3, summary: '辨认剧情撤离点，营救詹森博士，护送中和器并击败以太蠕虫。', meta: ['Extraction', 'Shepherd', 'Defeat Zakhaev'] },
  { slug: 'mwz-dark-aether', game: 'MW3', file: 'mwz-dark-aether', title: 'Dark Aether', docTitle: '暗黑以太', season: 'Act IV', difficulty: 5, summary: '从异常信号到最终决战，逐个处理封印、孢子和水晶机关。', meta: ['Bad Signal', 'Countermeasures', 'Union', 'Ascension'] },
  { slug: 'mwz-rifts', game: 'MW3', file: 'mwz-rifts', title: 'Dark Aether Rifts', docTitle: '四座暗黑以太裂缝', season: 'S1 / S2 / S3 / S5', difficulty: 5, summary: '收集遗物、升级至金色、激活祭坛，再进裂缝找合同与图纸。', meta: ['Sigil','Elder Sigil','Schematics'] },
  { slug: 'mwz-secrets', game: 'MW3', file: 'mwz-secrets', title: 'Greylorm & Secrets', docTitle: '红虫与隐藏彩蛋', season: 'MWZ', difficulty: 5, summary: '找齐四枚 USB，召唤红虫，挑战不稳定裂缝，解开棋局并领取免费饮料。', meta: ['Greylorm','Unstable Rift','Vault','Perks'] },
];

export interface PuzzleTool {
  slug: string;
  title: string;
  summary: string;
  game?: string;
}

export const PUZZLES: PuzzleTool[] = [
  { slug: 'rex-infernus-pillar-solver', title: '炼狱雷克斯石柱谜语求解器', game: 'Rex Infernus', summary: '匹配本局墙面谜语，简中 / 繁中 / 英文对照，直接给出左、中、右拉杆次数。' },
  { slug: 'totenreich-claw-solver', title: 'Totenreich 抓娃娃机求解器', game: 'Totenreich', summary: '标记机台已有节点，自动枚举三块铀的可行摆放（6+3、7+2 等绿区摆法）。' },
  { slug: 'flip-solver', title: '九宫格翻转求解器', summary: '输入九宫格初始状态，自动计算翻转步骤。' },
  { slug: 'flip-guide', title: '九宫格翻转攻略', summary: '翻转游戏规则、解法与通关指南。' },
];
