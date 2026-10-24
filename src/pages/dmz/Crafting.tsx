import { useState } from 'react';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { useDmz } from '../../data/dmz/useDmz';
import { CRAFT_CATEGORIES, CRAFTING_NOTES, FOB_UPGRADES, INGREDIENTS, RECIPES, RESOURCES, RESOURCE_ZH, type Recipe } from '../../data/dmz/crafting';
import { RARITY_ZH } from '../../data/dmz/progression';
import { craftable } from '../../lib/craft';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

// Chinese name of a resource / ingredient (ours, not official); its key is the English name.
const zhLabel = (name: string) => (RESOURCE_ZH as Record<string, string>)[name] ?? INGREDIENTS.find(i => i.name === name)?.zh ?? name;

export default function Crafting() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { lang } = useLang();
  const label = (name: string) => (lang === 'en' ? name : zhLabel(name));
  const [plan, setPlan] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState({ zh: '', category: '自定义', cost: '' });

  const recipes: Recipe[] = [...RECIPES, ...dmz.customRecipes];
  const materials = [...RESOURCES, ...INGREDIENTS.map(i => i.name), ...new Set(dmz.customRecipes.flatMap(r => Object.keys(r.cost)))]
    .filter((name, index, all) => all.indexOf(name) === index);

  const setStash = (name: string, value: number) => set(prev => ({ ...prev, stash: { ...prev.stash, [name]: Math.max(0, value) } }));

  // Total shopping list for the planned crafts.
  const totals: Record<string, number> = {};
  for (const recipe of recipes) {
    const n = plan[recipe.id] ?? 0;
    for (const [name, need] of Object.entries(recipe.cost)) totals[name] = (totals[name] ?? 0) + need * n;
  }
  const shortfall = Object.entries(totals).map(([name, need]) => [name, need - (dmz.stash[name] ?? 0)] as const).filter(([, n]) => n > 0);

  const addRecipe = () => {
    // "化学品 30, 生物材料 5" or "Chemicals 30" — resolve Chinese labels back to names.
    const cost: Record<string, number> = {};
    for (const part of draft.cost.split(/[,，;；\n]/)) {
      const match = /^\s*(.+?)\s*[x×*:：]?\s*(\d+)\s*$/.exec(part);
      if (!match) continue;
      const raw = match[1]!;
      const name = materials.find(m => m === raw || zhLabel(m) === raw) ?? raw;
      cost[name] = Number(match[2]);
    }
    if (!draft.zh.trim() || !Object.keys(cost).length) {
      window.alert(tr('请填写名称，以及至少一项“材料 数量”。'));
      return;
    }
    const recipe: Recipe = { id: `custom-${Date.now().toString(36)}`, name: draft.zh.trim(), zh: draft.zh.trim(), category: draft.category, desc: '自定义配方', cost, custom: true };
    set(prev => ({ ...prev, customRecipes: [...prev.customRecipes, recipe] }));
    setDraft({ zh: '', category: draft.category, cost: '' });
  };

  return (
    <>
      <PageHead eyebrow="DMZ · 3D Printer" title={tr('3D 打印计算器')}>
        {tr('填入储物箱里的资源和材料，自动算出每个配方能做几个、再做一个还差什么。内置的是官方公布了精确用量的 6 个初始配方；游戏里解锁的其他配方可以自己添加，保存在本浏览器。')}
      </PageHead>

      <div className="grid craft-layout">
        <section className="panel craft-stash">
          <div className="panel-title"><span>{tr('储物箱库存')}</span><button className="btn small ghost" type="button" onClick={() => set(prev => ({ ...prev, stash: {} }))}>{tr('清空')}</button></div>
          <div className="stack" style={{ gap: 6 }}>
            {materials.map(name => {
              const ingredient = INGREDIENTS.find(i => i.name === name);
              return (
                <label key={name} className="spread" style={{ gap: 8 }}>
                  <span style={{ fontSize: 13 }}>
                    {label(name)}
                    <span className="note"> {lang === 'en' ? '' : name}{ingredient?.rarity ? ` · ${tr(RARITY_ZH[ingredient.rarity])}` : ''}</span>
                  </span>
                  <input className="input mono" style={{ width: 86, textAlign: 'right' }} type="number" min={0} inputMode="numeric" value={dmz.stash[name] ?? 0}
                    onChange={event => setStash(name, Number(event.target.value) || 0)} aria-label={tr('{name} 数量', { name: label(name) })} />
                </label>
              );
            })}
          </div>
        </section>

        <div className="stack">
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>{tr('配方')}</th><th>{tr('用量')}</th><th className="num">{tr('能做')}</th><th>{tr('再做一个还差')}</th><th className="num">{tr('计划')}</th></tr></thead>
              <tbody>
                {recipes.map(recipe => {
                  const result = craftable(recipe.cost, dmz.stash);
                  return (
                    <tr key={recipe.id}>
                      <td style={{ minWidth: 150 }}>
                        <strong>{recipe.custom ? recipe.zh : lang === 'en' ? recipe.name : recipe.zh}</strong>
                        <div className="note">{recipe.custom ? tr('自定义') : lang === 'en' ? tr(recipe.desc) : recipe.name} · {tr(recipe.category)}</div>
                        {recipe.custom && <button className="btn small ghost" type="button" style={{ padding: 0, minHeight: 0, marginTop: 2 }} onClick={() => set(prev => ({ ...prev, customRecipes: prev.customRecipes.filter(r => r.id !== recipe.id) }))}>{tr('删除')}</button>}
                      </td>
                      <td className="dim" style={{ fontSize: 13 }}>{Object.entries(recipe.cost).map(([name, n]) => <div key={name}>{label(name)} <b className="mono">{n}</b></div>)}</td>
                      <td className="num" style={{ color: result.count ? 'var(--accent)' : 'var(--muted)', fontSize: 18, fontWeight: 800 }}>{result.count}</td>
                      <td className="note">{result.missing.length ? result.missing.map(([name, n]) => `${label(name)} ${n}`).join('、') : '—'}</td>
                      <td className="num"><input className="input mono" style={{ width: 64, textAlign: 'right' }} type="number" min={0} value={plan[recipe.id] ?? 0} onChange={event => setPlan(p => ({ ...p, [recipe.id]: Math.max(0, Number(event.target.value) || 0) }))} aria-label={tr('计划制作 {name}', { name: recipe.custom || lang !== 'en' ? recipe.zh : recipe.name })} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <section className="panel">
            <div className="panel-title"><span>{tr('计划清单')}</span>{Object.values(plan).some(Boolean) && <button className="btn small ghost" type="button" onClick={() => setPlan({})}>{tr('清空计划')}</button>}</div>
            {Object.keys(totals).filter(k => totals[k]).length === 0 ? <p className="note">{tr('在上表“计划”一栏填数量，这里会汇总总用量和缺口。')}</p> : (
              <div className="grid grid-2">
                <div><div className="note">{tr('总用量')}</div>{Object.entries(totals).filter(([, n]) => n).map(([name, n]) => <div key={name} className="spread"><span>{label(name)}</span><b className="mono">{n}</b></div>)}</div>
                <div><div className="note">{tr('还缺')}</div>{shortfall.length ? shortfall.map(([name, n]) => <div key={name} className="spread" style={{ color: 'var(--amber)' }}><span>{label(name)}</span><b className="mono">{n}</b></div>) : <p style={{ color: 'var(--accent)' }}>{tr('库存足够，可以开打。')}</p>}</div>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-title"><span>{tr('添加游戏内看到的配方')}</span></div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 140px' }}>
              <label className="field">{tr('名称')}<input className="input" value={draft.zh} maxLength={60} onChange={event => setDraft(d => ({ ...d, zh: event.target.value }))} placeholder={tr('例如 3 板护甲背心')} /></label>
              <label className="field">{tr('类别')}<select className="input" value={draft.category} onChange={event => setDraft(d => ({ ...d, category: event.target.value }))}>{['自定义', ...CRAFT_CATEGORIES].map(c => <option key={c} value={c}>{tr(c)}</option>)}</select></label>
            </div>
            <label className="field" style={{ marginTop: 10 }}>{tr('用量（逗号分隔）')}<input className="input" value={draft.cost} onChange={event => setDraft(d => ({ ...d, cost: event.target.value }))} placeholder={tr('合成材料 75, 活性金属 10')} /></label>
            <div className="row" style={{ marginTop: 10, justifyContent: 'flex-end' }}><button className="btn primary" type="button" onClick={addRecipe}>{tr('添加配方')}</button></div>
          </section>
        </div>
      </div>

      <SectionTitle>{tr('打印机规则')}</SectionTitle>
      <div className="grid grid-2">
        <section className="panel"><ul className="list">{CRAFTING_NOTES.map(n => <li key={n}>{tr(n)}</li>)}</ul></section>
        <section className="panel">
          <div className="note">{tr('可制作类别')}</div><p className="dim">{CRAFT_CATEGORIES.map(c => tr(c)).join(' · ')}</p>
          <div className="note" style={{ marginTop: 10 }}>{tr('前线基地升级（各需多次打印）')}</div><p className="dim">{FOB_UPGRADES.map(u => tr(u)).join(' · ')}</p>
        </section>
      </div>
      <p className="note" style={{ marginTop: 8 }}>{tr('配方用量与规则：官方 FOB 深度介绍')} <ConfidenceBadge level="official" />{tr('。材料中文名为本站译名。')}</p>
    </>
  );
}
