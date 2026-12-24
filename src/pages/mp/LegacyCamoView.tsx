import { useMemo, useState } from 'react';
import { Check, CheckCheck, Sparkles, Star as StarIcon, ZoomIn } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ChoiceGroup } from '../../components/ui/choice-group';
import { Disclosure } from '../../components/ui/disclosure';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { Input } from '../../components/ui/fields';
import { Modal } from '../../components/ui/lazy-dialog';
import { Meter } from '../../components/ui/progress';
import { FilterSwitch } from '../../components/ui/switch';
import { FilterMenu } from '../../components/ui/filter-menu';
import { BackupControls } from '../../components/Backup';
import { Lightbox, type LightboxState } from '../../components/Lightbox';
import { SearchBox } from '../../components/Search';
import { useToast } from '../../components/Toast';
import { usePersistentState } from '../../lib/storage';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';
import {
  LEGACY_CATALOGS,
  blankLegacyCamo,
  legacyStorageKey,
  legacyWeaponSlug,
  normalizeLegacyCamo,
  tierRequirementFor,
  type CamoTierDef,
  type LegacyCamoState,
  type LegacyGameId,
  type LegacyModeId,
} from '../../data/mp/camo-catalog';

type StatusFilter = 'all' | 'active' | 'complete' | 'untouched';
type SubTab = 'tracker' | 'atlas';

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: '全部',
  active: '进行中',
  complete: '已完成',
  untouched: '未开始',
};

const pct = (done: number, total: number) => (total ? Math.round((done / total) * 100) : 0);

export function LegacyCamoView({ game }: { game: LegacyGameId }) {
  const catalog = LEGACY_CATALOGS[game];
  const tr = useT();
  const { lang } = useLang();
  const en = lang === 'en';
  const toast = useToast();

  const { value: state, set, saved } = usePersistentState<LegacyCamoState>(
    legacyStorageKey(game),
    blankLegacyCamo,
    normalizeLegacyCamo,
  );

  const [mode, setMode] = useState<LegacyModeId>(catalog.modes[0]!.id);
  const [subTab, setSubTab] = useState<SubTab>('tracker');
  const [cls, setCls] = useState<string>(catalog.classes[0]!.id);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [hideDone, setHideDone] = useState(false);
  const [addingWeapon, setAddingWeapon] = useState(false);
  const [newWeaponName, setNewWeaponName] = useState('');
  const [newWeaponCls, setNewWeaponCls] = useState(catalog.classes[0]!.id);
  const [lightbox, setLightbox] = useState<LightboxState>(null);

  const activeMode = catalog.modes.some(m => m.id === mode) ? mode : catalog.modes[0]!.id;
  const activeModeMeta = catalog.modes.find(m => m.id === activeMode) ?? catalog.modes[0]!;
  const activeCls = cls === 'focus' || catalog.classes.some(c => c.id === cls) ? cls : catalog.classes[0]!.id;
  const activeClsMeta = catalog.classes.find(c => c.id === activeCls);

  const weapons = useMemo(() => {
    const base = catalog.classes.flatMap(group =>
      group.weapons.map(name => ({
        id: legacyWeaponSlug(name),
        name,
        cls: group.id,
        custom: false,
      })),
    );
    const extras = state.extraWeapons.map(w => ({ ...w, custom: true }));
    return [...base, ...extras];
  }, [catalog.classes, state.extraWeapons]);

  const modeTiers = useMemo(
    () => catalog.tiers.filter(t => t.mode === activeMode),
    [catalog.tiers, activeMode],
  );

  const tierKey = (m: LegacyModeId, weaponId: string, tierId: string) => `${m}:${weaponId}:${tierId}`;

  const tierDoneCount = (tier: CamoTierDef) => {
    if (tier.autoFrom) {
      return weapons.filter(w => Boolean(state.done[tierKey(tier.mode, w.id, tier.autoFrom!)])).length;
    }
    return weapons.filter(w => Boolean(state.done[tierKey(tier.mode, w.id, tier.id)])).length;
  };

  const isTierDone = (weaponId: string, tier: CamoTierDef) => {
    if (tier.autoFrom) {
      const target = tier.targetWeapons ?? catalog.masteryTarget;
      return Boolean(state.done[tierKey(tier.mode, weaponId, tier.id)]) || tierDoneCount(tier) >= target;
    }
    return Boolean(state.done[tierKey(tier.mode, weaponId, tier.id)]);
  };

  const modeCapstoneDone = (modeId: LegacyModeId) => {
    const tiers = catalog.tiers.filter(t => t.mode === modeId);
    const last = tiers[tiers.length - 1];
    if (!last) return false;
    const target = last.targetWeapons ?? catalog.masteryTarget;
    return tierDoneCount(last) >= target;
  };

  const weaponStats = (weaponId: string) => {
    const doneCount = modeTiers.filter(t => isTierDone(weaponId, t)).length;
    const nextTier = modeTiers.find(t => !isTierDone(weaponId, t)) ?? null;
    return {
      done: doneCount,
      total: modeTiers.length,
      complete: modeTiers.length > 0 && doneCount === modeTiers.length,
      nextTier,
    };
  };

  const totalSteps = weapons.length * modeTiers.length;
  const completedSteps = weapons.reduce((sum, w) => sum + weaponStats(w.id).done, 0);
  const overallPct = pct(completedSteps, totalSteps);
  const focusCount = weapons.filter(w => state.focus[w.id]).length;

  const q = query.trim().toLowerCase();
  const visibleWeapons = weapons.filter(w => {
    if (q) {
      const group = catalog.classes.find(c => c.id === w.cls);
      const hay = [w.name, group?.zh ?? '', group?.en ?? ''].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    } else if (activeCls === 'focus') {
      if (!state.focus[w.id]) return false;
    } else if (w.cls !== activeCls) {
      return false;
    }
    const s = weaponStats(w.id);
    if (statusFilter === 'complete' && !s.complete) return false;
    if (statusFilter === 'active' && (s.complete || s.done === 0)) return false;
    if (statusFilter === 'untouched' && s.done > 0) return false;
    if (hideDone && s.complete) return false;
    return true;
  });

  const toggleTier = (weapon: { id: string; name: string }, tier: CamoTierDef) => {
    const key = tierKey(tier.mode, weapon.id, tier.id);
    const before = state.done;
    const nextDone = { ...state.done };
    const checked = !nextDone[key];
    if (checked) nextDone[key] = 1;
    else delete nextDone[key];
    set(prev => ({ ...prev, done: nextDone }));
    const tierLabel = en ? tier.en : tier.zh;
    toast.show({
      message: checked
        ? `✓ ${weapon.name} · ${tierLabel} ${tr('完成')}`
        : tr('已取消 {what}', { what: `${weapon.name} · ${tierLabel}` }),
      undo: () => set(prev => ({ ...prev, done: before })),
    });
  };

  const toggleAllForWeapon = (weapon: { id: string; name: string }) => {
    const s = weaponStats(weapon.id);
    const before = state.done;
    const nextDone = { ...state.done };
    const markAll = !s.complete;
    for (const tier of modeTiers) {
      if (tier.autoFrom) continue;
      const key = tierKey(tier.mode, weapon.id, tier.id);
      if (markAll) nextDone[key] = 1;
      else delete nextDone[key];
    }
    set(prev => ({ ...prev, done: nextDone }));
    toast.show({
      message: markAll
        ? `✓ ${weapon.name} · ${tr('已标记全部完成')}`
        : tr('已重置 {what}', { what: weapon.name }),
      undo: () => set(prev => ({ ...prev, done: before })),
    });
  };

  const toggleStar = (id: string) => {
    set(prev => {
      const next = { ...prev.focus };
      if (next[id]) delete next[id];
      else next[id] = 1;
      return { ...prev, focus: next };
    });
  };

  const addWeapon = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newWeaponName.trim();
    if (!trimmed) return;
    const id = `x-${legacyWeaponSlug(trimmed) || 'gun'}-${Date.now().toString(36)}`;
    set(prev => ({ ...prev, extraWeapons: [...prev.extraWeapons, { id, name: trimmed, cls: newWeaponCls }] }));
    setCls(newWeaponCls);
    setNewWeaponName('');
    setAddingWeapon(false);
  };

  const openTierLightbox = (tier: CamoTierDef, clsId?: string) => {
    if (!tier.image) return;
    const name = en ? tier.en : `${tier.zh} (${tier.en})`;
    const req = clsId ? tierRequirementFor(tier, clsId, en) : (en ? tier.reqEn : tier.reqZh);
    setLightbox({ src: tier.image, caption: `${game} · ${name} — ${req}` });
  };

  return (
    <>
      <section className="panel camo-summary">
        <div className="camo-mode-bar">
          <ChoiceGroup<LegacyModeId>
            className="tabs"
            label={tr('模式')}
            value={activeMode}
            onChange={setMode}
            options={catalog.modes.map(m => ({
              value: m.id,
              className: 'tab',
              content: (
                <>
                  <span>{en ? m.en : m.zh}</span>
                  <small>{en ? m.capstoneEn : m.capstoneZh}</small>
                </>
              ),
            }))}
          />
          <ChoiceGroup<SubTab>
            className="camo-seg"
            label={tr('视图')}
            value={subTab}
            onChange={setSubTab}
            options={[
              { value: 'tracker', content: tr('进度追踪') },
              { value: 'atlas', content: tr('迷彩图鉴与条件') },
            ]}
          />
        </div>

        <div className="camo-summary-head">
          <div>
            <div className="camo-kicker">{en ? activeModeMeta.en : activeModeMeta.zh} · {tr('总完成度')}</div>
            <strong className="mono camo-overall">{overallPct}<small>%</small></strong>
          </div>
          <div className="camo-summary-meta">
            <span className="dim">
              {tr('{done} / {total} 项挑战 · {n} 把武器', { done: completedSteps, total: totalSteps, n: weapons.length })}
            </span>
            <Meter label={tr('全部挑战完成度')} value={overallPct} />
          </div>
          <Badge variant="accent">
            {tr('大师门槛')} · {catalog.masteryTarget}
          </Badge>
        </div>

        {/* Always-visible HD Mastery Ladder Strip */}
        <div className="camo-ladder" aria-label={tr('迷彩阶梯')}>
          {modeTiers.map(tier => {
            const have = tierDoneCount(tier);
            const target = tier.targetWeapons ?? weapons.length;
            const ratio = pct(Math.min(have, target), target);
            const done = have >= target && target > 0;
            const clickable = Boolean(tier.image);
            return (
              <button
                key={tier.id}
                type="button"
                className={`camo-tile${!clickable ? ' camo-tile-shader' : ''}${done ? ' complete' : ''}`}
                style={{ background: tier.swatch }}
                onClick={() => openTierLightbox(tier, activeCls === 'focus' ? undefined : activeCls)}
                title={clickable ? tr('查看官方展示图') : (en ? tier.reqEn : tier.reqZh)}
              >
                {tier.image && <img src={tier.image} alt={en ? tier.en : tier.zh} loading="lazy" />}
                <span className="camo-tile-body">
                  <span className="camo-tile-name">
                    {en ? tier.en : tier.zh}
                    <em>{en ? tier.zh : tier.en}</em>
                  </span>
                  <strong className="mono">{have}<small>/{target}</small></strong>
                </span>
                <i className="camo-tile-bar" style={{ width: `${ratio}%` }} />
              </button>
            );
          })}
        </div>

        {catalog.ultimate && (
          <div className="camo-ultimate-banner">
            <button
              type="button"
              className="camo-ultimate-swatch"
              style={{ background: catalog.ultimate.swatch }}
              onClick={() => catalog.ultimate?.image && setLightbox({
                src: catalog.ultimate.image,
                caption: `${game} · ${en ? catalog.ultimate.en : `${catalog.ultimate.zh} (${catalog.ultimate.en})`} — ${en ? catalog.ultimate.reqEn : catalog.ultimate.reqZh}`,
              })}
              title={tr('查看官方展示图')}
            >
              {catalog.ultimate.image && <img src={catalog.ultimate.image} alt={catalog.ultimate.en} loading="lazy" />}
            </button>
            <div className="camo-ultimate-copy">
              <div className="row" style={{ gap: 8 }}>
                <strong>{en ? catalog.ultimate.en : catalog.ultimate.zh}</strong>
                <Badge variant="accent"><Sparkles size={12} aria-hidden />{tr('全局终极大师')}</Badge>
              </div>
              <p className="note">{en ? catalog.ultimate.reqEn : catalog.ultimate.reqZh}</p>
            </div>
            <div className="camo-ultimate-gates">
              {catalog.modes.map(m => {
                const done = modeCapstoneDone(m.id);
                return (
                  <Badge key={m.id} variant={done ? 'confirmed' : 'outline'}>
                    {done && <Check size={12} aria-hidden />}
                    {en ? m.capstoneEn : m.capstoneZh}
                  </Badge>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {subTab === 'tracker' ? (
        <section className="panel camo-browser" aria-label={tr('武器与挑战')}>
          <div className="camo-toolbar">
            <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索武器（中英文都可以）')} />
            <ChoiceGroup<StatusFilter>
              className="camo-seg"
              label={tr('按状态筛选')}
              value={statusFilter}
              onChange={setStatusFilter}
              options={(Object.keys(STATUS_LABELS) as StatusFilter[]).map(v => ({
                value: v,
                content: tr(STATUS_LABELS[v]),
              }))}
            />
            <FilterSwitch checked={hideDone} onChange={setHideDone} label={tr('隐藏已完成')} />
            <Button variant="outline" onClick={() => setAddingWeapon(true)}>{tr('＋ 添加武器')}</Button>
          </div>

          <ChoiceGroup
            className="tabs camo-tabs"
            label={tr('武器类别')}
            value={q ? '' : activeCls}
            onChange={next => { setQuery(''); setCls(next); }}
            options={[
              { value: 'focus', className: 'tab', content: <>{tr('★ 正在练')}<small>{focusCount}</small></> },
              ...catalog.classes.map(group => {
                const groupWeapons = weapons.filter(w => w.cls === group.id);
                const d = groupWeapons.reduce((sum, w) => sum + weaponStats(w.id).done, 0);
                const t = groupWeapons.length * modeTiers.length;
                const p = pct(d, t);
                return {
                  value: group.id,
                  className: 'tab',
                  content: (
                    <>
                      <span>{en ? group.en : group.zh}</span>
                      <small>{p}%</small>
                      <i className="camo-tab-bar" style={{ width: `${p}%` }} />
                    </>
                  ),
                };
              }),
            ]}
          />

          {/* Per-mode + per-class live unlock rules strip */}
          {activeClsMeta && !q && (
            <div className="legacy-class-brief">
              <div className="legacy-class-brief-head">
                <Badge variant="accent">{en ? activeModeMeta.en : activeModeMeta.zh}</Badge>
                <strong>{en ? activeClsMeta.en : activeClsMeta.zh} · {tr('当前模式解锁条件')}</strong>
              </div>
              <div className="legacy-class-rules">
                {modeTiers.map(tier => (
                  <div key={tier.id} className="legacy-class-rule">
                    <button
                      type="button"
                      className="legacy-rule-thumb"
                      style={{ background: tier.swatch }}
                      onClick={() => openTierLightbox(tier, activeClsMeta.id)}
                      disabled={!tier.image}
                      title={tier.image ? tr('查看官方展示图') : undefined}
                    >
                      {tier.image && <img src={tier.image} alt="" loading="lazy" />}
                    </button>
                    <div>
                      <strong>{en ? tier.en : tier.zh}</strong>
                      <span>{tierRequirementFor(tier, activeClsMeta.id, en)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="legacy-camo-grid">
            {visibleWeapons.map(weapon => {
              const s = weaponStats(weapon.id);
              const starred = Boolean(state.focus[weapon.id]);
              return (
                <Card key={weapon.id} className={`legacy-weapon-card${s.complete ? ' complete' : ''}`}>
                  <div className="legacy-weapon-head">
                    <div>
                      <strong>{weapon.name}</strong>
                      <small className="mono">{s.done} / {s.total}</small>
                    </div>
                    <div className="row" style={{ gap: 4 }}>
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
                        aria-pressed={starred}
                        aria-label={tr(starred ? '移出正在练' : '加入正在练')}
                        onClick={() => toggleStar(weapon.id)}
                      >
                        <StarIcon size={15} fill={starred ? 'currentColor' : 'none'} aria-hidden />
                      </Button>
                    </div>
                  </div>
                  <Meter label={weapon.name} value={s.done} max={s.total} />

                  {s.nextTier ? (
                    <div className="legacy-next-req">
                      <span className="legacy-next-label">{tr('当前挑战')} · {en ? s.nextTier.en : s.nextTier.zh}</span>
                      <p>{tierRequirementFor(s.nextTier, weapon.cls, en)}</p>
                    </div>
                  ) : (
                    <div className="legacy-next-req done">
                      <span className="legacy-next-label">{tr('全部完成')}</span>
                    </div>
                  )}

                  <div className="legacy-tier-pills">
                    {modeTiers.map(tier => {
                      const checked = isTierDone(weapon.id, tier);
                      const label = en ? tier.en : tier.zh;
                      const req = tierRequirementFor(tier, weapon.cls, en);
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          className={`legacy-tier-pill${checked ? ' done' : ''}`}
                          aria-pressed={checked}
                          title={`${label} — ${req}`}
                          onClick={() => toggleTier(weapon, tier)}
                        >
                          <span className="legacy-pill-dot" style={{ background: tier.swatch }} aria-hidden="true">
                            {tier.image && <img src={tier.image} alt="" loading="lazy" />}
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

          {!visibleWeapons.length && (
            <FilterEmpty
              message={tr('没有符合筛选条件的武器。')}
              reset={() => { setQuery(''); setStatusFilter('all'); setHideDone(false); if (activeCls === 'focus') setCls(catalog.classes[0]!.id); }}
            />
          )}
        </section>
      ) : (
        <section className="panel stack" aria-label={tr('迷彩图鉴与条件')}>
          <div className="spread" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ fontSize: 19 }}>{en ? catalog.titleEn : catalog.titleZh}</h2>
              <p className="note" style={{ marginTop: 4 }}>{en ? catalog.subtitleEn : catalog.subtitleZh}</p>
            </div>
            <Badge variant="accent">{en ? activeModeMeta.en : activeModeMeta.zh}</Badge>
          </div>

          <div className="camo-atlas-grid">
            {modeTiers.map((tier, idx) => {
              const have = tierDoneCount(tier);
              const target = tier.targetWeapons ?? weapons.length;
              const classEntries = tier.classReq ? Object.entries(tier.classReq) : [];
              // Group identical class requirements for compact readability
              const grouped = new Map<string, string[]>();
              for (const [cid, text] of classEntries) {
                const val = en ? text.en : text.zh;
                const clsObj = catalog.classes.find(c => c.id === cid);
                const clsName = clsObj ? (en ? clsObj.en : clsObj.zh) : cid.toUpperCase();
                const list = grouped.get(val) ?? [];
                list.push(clsName);
                grouped.set(val, list);
              }
              return (
                <article key={tier.id} className="camo-atlas-card">
                  <button
                    type="button"
                    className={`camo-atlas-swatch${tier.image ? ' camo-atlas-media' : ''}`}
                    style={{ background: tier.swatch }}
                    onClick={() => openTierLightbox(tier)}
                    disabled={!tier.image}
                    title={tier.image ? tr('查看官方展示图') : undefined}
                  >
                    {tier.image && <img src={tier.image} alt={en ? tier.en : tier.zh} loading="lazy" />}
                    <span className="camo-atlas-step mono">T{idx + 1}</span>
                    <span className="row" style={{ gap: 6, position: 'relative', zIndex: 1 }}>
                      {tier.animated && <Badge variant="accent">{tr('动态迷彩')}</Badge>}
                      {tier.image && <span className="camo-atlas-zoom" aria-hidden="true"><ZoomIn size={14} /></span>}
                    </span>
                  </button>
                  <div className="camo-atlas-body">
                    <div className="spread">
                      <strong>{en ? tier.en : tier.zh}</strong>
                      <span className="mono muted">{have}/{target}</span>
                    </div>
                    {!en && <small className="mono muted">{tier.en}</small>}
                    <p className="camo-atlas-gate">{tr('前置')}：{en ? tier.gateEn : tier.gateZh}</p>
                    <p className="camo-atlas-req">{en ? tier.reqEn : tier.reqZh}</p>
                    {grouped.size > 1 && (
                      <ul className="camo-atlas-classes">
                        {[...grouped.entries()].map(([reqText, clsList]) => (
                          <li key={reqText}>
                            <b>{clsList.join(en ? ', ' : ' / ')}</b>
                            <span>{reqText}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="panel camo-rules">
        <Disclosure className="intel-fold" title={tr('迷彩结构说明')}>
          <ol className="list">
            {(en ? catalog.rulesEn : catalog.rulesZh).map((rule, i) => (
              <li key={i}>{rule}</li>
            ))}
          </ol>
        </Disclosure>
        <div style={{ marginTop: 14 }}>
          <BackupControls
            name={`${game.toLowerCase()}-camo-progress`}
            value={state}
            saved={saved}
            normalize={normalizeLegacyCamo}
            onImport={next => set(next)}
            onReset={() => set(blankLegacyCamo())}
          />
        </div>
      </section>

      {addingWeapon && (
        <Modal title={tr('添加武器')} overlay="intel-overlay" className="intel-window editor-window" onClose={() => setAddingWeapon(false)}>
          <form onSubmit={addWeapon}>
            <h2>{tr('添加武器')}</h2>
            <label className="field">
              {tr('武器名称')}
              <Input required maxLength={40} value={newWeaponName} onChange={e => setNewWeaponName(e.target.value)} />
            </label>
            <div className="field">
              {tr('类别')}
              <FilterMenu
                label={tr('类别')}
                value={newWeaponCls}
                onChange={setNewWeaponCls}
                options={catalog.classes.map(c => [c.id, en ? c.en : c.zh] as const)}
              />
            </div>
            <div className="dialog-actions">
              <Button onClick={() => setAddingWeapon(false)}>{tr('取消')}</Button>
              <Button variant="primary" type="submit">{tr('添加')}</Button>
            </div>
          </form>
        </Modal>
      )}

      {lightbox && <Lightbox box={lightbox} onClose={() => setLightbox(null)} />}
      {toast.view}
    </>
  );
}
