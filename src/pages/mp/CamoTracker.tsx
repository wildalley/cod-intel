import { useEffect, useMemo, useRef, useState } from 'react';
import '../../styles/camo.css';
import { PageHead } from '../../components/PageHead';
import { SearchBox } from '../../components/Search';
import { useToast } from '../../components/Toast';
import { BackupControls } from '../../components/Backup';
import { usePersistentState } from '../../lib/storage';
import {
  CAMO_STORE, CLASSES, CLASS_NAMES, MODES, SRC_LABEL, STAGES, TIERS, blankCamo, createModel, normalizeCamo, percent, shortName, slug,
  type CamoModel, type CamoState, type Challenge, type LiveChallenge, type Mode, type Src, type Status, type Weapon,
} from '../../data/mp/camo';
import { exportCamoImage, exportCamoXlsx } from './camoExport';

type Editing = { weapon: Weapon; item: LiveChallenge | null } | null;

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const onChange = () => setNarrow(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

export default function CamoTracker() {
  const { value: state, set, saved } = usePersistentState<CamoState>(CAMO_STORE, blankCamo, normalizeCamo);
  const model = useMemo(() => createModel(state), [state]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Editing>(null);
  const [addingWeapon, setAddingWeapon] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const narrow = useNarrow();

  const q = query.trim().toLowerCase();
  const board = !q && state.ui.cls === 'focus';
  const listed = model.weapons.filter(weapon => {
    if (q) { if (!weapon.name.toLowerCase().includes(q) && !(CLASS_NAMES[weapon.cls] ?? '').includes(q)) return false; }
    else if (state.ui.cls === 'focus') { if (!state.focus[weapon.id]) return false; }
    else if (weapon.cls !== state.ui.cls) return false;
    return !(state.ui.hideDone && model.stats(weapon).complete && weapon.id !== state.ui.sel);
  });
  // Desktop keeps one weapon open beside the list; phones open it inline under its row.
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
    if (!checked && item.auto && nowDone) window.alert('分歧按本类别和谐破碎自动统计；取消对应武器的和谐破碎，或在“编辑”里修改条件。');
    set(next);
    const unlocked = nextModel.stats(nextWeapon).active.filter(other => !activeBefore.has(other.id) && other.id !== item.id).map(other => shortName(other.name));
    const message = nowDone && !wasDone
      ? `✓ ${weapon.name} · ${shortName(item.name)} 完成${unlocked.length ? `，解锁 ${unlocked.join('、')}` : ''}`
      : `已取消 ${weapon.name} · ${shortName(item.name)}`;
    toast.show({ message, undo: () => set(prev => ({ ...prev, prog: before })) });
  };

  const exportImage = async () => {
    setBusy(true);
    try { await exportCamoImage(model, state); } catch (error) { window.alert(`导出图片失败：${error instanceof Error ? error.message : error}`); } finally { setBusy(false); }
  };
  const exportXlsx = () => { try { exportCamoXlsx(model, state); } catch (error) { window.alert(`导出 Excel 失败：${error instanceof Error ? error.message : error}`); } };

  let done = 0, total = 0;
  for (const weapon of model.weapons) { const s = model.stats(weapon); done += s.done; total += s.total; }
  const overall = percent(done, total);
  const focusCount = model.weapons.filter(w => state.focus[w.id]).length;

  return (
    <div className="camo">
      <PageHead eyebrow="Modern Warfare 4 · Camo Tracker" title="迷彩解锁追踪">
        选类别、点武器，完成一个迷彩就勾一下；每把枪只展开当前能做的挑战，自动统计黄金、白金与大师迷彩完成数。所有条件都可以编辑。进度与原博客版本格式相同，旧备份可直接导入。
      </PageHead>

      <section className="panel camo-summary">
        <div className="camo-summary-head">
          <h2>总完成度</h2>
          <strong className="mono">{overall}%</strong>
          <span className="dim">{done} / {total} 项挑战 · {model.weapons.length} 把武器</span>
          <div className="row">
            <button className="btn small" type="button" disabled={busy} onClick={exportImage}>导出图片</button>
            <button className="btn small" type="button" onClick={exportXlsx}>导出 Excel</button>
          </div>
        </div>
        <div className="bar" role="progressbar" aria-label="全部挑战完成度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overall}><i style={{ width: `${overall}%` }} /></div>
        <div className="camo-tiers">
          {TIERS.filter(([, , mode]) => mode === 'shared' || state.ui.modes.includes(mode)).map(([id, label, mode]) => {
            let have = 0, of = 0;
            for (const weapon of model.weapons) {
              const item = weapon.challenges.find(c => c.id === id);
              if (!item) continue;
              of += 1;
              if (model.isDone(weapon, item)) have += 1;
            }
            return <div key={id} className={`camo-tier tier-${id.replace(/\d$/, '')}`}><span>{label}{mode !== 'shared' && <em>{MODES[mode]}</em>}</span><strong className="mono">{have}<small>/{of}</small></strong></div>;
          })}
        </div>
      </section>

      <section className="panel camo-browser" aria-label="武器与挑战">
        <div className="camo-toolbar">
          <SearchBox value={query} onChange={setQuery} placeholder="搜索武器（全部类别）" />
          <div className="row">
            <div className="camo-chips" role="group" aria-label="显示哪些模式的大师迷彩">
              <span className="note">大师迷彩</span>
              {(['mp', 'dmz', 'wz'] as Mode[]).map(mode => (
                <label key={mode}><input type="checkbox" checked={state.ui.modes.includes(mode)} onChange={event => ui({ modes: event.target.checked ? [...state.ui.modes, mode] : state.ui.modes.filter(m => m !== mode) })} /><b>{MODES[mode]}</b></label>
              ))}
            </div>
            <label className="check"><input type="checkbox" checked={state.ui.hideDone} onChange={event => ui({ hideDone: event.target.checked })} />隐藏已完成</label>
          </div>
        </div>

        <div className="tabs camo-tabs" role="tablist" aria-label="武器类别">
          <button className="tab" type="button" role="tab" aria-selected={!q && state.ui.cls === 'focus'} onClick={() => { setQuery(''); ui({ cls: 'focus', ...(narrow ? { sel: '' } : {}) }); }}>★ 正在练<small>{focusCount}</small></button>
          {CLASSES.map(cls => {
            const s = model.classStats(cls.id);
            const pct = percent(s.done, s.total);
            return (
              <button key={cls.id} className="tab" type="button" role="tab" aria-selected={!q && state.ui.cls === cls.id} onClick={() => { setQuery(''); ui({ cls: cls.id, ...(narrow ? { sel: '' } : {}) }); }}>
                {cls.name}<small>{pct}%</small><i className="camo-tab-bar" style={{ width: `${pct}%` }} />
              </button>
            );
          })}
        </div>

        {board ? (
          <Board model={model} state={state} list={listed} onToggle={toggle} onEdit={(weapon, item) => setEditing({ weapon, item })}
            onFocus={id => set(prev => ({ ...prev, focus: toggleFocus(prev.focus, id) }))}
            onOpen={weapon => ui({ cls: weapon.cls, sel: weapon.id })} />
        ) : (
          <div className="camo-body">
            <div className="camo-list">
              <div className="camo-list-head mono">{q ? `搜索结果 · ${listed.length}` : `${CLASS_NAMES[state.ui.cls]} · ${listed.length}`}</div>
              {listed.map(weapon => (
                <div key={weapon.id}>
                  <WeaponRow model={model} state={state} weapon={weapon} selected={weapon.id === selectedId} showClass={Boolean(q)}
                    onSelect={() => ui({ sel: narrow && state.ui.sel === weapon.id ? '' : weapon.id })}
                    onFocus={() => set(prev => ({ ...prev, focus: toggleFocus(prev.focus, weapon.id) }))} />
                  {narrow && weapon.id === selectedId && (
                    <div className="camo-detail inline">
                      <Detail model={model} state={state} weapon={weapon} list={listed} onSelect={id => ui({ sel: id })} onToggle={toggle}
                        onEdit={item => setEditing({ weapon, item })} onFocus={() => set(prev => ({ ...prev, focus: toggleFocus(prev.focus, weapon.id) }))}
                        onRemove={() => removeWeapon(weapon)} />
                    </div>
                  )}
                </div>
              ))}
              {!listed.length && <p className="empty">{q ? `没有找到“${query}”。` : '这一类没有需要显示的武器。'}</p>}
              <button className="btn small ghost camo-add-weapon" type="button" onClick={() => setAddingWeapon(q ? 'ar' : state.ui.cls)}>＋ 添加武器</button>
            </div>
            {!narrow && (
              <div className="camo-detail">
                {selected ? (
                  <Detail model={model} state={state} weapon={selected} list={listed} onSelect={id => ui({ sel: id })} onToggle={toggle}
                    onEdit={item => setEditing({ weapon: selected, item })} onFocus={() => set(prev => ({ ...prev, focus: toggleFocus(prev.focus, selected.id) }))}
                    onRemove={() => removeWeapon(selected)} />
                ) : <div className="empty">在左侧选择一把武器查看迷彩挑战。</div>}
              </div>
            )}
          </div>
        )}
      </section>

      <section className="panel camo-rules">
        <h2 style={{ fontSize: 17, marginBottom: 10 }}>迷彩结构</h2>
        <ol className="list">
          <li><strong>怎么用</strong>：每把枪的详情只展开“进行中”的挑战，已完成和未解锁的折叠在下面。完成一项就点那一行打勾，后面的挑战自动解锁；点错了用底部提示里的“撤销”。常练的枪点 ☆ 收藏，到“★ 正在练”里一页查看。</li>
          <li><strong>军用迷彩 1–8</strong>：武器升到满级即全部解锁，不影响后面的挑战。</li>
          <li><strong>特殊迷彩</strong>：每把武器 3 个，标签里的“Lv”是该挑战开放的武器等级。三个可以同时做，全部完成后解锁<strong>黄金</strong>（单场击杀 15 名玩家）。</li>
          <li><strong>完成者迷彩</strong>：黄金 → 白金 → 和谐破碎（Harmonic Break）→ 分歧（Divergence）。白金之后的先后关系按 CoD 惯例推断，与游戏不符时可直接勾选未解锁的挑战。分歧按“本类别已完成和谐破碎的武器数”自动统计。</li>
          <li><strong>大师迷彩</strong>：迷彩进度在多人、DMZ、战区间共享；每个模式另有 3 个大师迷彩：多人 霞流 / 重铸原子 / 重铸猎户座，DMZ 赤流 / 涟漪潮 / 日曜，战区 幻彩 / 重铸大马士革 / 炽焰。</li>
        </ol>
        <div className="callout" style={{ marginTop: 12 }}>
          <strong>资料来源：</strong>挑战条件依据玩家整理的武器表格；部分特殊迷彩英文名、武器列表参考 <a href="https://bosslobbies.com/guides/modern-warfare-4/camos/tracker/" target="_blank" rel="noopener noreferrer">BossLobbies</a> 与 <a href="https://codmunity.gg/camo-tracker/mw4" target="_blank" rel="noopener noreferrer">CODMunity</a>，大师迷彩中文名取自游戏内大师迷彩界面，英文名来自 CoD NEXT（2026-10-17 查阅）。若与游戏内不一致，可点“编辑”修正。
        </div>
        <div style={{ marginTop: 14 }}>
          <BackupControls name="mw4-camo-progress" value={state} saved={saved} normalize={normalizeCamo} onImport={next => set(next)} onReset={() => set(blankCamo())} />
        </div>
      </section>

      {editing && <EditDialog editing={editing} model={model} state={state} onClose={() => setEditing(null)} onSave={next => { set(next); setEditing(null); }} />}
      {addingWeapon !== null && (
        <AddWeaponDialog initial={addingWeapon} onClose={() => setAddingWeapon(null)} onSave={(name, cls) => {
          const id = `x-${slug(name) || 'weapon'}-${Date.now().toString(36)}`;
          set(prev => ({ ...prev, extraWeapons: [...prev.extraWeapons, { id, name, cls }], ui: { ...prev.ui, cls, sel: id } }));
          setQuery('');
          setAddingWeapon(null);
        }} />
      )}
      {toast.view}
    </div>
  );

  function removeWeapon(weapon: Weapon) {
    if (!window.confirm(`删除自定义武器「${weapon.name}」及其进度？`)) return;
    set(prev => {
      const strip = <T,>(map: Record<string, T>) => Object.fromEntries(Object.entries(map).filter(([k]) => !k.startsWith(`${weapon.id}:`)));
      const extraChallenges = { ...prev.extraChallenges };
      delete extraChallenges[weapon.id];
      const focus = { ...prev.focus };
      delete focus[weapon.id];
      return { ...prev, extraWeapons: prev.extraWeapons.filter(w => w.id !== weapon.id), extraChallenges, prog: strip(prev.prog), edits: strip(prev.edits), focus, ui: { ...prev.ui, sel: '' } };
    });
  }
}

function toggleFocus(focus: Record<string, 1>, id: string) {
  const next = { ...focus };
  if (next[id]) delete next[id]; else next[id] = 1;
  return next;
}

function Star({ on, name, onClick }: { on: boolean; name: string; onClick: () => void }) {
  return <button className="camo-star" type="button" aria-pressed={on} aria-label={`${on ? '移出' : '加入'}正在练：${name}`} title={on ? '移出正在练' : '加入正在练'} onClick={onClick}>{on ? '★' : '☆'}</button>;
}

function WeaponRow({ model, state, weapon, selected, showClass, onSelect, onFocus }: { model: CamoModel; state: CamoState; weapon: Weapon; selected: boolean; showClass: boolean; onSelect: () => void; onFocus: () => void }) {
  const s = model.stats(weapon);
  const now = s.active.length ? s.active : s.side;
  return (
    <div className={`camo-item${selected ? ' selected' : ''}${s.complete ? ' complete' : ''}`}>
      <Star on={Boolean(state.focus[weapon.id])} name={weapon.name} onClick={onFocus} />
      <button className="camo-item-main" type="button" aria-expanded={selected} onClick={onSelect}>
        <span className="camo-item-top">
          <strong>{weapon.name}</strong>
          {showClass && <em>{CLASS_NAMES[weapon.cls]}</em>}
          {s.stage && <em className="stage">{s.stage}</em>}
          <span className="camo-count mono">{s.done}/{s.total}</span>
        </span>
        <span className="bar thin"><i style={{ width: `${percent(s.done, s.total)}%` }} /></span>
        <span className={`camo-next${s.complete ? ' done' : ''}`}>
          {s.complete ? '✓ 全部完成' : !now.length ? '等待解锁' : <>进行中 {now.slice(0, 3).map((item, i) => <span key={item.id}>{i > 0 && ' · '}<strong>{shortName(item.name)}</strong>{item.auto ? ` ${model.progressText(weapon, item)}` : ''}</span>)}{now.length > 3 ? ` 等 ${now.length} 项` : ''}</>}
        </span>
      </button>
    </div>
  );
}

function ChallengeRow({ model, weapon, item, status, onToggle, onEdit }: { model: CamoModel; weapon: Weapon; item: LiveChallenge; status: Status; onToggle: (checked: boolean) => void; onEdit: () => void }) {
  const waiting = status === 'locked' ? model.blockers(weapon, item).map(other => shortName(other.name)).join('、') : '';
  const auto = model.progressText(weapon, item);
  return (
    <li className={`camo-row ${status}`}>
      <label className="camo-row-label">
        <input type="checkbox" checked={status === 'done'} onChange={event => onToggle(event.target.checked)} aria-label={`${item.name} 已完成`} />
        <span className="camo-row-main">
          <span className="camo-row-title">
            <strong>{item.name}</strong>
            {item.level ? <span className="camo-tag">Lv {item.level}</span> : null}
            {item.mode !== 'shared' && <span className="camo-tag">{MODES[item.mode]}</span>}
            {waiting && <span className="camo-tag lock">需先完成 {waiting}</span>}
            {auto && <span className="camo-tag">{auto}</span>}
            <span className={`camo-src ${item.src}`}>{SRC_LABEL[item.src] ?? '待确认'}</span>
          </span>
          <span className="camo-row-req">{item.req}</span>
        </span>
      </label>
      <button className="btn small ghost" type="button" onClick={onEdit} aria-label={`编辑 ${item.name}`}>编辑</button>
    </li>
  );
}

function Sections({ model, weapon, compact, onToggle, onEdit }: { model: CamoModel; weapon: Weapon; compact: boolean; onToggle: (weapon: Weapon, item: LiveChallenge, checked: boolean) => void; onEdit: (item: LiveChallenge) => void }) {
  const s = model.stats(weapon);
  const rows = (items: LiveChallenge[], status: Status) => (
    <ol className="camo-rows">{items.map(item => <ChallengeRow key={item.key} model={model} weapon={weapon} item={item} status={status} onToggle={checked => onToggle(weapon, item, checked)} onEdit={() => onEdit(item)} />)}</ol>
  );
  const open = (title: string, items: LiveChallenge[], status: Status) => items.length ? <><h4 className="camo-group"><span>{title}</span><small>{items.length}</small></h4>{rows(items, status)}</> : null;
  const fold = (title: string, items: LiveChallenge[], status: Status) => items.length ? <details className="camo-fold"><summary><span>{title}</span><small>{items.length}</small></summary>{rows(items, status)}</details> : null;
  return (
    <>
      {s.active.length ? open('进行中', s.active, 'active') : s.complete ? null : <p className="empty" style={{ padding: 12 }}>没有可推进的挑战。军用迷彩完成或展开“未解锁”手动勾选。</p>}
      {open('升级解锁（不影响后续）', s.side, 'side')}
      {!compact && fold('未解锁', s.locked, 'locked')}
      {!compact && fold('已完成', s.doneItems, 'done')}
    </>
  );
}

function Detail({ model, state, weapon, list, onSelect, onToggle, onEdit, onFocus, onRemove }: {
  model: CamoModel; state: CamoState; weapon: Weapon; list: Weapon[];
  onSelect: (id: string) => void; onToggle: (weapon: Weapon, item: LiveChallenge, checked: boolean) => void; onEdit: (item: LiveChallenge | null) => void; onFocus: () => void; onRemove: () => void;
}) {
  const s = model.stats(weapon);
  const index = list.findIndex(other => other.id === weapon.id);
  const prev = index > 0 ? list[index - 1] : undefined;
  const next = index >= 0 && index < list.length - 1 ? list[index + 1] : undefined;
  return (
    <div className="camo-detail-inner">
      <div className="camo-detail-head">
        <Star on={Boolean(state.focus[weapon.id])} name={weapon.name} onClick={onFocus} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="camo-kicker">{CLASS_NAMES[weapon.cls]}{weapon.custom ? ' · 自定义' : ''}</div>
          <h3>{weapon.name}</h3>
        </div>
        <div className="row" style={{ gap: 4 }}>
          <button className="btn icon small" type="button" disabled={!prev} onClick={() => prev && onSelect(prev.id)} aria-label="上一把武器">‹</button>
          <button className="btn icon small" type="button" disabled={!next} onClick={() => next && onSelect(next.id)} aria-label="下一把武器">›</button>
        </div>
      </div>
      <ol className="camo-stages" aria-label="解锁阶段">
        {STAGES.filter(([, ids]) => s.items.some(item => ids.includes(item.id))).map(([name, ids]) => {
          const items = s.items.filter(item => ids.includes(item.id));
          const allDone = items.every(item => model.isDone(weapon, item));
          return <li key={name} className={allDone ? 'done' : name === s.stage ? 'current' : ''}>{name}</li>;
        })}
      </ol>
      <div className="camo-detail-progress"><span className="bar"><i style={{ width: `${percent(s.done, s.total)}%` }} /></span><b className="mono">{s.done}/{s.total}</b></div>
      {s.complete && <div className="callout info">这把武器的可见挑战已全部完成。</div>}
      <Sections model={model} weapon={weapon} compact={false} onToggle={onToggle} onEdit={onEdit} />
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn small" type="button" onClick={() => onEdit(null)}>＋ 添加挑战</button>
        {weapon.custom && <button className="btn small danger" type="button" onClick={onRemove}>删除武器</button>}
      </div>
    </div>
  );
}

function Board({ model, state, list, onToggle, onEdit, onFocus, onOpen }: {
  model: CamoModel; state: CamoState; list: Weapon[];
  onToggle: (weapon: Weapon, item: LiveChallenge, checked: boolean) => void; onEdit: (weapon: Weapon, item: LiveChallenge) => void; onFocus: (id: string) => void; onOpen: (weapon: Weapon) => void;
}) {
  if (!list.length) return <p className="empty">还没有“正在练”的武器。在任意类别里点武器左侧的 ☆ 加入，这里会集中显示它们当前能做的挑战。</p>;
  return (
    <>
      <div className="camo-list-head mono">正在练 · {list.length} 把 · 当前能做的挑战</div>
      <div className="camo-board">
        {list.map(weapon => {
          const s = model.stats(weapon);
          return (
            <article key={weapon.id} className={`camo-board-card${s.complete ? ' complete' : ''}`}>
              <div className="camo-detail-head">
                <Star on={Boolean(state.focus[weapon.id])} name={weapon.name} onClick={() => onFocus(weapon.id)} />
                <div style={{ flex: 1, minWidth: 0 }}><div className="camo-kicker">{CLASS_NAMES[weapon.cls]}{s.stage ? ` · ${s.stage}` : ''}</div><h3>{weapon.name}</h3></div>
                <b className="camo-count mono">{s.done}/{s.total}</b>
                <button className="btn small ghost" type="button" onClick={() => onOpen(weapon)}>全部挑战 ›</button>
              </div>
              {s.complete ? <div className="callout info">全部完成</div> : <Sections model={model} weapon={weapon} compact onToggle={onToggle} onEdit={item => onEdit(weapon, item)} />}
            </article>
          );
        })}
      </div>
    </>
  );
}

function EditDialog({ editing, model, state, onClose, onSave }: { editing: NonNullable<Editing>; model: CamoModel; state: CamoState; onClose: () => void; onSave: (next: CamoState) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { weapon, item } = editing;
  const isNew = !item;
  const [form, setForm] = useState({
    name: item?.name ?? '', req: item?.req ?? '', level: item?.level ?? 0, mode: item?.mode ?? 'shared' as Mode,
    src: (item?.src === 'official' ? 'official' : 'custom') as Src, scope: 'one' as 'one' | 'class' | 'all',
  });
  useEffect(() => { ref.current?.showModal(); }, []);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const values: Partial<Challenge> = { name: form.name.trim() || '未命名挑战', req: form.req.trim(), level: Math.max(0, Math.round(Number(form.level) || 0)) || null, mode: form.mode, src: form.src };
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
    if (!item || !window.confirm(`删除 ${weapon.name} 的「${item.name}」？`)) return;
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
    <dialog ref={ref} className="dialog" onClose={onClose} onCancel={onClose}>
      <form onSubmit={save}>
        <h2>{isNew ? '添加挑战' : '编辑挑战'}<span className="note" style={{ marginLeft: 8 }}>{weapon.name}</span></h2>
        <label className="field">迷彩名称<input className="input" required maxLength={60} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></label>
        <label className="field">解锁条件<textarea className="input" rows={3} maxLength={300} value={form.req} onChange={e => setForm(f => ({ ...f, req: e.target.value }))} /></label>
        <div className="grid grid-2">
          <label className="field">开放等级（0 = 无）<input className="input" type="number" min={0} max={999} value={form.level ?? 0} onChange={e => setForm(f => ({ ...f, level: Number(e.target.value) }))} /></label>
          <label className="field">模式<select className="input" value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value as Mode }))}>{(Object.keys(MODES) as Mode[]).map(m => <option key={m} value={m}>{m === 'shared' ? '三模式通用' : MODES[m]}</option>)}</select></label>
        </div>
        <label className="field">来源<select className="input" value={form.src} onChange={e => setForm(f => ({ ...f, src: e.target.value as Src }))}>{(Object.keys(SRC_LABEL) as Src[]).map(s => <option key={s} value={s}>{SRC_LABEL[s]}</option>)}</select></label>
        {!isNew && <label className="field">应用到<select className="input" value={form.scope} onChange={e => setForm(f => ({ ...f, scope: e.target.value as 'one' | 'class' | 'all' }))}><option value="one">仅这把武器</option><option value="class">同类别全部武器的同名挑战</option><option value="all">全部武器的同名挑战</option></select></label>}
        <div className="dialog-actions">
          {!isNew && <button className="btn danger" type="button" onClick={remove} style={{ marginRight: 'auto' }}>删除</button>}
          {!isNew && !item.extra && !weapon.custom && state.edits[item.key] && <button className="btn" type="button" onClick={restore}>恢复默认</button>}
          <button className="btn" type="button" onClick={() => ref.current?.close()}>取消</button>
          <button className="btn primary" type="submit">保存</button>
        </div>
      </form>
    </dialog>
  );
}

function AddWeaponDialog({ initial, onClose, onSave }: { initial: string; onClose: () => void; onSave: (name: string, cls: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [cls, setCls] = useState(CLASS_NAMES[initial] ? initial : 'ar');
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onCancel={onClose}>
      <form onSubmit={event => { event.preventDefault(); if (name.trim()) onSave(name.trim(), cls); }}>
        <h2>添加武器</h2>
        <label className="field">武器名称<input className="input" required maxLength={40} value={name} onChange={e => setName(e.target.value)} /></label>
        <label className="field">类别<select className="input" value={cls} onChange={e => setCls(e.target.value)}>{CLASSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <p className="note">新武器带标准迷彩阶梯，白金与和谐破碎沿用所选类别的条件，之后可逐条编辑。</p>
        <div className="dialog-actions">
          <button className="btn" type="button" onClick={() => ref.current?.close()}>取消</button>
          <button className="btn primary" type="submit">添加</button>
        </div>
      </form>
    </dialog>
  );
}
