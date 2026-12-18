import type { DmzKey } from '../../data/dmz/keys';
import type { useT } from '../../lib/i18n';

export type Preview = Pick<DmzKey, 'name' | 'media' | 'grid' | 'place'> & Partial<Pick<DmzKey, 'id' | 'poi'>>;
export type Translate = ReturnType<typeof useT>;

export function biliDoor(key: Preview) {
  if (!key.id) return 'https://search.bilibili.com/all?keyword=' + encodeURIComponent('COD23 DMZ X01 ' + key.name);
  const id = key.poi === 'prison' ? 'BV1gcxy6rEaH' : key.id === 'roze-armory' ? 'BV1jixt6kEnX' : 'BV1Etn46hEvE';
  return 'https://www.bilibili.com/video/' + id + '/';
}

export function biliLabel(key: Preview, tr: Translate) {
  if (!key.id) return tr('在 B 站搜索路线');
  return tr(key.poi === 'prison' ? 'B 站 · 监狱解谜' : key.id === 'roze-armory' ? 'B 站 · 网格区路线' : 'B 站 · 钥匙房合集');
}

export function keyVideo(key: Preview) {
  return key.media?.video ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(`MW4 Hajin DMZ ${key.name} door location`)}`;
}

export function keyVideoLabel(key: Preview, tr: Translate) {
  if (key.media?.general) return tr('同类开门示范');
  return tr(key.media?.video ? '看路线视频' : '搜索钥匙路线视频');
}
