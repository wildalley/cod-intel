import { CLASSES, CLASS_NAMES, GROUPS, MODES, SRC_LABEL, TIERS, ladder, percent, type CamoModel, type CamoState, type Status, type Weapon } from '../../data/mp/camo';
import { downloadBlob, today } from '../../lib/storage';
import { camoName, weaponName } from '../../data/mp/arsenal';
import type { Lang } from '../../data/dmz/terms';
import { workbook, type Cell } from '../../lib/xlsx';
import { translate } from '../../lib/i18n';

// Both exports share one matrix: weapons as rows, the standard ladder as columns.
const SHORT: Record<string, string> = { mil: '军用', s1: '特殊1', s2: '特殊2', s3: '特殊3', gold: '黄金', plat: '白金', hb: '赤律', div: '分歧', mp1: '霞流', mp2: '原子', mp3: '猎户座', dmz1: '赤流', dmz2: '涟漪潮', dmz3: '日曜', wz1: '幻彩', wz2: '大马士革', wz3: '炽焰', p1: '黑曜', p2: '暮曜', p3: '苔曜', p4: '荧曜' };
const STATUS_TEXT: Record<Status, string> = { done: '已完成', active: '进行中', locked: '未解锁', side: '升级解锁' };

const matrixColumns = (model: CamoModel) => ladder('', 'ar').filter(model.visible).map(item => item.id);

function cellState(model: CamoModel, weapon: Weapon, id: string) {
  const item = weapon.challenges.find(c => c.id === id);
  if (!item) return null;
  return { item, done: model.isDone(weapon, item) };
}

export async function exportCamoImage(model: CamoModel, state: CamoState, lang: Lang = 'hans') {
  const tr = (zh: string, vars?: Record<string, string | number>) => translate(zh, lang, vars);
  if (document.fonts?.ready) await document.fonts.ready;
  const colors = { bg: '#0f0f10', surface: '#1e1e20', border: 'rgba(237,232,222,0.15)', text: '#edeae3', muted: '#74716a', accent: '#f26a2e', green: '#73b98c', yellow: '#f26a2e', onAccent: '#0f0f10' };
  const font = (size: number, weight = 500) => `${weight} ${size}px Inter, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`;
  const columns = matrixColumns(model);
  const list = model.weapons;
  const pad = 40, nameW = 190, countW = 86, rowH = 30, classH = 40;
  const cellW = Math.max(46, Math.min(62, Math.floor((1240 - pad * 2 - nameW - countW) / columns.length)));
  const width = pad * 2 + nameW + countW + cellW * columns.length;
  const tiers = TIERS.filter(([, , mode]) => mode === 'shared' || state.ui.modes.includes(mode));
  const tierCols = Math.min(tiers.length, Math.max(4, Math.floor((width - pad * 2) / 130)));
  const tierRows = Math.ceil(tiers.length / tierCols);
  const headerH = 122 + tierRows * 62 + 44;
  const groups = CLASSES.map(cls => ({ cls, items: list.filter(weapon => weapon.cls === cls.id) })).filter(group => group.items.length);
  const height = headerH + groups.reduce((sum, group) => sum + classH + group.items.length * rowH, 0) + 76;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(tr('浏览器不支持 Canvas'));
  ctx.scale(scale, scale);
  ctx.textBaseline = 'middle';
  const box = (x: number, y: number, w: number, h: number, r: number, fill?: string | null, stroke?: string | null) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  };
  const text = (value: string, x: number, y: number, size: number, color: string, weight: number, align: CanvasTextAlign = 'left', maxWidth?: number) => {
    ctx.font = font(size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y, maxWidth);
  };

  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, width, height);
  let done = 0, total = 0;
  for (const weapon of list) { const s = model.stats(weapon); done += s.done; total += s.total; }
  text('MODERN WARFARE 4 · CAMO PROGRESS', pad, 44, 12, colors.yellow, 700);
  text(tr('现代战争4 迷彩进度'), pad, 76, 28, colors.text, 800);
  text(`${percent(done, total)}%`, width - pad, 70, 34, colors.accent, 800, 'right');
  text(`${tr('{done} / {total} 项挑战 · {n} 把武器', { done, total, n: list.length })} · ${today()}`, pad, 108, 13, colors.muted, 500);
  const tierW = (width - pad * 2 - (tierCols - 1) * 10) / tierCols;
  tiers.forEach(([id, label, mode], index) => {
    let have = 0, of = 0;
    for (const weapon of list) { const cell = cellState(model, weapon, id); if (cell) { of += 1; if (cell.done) have += 1; } }
    const x = pad + (index % tierCols) * (tierW + 10);
    const y = 128 + Math.floor(index / tierCols) * 62;
    box(x, y, tierW, 52, 4, colors.surface, colors.border);
    text(mode === 'shared' ? tr(label) : `${tr(label)} · ${tr(MODES[mode])}`, x + 12, y + 16, 11, colors.muted, 600, 'left', tierW - 20);
    text(`${have}`, x + 12, y + 36, 18, colors.text, 800);
    ctx.font = font(18, 800);
    text(`/${of}`, x + 14 + ctx.measureText(`${have}`).width, y + 37, 11, colors.muted, 600);
  });

  let y = headerH - 18;
  columns.forEach((id, index) => text(tr(SHORT[id] ?? id), pad + nameW + index * cellW + cellW / 2, y, 11, colors.muted, 700, 'center', cellW - 4));
  text(tr('完成'), width - pad, y, 11, colors.muted, 700, 'right');
  y += 14;
  for (const group of groups) {
    const cs = model.classStats(group.cls.id);
    ctx.fillStyle = colors.border;
    ctx.fillRect(pad, y + 6, width - pad * 2, 1);
    text(tr(group.cls.name), pad, y + 24, 14, colors.text, 800);
    text(`${percent(cs.done, cs.total)}%`, width - pad, y + 24, 12, colors.accent, 700, 'right');
    y += classH;
    for (const weapon of group.items) {
      const s = model.stats(weapon);
      text(`${state.focus[weapon.id] ? '★ ' : ''}${weaponName(weapon.id, weapon.name, lang)}`, pad, y + rowH / 2, 13, s.complete ? colors.green : colors.text, 600, 'left', nameW - 12);
      columns.forEach((id, index) => {
        const cell = cellState(model, weapon, id);
        const x = pad + nameW + index * cellW + 3;
        const w = cellW - 6, h = rowH - 8, top = y + 4;
        if (!cell) { box(x, top, w, h, 3, null, colors.border); return; }
        if (cell.done) {
          box(x, top, w, h, 3, colors.green);
          text('✓', x + w / 2, top + h / 2 + 1, 13, colors.onAccent, 800, 'center');
          return;
        }
        if (model.statusOf(weapon, cell.item) === 'active') {
          box(x, top, w, h, 3, colors.surface, colors.yellow);
          text(tr('进行中'), x + w / 2, top + h / 2 + 1, 10, colors.yellow, 700, 'center', w - 4);
          return;
        }
        ctx.globalAlpha = 0.55;
        box(x, top, w, h, 3, colors.surface, colors.border);
        ctx.globalAlpha = 1;
      });
      text(`${s.done}/${s.total}`, width - pad, y + rowH / 2, 12, s.complete ? colors.green : colors.muted, 700, 'right');
      y += rowH;
    }
  }
  const legendY = height - 36;
  box(pad, legendY - 7, 14, 14, 3, colors.green);
  text(tr('已完成'), pad + 20, legendY, 11, colors.muted, 500);
  box(pad + 80, legendY - 7, 14, 14, 3, colors.surface, colors.yellow);
  text(tr('进行中'), pad + 100, legendY, 11, colors.muted, 500);
  box(pad + 160, legendY - 7, 14, 14, 3, colors.surface, colors.border);
  text(tr('未解锁'), pad + 180, legendY, 11, colors.muted, 500);
  text(`${location.host}${location.pathname}`, width - pad, legendY, 11, colors.muted, 500, 'right');
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error(tr('浏览器无法生成图片'));
  downloadBlob(blob, `mw4-camo-progress-${today()}.png`);
}

export function exportCamoXlsx(model: CamoModel, state: CamoState, lang: Lang = 'hans') {
  const tr = (zh: string, vars?: Record<string, string | number>) => translate(zh, lang, vars);
  const columns = matrixColumns(model);
  const columnLabels = Object.fromEntries(ladder('', 'ar').map(item => [item.id, camoName(item.name, lang)]));
  const summary: Cell[][] = [['类别', '武器', '正在练', '已完成', '总数', '完成度', '进行中', '进行中条件'].map(h => tr(h)).concat(columns.map(id => columnLabels[id] ?? id))];
  const detail: Cell[][] = [['类别', '武器', '分组', '迷彩', '解锁条件', '开放等级', '模式', '状态', '来源'].map(h => tr(h))];
  for (const weapon of model.weapons) {
    const s = model.stats(weapon);
    const now = s.active.length ? s.active : s.side;
    summary.push([
      tr(CLASS_NAMES[weapon.cls] ?? weapon.cls), weaponName(weapon.id, weapon.name, lang), state.focus[weapon.id] ? '★' : '', s.done, s.total,
      { v: s.total ? s.done / s.total : 0, s: 3 }, s.complete ? tr('全部完成') : now.map(item => camoName(item.name, lang)).join('; '), now.map(item => tr(item.req || '')).join('; '),
      ...columns.map((id): Cell => {
        const cell = cellState(model, weapon, id);
        if (!cell) return '—';
        if (cell.done) return { v: '✓', s: 2 };
        return model.statusOf(weapon, cell.item) === 'active' ? tr('进行中') : '';
      }),
    ]);
    for (const item of s.items) {
      const status = model.statusOf(weapon, item);
      const style = status === 'done' ? 2 : 0;
      detail.push([tr(CLASS_NAMES[weapon.cls] ?? weapon.cls), weaponName(weapon.id, weapon.name, lang), tr(GROUPS.find(([id]) => id === model.groupOf(item))?.[1] ?? ''), { v: camoName(item.name, lang), s: style }, [item.req, item.dmz].filter(Boolean).map(x => tr(x!)).join('; '),
        item.level ? Number(item.level) : '', tr(MODES[item.mode] ?? ''), { v: tr(STATUS_TEXT[status]), s: style }, tr(SRC_LABEL[item.src] ?? '')]);
    }
  }
  downloadBlob(workbook([
    { name: tr('武器汇总'), rows: summary, widths: [10, 20, 7, 8, 7, 8, 18, 36, ...columns.map(() => 11)] },
    { name: tr('挑战明细'), rows: detail, widths: [10, 20, 12, 28, 44, 9, 8, 10, 10] },
  ]), `mw4-camo-progress-${today()}.xlsx`);
}
