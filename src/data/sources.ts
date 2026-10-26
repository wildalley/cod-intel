// Every fact on the site carries a confidence level and, where it came from
// outside the game, a source. Data checked dates are on the sources page.

export type Confidence = 'official' | 'confirmed' | 'reported' | 'conflict' | 'unknown';

export const CONFIDENCE: Record<Confidence, { label: string; hint: string }> = {
  official: { label: '官方', hint: '来自动视官方博客或官方地图攻略' },
  confirmed: { label: '多源一致', hint: '两个以上独立社区来源一致' },
  reported: { label: '社区报告', hint: '单一社区来源或玩家报告，未交叉验证' },
  conflict: { label: '来源冲突', hint: '不同来源说法不一致，见备注' },
  unknown: { label: '待确认', hint: '暂无可靠资料' },
};

export interface Source {
  title: string;
  publisher: string;
  url: string;
  date: string;
}

export const SOURCES = {
  codHajin: {
    title: 'DMZ Deep Dive, Part 1: Tour of Duty – Hajin',
    publisher: 'Call of Duty 官方博客',
    url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-deep-dive-hajin',
    date: '2026-10-05',
  },
  codFob: {
    title: 'DMZ Deep Dive, Part 2: Forward Operating Base (FOB) Full Intel Guide',
    publisher: 'Call of Duty 官方博客',
    url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-how-to-play-forward-operating-base-guide',
    date: '2026-10-09',
  },
  codMap: {
    title: 'Hajin 官方战术地图攻略（标点与底图）',
    publisher: 'Call of Duty 官方攻略',
    url: 'https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin',
    date: '2026-10-24',
  },
  codCn: {
    title: 'DMZ 深入战区（简体中文版，用于官方译名）',
    publisher: 'Call of Duty 官方博客',
    url: 'https://www.callofduty.com/cn/zh/blog/2026/10/call-of-duty-modern-warfare-4-dmz-deep-dive-hajin',
    date: '2026-10-05',
  },
  athKeys: {
    title: 'Modern Warfare 4 DMZ Key Locations: Which Door Each Key Opens',
    publisher: 'AllThingsHow',
    url: 'https://allthings.how/?p=297238',
    date: '2026-10-21',
  },
  codexKeys: {
    title: 'MW4 DMZ key locations: loot rooms, doors and how to get keys',
    publisher: 'DMZ Codex',
    url: 'https://dmzcodex.com/guides/dmz-keys-loot-rooms-guide/',
    date: '2026-10-23',
  },
  gamerantMissions: {
    title: 'MW4 DMZ Story Missions & Rewards',
    publisher: 'Game Rant',
    url: 'https://gamerant.com/modern-warfare-4-all-dmz-story-missions-rewards/',
    date: '2026-10-22',
  },
  gamerantKeys: {
    title: 'MW4 DMZ: All Keys & Locations',
    publisher: 'Game Rant',
    url: 'https://gamerant.com/mw4-dmz-all-keys-locations/',
    date: '2026-10-25',
  },
  dexertoKeys: {
    title: 'Modern Warfare 4 Keys（逐把钥匙的位置、网格与获取方式）',
    publisher: 'Dexerto',
    url: 'https://www.dexerto.com/wikis/modern-warfare-4/keys/',
    date: '2026-10-25',
  },
  dmzmapKeys: {
    title: 'MW4 DMZ Keys（钥匙位置与 Tac-Map 网格）',
    publisher: 'DMZ Map',
    url: 'https://dmzmap.com/keys',
    date: '2026-10-24',
  },
  codexMap: {
    title: 'MW4 DMZ Hajin Interactive Map（撤离点网格）',
    publisher: 'DMZ Codex',
    url: 'https://dmzcodex.com/map/',
    date: '2026-10-24',
  },
  codcentralMap: {
    title: 'MW4 DMZ Map: Interactive Hajin Map（军官猎杀塔网格，用于校验网格位置）',
    publisher: 'codcentral',
    url: 'https://codcentral.net/blog/mw4-dmz-map/',
    date: '2026-10-25',
  },
  codTw: {
    title: 'DMZ 深度解析（繁體中文版，用於官方譯名）',
    publisher: 'Call of Duty 官方部落格',
    url: 'https://www.callofduty.com/tw/zh/blog/2026/10/call-of-duty-modern-warfare-4-dmz-deep-dive-hajin',
    date: '2026-10-05',
  },
  codProgression: {
    title: 'Ready for Launch: Modern Warfare 4 Progression and Prestige（迷彩规则、大师迷彩、武器巅峰）',
    publisher: 'Call of Duty 官方博客',
    url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-ready-for-launch-progression-prestige',
    date: '2026-10',
  },
  codWeapons: {
    title: 'Ready for Launch: Operators, Weapons, Equipment, and Create-a-Class（武器参数、Apex 配件、武器图、特长与装备）',
    publisher: 'Call of Duty 官方博客',
    url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-launch-multiplayer-operators-weapons-equipment-create-a-class',
    date: '2026-10',
  },
  bosses: {
    title: 'All DMZ Boss Locations in COD Modern Warfare 4（Game Rant / Insider Gaming / codcentral 交叉对照）',
    publisher: 'Game Rant 等',
    url: 'https://gamerant.com/call-of-duty-cod-modern-warfare-4-mw4-dmz-boss-locations-lieutenants-commanders/',
    date: '2026-10-23',
  },
  bossesAlt: {
    title: 'MW4 DMZ Boss Locations（军官刷新点，用于交叉核对）',
    publisher: 'games.gg / DMZ Map',
    url: 'https://games.gg/call-of-duty-modern-warfare-4/guides/dmz-boss-locations-commanders-lieutenants/',
    date: '2026-10-25',
  },
  codmunity: {
    title: 'CODMunity MW4 Meta & Weapon Builds（各武器多人 / DMZ 配件、主流梯队、使用率）',
    publisher: 'CODMunity',
    url: 'https://codmunity.gg/mw4',
    date: '2026-10-23',
  },
  skycoach: {
    title: 'Modern Warfare 4 Best Loadouts（ISO 夜影、M4、卡斯托夫762 整套配装）',
    publisher: 'Skycoach',
    url: 'https://skycoach.gg/blog/call-of-duty/articles/mw4-best-loadouts',
    date: '2026-10-23',
  },
  leprestore: {
    title: 'Best MW4 Loadouts & Class Setups（整套配装模板，已剔除特长槽位冲突的两套）',
    publisher: 'LePrestore',
    url: 'https://leprestore.com/guides/cod-guides/mw4-best-loadouts-class-setups/',
    date: '2026-10-22',
  },
  codcentralTraits: {
    title: 'MW4 DMZ Traits: Every Trait, Prestige and Best Builds（主要特性分层、加点流派）',
    publisher: 'CODCentral',
    url: 'https://codcentral.net/blog/mw4-dmz-traits/',
    date: '2026-10',
  },
  dmzradar: {
    title: 'MW4 DMZ Best Traits: Meta Trait Build（搜刮制作流派）',
    publisher: 'DMZ Radar',
    url: 'https://dmzradar.com/meta-traits.html',
    date: '2026-10',
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

/** Data last cross-checked against the sources above. */
export const DATA_CHECKED = '2026-10-26';
