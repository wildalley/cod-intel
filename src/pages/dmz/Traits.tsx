import { FilterEmpty } from '../../components/ui/filter-empty';
import { FilterMenu } from '../../components/ui/filter-menu';
import { Counter } from '../../components/ui/counter';
import { Disclosure } from '../../components/ui/disclosure';
import { Modal } from '../../components/ui/lazy-dialog';
import { ChoiceGroup } from '../../components/ui/choice-group';
import { Button } from '../../components/ui/button';
import { Tooltip, TooltipProvider } from '../../components/ui/tooltip';
import '../../styles/traits.css';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PRESTIGE_SLOTS } from '../../data/dmz/limits';
import { FIELD_PLANS, PRESTIGE_EFFECTS, PRESTIGE_GUIDE, PRESTIGE_PICKS, PRESTIGE_POOL } from '../../data/dmz/field-catalog';
import { TRAIT_BUILDS, TREES, TREE_RULES, type TraitBuild, type TraitTree } from '../../data/dmz/traits';
import { CopyButton } from '../../components/CopyButton';
import { decodePlan, encodePlan, isPveBuild as pveBuild, allocate, byName, choices, emptyPlan, iconOf, TREE_DEPTH, LIMIT, MINORS, MAJORS, normalizePlan, points, preset, priorities, treeRanks, TREE_IDS } from '../../data/dmz/trait-planner';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';
import { STORAGE_PREFIX, usePersistentState, readStored, writeStored } from '../../lib/storage';
import { SearchBox } from '../../components/Search';


const video = (pve: boolean) => 'https://www.youtube.com/watch?v=' + (pve ? 'CHHDN0OWSQQ' : 'NOJPE3KjpZE');

export default function Traits() {
  const tr = useT();
  const [params, setParams] = useSearchParams();
  const requested = TRAIT_BUILDS.find(b => b.id === (params.get('build') ?? readStored(STORAGE_PREFIX + 'last-build', 'loot-craft')));
  const origin = FIELD_PLANS.find(p => p.id === params.get('route'));
  const pve = params.has('mode') ? params.get('mode') !== 'pvp' : pveBuild(requested?.id ?? 'loot-craft');
  const builds = TRAIT_BUILDS.filter(b => pveBuild(b.id) === pve);
  const active = builds.find(b => b === requested) ?? builds[0]!;
  useEffect(() => { writeStored(STORAGE_PREFIX + 'last-build', active.id); }, [active]);
  const switchTo = (id: string) => setParams({ ...(origin ? { route: origin.id } : {}), mode: pveBuild(id) ? 'pve' : 'pvp', build: id }, { replace: true });
  return (
    <div className="tp">
      <header className="tp-head">
        <div><div className="mono">{tr('DMZ / OPERATOR')}</div><h1>{tr('特性与加点')}</h1></div>
        <ChoiceGroup className="tp-modes" label={tr('模式')} value={pve?'loot-craft':'pvp'} onChange={switchTo}
          options={[
            {value:'loot-craft', content:<>PvE <small>{tr('中立部署')}</small></>},
            {value:'pvp', content:<>PvP <small>{tr('争夺部署')}</small></>},
          ]}/>
      </header>
      <ChoiceGroup className="tp-presets" label={tr('推荐流派')} value={active.id} onChange={switchTo}
        options={builds.map(b=>({value:b.id,content:tr(b.name)}))}/>
      <Planner key={active.id} build={active} pve={pve} />
    </div>
  );
}

function Planner({ build, pve }: { build: TraitBuild; pve: boolean }) {
  const tr = useT();
  const { lang } = useLang();
  const label = (t: { name: string; zh: string }) => lang === 'en' ? t.name : t.zh;
  const { value: plan, set, saved } = usePersistentState(STORAGE_PREFIX + 'traits-v1:' + build.id, () => preset(build), normalizePlan);
  const used = points(plan);
  const [params, setParams] = useSearchParams();
  const origin = FIELD_PLANS.find(p => p.id === params.get('route'));
  const route = origin ?? FIELD_PLANS.find(p => p.build === build.id);
  const shared = decodePlan(params.get('plan'));
  const share = new URL('/dmz/traits', location.origin);
  share.search = new URLSearchParams({ build: build.id, plan: encodePlan(plan) }).toString();
  const { value: slots, set: saveSlots } = usePersistentState<string[]>(STORAGE_PREFIX + 'trait-slots:' + build.id,
    () => [], raw => Array.isArray(raw) ? raw.slice(0,3).map(x => typeof x === 'string' ? x : '') : []);
  const [compare, compareWith] = useState('');
  const other = TRAIT_BUILDS.find(b => b.id === compare);
  const comparison = shared ?? (other ? preset(other) : decodePlan(slots[Number(compare) - 1] ?? null));
  const dismiss = () => { const next = new URLSearchParams(params); next.delete('plan'); setParams(next, { replace: true }); };
  const [cell, select] = useState<{ tree: TraitTree; row: number }>({ tree: 'Warfighter', row: 1 });
  const [expanded, expand] = useState(() => TREE_IDS.some(tree => plan[tree].some((v,i) => v && (i+1)%3 !== 0)));
  const recovery = ['pve-recovery','pvp-recovery','medic'].includes(build.id);
  const [quick, setQuick] = useState(false);
  const [query, search] = useState('');
  const [editing, setEditing] = useState(false);
  const [pro, setPro] = useState('');
  const [overwrite, confirmOverwrite] = useState<number | null>(null);
  function storeSlot(i: number) {
    const next = [...slots];
    next[i] = encodePlan(plan);
    saveSlots(next);
    confirmOverwrite(null);
  }
  function effects(name: string) {
    const base = byName.get(name.replace(/ Pro$/, ''));
    return base && <span className="tp-effects">
      <b>{tr('普通版')} · {label(base)}</b>{tr(base.desc)}
      <b>{tr('巅峰强化')}</b>{tr(PRESTIGE_EFFECTS[name]!)}
    </span>;
  }
  const recommended = priorities[build.id] ?? [];
  const treeName = (tree: TraitTree) => lang === 'en' ? tree : TREES[tree].zh;
  const list = choices(cell.tree, cell.row).filter(t =>
    [t.zh, t.name, tr(t.desc)].some(v => v.toLowerCase().includes(query.trim().toLowerCase())));
  const rank = (name: string) => recommended.includes(name) ? recommended.indexOf(name) : 99;
  list.sort((a,b) => rank(a.name) - rank(b.name));
  function inspect(tree: TraitTree, row: number) {
    setQuick(false);
    select({ tree, row });
    search('');
    setEditing(true);
  }
  const stage = (row: number) => tr(row % 3 === 0 ? '主要特性 · 二选一' : row === 1 ? '随机起始' : '次要特性 · 三选一');
  const cost = Math.max(0, cell.row - plan[cell.tree].length);
  const over = used + cost > LIMIT;
  const bili = 'https://search.bilibili.com/all?keyword=' + encodeURIComponent('COD23 DMZ ' + (pve ? 'PVE ' : 'PVP ') + build.name + ' 特性加点');
  return (
    <>
      {origin && <Link className="tp-return" to={'/dmz/map?route=' + origin.id}>← {tr('返回线路')} · {tr(origin.label)}</Link>}
      <section className="tp-summary">
        <div><h2>{tr(build.name)}</h2><span>{tr(build.forWho)}</span>
          <p>{tr(build.why)}</p></div>
        <div className="tp-budget">
          <strong>{LIMIT-used}</strong>{tr('剩余点数')}
          <div className="tp-meter" aria-hidden="true">
            {TREE_IDS.map((tree,i) => <i className={'tp-c'+i} key={tree} style={{width:plan[tree].length/LIMIT*100+'%'}}/>)}
          </div>
        </div>
      </section>
      <div className="tp-controls">
        <span aria-live="polite">{tr('已分配')} <b>{used}</b> / {LIMIT}</span>
        <span className="note" role="status">{tr(saved ? '方案保存在本机' : '保存失败')}</span>
        <Button size="sm" aria-expanded={expanded} onClick={() => expand(!expanded)}>
          {tr(expanded ? '收起次要特性' : '填写次要特性')}
        </Button>
        <Button size="sm" onClick={() => {set(preset(build)); expand(false);}}>{tr('恢复推荐')}</Button>
        <Button variant="ghost" size="sm" onClick={() => set(emptyPlan())}>{tr('清空')}</Button>
      </div>
      <Disclosure className="tp-library" reveal={params.has('plan')} title={tr('保存、对比与分享')}>
        <div className="row">
          <CopyButton value={share.href} label={tr('复制方案链接')} />
          {!shared && <FilterMenu label={tr('对比推荐方案')} value={compare} onChange={compareWith}
            options={[
              ['',tr('对比推荐方案')],
              ...TRAIT_BUILDS.map(b => [b.id,(pveBuild(b.id)?'PvE':'PvP')+' · '+tr(b.name)] as const),
              ...[1,2,3].filter(i=>slots[i-1]).map(i=>[String(i),tr('存档')+' '+i] as const),
            ]}/>}
          {[0,1,2].map(i => <Button size="sm" key={i} onClick={() => slots[i] ? confirmOverwrite(i) : storeSlot(i)}>
            {slots[i] ? tr('覆盖') : tr('保存')} {i+1}
          </Button>)}
        </div>
        {overwrite != null && <Modal title={tr('覆盖这个存档？')} overlay="intel-overlay"
          className="tp-dialog" onClose={()=>confirmOverwrite(null)}>
          <h2>{tr('覆盖这个存档？')}</h2>
          <p>{tr(build.name)} · {tr('存档')} {overwrite+1}</p>
          <footer className="row">
            <Button onClick={()=>confirmOverwrite(null)}>{tr('取消')}</Button>
            <Button variant="primary" onClick={()=>storeSlot(overwrite)}>{tr('覆盖')}</Button>
          </footer>
        </Modal>}
        {params.has('plan') && <p>{tr(shared ? '收到分享方案，应用后才会替换当前加点。' : '分享链接无效')}</p>}
        {comparison && <>
          {TREE_IDS.map(tree => {
            const diff = Array.from({ length:TREE_DEPTH }, (_, j) => j).filter(j => plan[tree][j] !== comparison[tree][j]);
            const fmt = (name?: string) => name ? label(byName.get(name)!) : tr(name === '' ? '待填' : '未投入');
            return diff.length > 0 && <p key={tree}><b>{treeName(tree)}</b> · {diff.map(j => (j+1) + ' · ' + fmt(plan[tree][j]) + ' → ' + fmt(comparison[tree][j])).join(' / ')}</p>;
          })}
          {encodePlan(plan) === encodePlan(comparison) && <p>{tr('两套加点相同')}</p>}
          <Button size="sm" onClick={() => { set(comparison); if (shared) dismiss(); compareWith(''); }}>{tr('应用方案')}</Button>
        </>}
        {params.has('plan') && <Button variant="ghost" size="sm" onClick={dismiss}>{tr('关闭')}</Button>}
      </Disclosure>
      <p className="note">{tr('按打法分组，实际候选随机出现。点击小技能可选择填入位置。')}</p>
      <TooltipProvider delayDuration={180}>
      <div className="tp-grid">
        {TREE_IDS.map((tree, i) => {
          const ranks = treeRanks[build.id]?.[tree];
          const cells = plan[tree];
          const level = cells.length;
          return (
            <section className={'tp-col tp-c' + i + (level ? ' invested' : '')} key={tree} aria-label={treeName(tree)}>
              <h2>{treeName(tree)}</h2>
              <div className="tp-level">
                <Counter value={level} max={TREE_DEPTH} disabledPlus={used>=LIMIT}
                  minus={treeName(tree)+' −1'} plus={treeName(tree)+' +1'}
                  change={delta=>set(allocate(plan,tree,level+delta))}/>
              </div>
              {Array.from({length:TREE_DEPTH},(_,i)=>TREE_DEPTH-i).filter(row=>expanded || row%3===0).map(row => {
                const chosen = byName.get(cells[row - 1] ?? '');
                const major = row % 3 === 0;
                const title = chosen ? label(chosen) : level >= row ? tr('待填') : tr('未投入');
                const tier = tr('第 {n} 层', { n: row });
                return (
                  <Tooltip key={row} content={chosen ? tr(chosen.desc) : stage(row)}>
                  <Button variant="plain" className={'tp-node' + (major ? '' : ' minor') + (chosen ? ' picked' : '')}
                    aria-label={[treeName(tree), tier, title].join(' · ')} aria-haspopup="dialog"
                    onClick={() => inspect(tree, row)}>
                    <span className="tp-emblem">{chosen ? <img src={iconOf(chosen.name)} alt="" /> : level >= row ? '?' : '+'}</span>
                    <span><small>{tier}</small><strong>{title}</strong></span>
                  </Button>
                  </Tooltip>
                );
              })}
              {ranks && <div className="tp-minors">
                <h3>{tr('推荐小技能')}</h3>
                {ranks.map(rank => {
                  const item = byName.get(recommended[rank-1]!)!;
                  const picked = TREE_IDS.find(t => plan[t].includes(item.name));
                  return <Tooltip key={item.name} content={tr(item.desc)}>
                    <Button variant="plain" className="tp-node suggestion" aria-haspopup="dialog"
                    onClick={() => {
                      if (picked) { inspect(picked, plan[picked].indexOf(item.name)+1); return; }
                      const target = [tree, ...TREE_IDS].find(t => plan[t].some((v,j) => !v && (j+1)%3));
                      const fallback = cells.length || used < LIMIT ? tree : TREE_IDS.find(t => plan[t].length)!;
                      const slot = target ? plan[target].findIndex((v,j) => !v && (j+1)%3)+1 : 1;
                      inspect(target ?? fallback, slot);
                      search(label(item));
                      setQuick(true);
                    }}>
                    <b className="mono">0{rank}</b><img src={iconOf(item.name)} alt="" />
                    <span>{label(item)}{picked && <small>✓ {tr('已选')}</small>}</span>
                    </Button>
                  </Tooltip>;
                })}
              </div>}
            </section>
          );
        })}
        <aside className="tp-col tp-prestige" aria-label={tr('巅峰保留建议')}>
          <h2>{tr('巅峰建议')}</h2>
          <div className="tp-level">{tr('优先保留')}</div>
          {PRESTIGE_PICKS[build.id]?.map((name, i) => (
            <Tooltip key={name} content={effects(name)}>
            <Button variant="plain" className="tp-node picked" aria-haspopup="dialog"
              onClick={() => setPro(name)}>
              <span className="tp-emblem"><img src={iconOf(name.replace(/ Pro$/, ''))} alt="" /></span>
              <span><small className="mono">0{i + 1}</small><strong>{tr(name)}</strong></span>
            </Button>
            </Tooltip>
          ))}
        </aside>
      </div>
      </TooltipProvider>
       {pro && <Modal title={tr(pro)} overlay="intel-overlay" className="tp-dialog" onClose={()=>setPro('')}>
        <header><h2 id="pro-title">{tr(pro)}</h2>
          <Button size="sm" onClick={() => setPro('')}>{tr('关闭')}</Button>
        </header>
        {effects(pro)}
        <a href={PRESTIGE_POOL} target="_blank" rel="noreferrer">COD Central ↗</a>
      </Modal>}
      {recovery && <section className="tp-recovery">
        <strong>{tr('多次自救的条件')}</strong>
        <p>{tr('倒地后用止血带起身。负伤后用医疗包修复伤口，才能再次使用止血带。队友能安全扶人时优先让队友救援。')}</p>
        {plan.Survivalist[5] && <p>{tr(plan.Survivalist[5] === 'Impact Smokes' ? '当前已选冲击烟雾。想自动修复首个伤口，可在生存专家第 6 层改选免费复苏。' : '当前已选免费复苏。它只自动修复首个伤口，后续伤口仍需医疗包。')}</p>}
        {plan.Warfighter[8] === 'Possum' && <p>{tr('假死每局限一次，普通版和强化版不能叠加。')}</p>}
        <p>{tr('已有免费复苏强化版时，负伤也能用止血带。强化版不占用普通特性点数，实际自救次数取决于倒地状态、物资和敌方补枪。')}</p>
        <div className="row">
          <Link to="/dmz/crafting?q=Medkit">{tr('查看医疗包配方')} ›</Link>
          <a href={PRESTIGE_GUIDE} target="_blank" rel="noreferrer">{tr('官方特性说明')} ↗</a>
          <a href="https://www.callofduty.com/blog/2026/11/call-of-duty-modern-warfare-4-season-1-battle-pass-blackcell-store-bundles/" target="_blank" rel="noreferrer">{tr('强化版说明')} ↗</a>
        </div>
      </section>}
      <div className="tp-brief">
        <a href={video(pve)} target="_blank" rel="noopener noreferrer">{tr('加点视频')} ↗</a>
        <a href={bili} target="_blank" rel="noopener noreferrer">{tr('B 站搜加点')} ↗</a>
      </div>
      <p className="note">{tr('跨层选择会自动预留前置点数。模拟器允许改点，各方案独立保存。')}</p>
      <section className="tp-extra">
        <Disclosure title={tr('次要特性优先级')}>
          {recommended.map((name,i) => {
            const item = byName.get(name)!;
            return <div className="tp-priority" key={name}><b className="mono">0{i+1}</b><img src={iconOf(name)} alt="" /><strong>{label(item)}</strong><span>{tr(item.desc)}</span></div>;
          })}
        </Disclosure>
        <div id="prestige-tips"><h3>{tr('巅峰保留建议')}</h3>
          <p className="note">{tr('每次巅峰随机获得一项永久特性，最多保留 {max} 项。下方建议用于决定换掉哪一项。',{max:PRESTIGE_SLOTS})}</p>
          {route && <><p>{tr(route.prestige)}</p><Link to={'/dmz/map?route=' + route.id}>{tr('在地图看对应线路')} ↗</Link></>}
          <Disclosure title={tr('加点规则与资料来源')}>
            <ul className="list">{TREE_RULES.map(rule => <li key={rule}>{tr(rule,{points:LIMIT})}</li>)}</ul>
            <p className="note">{tr('收录 {major} 个主要特性和 {minor} 个次要特性。部分名称为社区译名，实际选项以本局为准。',{major:MAJORS.length,minor:MINORS.length})}</p>
            <div className="row">
              <a href={PRESTIGE_GUIDE}>FOB ↗</a><a href={PRESTIGE_POOL}>COD Central ↗</a>
              <a href="https://portalspin.com/mw4-dmz/traits/">PortalSpin ↗</a>
              {build.sources.filter(s => s.url !== PRESTIGE_POOL).map(s => <a key={s.url} href={s.url}>{s.name} ↗</a>)}
            </div>
          </Disclosure>
        </div>
      </section>
       {editing && <Modal title={treeName(cell.tree)+' · '+tr('第 {n} 层', {n:cell.row})}
        overlay="intel-overlay" className="tp-dialog" onClose={()=>setEditing(false)}>
        <header><h2 id="tp-title">{treeName(cell.tree)} · {tr('第 {n} 层', { n: cell.row })}</h2>
          <Button size="sm" onClick={() => setEditing(false)}>{tr('关闭')}</Button>
        </header>
        {quick && <FilterMenu label={tr('选择预留位置')} value={cell.tree+':'+cell.row}
          onChange={value => {
            const [tree,row] = value.split(':');
            select({tree:tree as TraitTree,row:Number(row)});
          }}
          options={[
            ...TREE_IDS.flatMap(tree=>plan[tree].flatMap((name,i)=>(i+1)%3 === 0 ? [] : [[
              tree+':'+(i+1),treeName(tree)+' · '+tr('第 {n} 层',{n:i+1})+(name?' · '+label(byName.get(name)!):''),
            ] as const])),
            ...TREE_IDS.filter(t=>used<LIMIT && !plan[t].length).map(t=>[t+':1',treeName(t)+' · 1'] as const),
          ]}/>}
        <p className="note">{stage(cell.row)} · {tr('已分配')} {used}/{LIMIT}</p>
        {cell.row % 3 !== 0 && <><p>{tr('从 {n} 项记录中找到本局出现的特性。首层按随机结果填写，其余层只选游戏给出的三个选项之一。',{n:MINORS.length})}</p>
          <SearchBox value={query} onChange={search} placeholder={tr('搜索名称或效果')} /></>}
        {over && <p role="alert">{tr('点数不足，请先用减号收回其他树的点数。')}</p>}
        <div className="tp-options">
          {list.map(t => <Button variant="plain" key={t.name} disabled={over} aria-pressed={plan[cell.tree][cell.row - 1] === t.name}
            onClick={() => { if (quick) expand(true); set(allocate(plan, cell.tree, cell.row, t.name)); setEditing(false); }}>
            <img src={iconOf(t.name)} alt="" loading="lazy" />
            <span><strong>{label(t)}</strong>
              {(cell.row % 3 ? recommended.includes(t.name) : build.picks[cell.tree]?.[cell.row / 3 - 1] === t.name) && <b> ★</b>}<small>{tr(t.desc)}</small></span>
          </Button>)}
          {!list.length && <FilterEmpty message={tr('没有匹配的特性')} reset={()=>search('')}/>}
        </div>
        <footer><Button size="sm" disabled={over} onClick={() => { set(allocate(plan, cell.tree, cell.row, '')); setEditing(false); }}>
          {tr('预留此层')} · +{cost}
        </Button></footer>
      </Modal>}
    </>
  );
}
