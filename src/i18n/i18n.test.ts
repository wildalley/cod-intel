import { loadEnglish } from '../lib/english';
import { describe, expect, it } from 'vitest';
import { translate } from '../lib/i18n';

await loadEnglish();

describe('translate', () => {
  it('fills placeholders and leaves Chinese as written', () => {
    expect(translate('导入失败：{error}', 'hans', { error: 'x' })).toBe('导入失败：x');
    expect(translate('导入失败：{error}', 'en', { error: 'x' })).toBe('Import failed: x');
  });

  it('translates numbered challenge text through patterns, reordering when asked', () => {
    expect(translate('爆头击杀 50 次', 'en')).toBe('50 headshot kills');
    expect(translate('40mm 榴弹击杀 30 次', 'en')).toBe('30 kills with 40mm grenades');
    expect(translate('3 秒内击杀 2 人，共 10 次', 'en')).toBe('Get 2 kills within 3 seconds, 10 times');
    expect(translate('全部 3/33', 'en')).toBe('All 3/33');
  });
});
