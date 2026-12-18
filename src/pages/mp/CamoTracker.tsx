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
  CAMO_STORE, MILITARY_LEVELS, TIERS, COMPLETIONIST_TARGET, CLASSES, CLASS_NAMES, MODES, SRC_LABEL, STAGES, blankCamo, createModel, normalizeCamo, percent, shortName, slug, ladder,
  type CamoModel, type CamoState, type Challenge, type LiveChallenge, type Mode, type Src, type Status, type Weapon,
} from '../../data/mp/camo';
import { ARSENAL, camoImage, camoName, camoThumb, officialWeapon, pick, weaponName } from '../../data/mp/arsenal';
import { exportCamoImage, exportCamoXlsx } from './camoExport';
import { Lightbox as LightboxView, type LightboxState } from '../../components/Lightbox';

type Editing = { weapon: Weapon; item: LiveChallenge | null } | null;
type Sort = 'default' | 'least' | 'most' | 'name' | 'unlock';
type Filter = 'all' | 'active' | 'complete' | 'untouched';
type Lightbox = LightboxState;

const SORTS: Record<Sort, string> = { default: '默认顺序', least: '进度少 → 多', most: '进度多 → 少', name: '名称', unlock: '解锁等级' };
const FILTERS: Record<Filter, string> = { all: '全部', active: '进行中', complete: '已完成', untouched: '未开始' };
const TOGGLE_MODES: Mode[] = ['mp', 'dmz', 'wz', 'pres'];
// Ladder tiles across the top: the camos everyone chases, with official artwork.
const LADDER_TILES: [string, string, Mode][] = [
  ['gold', 'Gold', 'shared'], ['plat', 'Platinum', 'shared'], ['hb', 'Harmonic Break', 'shared'], ['div', 'Divergence', 'shared'],
  ['mp1', 'Mercurial Drift', 'mp'], ['mp2', 'Polyatomic Reforged', 'mp'], ['mp3', 'Orion Reforged', 'mp'],
  ['dmz1', 'Chiral', 'dmz'], ['dmz2', 'Ripple Tide', 'dmz'], ['dmz3', 'Helio', 'dmz'],
  ['wz1', 'Parallax', 'wz'], ['wz2', 'Damascus Reforged', 'wz'], ['wz3', 'Empyros', 'wz'],
  ['p1', 'Pyroclast', 'pres'], ['p2', 'Pyroclast Terminus', 'pres'], ['p3', 'Pyroclast Scatter', 'pres'], ['p4', 'Pyroclast Cascade', 'pres'],
];
const GROUP_GLYPH: Record<string, string> = { mil: 'MIL', s1: 'S1', s2: 'S2', s3: 'S3' };

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 900px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)');
    const onChange = () => setNarrow(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

export default function CamoTracker() {
  const tr = useT();
  const { value: state, set, saved } = usePersistentState<CamoState>(CAMO_STORE, blankCamo, normalizeCamo);
  const model = useMemo(() => createModel(state), [state]);
  const { lang } = useLang();
  const [params] = useSearchParams();
  const requested = params.get('weapon');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('default');
  const [filter, setFilter] = useState<Filter>('all');
  useEffect(() => {
    const w = requested && model.weaponById(requested);
    if (w) {
      setQuery('');
      setFilter('all');
      set(prev => ({...prev, ui:{...prev.ui, cls:w.cls, sel:w.id}}));
    }
  }, [requested, set]);
  useEffect(() => {
    if (!requested) return;
    const frame = requestAnimationFrame(()=>document.querySelector('.camo-card-main[aria-expanded=true]')?.scrollIntoView({block:'nearest'}));
    return ()=>cancelAnimationFrame(frame);
  }, [requested]);
  const [editing, setEditing] = useState<Editing>(null);
  const [addingWeapon, setAddingWeapon] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<Lightbox>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const narrow = useNarrow();

  const name = (weapon: Weapon) => weaponName(weapon.id, weapon.name, lang);
  const camo = (item: Challenge) => camoName(item.name, lang);

  const q = query.trim().toLowerCase();
  const board = !q && state.ui.cls === 'focus';
  const listed = model.weapons.filter(weapon => {
    if (q) {
      const names = [weapon.name, name(weapon), CLASS_NAMES[weapon.cls] ?? ''].map(n => n.toLowerCase());
      if (!names.some(n => n.includes(q))) return false;
    } else if (state.ui.cls === 'focus') { if (!state.focus[weapon.id]) return false; }
    else if (weapon.cls !== state.ui.cls) return false;
    const s = model.stats(weapon);
    if (filter === 'complete' && !s.complete) return false;
    if (filter === 'active' && (s.complete || s.done === 0)) return false;
    if (filter === 'untouched' && s.done > 0) return false;
    return !(state.ui.hideDone && s.complete && weapon.id !== state.ui.sel);
  });
  const order = (a: Weapon, b: Weapon) => {
    const pa = model.stats(a), pb = model.stats(b);
    if (sort === 'least') return pa.done / (pa.total || 1) - pb.done / (pb.total || 1);
    if (sort === 'most') return pb.done / (pb.total || 1) - pa.done / (pa.total || 1);
    if (sort === 'name') return name(a).localeCompare(name(b), 'zh-CN');
    if (sort === 'unlock') return (officialWeapon(a.id)?.unlock ?? 99) - (officialWeapon(b.id)?.unlock ?? 99);
    return 0;
  };
  if (sort !== 'default') listed.sort(order);

  // Desktop keeps one weapon open beside the list; phones open it inline under its card.
  const selectedId = !narrow && !listed.some(w => w.id === state.ui.sel) ? listed[0]?.id ?? '' : state.ui.sel;
  const selected = listed.find(w => w.id === selectedId) ?? null;
  const ui = (patch: Partial<CamoState['ui']>) => set(prev => ({ ...prev, ui: { ...prev.ui, ...patch } }));

  // Every progress change keeps one undo snapshot and reports what it unlocked.
  const toggle = (weapon: Weapon, item: LiveChallenge, checked: boolean) => {
    const before = state.prog;
    const activeBefore = new Set(model.stats(weapon).active.map(other => other.id));
    const wasDone = model.isDone(weapon, item);
    const next: CamoState = { ...state, prog: { ...state.prog, [item.key]: { d: checked } } };
    const nextModel = createModel(next);
    const nextWeapon = nextModel.weaponById(weapon.id)!;
    const nextItem = nextWeapon.challenges.find(c => c.key === item.key)!;
    const nowDone = nextModel.isDone(nextWeapon, nextItem);
    if (!checked && item.auto && nowDone) return toast.show({ message: tr('分歧按全部武器的赤律（和谐破碎）自动统计；取消对应武器的赤律，或在“编辑”里修改条件。') });
    set(next);
    const unlocked = nextModel.stats(nextWeapon).active.filter(other => !activeBefore.has(other.id) && other.id !== item.id).map(camo);
    const message = nowDone && !wasDone
      ? `✓ ${name(weapon)} · ${camo(item)} ${tr('完成')}${unlocked.length ? tr('，解锁 {list}', { list: unlocked.join(lang === 'en' ? ', ' : '、') }) : ''}`
      : tr('已取消 {what}', { what: `${name(weapon)} · ${camo(item)}` });
    toast.show({ message, undo: () => set(prev => ({ ...prev, prog: before })) });
  };
  const focus = (id: string) => set(prev => ({ ...prev, focus: toggleFocus(prev.focus, id) }));

  const exportImage = async () => {
    setBusy(true);
    try { await exportCamoImage(model, state, lang); } catch (error) { return toast.show({ message: tr('导出图片失败：{error}', { error: String(error instanceof Error ? error.message : error) }) }); } finally { setBusy(false); }
  };
  const exportXlsx = () => { try { exportCamoXlsx(model, state, lang); } catch (error) { return toast.show({ message: tr('导出 Excel 失败：{error}', { error: String(error instanceof Error ? error.message : error) }) }); } };

  let done = 0, total = 0;
  for (const weapon of model.weapons) { const s = model.stats(weapon); done += s.done; total += s.total; }
  const overall = percent(done, total);
  const focusCount = model.weapons.filter(w => state.focus[w.id]).length;
  const visibleModes = (mode: Mode) => mode === 'shared' || state.ui.modes.includes(mode);

  const detailProps = (weapon: Weapon) => ({
    model, state, weapon, list: listed, lang,
    onSelect: (id: string) => ui({ sel: id }), onToggle: toggle, onEdit: (item: LiveChallenge | null) => setEditing({ weapon, item }),
    onFocus: () => focus(weapon.id), onRemove: () => confirm.ask({
      message:tr('删除自定义武器「{name}」及其进度？',{name:weapon.name}), action:tr('删除'), run:()=>removeWeapon(weapon),
    }), onZoom: setLightbox,
  });

  return (
    <div className="camo">
      <PageHead cover="/img/arsenal/weapon-han-86.webp" eyebrow="Modern Warfare 4 · Camo Tracker" title={tr('迷彩解锁追踪')} actions={<Link to="/mp/weapons">{tr('武器一览')} →</Link>} />
      <section className="panel camo-summary">
        <div className="camo-summary-head">
          <div>
            <div className="camo-kicker">{tr('总完成度')}</div>
            <strong className="mono camo-overall">{overall}<small>%</small></strong>
          </div>
          <div className="camo-summary-meta">
            <span className="dim">{tr('{done} / {total} 项挑战 · {n} 把武器', { done, total, n: model.weapons.length })}</span>
            <Meter label={tr('全部挑战完成度')} value={overall}/>
          </div>
          <div className="row">
            <Button size="sm" disabled={busy} onClick={exportImage}>{tr('导出图片')}</Button>
            <Button size="sm" onClick={exportXlsx}>{tr('导出 Excel')}</Button>
          </div>
        </div>
        <Disclosure className="intel-fold" title={<>{tr('迷彩阶梯')}</>}>
        <div className="camo-ladder"  aria-label={tr('迷彩阶梯')}>
          {LADDER_TILES.filter(([, , mode]) => visibleModes(mode)).map(([id, camoKey, mode]) => {
            let have = 0, of = 0;
            for (const weapon of model.weapons) {
              const item = weapon.challenges.find(c => c.id === id);
              if (!item) continue;
              of += 1;
              if (model.isDone(weapon, item)) have += 1;
            }
            const thumb = camoThumb(camoKey);
            const full = camoImage(camoKey);
            return (
              <Button variant="plain" key={id} className={`camo-tile tier-${id.replace(/\d$/, '')}${have === of && of ? ' complete' : ''}`}
                onClick={() => full && setLightbox({ src: full, caption: `${camoName(camoKey, lang)} · ${tr('官方展示图')}` })} title={tr('查看官方展示图')}>
                {thumb && <img src={thumb} alt="" loading="lazy" />}
                <span className="camo-tile-body">
                  <span className="camo-tile-name">{camoName(camoKey, lang)}{mode !== 'shared' && <em>{tr(MODES[mode])}</em>}</span>
                  <strong className="mono">{have}<small>/{of}</small></strong>
                </span>
                <i className="camo-tile-bar" style={{ width: `${percent(have, of)}%` }} />
              </Button>
            );
          })}
        </div>
        </Disclosure>
      </section>

      <section className="panel camo-browser" aria-label={tr('武器与挑战')}>
        <div className="camo-toolbar">
          <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索武器（中英文都可以）')} />
          <FilterMenu label={tr('排序')} value={sort} onChange={value => setSort(value as Sort)}
            options={(Object.keys(SORTS) as Sort[]).map(key => [key,tr(SORTS[key])])}/>
          <ChoiceGroup<Filter> className="camo-seg" label={tr('按状态筛选')} value={filter} onChange={setFilter}
            options={(Object.keys(FILTERS) as Filter[]).map(value=>({value,content:tr(FILTERS[value])}))}/>
        </div>
        <Disclosure className="intel-fold mode-fold" title={<>{tr('额外显示')} · {state.ui.modes.map(m=>tr(MODES[m])).join(' / ') || '—'}{state.ui.hideDone && ' · '+tr('隐藏已完成')}</>}>
        <div className="camo-toolbar">
          <div className="camo-chips"  role="group" aria-label={tr('显示哪些额外迷彩')}>
            <span className="note">{tr('额外显示')}</span>
            {TOGGLE_MODES.map(mode => (
              <Checkbox key={mode} checked={state.ui.modes.includes(mode)}
                onChange={checked=>ui({modes:checked ? [...state.ui.modes,mode] : state.ui.modes.filter(m=>m!==mode)})}>
                {mode === 'pres' ? tr('武器巅峰') : tr('{mode}大师', {mode:tr(MODES[mode])})}
              </Checkbox>
            ))}
          </div>
          <FilterSwitch checked={state.ui.hideDone} onChange={hideDone=>ui({hideDone})} label={tr('隐藏已完成')}/>
        </div>

        </Disclosure>
        <ChoiceGroup className="tabs camo-tabs" label={tr('武器类别')} value={q ? '' : state.ui.cls}
          onChange={cls=>{ setQuery(''); ui({cls, ...(narrow ? {sel:''} : {})}); }}
          options={[
            {value:'focus',className:'tab',content:<>{tr('★ 正在练')}<small>{focusCount}</small></>},
            ...CLASSES.map(cls=>{
              const stats = model.classStats(cls.id);
              const pct = percent(stats.done,stats.total);
              return {value:cls.id,className:'tab',content:<>{tr(cls.name)}<small>{pct}%</small>
                <i className="camo-tab-bar" style={{width:pct+'%'}}/></>};
            }),
          ]}/>

        {board ? (
          <Board model={model} state={state} list={listed} lang={lang} onToggle={toggle} onEdit={(weapon, item) => setEditing({ weapon, item })} onFocus={focus} onOpen={weapon => ui({ cls: weapon.cls, sel: weapon.id })} />
        ) : (
          <div className="camo-body">
            <div className="camo-list">
              <div className="camo-list-head mono">{q ? `${tr('搜索结果')} · ${listed.length}` : `${tr(CLASS_NAMES[state.ui.cls] ?? '')} · ${listed.length}`}</div>
              {listed.map(weapon => (
                <div key={weapon.id}>
                  <WeaponCard model={model} state={state} weapon={weapon} lang={lang} selected={weapon.id === selectedId} showClass={Boolean(q)}
                    onSelect={() => ui({ sel: narrow && state.ui.sel === weapon.id ? '' : weapon.id })} onFocus={() => focus(weapon.id)} />
                  {narrow && weapon.id === selectedId && <div className="camo-detail inline"><Detail {...detailProps(weapon)} /></div>}
                </div>
              ))}
              {!listed.length && <p className="empty">{q ? tr('没有找到“{q}”。', { q: query }) : tr('没有符合筛选条件的武器。')}</p>}
              <Button variant="ghost" size="sm" className="camo-add-weapon" onClick={() => setAddingWeapon(q ? 'ar' : state.ui.cls)}>{tr('＋ 添加武器')}</Button>
            </div>
            {!narrow && (
              <div className="camo-detail">
                {selected ? <Detail {...detailProps(selected)} /> : <div className="empty">{tr('在左侧选择一把武器查看迷彩挑战。')}</div>}
              </div>
            )}
          </div>
        )}
      </section>

      <Disclosure className="panel intel-fold" title={<>{tr('迷彩图鉴')} · {tr('官方展示图')}</>}>
      <div className="camo-gallery">
        {LADDER_TILES.map(([, camoKey]) => camoThumb(camoKey) && (
          <Button variant="plain" key={camoKey} onClick={() => setLightbox({ src: camoImage(camoKey)!, caption: `${camoName(camoKey, lang)}` })}>
            <img src={camoThumb(camoKey)} alt={camoKey} loading="lazy" />
            <span>{camoName(camoKey, lang)}</span>
          </Button>
        ))}
        {ARSENAL.galleries.map(gallery => (
          <Button variant="plain" key={gallery.src} className="wide" onClick={() => setLightbox({ src: gallery.src, caption: gallery.alt })}>
            <img src={gallery.src} alt={gallery.alt} loading="lazy" />
            <span>{lang === 'en' ? gallery.alt : tr(galleryTitle(gallery.alt))}</span>
          </Button>
        ))}
      </div>

      </Disclosure>
      <section className="panel camo-rules">
        <Disclosure className="intel-fold" title={<>{tr('迷彩结构（官方）')}</>}>

        <ol className="list">
          <li><strong>{tr('军用迷彩 1–8')}</strong>{tr('：升级武器依次解锁，各武器的等级节点不同（例如 Han 86 为 {levels}）。',{levels:MILITARY_LEVELS['han-86']!.levels.join(' / ')})}</li>
          <li><strong>{tr('特殊迷彩')}</strong>{tr('：每把武器 3 个，达到标注的武器等级后开放挑战，三个可同时做。完成后加入所有武器可用的共享迷彩池。DMZ 中非玩家目标也计数，所以要求更高。')}</li>
          <li><strong>{tr('黄金')}</strong>{tr('：完成本武器全部军用与特殊迷彩后开放，单场击杀 15 名玩家（DMZ 单局 100 名敌人）。')}</li>
          <li><strong>{tr('白金')}</strong>{tr('：类别所需黄金数量按首发武器数计算，挑战按类别不同。')}<strong>{tr('赤律（和谐破碎）')}</strong>{tr('：累计完成 {n} 个白金挑战后开放。',{n:COMPLETIONIST_TARGET})}<strong>{tr('分歧')}</strong>{tr('：完成 {n} 个赤律后自动获得，并开放大师迷彩。',{n:COMPLETIONIST_TARGET})}</li>
          <li><strong>{tr('大师迷彩')}</strong>
            {(['mp','dmz','wz'] as const).map(mode => <div key={mode}>{tr(MODES[mode])} · {TIERS.filter(t=>t[2]===mode).map(t=>tr(t[1])).join(' → ')}</div>)}
            <a href={SOURCES.warzoneMastery.url} target="_blank" rel="noopener noreferrer">{tr('战区大师迷彩条件')} ↗</a>
          </li>
          <li><strong>{tr('武器巅峰（黑曜系列）')}</strong>{tr('：武器满级后可进入巅峰，依次获得黑曜、暮曜、苔曜、荧曜，在上方“额外显示 → 武器巅峰”打开。')}</li>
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
    </div>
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

function Star({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  const tr = useT();
  return <Button variant="plain" className="camo-star" aria-pressed={on} aria-label={tr(on ? '移出正在练：{name}' : '加入正在练：{name}', { name: label })} title={tr(on ? '移出正在练' : '加入正在练')} onClick={onClick}>{on ? '★' : '☆'}</Button>;
}

/** Tiny ladder: one pip per visible challenge, coloured by status. */
function Pips({ model, weapon }: { model: CamoModel; weapon: Weapon }) {
  const s = model.stats(weapon);
  return (
    <span className="camo-pips" aria-hidden="true">
      {s.items.map(item => <i key={item.id} className={`pip ${model.statusOf(weapon, item)} ${['gold', 'plat', 'hb', 'div'].includes(item.id) ? item.id : item.mode !== 'shared' ? 'mastery' : ''}`} />)}
    </span>
  );
}

function WeaponCard({ model, state, weapon, lang, selected, showClass, onSelect, onFocus }: { model: CamoModel; state: CamoState; weapon: Weapon; lang: Lang; selected: boolean; showClass: boolean; onSelect: () => void; onFocus: () => void }) {
  const tr = useT();
  const s = model.stats(weapon);
  const official = officialWeapon(weapon.id);
  const display = weaponName(weapon.id, weapon.name, lang);
  const now = s.active.length ? s.active : s.side;
  return (
    <div className={`camo-card${selected ? ' selected' : ''}${s.complete ? ' complete' : ''}`}>
      <Button variant="plain" className="camo-card-main" aria-expanded={selected} onClick={onSelect}>
        <span className="camo-card-art">{official?.thumb ? <img src={official.thumb} alt="" loading="lazy" /> : <b className="mono">{weapon.name.slice(0, 3).toUpperCase()}</b>}</span>
        <span className="camo-card-info">
          <span className="camo-card-top">
            <strong>{display}</strong>
            <span className="camo-count mono">{s.done}/{s.total}</span>
          </span>
          <span className="camo-card-sub">
            {showClass && <em>{tr(CLASS_NAMES[weapon.cls] ?? '')}</em>}
            {s.stage && <em className="stage">{tr(s.stage)}</em>}
            {s.complete && <em className="done">{tr('全部完成')}</em>}
          </span>
          <Pips model={model} weapon={weapon} />
          {!s.complete && <span className="camo-next">{now.length ? <>{tr('进行中')} {now.slice(0, 2).map(item => camoName(item.name, lang)).join(' · ')}{now.length > 2 ? tr(' 等 {n} 项', { n: now.length }) : ''}</> : tr('等待解锁')}</span>}
        </span>
      </Button>
      <Star on={Boolean(state.focus[weapon.id])} label={display} onClick={onFocus} />
    </div>
  );
}

function Swatch({ item, onZoom }: { item: LiveChallenge; onZoom: (box: Lightbox) => void }) {
  const tr = useT();
  const { lang } = useLang();
  const thumb = camoThumb(item.name);
  const full = camoImage(item.name);
  if (thumb && full) {
    return <Button variant="plain" className="camo-swatch" onClick={() => onZoom({ src: full, caption: `${camoName(item.name, lang)} · ${tr('官方展示图')}` })} title={tr('查看官方展示图')}><img src={thumb} alt="" loading="lazy" /></Button>;
  }
  return <span className={`camo-swatch glyph ${item.mode !== 'shared' ? 'mastery' : ''}`}>{item.id === 'mil' ? tr('MIL') : GROUP_GLYPH[item.id] ?? (item.extra ? '+' : '◇')}</span>;
}

function ChallengeRow({ model, weapon, item, status, lang, onToggle, onEdit, onZoom }: { model: CamoModel; weapon: Weapon; item: LiveChallenge; status: Status; lang: Lang; onToggle: (checked: boolean) => void; onEdit: () => void; onZoom: (box: Lightbox) => void }) {
  const tr = useT();
  const waiting = status === 'locked' ? model.blockers(weapon, item).map(other => tr(shortName(camoName(other.name, lang)))).join(lang === 'en' ? ', ' : '、') : '';
  const auto = tr(model.progressText(weapon, item));
  const display = camoName(item.name, lang);
  return (
    <li className={`camo-row ${status}`}>
      <Swatch item={item} onZoom={onZoom} />
      <Checkbox className="camo-row-label" checked={status==='done'} onChange={onToggle} label={tr('{name} 已完成',{name:display})}>
        <span className="camo-row-main">
          <span className="camo-row-title">
            <strong>{display}</strong>
            {item.level ? <span className="camo-tag">Lv {item.level}</span> : null}
            {item.mode !== 'shared' && <span className="camo-tag">{tr(MODES[item.mode])}</span>}
            {waiting && <span className="camo-tag lock">{tr('需先：{list}', { list: waiting })}</span>}
            {auto && <span className="camo-tag">{auto}</span>}
            <span className={`camo-src ${item.src}`}>{tr(SRC_LABEL[item.src] ?? '待确认')}</span>
          </span>
          <span className="camo-row-req">{tr(item.req)}</span>
          {item.dmz && <span className="camo-row-dmz">{tr(item.dmz)}</span>}
        </span>
      </Checkbox>
      <Button variant="ghost" size="sm" onClick={onEdit} aria-label={tr('编辑 {name}', { name: display })}>{tr('编辑')}</Button>
    </li>
  );
}

function Sections({ model, weapon, compact, lang, onToggle, onEdit, onZoom }: { model: CamoModel; weapon: Weapon; compact: boolean; lang: Lang; onToggle: (weapon: Weapon, item: LiveChallenge, checked: boolean) => void; onEdit: (item: LiveChallenge) => void; onZoom: (box: Lightbox) => void }) {
  const tr = useT();
  const s = model.stats(weapon);
  const rows = (items: LiveChallenge[], status: Status) => (
    <ol className="camo-rows">{items.map(item => <ChallengeRow key={item.key} model={model} weapon={weapon} item={item} status={status} lang={lang} onToggle={checked => onToggle(weapon, item, checked)} onEdit={() => onEdit(item)} onZoom={onZoom} />)}</ol>
  );
  const open = (title: string, items: LiveChallenge[], status: Status) => items.length ? <><h4 className="camo-group"><span>{title}</span><small>{items.length}</small></h4>{rows(items, status)}</> : null;
  const fold = (title: string, items: LiveChallenge[], status: Status) => items.length ? <Disclosure className="camo-fold" title={<><span>{title}</span><small>{items.length}</small></>}>{rows(items, status)}</Disclosure> : null;
  return (
    <>
      {s.active.length ? open(tr('进行中'), s.active, 'active') : s.complete ? null : <p className="empty" style={{ padding: 12 }}>{tr('没有可推进的挑战。先完成军用迷彩，或展开“未解锁”手动勾选。')}</p>}
      {open(tr('升级解锁（不影响后续）'), s.side, 'side')}
      {!compact && fold(tr('未解锁'), s.locked, 'locked')}
      {!compact && fold(tr('已完成'), s.doneItems, 'done')}
    </>
  );
}

function Detail({ model, state, weapon, list, lang, onSelect, onToggle, onEdit, onFocus, onRemove, onZoom }: {
  model: CamoModel; state: CamoState; weapon: Weapon; list: Weapon[]; lang: Lang;
  onSelect: (id: string) => void; onToggle: (weapon: Weapon, item: LiveChallenge, checked: boolean) => void; onEdit: (item: LiveChallenge | null) => void;
  onFocus: () => void; onRemove: () => void; onZoom: (box: Lightbox) => void;
}) {
  const tr = useT();
  const s = model.stats(weapon);
  const official = officialWeapon(weapon.id);
  const display = weaponName(weapon.id, weapon.name, lang);
  const index = list.findIndex(other => other.id === weapon.id);
  const prev = index > 0 ? list[index - 1] : undefined;
  const current = s.active[0] ?? s.side[0];
  const builds = weaponBuilds(weapon.id);
  const next = index >= 0 && index < list.length - 1 ? list[index + 1] : undefined;
  return (
    <div className="camo-detail-inner">
      {official?.thumb && (
        <Button variant="plain" className="camo-hero" onClick={() => official.image && onZoom({ src: official.image, caption: `${display} · ${tr('官方武器图')}` })} title={tr('查看官方武器图')}>
          <img src={official.thumb} alt={display} />
        </Button>
      )}
      <div className="camo-detail-head">
        <Star on={Boolean(state.focus[weapon.id])} label={display} onClick={onFocus} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="camo-kicker">{tr(CLASS_NAMES[weapon.cls] ?? '')}{weapon.custom ? ` · ${tr('自定义')}` : ''}</div>
          <h3>{display}</h3>
        </div>
        <div className="row" style={{ gap: 4 }}>
          <Button size="sm" className="icon" disabled={!prev} onClick={() => prev && onSelect(prev.id)} aria-label={tr('上一把武器')}>‹</Button>
          <Button size="sm" className="icon" disabled={!next} onClick={() => next && onSelect(next.id)} aria-label={tr('下一把武器')}>›</Button>
        </div>
      </div>
      {current && !s.complete && <div className="camo-objective">
        <div className="spread"><strong>{tr('当前挑战')} · {camoName(current.name,lang)}</strong>
          {builds && <Link to={'/mp/loadouts?mode='+(builds.mp?'mp':'dmz')+'#build-'+weapon.id}>{tr('查看配装')} ↗</Link>}
        </div>
        <p>{tr(current.req)}</p>
        {current.dmz && <small>{tr(current.dmz)}</small>}
      </div>}
      {official && (
        <dl className="camo-stats">
          <div><dt>{tr('最高等级')}</dt><dd className="mono">{official.levels}</dd></div>
          {official.rpm !== null && <div><dt>{tr('射速')}</dt><dd className="mono">{official.rpm}<small> RPM</small></dd></div>}
          {official.rounds !== null && <div><dt>{tr('弹匣 / 备弹')}</dt><dd className="mono">{official.rounds}<small> / {official.reserve}</small></dd></div>}
          {official.unlock !== null && <div><dt>{tr('玩家等级解锁')}</dt><dd className="mono">{official.unlock}</dd></div>}
          {official.apex && <div className="wide"><dt>{tr('Apex 配件（满级）')}</dt><dd>{pick(official.apex.name, lang)}</dd></div>}
        </dl>
      )}
      <ol className="camo-stages" aria-label={tr('解锁阶段')}>
        {STAGES.filter(([, ids]) => s.items.some(item => ids.includes(item.id))).map(([stage, ids]) => {
          const items = s.items.filter(item => ids.includes(item.id));
          const allDone = items.every(item => model.isDone(weapon, item));
          return <li key={stage} className={allDone ? 'done' : stage === s.stage ? 'current' : ''}>{tr(stage)}</li>;
        })}
      </ol>
      <div className="camo-detail-progress"><span className="bar"><i style={{ width: `${percent(s.done, s.total)}%` }} /></span><b className="mono">{s.done}/{s.total}</b></div>
      {s.complete && <div className="callout info">{tr('这把武器的可见挑战已全部完成。')}</div>}
      <Sections model={model} weapon={weapon} compact={false} lang={lang} onToggle={onToggle} onEdit={onEdit} onZoom={onZoom} />
      <div className="row" style={{ marginTop: 12 }}>
        <Button size="sm" onClick={() => onEdit(null)}>{tr('＋ 添加挑战')}</Button>
        {weapon.custom && <Button variant="danger" size="sm" onClick={onRemove}>{tr('删除武器')}</Button>}
      </div>
      {official && <p className="note">{pick(official.desc, lang)}</p>}
    </div>
  );
}

function Board({ model, state, list, lang, onToggle, onEdit, onFocus, onOpen }: {
  model: CamoModel; state: CamoState; list: Weapon[]; lang: Lang;
  onToggle: (weapon: Weapon, item: LiveChallenge, checked: boolean) => void; onEdit: (weapon: Weapon, item: LiveChallenge) => void; onFocus: (id: string) => void; onOpen: (weapon: Weapon) => void;
}) {
  const tr = useT();
  if (!list.length) return <p className="empty">{tr('还没有“正在练”的武器。在任意类别里点武器卡片右上角的 ☆ 加入，这里会集中显示它们当前能做的挑战。')}</p>;
  return (
    <>
      <div className="camo-list-head mono">{tr('正在练 · {n} 把 · 当前能做的挑战', { n: list.length })}</div>
      <div className="camo-board">
        {list.map(weapon => {
          const s = model.stats(weapon);
          const official = officialWeapon(weapon.id);
          const display = weaponName(weapon.id, weapon.name, lang);
          return (
            <article key={weapon.id} className={`camo-board-card${s.complete ? ' complete' : ''}`}>
              <div className="camo-detail-head">
                {official?.thumb && <img className="camo-board-thumb" src={official.thumb} alt="" loading="lazy" />}
                <div style={{ flex: 1, minWidth: 0 }}><div className="camo-kicker">{tr(CLASS_NAMES[weapon.cls] ?? '')}{s.stage ? ` · ${tr(s.stage)}` : ''}</div><h3>{display}</h3></div>
                <b className="camo-count mono">{s.done}/{s.total}</b>
                <Star on={Boolean(state.focus[weapon.id])} label={display} onClick={() => onFocus(weapon.id)} />
              </div>
              {s.complete ? <div className="callout info">{tr('全部完成')}</div> : <Sections model={model} weapon={weapon} compact lang={lang} onToggle={onToggle} onEdit={item => onEdit(weapon, item)} onZoom={() => {}} />}
              <Button variant="ghost" size="sm" onClick={() => onOpen(weapon)} style={{ justifySelf: 'start' }}>{tr('全部挑战 ›')}</Button>
            </article>
          );
        })}
      </div>
    </>
  );
}

function EditDialog({ editing, model, state, lang, onClose, onSave }: { editing: NonNullable<Editing>; model: CamoModel; state: CamoState; lang: Lang; onClose: () => void; onSave: (next: CamoState) => void }) {
  const tr = useT();
  const confirm = useConfirm();
  const { weapon, item } = editing;
  const isNew = !item;
  const [form, setForm] = useState({
    name: item ? camoName(item.name, lang) : '', req: item?.req ?? '', dmz: item?.dmz ?? '', level: item?.level ?? 0, mode: item?.mode ?? 'shared' as Mode,
    src: (item?.src === 'official' ? 'official' : 'custom') as Src, scope: 'one' as 'one' | 'class' | 'all',
  });

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    // Keep the English base name when the user did not actually rename the camo.
    const renamed = item && form.name.trim() !== camoName(item.name, lang);
    const values: Partial<Challenge> = {
      ...(isNew || renamed ? { name: form.name.trim() || '未命名挑战' } : {}),
      req: form.req.trim(), dmz: form.dmz.trim() || undefined, level: Math.max(0, Math.round(Number(form.level) || 0)) || null, mode: form.mode, src: form.src,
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
        <div className="grid grid-2">
          <div className="field">{tr('开放等级（0 = 无）')}
            <Quantity label={tr('开放等级（0 = 无）')} max={999} value={form.level ?? 0}
              onChange={level=>setForm(f=>({...f,level}))}/>
          </div>
          <div className="field">{tr('模式')}
            <FilterMenu label={tr('模式')} value={form.mode} onChange={mode=>setForm(f=>({...f,mode:mode as Mode}))}
              options={(Object.keys(MODES) as Mode[]).map(m=>[m,tr(m==='shared'?'三模式通用':MODES[m])])}/>
          </div>
        </div>
        <div className="field">{tr('来源')}
          <FilterMenu label={tr('来源')} value={form.src} onChange={src=>setForm(f=>({...f,src:src as Src}))}
            options={(Object.keys(SRC_LABEL) as Src[]).map(src=>[src,tr(SRC_LABEL[src])])}/>
        </div>
        {!isNew && <div className="field">{tr('应用到')}
          <FilterMenu label={tr('应用到')} value={form.scope} onChange={scope=>setForm(f=>({...f,scope:scope as typeof form.scope}))}
            options={[[ 'one',tr('仅这把武器') ],['class',tr('同类别全部武器的同名挑战')],['all',tr('全部武器的同名挑战')]]}/>
        </div>}
        <div className="dialog-actions">
          {!isNew && <Button variant="danger" onClick={()=>confirm.ask({
            message:tr('删除 {weapon} 的「{camo}」？',{weapon:weapon.name,camo:camoName(item.name,lang)}),
            action:tr('删除'),run:remove,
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
          <FilterMenu label={tr('类别')} value={cls} onChange={setCls} options={CLASSES.map(c=>[c.id,tr(c.name)])}/>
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

