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
  bosses: {
    title: 'All DMZ Boss Locations in COD Modern Warfare 4（Game Rant / Insider Gaming / codcentral 交叉对照）',
    publisher: 'Game Rant 等',
    url: 'https://gamerant.com/call-of-duty-cod-modern-warfare-4-mw4-dmz-boss-locations-lieutenants-commanders/',
    date: '2026-10-23',
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

/** Data last cross-checked against the sources above. */
export const DATA_CHECKED = '2026-10-24';
