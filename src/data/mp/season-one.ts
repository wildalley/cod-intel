import type { OfficialWeapon } from './arsenal';

const attachments = {
  en: ['Optic', 'Muzzle', 'Barrel', 'Underbarrel', 'Magazine', 'Rear Grip', 'Stock', 'Laser', 'Ammunition'],
  hans: ['瞄具', '膛口装置', '枪管', '枪管下挂', '弹匣', '后握把', '枪托', '激光指示器', '弹药'],
  hant: ['瞄準鏡', '槍口', '槍管', '下掛', '彈匣', '後握把', '槍托', '雷射', '彈藥'],
};

export const SEASON_ONE_WEAPONS: OfficialWeapon[] = [
  {
    name: { en: 'Cronen Osprey', hans: '克罗南鱼鹰', hant: 'Cronen Osprey' },
    levels: 70, rounds: 30, reserve: 90, rpm: 882, unlock: null,
    unlockText: '第 1 赛季战斗通行证 · 16 阶',
    attachments,
    desc: {
      en: 'A high-rate 5.56 assault rifle with upward-right recoil during sustained fire.',
      hans: '高射速 5.56 突击步枪，持续射击时向右上方偏移。',
      hant: '高射速 5.56 突擊步槍，持續射擊時向右上方偏移。',
    },
    apex: {
      name: { en: 'Cronen Helix Mk. II', hans: 'Cronen Helix Mk. II', hant: 'Cronen螺旋Ⅱ型' },
      desc: { en: 'The dual-barrel receiver fires on both pull and release.', hans: '双枪管机匣在扣下和松开扳机时各射击一次。', hant: '雙槍管機匣在扣下和鬆開扳機時各射擊一次。' },
    },
    image: '/img/official/MW4-SEASON-1-ANNOUNCEMENT-025.webp', thumb: '/img/arsenal/weapon-cronen-osprey.webp',
  },
  {
    name: { en: 'CSG-35', hans: 'CSG-35', hant: 'CSG-35' },
    levels: 42, rounds: 28, reserve: 112, rpm: 1200, unlock: null,
    unlockText: '第 1 赛季战斗通行证 · 36 阶',
    attachments: { en: attachments.en.filter(v => v !== 'Barrel'), hans: attachments.hans.filter(v => v !== '枪管'), hant: attachments.hant.filter(v => v !== '槍管') },
    desc: {
      en: 'A rapid-fire SMG with a 1,200 RPM cyclic rate and stronger recoil at range.',
      hans: '射速达 1,200 发/分钟的冲锋枪，拉远距离后更难控制。',
      hant: '射速達 1,200 發/分鐘的衝鋒槍，拉遠距離後更難控制。',
    },
    apex: {
      name: { en: 'CSG Crossfire', hans: 'CSG 交叉火力', hant: 'CSG交叉火網' },
      desc: { en: 'Enables dual wield at the cost of accuracy.', hans: '允许双持，以命中精度换取火力。', hant: '允許雙持，以命中精準度換取火力。' },
    },
    image: '/img/official/MW4-SEASON-1-ANNOUNCEMENT-027.webp', thumb: '/img/arsenal/weapon-csg-35.webp',
  },
  {
    name: { en: 'JAK 12', hans: 'JAK12', hant: 'JAK 12' },
    levels: 60, rounds: 8, reserve: 16, rpm: 323, unlock: null,
    unlockText: '圣诞大战 · 免费活动通行证',
    attachments,
    desc: {
      en: 'A full-auto open-bolt shotgun. The December 14 DMZ patch cut its listed maximum damage from 100 to 46.',
      hans: '全自动开膛待击霰弹枪。12 月 14 日的 DMZ 补丁将最大伤害从 100 下调到 46。',
      hant: '全自動開放式槍機霰彈槍。12 月 14 日的 DMZ 更新將最大傷害從 100 下調到 46。',
    },
    apex: {
      name: { en: 'JAK Barrage', hans: 'JAK 弹幕', hant: 'JAK 彈幕' },
      desc: { en: 'Fires adhesive explosives and blocks the laser slot.', hans: '发射黏附炸弹，同时禁用激光槽。', hant: '發射黏著炸藥，且與雷射配件衝突。' },
    },
    image: '/img/official/MW4-S1RELOADED-ANNOUNCEMENT-019.webp', thumb: '/img/arsenal/weapon-jak-12.webp',
  },
  {
    name: { en: 'ZLR Talonhawk', hans: '座利罗鹰爪斧', hant: 'ZLR鷹爪戰斧' },
    levels: 46, rounds: null, reserve: null, rpm: null, unlock: null,
    unlockText: '圣诞大战 · 免费活动通行证',
    attachments: { en: [], hans: [], hant: [] },
    desc: {
      en: 'A high-carbon steel melee axe with a reinforced handle.',
      hans: '配有加固握柄的高碳钢近战斧。',
      hant: '採用高碳鋼並配有強化握把的近戰斧。',
    },
    apex: null,
    image: '/img/official/MW4-S1RELOADED-ANNOUNCEMENT-022.webp', thumb: '/img/arsenal/weapon-zlr-talonhawk.webp',
  },
];

export const M4_SEASON_APEX = {
  name: { en: 'M16 Burst', hans: 'M16 点射', hant: 'M16 點放' },
  desc: {
    en: 'An event-pass Apex receiver that converts the M4 to burst fire for better stability at range.',
    hans: '通过活动通行证解锁，把 M4 改为中远距离更稳定的点射模式。',
    hant: '透過活動通行證解鎖，把 M4 改為在中遠距離更穩定的點放模式。',
  },
};
