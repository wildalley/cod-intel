import { lazy } from 'react';
import { AsyncTool } from '../../components/ui/async-tool';
import { MATERIALS, materialImage } from '../../data/dmz/materials';
import { Input, Quantity } from '../../components/ui/fields';
import { Disclosure } from '../../components/ui/disclosure';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { FilterSwitch } from '../../components/ui/switch';
import { IntelTabs } from '../../components/IntelTabs';
import { Button } from '../../components/ui/button';
import { FilterMenu } from '../../components/ui/filter-menu';
import { VirtualTable } from '../../components/ui/virtual-table';
import { CopyButton } from '../../components/CopyButton';
import { STORAGE_PREFIX, usePersistentState } from '../../lib/storage';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchBox } from '../../components/Search';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge, SourceLinks } from '../../components/Badges';
import { useDmz } from '../../data/dmz/useDmz';
import { CRAFT_CATEGORIES, CRAFTING_NOTES, FOB_UPGRADES, INGREDIENTS, FOB_RECIPES_CHECKED, RECIPES, RECIPE_UNLOCKS, X01_RECIPES, RESOURCES, RESOURCE_ZH, type Recipe } from '../../data/dmz/crafting';
import { RARITY_ZH } from '../../data/dmz/progression';
import { craftable, craftPlan } from '../../lib/craft';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

// Chinese name of a resource / ingredient (ours, not official); its key is the English name.
const zhLabel = (name: string) => (RESOURCE_ZH as Record<string, string>)[name] ?? INGREDIENTS.find(i => i.name === name)?.zh ?? name;

const LootGuide = lazy(()=>import('./LootGuide'));

export default function Crafting() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { lang } = useLang();
  const label = (name: string) => (lang === 'en' ? name : zhLabel(name));
  const [params, setParams] = useSearchParams();
  const station = params.get('station') === 'x01' ? 'x01' : 'fob';
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState('');
  const [guide,openGuide] = useState<string|null>(null);
  function material(name:string) {
    const item = MATERIALS.find(m=>m.name===name);
    return item ? <Button variant="plain" className="craft-mat" title={tr('查找搜刮地点')} onClick={()=>openGuide(item.id)}>
      <img width="24" height="24" loading="lazy" src={materialImage(name)} alt=""/>{label(name)}
    </Button> : label(name);
  }
  const [stockOpen, showStock] = useState(false);
  const [materialQuery, searchStock] = useState('');
  const [plannedOnly, filterPlan] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setQuery(params.get('q') ?? '');
    setCategory('');
    setReady(false);
    filterPlan(false);
    searchStock('');
  }, [params]);
  function switchStation(next: 'fob' | 'x01') {
    setCategory('');
    setParams(next === 'x01' ? { station: next } : {}, { replace: true });
  }
  const [carried, setCarried] = useState<Record<string, number>>({});
  const stock = station === 'x01' ? carried : dmz.stash;
  const {value: basePlan, set: setBasePlan, saved} = usePersistentState<Record<string, number>>(
    STORAGE_PREFIX+'craft-plan', () => ({}), raw => Object.fromEntries(
      Object.entries(raw ?? {}).filter(([,n])=>Number.isSafeInteger(n) && n > 0)));
  const [fieldPlan, setFieldPlan] = useState<Record<string, number>>({});
  const plan = station === 'x01' ? fieldPlan : basePlan;
  const setPlan = station === 'x01' ? setFieldPlan : setBasePlan;
  function changeCount(id: string, n: number) {
    setPlan(prev => {
      const next = {...prev};
      if (n >= 1 && Number.isSafeInteger(Math.floor(n))) next[id] = Math.floor(n);
      else delete next[id];
      return next;
    });
  }
  const [invalid, setInvalid] = useState(false);
  const [draft, setDraft] = useState({ zh: '', category: '自定义', cost: '' });

  const labelForRecipe = (r:Recipe) => r.custom || lang !== 'en' ? r.zh : r.name;
  const recipes: Recipe[] = station === 'x01' ? X01_RECIPES : [...RECIPES, ...dmz.customRecipes];
  const materials = station === 'x01'
    ? [...new Set(recipes.flatMap(recipe => Object.keys(recipe.cost)))].sort()
    : [...new Set([...RESOURCES, ...recipes.flatMap(r => Object.keys(r.cost))])];
  const categories = [...new Set(recipes.map(recipe => recipe.category))];
  const selectedCategory = categories.includes(category) ? category : '';
  const filter = query.trim().toLowerCase();
  const shown = recipes.filter(recipe =>
    (!plannedOnly || !!plan[recipe.id]) &&
    (!selectedCategory || recipe.category === selectedCategory) &&
    (!filter || [recipe.name, recipe.zh, ...Object.keys(recipe.cost).flatMap(name => [name, zhLabel(name)])].some(name => name.toLowerCase().includes(filter))) &&
    (!ready || craftable(recipe.cost, stock).count > 0));

  const setStash = (name: string, value: number) => {
    if (station === 'x01') setCarried(prev => ({ ...prev, [name]: Math.max(0, Math.floor(value)) }));
    else set(prev => ({ ...prev, stash: { ...prev.stash, [name]: Math.max(0, Math.floor(value)) } }));
  };

  const {quantity, totals, shortfall} = craftPlan(recipes, plan, stock);
  const missingList = shortfall.map(([name,n])=>label(name)+' × '+n).join('\n');
  const available = recipes.filter(r=>craftable(r.cost,stock).count>0).length;
  const stockFilter = materialQuery.trim().toLowerCase();
  const inventory = materials.filter(m=>[m,zhLabel(m)].some(n=>n.toLowerCase().includes(stockFilter)));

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
      setInvalid(true);
      return;
    }
    setInvalid(false);
    const recipe: Recipe = { id: `custom-${Date.now().toString(36)}`, name: draft.zh.trim(), zh: draft.zh.trim(), category: draft.category, desc: '自定义配方', cost, custom: true };
    set(prev => ({ ...prev, customRecipes: [...prev.customRecipes, recipe] }));
    setDraft({ zh: '', category: draft.category, cost: '' });
  };

  return (
    <>
      <PageHead cover="/img/official/DMZ_Hajin_POI_The_Grid.sm.webp" eyebrow="DMZ · 3D Printer" title={tr('3D 打印计算器')}>
        {tr('收录 {fob} 个基地配方与 {x01} 个 X01 场内配方。输入材料库存后，可筛选能制作的物品或计算采购清单。', { fob: RECIPES.length, x01: X01_RECIPES.length })}
      </PageHead>

      {guide!==null && <AsyncTool onClose={()=>openGuide(null)}><LootGuide initial={guide} close={()=>openGuide(null)}/></AsyncTool>}
      <IntelTabs label="3D 打印计算器" current={station} onChange={switchStation}
        options={[[ 'fob', '基地打印机' ], [ 'x01', 'X01 场内打印机' ]]}/>
      {station === 'x01' && <p className="callout info" style={{ marginBottom: 14 }}>
        {tr('场内打印机使用你带进 X01 的背包材料。填入本局携带量即可计算。')} <SourceLinks ids={['x01Crafting', 'x01CraftingAlt']} />
      </p>}
      <div className="grid craft-layout">
        <section className={'panel craft-stash'+(stockOpen?' editing':'')}>
          <Button className="stock-toggle" aria-expanded={stockOpen} onClick={()=>showStock(!stockOpen)}>
            {tr(station === 'x01' ? '本局背包' : '储物箱库存')} · {materials.filter(m=>stock[m]).length}/{materials.length}　{stockOpen?'−':'＋'}
          </Button>
          <div className="panel-title"><span>{tr(station === 'x01' ? '本局背包' : '储物箱库存')}</span><Button variant="ghost" size="sm" onClick={() => station === 'x01' ? setCarried({}) : set(prev => ({ ...prev, stash: {} }))}>{tr('清空')}</Button></div>
          <SearchBox value={materialQuery} onChange={searchStock} placeholder={tr('搜索库存')}/>
          <div className="stack craft-materials" style={{ gap: 6 }}>
            {inventory.map(name => {
              const ingredient = INGREDIENTS.find(i => i.name === name);
              return (
                <div key={name} className="spread stock-item" style={{ gap: 8 }}>
                  <span style={{ fontSize: 13 }}>
                    {material(name)}
                    <span className="note"> {ingredient?.rarity ? ` · ${tr(RARITY_ZH[ingredient.rarity])}` : ''}</span>
                  </span>
                  <Quantity label={tr('{name} 数量', { name: label(name) })} value={stock[name] ?? 0}
                    onChange={value=>setStash(name,value)}/>
                </div>
              );
            })}
          </div>
        </section>

        <div className="stack">
          <section className="print-plan">
            <div className="print-counts" aria-live="polite">
              <span>{tr('可做配方')}<b>{available}<small> / {recipes.length}</small></b></span>
              <span>{tr('计划数量')}<b>{quantity}</b></span>
              <span>{tr('缺少材料')}<b>{shortfall.length}</b></span>
            </div>
            <div className="row">
              <Button size="sm" onClick={()=>openGuide('')}>{tr('物资图鉴')} · {tr('查找搜刮地点')}</Button>
              {quantity>0 && !missingList && <span className="note">{tr('库存足够，可以开打。')}</span>}
              {missingList && <CopyButton value={missingList} label={tr('复制缺料')}/>}
              {(quantity>0 || plannedOnly) && <Button size="sm" aria-pressed={plannedOnly} onClick={()=>filterPlan(!plannedOnly)}>{tr('只看计划')}</Button>}
              {!!quantity && <Button variant="ghost" size="sm" onClick={()=>{ setPlan({}); filterPlan(false); }}>{tr('清空计划')}</Button>}
            </div>
            {station==='fob' && !saved && <p role="alert">{tr('保存失败')}</p>}
            {quantity>0 && <Disclosure className="print-details" reveal title={<>{tr('材料明细（库存 / 所需）')}</>}>
              {Object.entries(totals).map(([name,n])=>
                <div key={name}><span>{material(name)}</span><b>{stock[name]??0} / {n}</b>
                  <strong>{n>(stock[name]??0) ? tr('还缺')+' '+(n-(stock[name]??0)) : '✓'}</strong></div>)}
            </Disclosure>}
          </section>

          <div className="row">
            <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索配方或材料')} />
            <FilterMenu label={tr('按配方类别筛选')} value={selectedCategory} onChange={setCategory}
              options={[[ '',tr('全部类别') ], ...categories.map(value=>[value,tr(value)] as const)]}/>
            <FilterSwitch checked={ready} onChange={setReady} label={tr('只看可做')}/>
            <span className="note mono">{shown.length}/{recipes.length}</span>
          </div>
          <VirtualTable key={JSON.stringify([station, filter, selectedCategory, ready, plannedOnly])}
            rows={shown} columns={5}
            header={<tr><th>{tr('配方')}</th><th>{tr('用量')}</th><th className="num">{tr('能做')}</th><th>{tr('再做一个还差')}</th><th className="num">{tr('计划')}</th></tr>}
            empty={<FilterEmpty message={tr('没有匹配的配方。')} reset={()=>{
              setQuery(''); setCategory(''); setReady(false); filterPlan(false);
            }}/>}
            rowClass={recipe=>plan[recipe.id] ? 'planned' : undefined}
            renderCells={recipe=>{
              const result = craftable(recipe.cost, stock);
              return <>
                <td style={{ minWidth: 150 }}>
                  <strong>{labelForRecipe(recipe)}</strong>
                  <div className="note">{tr(recipe.category)}</div>
                  {recipe.unlock && <div className="note">{typeof recipe.unlock === 'number' ? tr('DMZ 等级 {n} 解锁', { n: recipe.unlock }) : tr(RECIPE_UNLOCKS[recipe.unlock] ?? recipe.unlock)}</div>}
                  {recipe.custom && <Button variant="ghost" size="sm" style={{ padding: 0, minHeight: 0, marginTop: 2 }} onClick={() => set(prev => ({ ...prev, customRecipes: prev.customRecipes.filter(r => r.id !== recipe.id) }))}>{tr('删除')}</Button>}
                </td>
                <td className="dim" style={{ fontSize: 13 }}>{Object.entries(recipe.cost).map(([name, n]) => <div key={name}>{material(name)} <b className="mono">{n}</b></div>)}</td>
                <td data-caption={tr('能做')} className="num" style={{ color: result.count ? 'var(--accent)' : 'var(--muted)', fontSize: 18, fontWeight: 800 }}>{result.count}</td>
                <td data-caption={tr('再做一个还差')} className="note">{result.missing.length ? result.missing.map(([name, n]) => `${label(name)} ${n}`).join('、') : '—'}</td>
                <td data-caption={tr('计划')} className="num"><Quantity
                  value={plan[recipe.id] ?? 0} label={tr('计划制作 {name}',{name:labelForRecipe(recipe)})}
                  minus={tr('减少计划')+' '+labelForRecipe(recipe)} plus={tr('增加计划')+' '+labelForRecipe(recipe)}
                  onChange={value=>changeCount(recipe.id,value)}/></td>
              </>;
            }}/>

          {station === 'fob' && <section className="panel">
            <div className="panel-title"><span>{tr('添加游戏内看到的配方')}</span></div>
            <div className="grid recipe-form">
              <label className="field">{tr('名称')}<Input value={draft.zh} maxLength={60} onChange={event => setDraft(d => ({ ...d, zh: event.target.value }))} placeholder={tr('例如 3 板护甲背心')} /></label>
              <div className="field">{tr('类别')}
                <FilterMenu label={tr('类别')} value={draft.category} onChange={category=>setDraft(d=>({...d,category}))}
                  options={['自定义', ...CRAFT_CATEGORIES].map(c=>[c,tr(c)])}/>
              </div>
            </div>
            <label className="field" style={{ marginTop: 10 }}>{tr('用量（逗号分隔）')}<Input value={draft.cost} onChange={event => setDraft(d => ({ ...d, cost: event.target.value }))} placeholder={tr('合成材料 75, 活性金属 10')} /></label>
            {invalid && <p role="alert">{tr('请填写名称，以及至少一项“材料 数量”。')}</p>}
            <div className="row" style={{ marginTop: 10, justifyContent: 'flex-end' }}><Button variant="primary" onClick={addRecipe}>{tr('添加配方')}</Button></div>
          </section>}
        </div>
      </div>

      {station === 'fob' && <>
      <SectionTitle>{tr('打印机规则')}</SectionTitle>
      <div className="grid grid-2">
        <section className="panel"><ul className="list">{CRAFTING_NOTES.map(n => <li key={n}>{tr(n)}</li>)}</ul></section>
        <section className="panel">
          <div className="note">{tr('可制作类别')}</div><p className="dim">{CRAFT_CATEGORIES.map(c => tr(c)).join(' · ')}</p>
          <div className="note" style={{ marginTop: 10 }}>{tr('前线基地升级（各需多次打印）')}</div><p className="dim">{FOB_UPGRADES.map(u => tr(u)).join(' · ')}</p>
        </section>
      </div>
      <p className="note" style={{ marginTop: 8 }}>
        {tr('基地配方与解锁条件按社区目录核对于 {date}。材料中文名为本站译名。', { date: FOB_RECIPES_CHECKED })}
        {' '}<ConfidenceBadge level="reported" /> <SourceLinks ids={['x01Crafting', 'x01CraftingAlt', 'fobSupplyRecipes']} />
      </p>
      </>}
    </>
  );
}
