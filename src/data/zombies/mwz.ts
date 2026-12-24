import pins from './mwz-pins';

// Coordinates are percentages from the top left of the matching square raster.
// Base maps and community point locations: https://margwa.net/mwz.html
export const regions = [
  ['mwz', '乌兹克斯坦', 'Urzikstan'],
  ['al-bagra', 'S1 巴格拉堡垒', 'S1 Al Bagra'],
  ['said-city', 'S2 赛义德城', "S2 Sa’id City"],
  ['zarqwa', 'S3 扎克瓦水电站', 'S3 Zarqwa'],
  ['al-mazrah', 'S5 马兹拉市', 'S5 Al Mazrah'],
] as const;

export const layers: Record<string,[string,string,string]> = {
  rift:['裂缝祭坛（约）','Rift altars (approx.)','#ff9def'],
  'dark-contract':['裂缝合同','Contracts','#fac268'],
  exfil:['撤离点','Exfil','#87f7cd'],
  'usb-key':['红虫 USB','USB sites','#67ddff'],
  'greylorm-boss':['红虫战场','Greylorm','#ff8a83'],
  obelisk:['方尖碑','Obelisks','#dbafff'],
  'triangles-ee':['三角符文','Triangles','#cfabff'],
  activation:['三角对齐点','Alignment','#fff0a9'],
  'bishop-device':['棋子装置','Chess pieces','#91d2ff'],
  'secret-vault':['秘密金库','Vault','#ffc689'],
  'mystery-perk':['饮料彩蛋与售货机','Perks','#ffcf67'],
  'dog-house':['狗屋','Doghouses','#ffa37d'],
  'aether-tear':['以太裂隙跳点','Aether tears','#d899ff'],
  'harvester-orbs':['收割者光球','Harvester orbs','#bdb4ff'],
  'spawn-eggs':['蓝图孢子','Blueprint spores','#e4abff'],
  keys:['钥匙','Keys','#ffe197'],
  'locked-door':['锁门','Locked doors','#ea9dff'],
  'pack-a-punch':['强化机','Pack-a-Punch','#ffa9bc'],
  'buy-station':['购买站','Buy stations','#aff5b1'],
  'mwz-ammo':['弹药箱','Ammo','#99c2fa'],
};

export type Region = typeof regions[number][0];
export type Point = [number, number, string?];
export const locations = pins;

export function defaults(region: Region) {
  return region === 'mwz' ? ['rift','usb-key','greylorm-boss'] : ['dark-contract','exfil'];
}

// Chapters are shared with the guide table of contents and the pin popups.
export function pinGuide(region: Region, key: string, index: number) {
  if (region !== 'mwz') {
    const chapter = key==='locked-door' && region==='al-mazrah'
      ? 6 : regions.findIndex(([id])=>id===region)+1;
    return '/zombies/mwz-rifts#stage-'+chapter;
  }
  if (key==='rift') return '/zombies/mwz-rifts#stage-'+(index+2);
  const secrets: Record<string,number> = {
    'usb-key':1, 'greylorm-boss':2, obelisk:3, 'bishop-device':4,
    'secret-vault':4, 'mystery-perk':5, 'dog-house':6,
  };
  if (secrets[key]) return '/zombies/mwz-secrets#stage-'+secrets[key];
  if (key==='triangles-ee' || key==='activation') {
    return '/zombies/mwz-rifts#stage-'+([2,3,4].includes(index)?4:5);
  }
  if (key==='harvester-orbs' || key==='aether-tear') return '/zombies/mwz-rifts#stage-2';
  return '/zombies/mwz-urzikstan#stage-'+(key==='exfil'?4:3);
}
