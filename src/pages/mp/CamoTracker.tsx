import { Check, CheckCheck, SlidersHorizontal, Star as StarIcon, ZoomIn } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Card } from '../../components/ui/card';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { GameIcon, type GameId } from '../../components/GameIcon';
import { MW4_CAMO_GUIDE, type LegacyGameId } from '../../data/mp/camo-catalog';
import { LegacyCamoView } from './LegacyCamoView';
import { SOURCES } from '../../data/sources';
import { useConfirm } from '../../components/ui/confirm';
import { Modal } from '../../components/ui/lazy-dialog';
import { Input, TextArea, Quantity } from '../../components/ui/fields';
import { ChoiceGroup } from '../../components/ui/choice-group';
import { Disclosure } from '../../components/ui/disclosure';
import { Checkbox } from '../../components/ui/checkbox';
import { Meter } from '../../components/ui/progress';
import { FilterSwitch } from '../../components/ui/switch';
import { FilterMenu } from '../../components/ui/filter-menu';
import { Button } from '../../components/ui/button';
import { weaponBuilds } from '../../data/mp/loadouts';
import { Link, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import '../../styles/camo.css';
import { PageHead } from '../../components/PageHead';
import { SearchBox } from '../../components/Search';
import { useToast } from '../../components/Toast';
import { useT } from '../../lib/i18n';
import { BackupControls } from '../../components/Backup';
import { usePersistentState } from '../../lib/storage';
import { useLang } from '../../lib/lang';
import type { Lang } from '../../data/dmz/terms';
import {
  CAMO_STORE, MILITARY_LEVELS, TIERS, COMPLETIONIST_TARGET, CLASSES, CLASS_NAMES, MODES, SRC_LABEL, blankCamo, createModel, normalizeCamo, percent, shortName, slug, ladder,
  type CamoModel, type CamoState, type Challenge, type LiveChallenge, type Mode, type Src, type Weapon,
} from '../../data/mp/camo';
import { ARSENAL, camoImage, camoName, camoThumb, officialWeapon, pick, weaponName } from '../../data/mp/arsenal';
import { exportCamoImage, exportCamoXlsx } from './camoExport';
import { Lightbox as LightboxView, type LightboxState } from '../../components/Lightbox';

type Editing = { weapon: Weapon; item: LiveChallenge | null } | null;
type Filter = 'all' | 'active' | 'complete' | 'untouched';
type Lightbox = LightboxState;
type Mw4ModeTab = 'mp' | 'dmz' | 'wz' | 'pres';
type Mw4View = 'tracker' | 'atlas';

const CAMO_GAMES: readonly GameId[] = ['MW4', 'BO7', 'BO6', 'MW3', 'MW2'];
const FILTERS: Record<Filter, string> = { all: '全部', active: '进行中', complete: '已完成', untouched: '未开始' };

const MW4_MODE_TABS: readonly { id: Mw4ModeTab; label: string; capstone: string; enCapstone: string }[] = [
  { id: 'mp', label: '多人', capstone: '重铸猎户座', enCapstone: 'Orion Reforged' },
  { id: 'dmz', label: 'DMZ', capstone: '日曜', enCapstone: 'Helio' },
  { id: 'wz', label: '战区', capstone: '炽焰', enCapstone: 'Empyros' },
  { id: 'pres', label: '武器巅峰', capstone: '荧曜', enCapstone: 'Pyroclast Cascade' },
];

// Ladder tiles across the top for each mode tab.
const LADDER_TILES: readonly [string, string, Mode][] = [
  ['gold', 'Gold', 'shared'], ['plat', 'Platinum', 'shared'], ['hb', 'Harmonic Break', 'shared'], ['div', 'Divergence', 'shared'],
  ['mp1', 'Mercurial Drift', 'mp'], ['mp2', 'Polyatomic Reforged', 'mp'], ['mp3', 'Orion Reforged', 'mp'],
  ['dmz1', 'Chiral', 'dmz'], ['dmz2', 'Ripple Tide', 'dmz'], ['dmz3', 'Helio', 'dmz'],
  ['wz1', 'Parallax', 'wz'], ['wz2', 'Damascus Reforged', 'wz'], ['wz3', 'Empyros', 'wz'],
  ['p1', 'Pyroclast', 'pres'], ['p2', 'Pyroclast Terminus', 'pres'], ['p3', 'Pyroclast Scatter', 'pres'], ['p4', 'Pyroclast Cascade', 'pres'],
];

const TIER_SWATCH: Record<string, string> = {
  mil: 'linear-gradient(135deg, #2d343e 0%, #4b5563 50%, #1f242c 100%)',
  s1: 'linear-gradient(135deg, #1d3557 0%, #457b9d 55%, #264653 100%)',
  s2: 'linear-gradient(135deg, #2b2d42 0%, #6c757d 55%, #1d3557 100%)',
  s3: 'linear-gradient(135deg, #3c1642 0%, #086375 55%, #1dd3b0 100%)',
  gold: 'linear-gradient(135deg, #7c5206 0%, #f5c84c 45%, #b88014 75%, #ffe694 100%)',
  plat: 'linear-gradient(135deg, #475569 0%, #f1f5f9 48%, #94a3b8 78%, #334155 100%)',
  hb: 'linear-gradient(135deg, #7f1d1d 0%, #f87171 48%, #1e1b4b 85%)',
  div: 'radial-gradient(circle at 30% 35%, #c084fc, #6d28d9 45%, #0f0728 85%)',
};

function reqForMode(item: Challenge, mode: Mw4ModeTab): string {
  if (mode === 'dmz') return item.dmz ?? item.req;
  if (mode === 'wz') return item.wz ?? item.req;
  return item.req;
}

function itemBelongsToTab(item: Challenge, tab: Mw4ModeTab): boolean {
  if (tab === 'pres') return item.mode === 'pres';
  return item.mode === 'shared' || item.mode === tab;
}

export default function CamoTracker() {
  const tr = useT();
  const [params, setParams] = useSearchParams();
  const requested = params.get('weapon');
  const requestedGame = params.get('game')?.toUpperCase() as GameId | undefined;
  const activeGame: GameId = requested ? 'MW4' : CAMO_GAMES.includes(requestedGame as GameId) ? requestedGame! : 'MW4';

  const switchGame = (next: GameId) => {
    if (next === 'MW4') setParams({}, { replace: true });
    else setParams({ game: next }, { replace: true });
  };

  return (
    <div className="camo">
      <PageHead
        cover="/img/arsenal/weapon-han-86.webp"
        eyebrow={`${activeGame} · Camo Tracker`}
        title={tr('迷彩解锁追踪')}
        actions={activeGame === 'MW4' ? <Button asChild variant="secondary" size="sm"><Link to="/mp/weapons">{tr('武器一览')} →</Link></Button> : undefined}
      >
        {tr('支持 MW4、BO7、BO6、MW3 与 MW2 全世代迷彩图鉴、前置条件与本地进度追踪。')}
      </PageHead>

      <nav className="camo-game-nav" aria-label={tr('按作品筛选')}>
        {CAMO_GAMES.map(g => (
          <button
            key={g}
            type="button"
            className="camo-game-btn"
            aria-label={g}
            aria-current={activeGame === g ? 'page' : undefined}
            onClick={() => switchGame(g)}
          >
            <GameIcon game={g} size={18} />
          </button>
        ))}
      </nav>

      {activeGame === 'MW4' ? <Mw4CamoTracker requested={requested} /> : <LegacyCamoView key={activeGame} game={activeGame as LegacyGameId} />}
    </div>
  );
}

function Mw4CamoTracker({ requested }: { requested: string | null }) {
  const tr = useT();
  const { value: state, set, saved } = usePersistentState<CamoState>(CAMO_STORE, blankCamo, normalizeCamo);
  const model = useMemo(() => createModel(state), [state]);
  const { lang } = useLang();
  const en = lang === 'en';

  const initialTab = (['mp', 'dmz', 'wz', 'pres'] as const).find(m => state.ui.modes.includes(m)) ?? 'mp';
  const [modeTab, setModeTab] = useState<Mw4ModeTab>(initialTab);
  const [view, setView] = useState<Mw4View>('tracker');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [addingWeapon, setAddingWeapon] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<Lightbox>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  const ui = (patch: Partial<CamoState['ui']>) => set(prev => ({ ...prev, ui: { ...prev.ui, ...patch } }));

  const switchModeTab = (next: Mw4ModeTab) => {
    setModeTab(next);
    ui({ modes: [next] });
  };

  useEffect(() => {
    const w = requested && model.weaponById(requested);
    if (w) {
      setQuery('');
      setFilter('all');
      set(prev => ({ ...prev, ui: { ...prev.ui, cls: w.cls, sel: w.id } }));
      setInspectingId(w.id);
    }
  }, [requested, set]);

  const name = (weapon: Weapon) => weaponName(weapon.id, weapon.name, lang);
  const camo = (item: Challenge) => camoName(item.name, lang);

  const tabItems = (weapon: Weapon) => weapon.challenges.filter(c => itemBelongsToTab(c, modeTab));

  const weaponStats = (weapon: Weapon) => {
    const items = tabItems(weapon);
    const doneItems = items.filter(c => model.isDone(weapon, c));
    const nextItem = items.find(c => !model.isDone(weapon, c) && c.id !== 'mil') ?? items.find(c => !model.isDone(weapon, c)) ?? null;
    return {
      items,
      done: doneItems.length,
      total: items.length,
      complete: items.length > 0 && doneItems.length === items.length,
      nextItem,
    };
  };

  const q = query.trim().toLowerCase();
  const listed = model.weapons.filter(weapon => {
    if (q) {
      const names = [weapon.name, name(weapon), CLASS_NAMES[weapon.cls] ?? ''].map(n => n.toLowerCase());
      if (!names.some(n => n.includes(q))) return false;
    } else if (state.ui.cls === 'focus') {
      if (!state.focus[weapon.id]) return false;
    } else if (weapon.cls !== state.ui.cls) {
      return false;
    }
    const s = weaponStats(weapon);
    if (filter === 'complete' && !s.complete) return false;
    if (filter === 'active' && (s.complete || s.done === 0)) return false;
    if (filter === 'untouched' && s.done > 0) return false;
    return !(state.ui.hideDone && s.complete);
  });

  const toggle = (weapon: Weapon, item: LiveChallenge, checked: boolean) => {
    const before = state.prog;
    const wasDone = model.isDone(weapon, item);
    const next: CamoState = { ...state, prog: { ...state.prog, [item.key]: { d: checked } } };
    const nextModel = createModel(next);
    const nextWeapon = nextModel.weaponById(weapon.id)!;
    const nextItem = nextWeapon.challenges.find(c => c.key === item.key)!;
    const nowDone = nextModel.isDone(nextWeapon, nextItem);
    if (!checked && item.auto && nowDone) {
      return toast.show({ message: tr('分歧按全部武器的赤律（和谐破碎）自动统计；取消对应武器的赤律，或在“编辑”里修改条件。') });
    }
    set(next);
    const message = nowDone && !wasDone
      ? `✓ ${name(weapon)} · ${camo(item)} ${tr('完成')}`
      : tr('已取消 {what}', { what: `${name(weapon)} · ${camo(item)}` });
    toast.show({ message, undo: () => set(prev => ({ ...prev, prog: before })) });
  };

  const toggleAllForWeapon = (weapon: Weapon) => {
    const s = weaponStats(weapon);
    const before = state.prog;
    const nextProg = { ...state.prog };
    const markAll = !s.complete;
    for (const item of s.items) {
      if (item.auto) continue;
      nextProg[item.key] = { d: markAll };
    }
    set({ ...state, prog: nextProg });
    toast.show({
      message: markAll
        ? `✓ ${name(weapon)} · ${tr('已标记全部完成')}`
        : tr('已重置 {what}', { what: name(weapon) }),
      undo: () => set(prev => ({ ...prev, prog: before })),
    });
  };

  const focus = (id: string) => set(prev => ({ ...prev, focus: toggleFocus(prev.focus, id) }));

  const exportImage = async () => {
    setBusy(true);
    try { await exportCamoImage(model, state, lang); } catch (error) { return toast.show({ message: tr('导出图片失败：{error}', { error: String(error instanceof Error ? error.message : error) }) }); } finally { setBusy(false); }
  };
  const exportXlsx = () => { try { exportCamoXlsx(model, state, lang); } catch (error) { return toast.show({ message: tr('导出 Excel 失败：{error}', { error: String(error instanceof Error ? error.message : error) }) }); } };

  let done = 0, total = 0;
  for (const weapon of model.weapons) { const s = weaponStats(weapon); done += s.done; total += s.total; }
  const overall = percent(done, total);
  const focusCount = model.weapons.filter(w => state.focus[w.id]).length;

  const activeModeMeta = MW4_MODE_TABS.find(m => m.id === modeTab) ?? MW4_MODE_TABS[0]!;
  const activeLadder = LADDER_TILES.filter(([, , mode]) => modeTab === 'pres' ? mode === 'pres' : mode === 'shared' || mode === modeTab);

  // Representative weapon in the active class to render class-level mode briefing strip
  const sampleWeapon = state.ui.cls !== 'focus' ? model.weapons.find(w => w.cls === state.ui.cls) : undefined;
  const briefTiers = useMemo(() => {
    if (!sampleWeapon) return [];
    const items = tabItems(sampleWeapon);
    // Keep representative milestones (Military, Special summary, Gold, Platinum, Harmonic Break, Divergence, Mastery / Prestige)
    const out: { id: string; title: string; req: string; thumb?: string; full?: string; swatch: string }[] = [];
    for (const item of items) {
      if (item.id === 's2' || item.id === 's3') continue;
      const thumb = camoThumb(item.name);
      const full = camoImage(item.name);
      if (item.id === 's1') {
        out.push({
          id: 'specials',
          title: tr('3 个特殊迷彩'),
          req: modeTab === 'dmz'
            ? tr('DMZ：每把武器 3 项专属特殊条件（AI 计入，目标数高于多人）')
            : modeTab === 'wz'
              ? tr('战区：每把武器 3 项专属特殊条件（玩家消灭按战区标准计入）')
              : tr('多人：每把武器 3 项专属特殊条件（达到标注等级后三项可同时推进）'),
          swatch: TIER_SWATCH.s1!,
        });
        continue;
      }
      out.push({
        id: item.id,
        title: camo(item),
        req: tr(reqForMode(item, modeTab)),
        thumb,
        full,
        swatch: TIER_SWATCH[item.id] ?? TIER_SWATCH.div!,
      });
    }
    return out;
  }, [sampleWeapon, modeTab, lang]);

  const inspectingWeapon = inspectingId ? model.weaponById(inspectingId) ?? null : null;

  return (
    <>
      <section className="panel camo-summary">
        <div className="camo-mode-bar">
          <ChoiceGroup<Mw4ModeTab>
            className="tabs"
            label={tr('模式')}
            value={modeTab}
            onChange={switchModeTab}
            options={MW4_MODE_TABS.map(m => ({
              value: m.id,
              className: 'tab',
              content: (
                <>
                  <span>{tr(m.label)}</span>
                  <small>{en ? m.enCapstone : tr(m.capstone)}</small>
                </>
              ),
            }))}
          />
          <ChoiceGroup<Mw4View>
            className="camo-seg"
            label={tr('视图')}
            value={view}
            onChange={setView}
            options={[
              { value: 'tracker', content: tr('进度追踪') },
              { value: 'atlas', content: tr('迷彩图鉴与条件') },
            ]}
          />
        </div>

        <div className="camo-summary-head">
          <div>
            <div className="camo-kicker">{tr(activeModeMeta.label)} · {tr('总完成度')}</div>
            <strong className="mono camo-overall">{overall}<small>%</small></strong>
          </div>
          <div className="camo-summary-meta">
            <span className="dim">{tr('{done} / {total} 项挑战 · {n} 把武器', { done, total, n: model.weapons.length })}</span>
            <Meter label={tr('全部挑战完成度')} value={overall} />
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Badge variant="accent">{tr('大师门槛')} · {COMPLETIONIST_TARGET}</Badge>
            <Button size="sm" disabled={busy} onClick={exportImage}>{tr('导出图片')}</Button>
            <Button size="sm" onClick={exportXlsx}>{tr('导出 Excel')}</Button>
          </div>
        </div>

        <div className="camo-ladder" aria-label={tr('迷彩阶梯')}>
          {activeLadder.map(([id, camoKey]) => {
            let have = 0, of = 0;
            for (const weapon of model.weapons) {
              const item = weapon.challenges.find(c => c.id === id);
              if (!item) continue;
              of += 1;
              if (model.isDone(weapon, item)) have += 1;
            }
            const target = id === 'div' ? COMPLETIONIST_TARGET : of;
            const thumb = camoThumb(camoKey);
            const full = camoImage(camoKey);
            return (
              <button
                type="button"
                key={id}
                className={`camo-tile tier-${id.replace(/\d$/, '')}${have >= target && target ? ' complete' : ''}`}
                onClick={() => full && setLightbox({ src: full, caption: `${camoName(camoKey, lang)} · ${tr('官方展示图')}` })}
                title={tr('查看官方展示图')}
              >
                {thumb && <img src={thumb} alt={camoName(camoKey, lang)} loading="lazy" />}
                <span className="camo-tile-body">
                  <span className="camo-tile-name">
                    {camoName(camoKey, lang)}
                    {!en && <em>{camoKey}</em>}
                  </span>
                  <strong className="mono">{have}<small>/{target}</small></strong>
                </span>
                <i className="camo-tile-bar" style={{ width: `${percent(Math.min(have, target), target)}%` }} />
              </button>
            );
          })}
        </div>
      </section>

      {view === 'tracker' ? (
        <section className="panel camo-browser" aria-label={tr('武器与挑战')}>
          <div className="camo-toolbar">
            <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索武器（中英文都可以）')} />
            <ChoiceGroup<Filter>
              className="camo-seg"
              label={tr('按状态筛选')}
              value={filter}
              onChange={setFilter}
              options={(Object.keys(FILTERS) as Filter[]).map(value => ({ value, content: tr(FILTERS[value]) }))}
            />
            <FilterSwitch checked={state.ui.hideDone} onChange={hideDone => ui({ hideDone })} label={tr('隐藏已完成')} />
            <Button variant="outline" onClick={() => setAddingWeapon(q ? 'ar' : state.ui.cls)}>{tr('＋ 添加武器')}</Button>
          </div>

          <ChoiceGroup
            className="tabs camo-tabs"
            label={tr('武器类别')}
            value={q ? '' : state.ui.cls}
            onChange={cls => { setQuery(''); ui({ cls }); }}
            options={[
              { value: 'focus', className: 'tab', content: <>{tr('★ 正在练')}<small>{focusCount}</small></> },
              ...CLASSES.map(cls => {
                const groupWeapons = model.weapons.filter(w => w.cls === cls.id);
                let d = 0, t = 0;
                for (const w of groupWeapons) { const s = weaponStats(w); d += s.done; t += s.total; }
                const p = percent(d, t);
                return {
                  value: cls.id,
                  className: 'tab',
                  content: (
                    <>
                      <span>{tr(cls.name)}</span>
                      <small>{p}%</small>
                      <i className="camo-tab-bar" style={{ width: `${p}%` }} />
                    </>
                  ),
                };
              }),
            ]}
          />

          {/* Active Mode + Class Unlock Conditions Briefing Strip */}
          {sampleWeapon && !q && briefTiers.length > 0 && (
            <div className="legacy-class-brief">
              <div className="legacy-class-brief-head">
                <Badge variant="accent">{tr(activeModeMeta.label)}</Badge>
                <strong>{tr(CLASS_NAMES[state.ui.cls] ?? '')} · {tr('当前模式解锁条件')}</strong>
              </div>
              <div className="legacy-class-rules">
                {briefTiers.map(tier => (
                  <div key={tier.id} className="legacy-class-rule">
                    <button
                      type="button"
                      className="legacy-rule-thumb"
                      style={{ background: tier.swatch }}
                      onClick={() => tier.full && setLightbox({ src: tier.full, caption: `${tier.title} — ${tier.req}` })}
                      disabled={!tier.full}
                      title={tier.full ? tr('查看官方展示图') : undefined}
                    >
                      {tier.thumb && <img src={tier.thumb} alt="" loading="lazy" />}
                    </button>
                    <div>
                      <strong>{tier.title}</strong>
                      <span>{tier.req}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="legacy-camo-grid">
            {listed.map(weapon => {
              const s = weaponStats(weapon);
              const official = officialWeapon(weapon.id);
              const display = name(weapon);
              const starred = Boolean(state.focus[weapon.id]);
              return (
                <Card key={weapon.id} className={`legacy-weapon-card${s.complete ? ' complete' : ''}`}>
                  <div className="legacy-weapon-head">
                    <div className="mw4-weapon-title">
                      {official?.thumb && (
                        <button
                          type="button"
                          className="mw4-weapon-thumb"
                          onClick={() => official.image && setLightbox({ src: official.image, caption: `${display} · ${tr('官方武器图')}` })}
                          title={tr('查看官方武器图')}
                        >
                          <img src={official.thumb} alt="" loading="lazy" />
                        </button>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <strong>{display}</strong>
                        <small className="mono">{s.done} / {s.total}{q ? ` · ${tr(CLASS_NAMES[weapon.cls] ?? '')}` : ''}</small>
                      </div>
                    </div>
                    <div className="row" style={{ gap: 4, flex: 'none' }}>
                      <Button
                        size="sm"
                        variant={s.complete ? 'primary' : 'outline'}
                        onClick={() => toggleAllForWeapon(weapon)}
                        title={tr('一键标记整把武器')}
                      >
                        <CheckCheck size={14} aria-hidden />
                        {tr(s.complete ? '已完成' : '全选')}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={tr('详情与编辑')}
                        title={tr('详情与编辑')}
                        onClick={() => setInspectingId(weapon.id)}
                      >
                        <SlidersHorizontal size={14} aria-hidden />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-pressed={starred}
                        aria-label={tr(starred ? '移出正在练' : '加入正在练')}
                        onClick={() => focus(weapon.id)}
                      >
                        <StarIcon size={15} fill={starred ? 'currentColor' : 'none'} aria-hidden />
                      </Button>
                    </div>
                  </div>

                  <Meter label={display} value={s.done} max={s.total} />

                  {s.nextItem ? (
                    <div className="legacy-next-req">
                      <span className="legacy-next-label">
                        {tr('当前挑战')} · {camo(s.nextItem)}
                        {s.nextItem.level ? ` (Lv ${s.nextItem.level})` : ''}
                      </span>
                      <p>{tr(reqForMode(s.nextItem, modeTab))}</p>
                    </div>
                  ) : (
                    <div className="legacy-next-req done">
                      <span className="legacy-next-label">{tr('全部完成')}</span>
                    </div>
                  )}

                  <div className="legacy-tier-pills">
                    {s.items.map(item => {
                      const checked = model.isDone(weapon, item);
                      const label = shortName(camo(item));
                      const thumb = camoThumb(item.name);
                      const req = tr(reqForMode(item, modeTab));
                      return (
                        <button
                          key={item.key}
                          type="button"
                          className={`legacy-tier-pill${checked ? ' done' : ''}`}
                          aria-pressed={checked}
                          title={`${camo(item)}${item.level ? ` (Lv ${item.level})` : ''} — ${req}`}
                          onClick={() => toggle(weapon, item, !checked)}
                        >
                          <span className="legacy-pill-dot" style={{ background: TIER_SWATCH[item.id] ?? TIER_SWATCH.div }} aria-hidden="true">
                            {thumb && <img src={thumb} alt="" loading="lazy" />}
                          </span>
                          <span>{label}</span>
                          {checked && <Check size={13} aria-hidden />}
                        </button>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>

          {!listed.length && (
            <FilterEmpty
              message={q ? tr('没有找到“{q}”。', { q: query }) : tr('没有符合筛选条件的武器。')}
              reset={() => { setQuery(''); setFilter('all'); ui({ hideDone: false, ...(state.ui.cls === 'focus' ? { cls: 'ar' } : {}) }); }}
            />
          )}
        </section>
      ) : (
        <section className="panel stack" aria-label={tr('迷彩图鉴与条件')}>
          <div className="spread" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ fontSize: 19 }}>{tr('MW4 迷彩图鉴与完整条件')}</h2>
              <p className="note" style={{ marginTop: 4 }}>{tr('点击任意高清迷彩图可放大查看，上方切换模式可同步查看多人、DMZ、战区与武器巅峰线。')}</p>
            </div>
            <Badge variant="accent">{tr(activeModeMeta.label)}</Badge>
          </div>
          <div className="camo-atlas-grid">
            {MW4_CAMO_GUIDE.filter(entry => modeTab === 'pres' ? entry.mode === 'pres' : entry.mode === 'shared' || entry.mode === modeTab).map((entry, idx) => {
              const thumb = camoThumb(entry.camoKey);
              const full = camoImage(entry.camoKey);
              let have = 0, of = 0;
              for (const weapon of model.weapons) {
                const item = weapon.challenges.find(c => c.id === entry.id);
                if (!item) continue;
                of += 1;
                if (model.isDone(weapon, item)) have += 1;
              }
              return (
                <article key={entry.id} className="camo-atlas-card">
                  <button
                    type="button"
                    className="camo-atlas-swatch camo-atlas-media"
                    onClick={() => full && setLightbox({ src: full, caption: `${camoName(entry.camoKey, lang)} · ${tr('官方展示图')}` })}
                    title={tr('查看官方展示图')}
                  >
                    {thumb && <img src={thumb} alt={entry.camoKey} loading="lazy" />}
                    <span className="camo-atlas-step mono">T{idx + 1}</span>
                    <span className="row" style={{ gap: 6, position: 'relative', zIndex: 1 }}>
                      <Badge variant="accent">{tr(MODES[entry.mode])}</Badge>
                      <span className="camo-atlas-zoom" aria-hidden="true"><ZoomIn size={14} /></span>
                    </span>
                  </button>
                  <div className="camo-atlas-body">
                    <div className="spread">
                      <strong>{camoName(entry.camoKey, lang)}</strong>
                      <span className="mono muted">{have}/{entry.id === 'div' ? COMPLETIONIST_TARGET : of}</span>
                    </div>
                    {!en && <small className="mono muted">{entry.camoKey}</small>}
                    <p className="camo-atlas-gate">{tr('前置')}：{en ? entry.gateEn : entry.gateZh}</p>
                    <p className="camo-atlas-req">{en ? entry.reqEn : entry.reqZh}</p>
                    {entry.altZh && <p className="camo-row-dmz">{en ? entry.altEn : entry.altZh}</p>}
                    {entry.wzZh && <p className="camo-row-wz">{en ? entry.wzEn : entry.wzZh}</p>}
                  </div>
                </article>
              );
            })}
          </div>
          <div className="camo-gallery">
            {ARSENAL.galleries.map(gallery => (
              <Button variant="plain" key={gallery.src} className="wide" onClick={() => setLightbox({ src: gallery.src, caption: gallery.alt })}>
                <img src={gallery.src} alt={gallery.alt} loading="lazy" />
                <span>{lang === 'en' ? gallery.alt : tr(galleryTitle(gallery.alt))}</span>
              </Button>
            ))}
          </div>
        </section>
      )}

      <section className="panel camo-rules">
        <Disclosure className="intel-fold" title={<>{tr('迷彩结构（官方）')}</>}>
          <ol className="list">
            <li><strong>{tr('军用迷彩 1–8')}</strong>{tr('：升级武器依次解锁，各武器的等级节点不同（例如 Han 86 为 {levels}）。', { levels: MILITARY_LEVELS['han-86']!.levels.join(' / ') })}</li>
            <li><strong>{tr('特殊迷彩')}</strong>{tr('：每把武器 3 个，达到标注的武器等级后开放挑战，三个可同时做。完成后加入所有武器可用的共享迷彩池。DMZ 中非玩家目标也计数，所以要求更高。')}</li>
            <li><strong>{tr('黄金')}</strong>{tr('：完成本武器全部军用与特殊迷彩后开放，单场击杀 15 名玩家（DMZ 单局 100 名敌人）。')}</li>
            <li><strong>{tr('白金')}</strong>{tr('：类别所需黄金数量按首发武器数计算，挑战按类别不同。')}<strong>{tr('赤律（和谐破碎）')}</strong>{tr('：累计完成 {n} 个白金挑战后开放。', { n: COMPLETIONIST_TARGET })}<strong>{tr('分歧')}</strong>{tr('：完成 {n} 个赤律后自动获得，并开放大师迷彩。', { n: COMPLETIONIST_TARGET })}</li>
            <li><strong>{tr('大师迷彩')}</strong>
              {(['mp', 'dmz', 'wz'] as const).map(mode => <div key={mode}>{tr(MODES[mode])} · {TIERS.filter(t => t[2] === mode).map(t => tr(t[1])).join(' → ')}</div>)}
              <a href={SOURCES.warzoneMastery.url} target="_blank" rel="noopener noreferrer">{tr('战区大师迷彩条件')} ↗</a>
            </li>
            <li><strong>{tr('武器巅峰（黑曜系列）')}</strong>{tr('：武器满级后可进入巅峰，依次获得黑曜、暮曜、苔曜、荧曜。')}</li>
            <li>{tr('迷彩进度在多人、DMZ 共享，第 1 赛季起加入战区；任一模式完成即可在所有模式使用。')}</li>
          </ol>
          <div className="callout" style={{ marginTop: 12 }}>
            <strong>{tr('资料来源：')}</strong>{tr('迷彩结构、大师迷彩条件、黄金 / 突击步枪白金与赤律的多人 / DMZ 数量、Han 86 与 Sang 9mm 的特殊迷彩、武器参数与图片来自官方')}
            <a href={ARSENAL.progression} target="_blank" rel="noopener noreferrer">{tr('进度与巅峰说明')}</a>{tr('和')}<a href={ARSENAL.source} target="_blank" rel="noopener noreferrer">{tr('武器说明')}</a>{tr('（{date} 同步；中文名取自官方简中 / 繁中版，部分数字两版不一致时以英文版为准）。', { date: ARSENAL.fetched })}
            {tr('其他武器的特殊迷彩条件来自玩家整理的武器表格，部分特殊迷彩名与军用迷彩等级参考')} <a href="https://codmunity.gg/camo-tracker/mw4" target="_blank" rel="noopener noreferrer">CODMunity</a>{tr('。不一致时可点“编辑”修正。')}
          </div>
        </Disclosure>
        <div style={{ marginTop: 14 }}>
          <BackupControls name="mw4-camo-progress" value={state} saved={saved} normalize={normalizeCamo} onImport={next => set(next)} onReset={() => set(blankCamo())} />
        </div>
      </section>

      {inspectingWeapon && (
        <WeaponDetailModal
          model={model}
          weapon={inspectingWeapon}
          modeTab={modeTab}
          lang={lang}
          onClose={() => setInspectingId(null)}
          onToggle={(item, checked) => toggle(inspectingWeapon, item, checked)}
          onEdit={item => setEditing({ weapon: inspectingWeapon, item })}
          onRemove={() => confirm.ask({
            message: tr('删除自定义武器「{name}」及其进度？', { name: inspectingWeapon.name }),
            action: tr('删除'),
            run: () => { removeWeapon(inspectingWeapon); setInspectingId(null); },
          })}
          onZoom={setLightbox}
        />
      )}

      {editing && <EditDialog editing={editing} model={model} state={state} lang={lang} onClose={() => setEditing(null)} onSave={next => { set(next); setEditing(null); }} />}
      {addingWeapon !== null && (
        <AddWeaponDialog initial={addingWeapon} onClose={() => setAddingWeapon(null)} onSave={(weaponNameValue, cls) => {
          const id = `x-${slug(weaponNameValue) || 'weapon'}-${Date.now().toString(36)}`;
          set(prev => ({ ...prev, extraWeapons: [...prev.extraWeapons, { id, name: weaponNameValue, cls }], ui: { ...prev.ui, cls, sel: id } }));
          setQuery('');
          setAddingWeapon(null);
        }} />
      )}
      {lightbox && <LightboxView box={lightbox} onClose={() => setLightbox(null)} />}
      {toast.view}
      {confirm.dialog}
    </>
  );

  function removeWeapon(weapon: Weapon) {
    set(prev => {
      const strip = <T,>(map: Record<string, T>) => Object.fromEntries(Object.entries(map).filter(([k]) => !k.startsWith(`${weapon.id}:`)));
      const extraChallenges = { ...prev.extraChallenges };
      delete extraChallenges[weapon.id];
      const nextFocus = { ...prev.focus };
      delete nextFocus[weapon.id];
      return { ...prev, extraWeapons: prev.extraWeapons.filter(w => w.id !== weapon.id), extraChallenges, prog: strip(prev.prog), edits: strip(prev.edits), focus: nextFocus, ui: { ...prev.ui, sel: '' } };
    });
  }
}

function WeaponDetailModal({
  model, weapon, modeTab, lang, onClose, onToggle, onEdit, onRemove, onZoom,
}: {
  model: CamoModel;
  weapon: Weapon;
  modeTab: Mw4ModeTab;
  lang: Lang;
  onClose: () => void;
  onToggle: (item: LiveChallenge, checked: boolean) => void;
  onEdit: (item: LiveChallenge | null) => void;
  onRemove: () => void;
  onZoom: (box: Lightbox) => void;
}) {
  const tr = useT();
  const official = officialWeapon(weapon.id);
  const display = weaponName(weapon.id, weapon.name, lang);
  const builds = weaponBuilds(weapon.id);
  const items = weapon.challenges.filter(c => itemBelongsToTab(c, modeTab));

  return (
    <Modal title={display} overlay="intel-overlay" className="intel-window mw4-detail-modal" onClose={onClose}>
      <div className="camo-detail-inner">
        <div className="spread" style={{ gap: 10 }}>
          <div>
            <div className="camo-kicker">{tr(CLASS_NAMES[weapon.cls] ?? '')} · {tr(MODES[modeTab])}</div>
            <h2 style={{ margin: '2px 0 0', fontSize: 21 }}>{display}</h2>
          </div>
          <div className="row" style={{ gap: 8 }}>
            {builds && (
              <Button asChild size="sm" variant="outline">
                <Link to={`/mp/loadouts?mode=${builds.mp ? 'mp' : 'dmz'}#build-${weapon.id}`}>{tr('查看配装')} ↗</Link>
              </Button>
            )}
            <Button size="sm" onClick={onClose}>{tr('关闭')}</Button>
          </div>
        </div>

        {official?.thumb && (
          <Button variant="plain" className="camo-hero" onClick={() => official.image && onZoom({ src: official.image, caption: `${display} · ${tr('官方武器图')}` })} title={tr('查看官方武器图')}>
            <img src={official.thumb} alt={display} />
          </Button>
        )}

        {official && (
          <dl className="camo-stats">
            <div><dt>{tr('最高等级')}</dt><dd className="mono">{official.levels}</dd></div>
            {official.rpm !== null && <div><dt>{tr('射速')}</dt><dd className="mono">{official.rpm}<small> RPM</small></dd></div>}
            {official.rounds !== null && <div><dt>{tr('弹匣 / 备弹')}</dt><dd className="mono">{official.rounds}<small> / {official.reserve}</small></dd></div>}
            {official.unlock !== null && <div><dt>{tr('玩家等级解锁')}</dt><dd className="mono">{official.unlock}</dd></div>}
            {official.apex && <div className="wide"><dt>{tr('Apex 配件（满级）')}</dt><dd>{pick(official.apex.name, lang)}</dd></div>}
          </dl>
        )}

        <ol className="camo-rows">
          {items.map(item => {
            const done = model.isDone(weapon, item);
            const displayCamo = camoName(item.name, lang);
            const thumb = camoThumb(item.name);
            const full = camoImage(item.name);
            const hasMulti = item.mode === 'shared' && Boolean(item.dmz || item.wz);
            return (
              <li key={item.key} className={`camo-row ${done ? 'done' : 'active'}`}>
                {thumb && full ? (
                  <Button variant="plain" className="camo-swatch" onClick={() => onZoom({ src: full, caption: `${displayCamo} · ${tr('官方展示图')}` })} title={tr('查看官方展示图')}>
                    <img src={thumb} alt="" loading="lazy" />
                  </Button>
                ) : (
                  <span className="camo-swatch glyph">{item.id.toUpperCase()}</span>
                )}
                <Checkbox className="camo-row-label" checked={done} onChange={checked => onToggle(item, checked)} label={tr('{name} 已完成', { name: displayCamo })}>
                  <span className="camo-row-main">
                    <span className="camo-row-title">
                      <strong>{displayCamo}</strong>
                      {item.level ? <span className="camo-tag">Lv {item.level}</span> : null}
                      <span className={`camo-src ${item.src}`}>{tr(SRC_LABEL[item.src] ?? '待确认')}</span>
                    </span>
                    {hasMulti ? (
                      <span className="camo-mode-stack">
                        <span className="camo-mode-line mp"><em>{tr('多人')}</em><span>{tr(item.req)}</span></span>
                        {item.dmz && <span className="camo-mode-line dmz"><em>DMZ</em><span>{tr(item.dmz)}</span></span>}
                        {item.wz && <span className="camo-mode-line wz"><em>{tr('战区')}</em><span>{tr(item.wz)}</span></span>}
                      </span>
                    ) : (
                      <span className="camo-row-req">{tr(item.req)}</span>
                    )}
                  </span>
                </Checkbox>
                <Button variant="ghost" size="sm" onClick={() => onEdit(item)}>{tr('编辑')}</Button>
              </li>
            );
          })}
        </ol>

        <div className="row" style={{ marginTop: 4 }}>
          <Button size="sm" onClick={() => onEdit(null)}>{tr('＋ 添加挑战')}</Button>
          {weapon.custom && <Button variant="danger" size="sm" onClick={onRemove}>{tr('删除武器')}</Button>}
        </div>
      </div>
    </Modal>
  );
}

const galleryTitle = (alt: string) => {
  if (/^Eight military/.test(alt)) return '8 个军用迷彩（Han 86 展示）';
  if (/^Eight special/.test(alt)) return `特殊迷彩合集：${alt.replace(/^.*include /, '').replace(/\.$/, '')}`;
  if (/^Six special/.test(alt)) return '官方示例特殊迷彩：Han 86 与 Sang 9mm';
  if (/^Four completionist/.test(alt)) return '完成者迷彩：黄金 / 白金 / 赤律 / 分歧';
  return alt;
};

function toggleFocus(focus: Record<string, 1>, id: string) {
  const next = { ...focus };
  if (next[id]) delete next[id]; else next[id] = 1;
  return next;
}

function EditDialog({ editing, model, state, lang, onClose, onSave }: { editing: NonNullable<Editing>; model: CamoModel; state: CamoState; lang: Lang; onClose: () => void; onSave: (next: CamoState) => void }) {
  const tr = useT();
  const confirm = useConfirm();
  const { weapon, item } = editing;
  const isNew = !item;
  const [form, setForm] = useState({
    name: item ? camoName(item.name, lang) : '', req: item?.req ?? '', dmz: item?.dmz ?? '', wz: item?.wz ?? '', level: item?.level ?? 0, mode: item?.mode ?? 'shared' as Mode,
    src: (item?.src === 'official' ? 'official' : 'custom') as Src, scope: 'one' as 'one' | 'class' | 'all',
  });

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const renamed = item && form.name.trim() !== camoName(item.name, lang);
    const values: Partial<Challenge> = {
      ...(isNew || renamed ? { name: form.name.trim() || '未命名挑战' } : {}),
      req: form.req.trim(), dmz: form.dmz.trim() || undefined, wz: form.wz.trim() || undefined, level: Math.max(0, Math.round(Number(form.level) || 0)) || null, mode: form.mode, src: form.src,
    };
    if (!item) {
      const list = [...(state.extraChallenges[weapon.id] ?? []), { id: `x${Date.now().toString(36)}`, target: 0, ...values } as Challenge];
      onSave({ ...state, extraChallenges: { ...state.extraChallenges, [weapon.id]: list } });
      return;
    }
    const targets = form.scope === 'one' ? [weapon] : model.weapons.filter(w => form.scope === 'all' || w.cls === weapon.cls);
    const edits = { ...state.edits };
    for (const other of targets) {
      const match = other.challenges.find(c => c.id === item.id);
      if (match) edits[match.key] = { ...edits[match.key], ...values };
    }
    onSave({ ...state, edits });
  };
  const remove = () => {
    if (!item) return;
    const next = { ...state, edits: { ...state.edits }, prog: { ...state.prog }, removed: { ...state.removed }, extraChallenges: { ...state.extraChallenges } };
    if (item.extra) next.extraChallenges[weapon.id] = (next.extraChallenges[weapon.id] ?? []).filter(c => c.id !== item.id);
    else next.removed[item.key] = 1;
    delete next.edits[item.key];
    delete next.prog[item.key];
    onSave(next);
  };
  const restore = () => {
    if (!item) return;
    const edits = { ...state.edits };
    delete edits[item.key];
    onSave({ ...state, edits });
  };

  return (
    <Modal title={tr(isNew ? '添加挑战' : '编辑挑战')} overlay="intel-overlay" className="intel-window editor-window" onClose={onClose}>
      <form onSubmit={save}>
        <h2>{tr(isNew ? '添加挑战' : '编辑挑战')}<span className="note" style={{ marginLeft: 8 }}>{weapon.name}</span></h2>
        <label className="field">{tr('迷彩名称')}<Input required maxLength={60} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></label>
        <label className="field">{tr('多人条件')}<TextArea rows={2} maxLength={300} value={form.req} onChange={e => setForm(f => ({ ...f, req: e.target.value }))} /></label>
        <label className="field">{tr('DMZ 条件（可选）')}<Input maxLength={200} value={form.dmz} onChange={e => setForm(f => ({ ...f, dmz: e.target.value }))} placeholder="DMZ：…" /></label>
        <label className="field">{tr('战区条件（可选）')}<Input maxLength={200} value={form.wz} onChange={e => setForm(f => ({ ...f, wz: e.target.value }))} placeholder="战区：…" /></label>
        <div className="grid grid-2">
          <div className="field">{tr('开放等级（0 = 无）')}
            <Quantity label={tr('开放等级（0 = 无）')} max={999} value={form.level ?? 0}
              onChange={level => setForm(f => ({ ...f, level }))} />
          </div>
          <div className="field">{tr('模式')}
            <FilterMenu label={tr('模式')} value={form.mode} onChange={mode => setForm(f => ({ ...f, mode: mode as Mode }))}
              options={(Object.keys(MODES) as Mode[]).map(m => [m, tr(m === 'shared' ? '三模式通用' : MODES[m])])} />
          </div>
        </div>
        <div className="field">{tr('来源')}
          <FilterMenu label={tr('来源')} value={form.src} onChange={src => setForm(f => ({ ...f, src: src as Src }))}
            options={(Object.keys(SRC_LABEL) as Src[]).map(src => [src, tr(SRC_LABEL[src])])} />
        </div>
        {!isNew && <div className="field">{tr('应用到')}
          <FilterMenu label={tr('应用到')} value={form.scope} onChange={scope => setForm(f => ({ ...f, scope: scope as typeof form.scope }))}
            options={[['one', tr('仅这把武器')], ['class', tr('同类别全部武器的同名挑战')], ['all', tr('全部武器的同名挑战')]]} />
        </div>}
        <div className="dialog-actions">
          {!isNew && <Button variant="danger" onClick={() => confirm.ask({
            message: tr('删除 {weapon} 的「{camo}」？', { weapon: weapon.name, camo: camoName(item.name, lang) }),
            action: tr('删除'), run: remove,
          })} style={{ marginRight: 'auto' }}>{tr('删除')}</Button>}
          {!isNew && !item.extra && !weapon.custom && state.edits[item.key] && <Button onClick={restore}>{tr('恢复默认')}</Button>}
          <Button onClick={onClose}>{tr('取消')}</Button>
          <Button variant="primary" type="submit">{tr('保存')}</Button>
        </div>
      </form>
      {confirm.dialog}
    </Modal>
  );
}

function AddWeaponDialog({ initial, onClose, onSave }: { initial: string; onClose: () => void; onSave: (name: string, cls: string) => void }) {
  const tr = useT();
  const [value, setValue] = useState('');
  const [cls, setCls] = useState(CLASS_NAMES[initial] ? initial : 'ar');
  return (
    <Modal title={tr('添加武器')} overlay="intel-overlay" className="intel-window editor-window" onClose={onClose}>
      <form onSubmit={event => { event.preventDefault(); if (value.trim()) onSave(value.trim(), cls); }}>
        <h2>{tr('添加武器')}</h2>
        <label className="field">{tr('武器名称')}<Input required maxLength={40} value={value} onChange={e => setValue(e.target.value)} /></label>
        <div className="field">{tr('类别')}
          <FilterMenu label={tr('类别')} value={cls} onChange={setCls} options={CLASSES.map(c => [c.id, tr(c.name)])} />
        </div>
        <p className="note">{tr('新武器带标准迷彩阶梯（{n} 项），白金与赤律沿用所选类别的条件，之后可逐条编辑。', { n: ladder('', cls).length })}</p>
        <div className="dialog-actions">
          <Button onClick={onClose}>{tr('取消')}</Button>
          <Button variant="primary" type="submit">{tr('添加')}</Button>
        </div>
      </form>
    </Modal>
  );
}
