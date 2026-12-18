import dates from './sync-dates.json';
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
  communityEvents: {
    title: 'MW4 DMZ Events', publisher: 'COD Central',
    url: 'https://codcentral.net/blog/mw4-dmz-events/', date: dates.events,
  },
  levelTrack: {title:'MW4 DMZ Level Rewards',publisher:'COD Central',url:'https://codcentral.net/blog/mw4-dmz-level-rewards/',date:'2026-12-18'},
  warzoneMastery: {title:'Warzone Season 1 Mastery Camos',publisher:'Call of Duty',url:'https://www.callofduty.com/en/blog/2026/11/call-of-duty-modern-warfare-4-warzone-season-1',date:'2026-11'},
  lootIcons: {title:'DMZ 3D Printer Recipes & Ingredient Icons', publisher:'COD Central',url:'https://codcentral.net/blog/mw4-dmz-3d-printer-recipes/',date:'2026-12-18'},
  lootHints: {title:'DMZ Crafting Material Locations',publisher:'DMZ Codex',url:'https://dmzcodex.com/guides/dmz-crafting-material-locations-guide/',date:'2026-12-18'},
  lootTracker: {title:'Where to Find Every Ingredient',publisher:'DMZTracker',url:'https://www.dmztracker.gg/guides/where-to-find-crafting-materials/',date:'2026-12-18'},
  lootSpecter: {title:'Specter Fabric Sample',publisher:'DMZT',url:'https://dmzt.app/items/specter-fabric-sample/',date:'2026-12-18'},
  lootSample: {title:'SR-16 Bio Agent Sample',publisher:'DMZT',url:'https://dmzt.app/items/sr-16-bio-agent-sample/',date:'2026-12-18'},
  steamKeys: { title: 'DMZ MW4 · Keys and their locations', publisher: 'Steam Community', url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3827253463', date: '2026-12-18' },
  portalKeys: { title: 'MW4 DMZ Key Gallery', publisher: 'PortalSpin', url: 'https://portalspin.com/mw4-dmz/keys/', date: '2026-12-18' },
  eastDoors: { title: 'Citadel East Wing · Office and Storehouse', publisher: 'CODStats', url: 'https://codstats.net/dmz/key/the-citadel-east-wing', date: '2026-12-18' },
  millDoor: { title: 'Rice Mill Bunker', publisher: 'DMZTracker', url: 'https://dmztracker.com/keys/rice-mill-bunker/', date: '2026-12-18' },
  portalTraits: { title: 'DMZ Trait Catalogue & Icons', publisher: 'PortalSpin', url: 'https://portalspin.com/mw4-dmz/traits/', date: '2026-12-18' },
  codSeasonOne: {
    title: 'Modern Warfare 4 Season 1: X01, Battle Pass and seasonal weapons',
    publisher: 'Call of Duty 官方博客',
    url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-warzone-season-1-announcement',
    date: '2026-10-28',
  },
  codReloaded: {
    title: 'Modern Warfare 4 Season 1 Reloaded: DMZ PvE and seasonal events',
    publisher: 'Call of Duty 官方博客',
    url: 'https://www.callofduty.com/blog/2026/12/call-of-duty-modern-warfare-4-warzone-season-1-reloaded-announcement',
    date: '2026-12-01',
  },
  codSeasonPatch: {
    title: 'Modern Warfare 4 Season 1 Patch Notes',
    publisher: 'Infinity Ward',
    url: 'https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes',
    date: '2026-12-14',
  },
  x01Community: {
    title: 'X01 Black Site Interactive Map',
    publisher: 'DMZ Hub',
    url: 'https://dmz.cris.ventures/?map=x01&tab=map',
    date: '2026-12-13',
  },
  codexX01Map: {
    title: 'X01 Black Site Map: Level 1 and Level 2',
    publisher: 'DMZ Codex',
    url: 'https://dmzcodex.com/map/x01-black-site/',
    date: '2026-12-18',
  },
  dmzmapX01Map: {
    title: 'X01 Interactive Map of Both Floors',
    publisher: 'DMZ Map',
    url: 'https://dmzmap.com/x01/map',
    date: '2026-12-17',
  },
  codcentralKeys: {
    title: 'MW4 DMZ Keys: Hajin door photos and route videos',
    publisher: 'COD Central',
    url: 'https://codcentral.net/blog/mw4-dmz-keys/',
    date: '2026-12-17',
  },
  dmzmapExfils: {
    title: 'Hajin Exfil Locations, Season 1 Reloaded',
    publisher: 'DMZ Map',
    url: 'https://dmzmap.com/guides/exfil-locations',
    date: '2026-12-05',
  },
  x01Orders: {
    title: 'X01 Orders Guide: Objectives and Locations for All Five Pages',
    publisher: 'DMZ Codex',
    url: 'https://dmzcodex.com/guides/x01-orders-guide/',
    date: '2026-12-04',
  },
  codcentralOrders: {
    title: 'Hajin and X01 DMZ Orders, Objectives and Rewards',
    publisher: 'COD Central',
    url: 'https://codcentral.net/blog/mw4-dmz-orders/',
    date: '2026-12-16',
  },
  x01Crafting: {
    title: 'DMZ 3D Printer Recipes and Ingredients',
    publisher: 'DMZ Map',
    url: 'https://dmzmap.com/3d-printer',
    date: dates.recipes,
  },
  fobSupplyRecipes: {
    title: 'Season 1 FOB Supply Box Recipes',
    publisher: 'DMZ Map',
    url: 'https://dmzmap.com/guides/supply-boxes',
    date: '2026-12-01',
  },
  craftingCatalog: {
    title: 'MW4 DMZ 3D Printer Recipe Catalog',
    publisher: 'DMZTracker',
    url: 'https://dmztracker.gg/crafting/',
    date: '2026-12-18',
  },
  x01CraftingAlt: {
    title: 'DMZ 3D Printer and Crafting Guide: X01 field recipes',
    publisher: 'DMZTracker',
    url: 'https://www.dmztracker.gg/guides/3d-printer-crafting-guide/',
    date: '2026-11',
  },
  x01Bosses: {
    title: 'MW4 DMZ Boss Locations: Hajin and X01',
    publisher: 'ConquestCapped',
    url: 'https://conquestcapped.com/guides/call-of-duty/mw4-dmz-bosses/',
    date: '2026-12-17',
  },
  x01Captain: {
    title: 'The Captain in MW4 DMZ: X01 encounters and drops',
    publisher: 'DMZ Map',
    url: 'https://dmzmap.com/bosses/the-captain',
    date: '2026-11-30',
  },
  bo7SeasonSix: {
    title: 'Black Ops 7 Season 06 Patch Notes',
    publisher: 'Treyarch',
    url: 'https://www.callofduty.com/patchnotes/2026/09/call-of-duty-black-ops-7-season-06-patch-notes',
    date: 'S06',
  },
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
    date: dates.map,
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
    url: 'https://dmzcodex.com/map/?planner=1',
    date: dates.exfils,
  },
  codcentralMap: {
    title: 'MW4 DMZ Map: Interactive Hajin Map（河津地标、钥匙门与猎杀军官塔网格）',
    publisher: 'codcentral',
    url: 'https://codcentral.net/blog/mw4-dmz-map/',
    date: '2026-12-18',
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
    date: dates.builds,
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

/** Last editorial review of seasonal rules and updates. */
export { DATA_CHECKED } from './checked';
