import type { DmzKey } from '../../data/dmz/keys';
import type { useT } from '../../lib/i18n';

export type Preview = Pick<DmzKey, 'name' | 'media' | 'grid' | 'place'> & Partial<Pick<DmzKey, 'id' | 'poi' | 'obtain' | 'related' | 'pickups'>>;
export type Translate = ReturnType<typeof useT>;

// Direct 1-to-1 episode mapping for BV1Etn46hEvE (41-part Hajin DMZ key walkthrough series)
const BILI_EPISODE: Record<string, number> = {
  'haksan-armory': 1,
  'rail-depot': 2,
  'traindepot-storageroom': 2,
  'gun-store-locker': 3,
  'prison-encampment': 4,
  'counting-room': 5,
  'vault-armory': 6,
  'black-market-locker': 7,
  'reactor-control': 8,
  'reactor-drc': 9,
  'utility-maintenance-storage': 10,
  'hanex-guard': 11,
  'hoesik-supply': 12,
  'mechanic-shack': 13,
  'construction-gas-electrical': 14,
  'air-base-card-multi': 16,
  'air-base-armory-card': 16,
  'mill-foreman': 17,
  'lucera-703': 18,
  'roze-armory': 19,
  'rice-mill-bunker': 20,
  'shop-records': 22,
  'police-depository': 23,
  'hanwoori-records': 25,
  'netshin-it': 26,
  'mirae-electrical': 27,
  'coin-mining-den': 28,
  'goranis-scout-overlook': 29,
  'field-depot': 30,
  'doctor-office': 31,
  'hospital-chemical-lab-key': 32,
  'hospital-chemical-lockers': 32,
  'supreme-leader-card': 33,
  'hajin-art-center': 34,
  'iskra-control': 35,
  'chemist-armory': 36,
  'air-base-drc': 37,
  'militia-depot': 38,
  'jin-tae-lounge': 39,
  'jang-ui-power': 40,
  'shopping-drc': 41,
};

// Direct chapter timestamp links into BV1jixt6kEnX (Grid Hanex Bank double-vault + Roze route)
const GRID_VAULT_BILI: Record<string, number> = {
  'netshin-security-office': 137, // 2:17 Hotel Lucera 6 key spots -> 4:09 Netshin 14F
  'design-center-director': 378,  // 6:18 Minsok Art School 6 key spots -> 8:06 Hanwoori top floor
  'downtown-branch-lobby-main': 764, // 12:44 Downtown branch
};

export function biliDoor(key: Preview) {
  if (!key.id) return 'https://search.bilibili.com/all?keyword=' + encodeURIComponent('COD23 DMZ X01 ' + key.name);
  if (key.id in GRID_VAULT_BILI) return `https://www.bilibili.com/video/BV1jixt6kEnX/?t=${GRID_VAULT_BILI[key.id]}`;
  if (key.id in BILI_EPISODE) return `https://www.bilibili.com/video/BV1Etn46hEvE/?p=${BILI_EPISODE[key.id]}`;
  const id = key.poi === 'prison' ? 'BV1gcxy6rEaH' : 'BV1Etn46hEvE';
  return 'https://www.bilibili.com/video/' + id + '/';
}

export function biliLabel(key: Preview, tr: Translate) {
  if (!key.id) return tr('在 B 站搜索路线');
  if (key.id in GRID_VAULT_BILI) return tr('B 站 · 网格总行解谜直达');
  if (key.id in BILI_EPISODE) return tr('B 站 · 第 {n} 集实机路线', { n: BILI_EPISODE[key.id]! });
  return tr(key.poi === 'prison' ? 'B 站 · 监狱解谜' : 'B 站 · 钥匙房合集');
}

export function keyVideo(key: Preview) {
  return key.media?.video ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(`MW4 Hajin DMZ ${key.name} door location`)}`;
}

export function keyVideoLabel(key: Preview, tr: Translate) {
  if (key.media?.general) return tr('同类开门示范');
  return tr(key.media?.video ? '看路线视频' : '搜索钥匙路线视频');
}
