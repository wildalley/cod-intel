import phrases from 'opencc-js/dict/STPhrases';
import { packPhrases, unpackPhrases } from '../lib/phraseCodec';
import { convertTaiwan } from '../lib/taiwan';
import { describe, expect, it } from 'vitest';
import { Converter } from 'opencc-js/cn2t';
import { makeConverter } from '../lib/hant';

const convert = makeConverter(convertTaiwan);

it('preserves every OpenCC phrase and its segmentation order', () => {
  const packed = packPhrases(phrases);
  expect(packed.length).toBeLessThan(phrases.length);
  expect(unpackPhrases(packed) === phrases).toBe(true);
  const input = '冲击烟雾、搜索、刷新点、发型、干员与数据';
  expect(convertTaiwan(input)).toBe(Converter({from:'cn',to:'twp'})(input));
});

describe('Traditional conversion', () => {
  it('uses Taiwan vocabulary', () => {
    expect(convert('搜索武器、添加配方、导出图片、恢复默认、数据')).toBe('搜尋武器、新增配方、匯出圖片、恢復預設、資料');
  });

  it('keeps game and site terms OpenCC would misread', () => {
    expect(convert('刷新点、专属钥匙')).toBe('刷新點、專屬鑰匙');
    expect(convert('无固定刷新点')).toBe('無固定刷新點');
    expect(convert('武器参数与图片')).toBe('武器參數與圖片');
    expect(convert('设施类型')).toBe('設施類型');
    expect(convert('取自 DMZ Codex 的地图标点')).toBe('取自 DMZ Codex 的地圖標點');
    expect(convert('官方只说明了规则')).toBe('官方只說明了規則');
    expect(convert('重装甲运输直升机')).toBe('重裝甲運輸直升機');
    expect(convert('火车与单轨仍在运行。')).toBe('火車與單軌仍在運行。');
    expect(convert('翻转游戏规则')).toBe('翻轉遊戲規則');
  });

  it('leaves official Traditional names alone', () => {
    expect(convert('死寂鎮 · 和諧破裂')).toBe('死寂鎮 · 和諧破裂');
  });
});
