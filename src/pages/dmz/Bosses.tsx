import { Meter } from '../../components/ui/progress';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { Disclosure } from '../../components/ui/disclosure';
import { Counter } from '../../components/ui/counter';
import { Button } from '../../components/ui/button';
import { useEffect } from 'react';
import { IntelTabs } from '../../components/IntelTabs';
import { SearchBox } from '../../components/Search';
import { SymbolIcon } from '../../components/OperationsNav';
import { AreaBanner } from './AreaBanner';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../components/PageHead';
import { ConfidenceBadge, GridTag, SourceLinks } from '../../components/Badges';
import { useDmz } from '../../data/dmz/useDmz';
import { BOSSES, BOSS_RULES, type Boss } from '../../data/dmz/bosses';
import { KEYS } from '../../data/dmz/keys';
import { nameFor, useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

export default function Bosses() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { lang } = useLang();
  const bump = (id: string, field: 'kills' | 'tags', delta: number) => set(prev => {
    const current = prev.bosses[id] ?? { kills: 0, tags: 0 };
    return { ...prev, bosses: { ...prev.bosses, [id]: { ...current, [field]: Math.max(0, current[field] + delta) } } };
  });

  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const tabs = [['all','全部'],['commander','指挥官'],['lieutenant','军官'],['hajin','河津'],['x01','X01'],['pending','未击杀']] as const;
  const group = tabs.find(([id])=>id === params.get('group'))?.[0] ?? 'all';
  const update = (field: string, value: string) => {
    const next = new URLSearchParams(params);
    if (field !== 'target') next.delete('target');
    if (value) next.set(field,value); else next.delete(field);
    setParams(next, {replace:true});
  };
  const name = (b: Boss) => nameFor(lang,b.zh,b.name);
  const filtered = BOSSES.filter(b => {
    if (group === 'pending' && dmz.bosses[b.id]?.kills) return false;
    if (group === 'hajin' && b.zone) return false;
    if (group === 'x01' && !b.zone) return false;
    if ((group === 'lieutenant' || group === 'commander') && b.kind !== group) return false;
    return [b.name,name(b),b.alias,b.grid,b.key,b.place,b.zone].some(v =>
      v && [v,tr(v)].some(text => text.toLowerCase().includes(query.toLowerCase().trim())));
  });
  const selected = filtered.find(b=>b.id===params.get('target'));
  const active = selected ?? filtered[0];
  useEffect(() => {
    const node = document.querySelector<HTMLElement>('.intel-index [aria-pressed=true]');
    if (node?.parentElement) {
      const list = node.parentElement;
      const dy = node.getBoundingClientRect().top-list.getBoundingClientRect().top;
      if (dy < 0 || dy+node.offsetHeight > list.clientHeight) list.scrollTop += dy;
    }
  }, [active]);
  const position = active ? filtered.indexOf(active) : -1;
  const killed = BOSSES.filter(b=>dmz.bosses[b.id]?.kills).length;

  const card = (boss: Boss) => {
    const record = dmz.bosses[boss.id] ?? { kills: 0, tags: 0 };
    const mapUrl = boss.zone ? '/dmz/x01?target='+boss.id : '/dmz/map?boss='+boss.id;
    const keyId = boss.key ? KEYS.find(k => k.name === boss.key)?.id : undefined;
    return (
      <article key={boss.id} className="panel intel-file">
        <AreaBanner poi={boss.poi} x01={!!boss.zone}>
          <div className="row"><span>{boss.zone ? 'X01' : tr('河津')} / {tr(boss.kind === 'commander' ? '指挥官' : '军官')}</span></div>
          {boss.grid ? <Link className="report-grid" to={mapUrl}>{boss.grid} ↗</Link> :
            <span className="report-grid report-kills"><small>{tr('击杀')}</small>{record.kills}</span>}
          <h2>{name(boss)}</h2>
          <span>{tr(boss.place)}</span>
        </AreaBanner>
        <div className="row">
          <Button asChild variant="primary"><Link to={mapUrl}>{tr('在地图上看')} ↗</Link></Button>
          {keyId && <Button asChild><Link to={'/dmz/keys?item='+keyId}>{tr('钥匙与密室')} →</Link></Button>}
          <nav className="report-pager">
            <Button aria-label={tr('上一名强敌')} disabled={position===0} onClick={()=>update('target',filtered[position-1]!.id)}>‹</Button>
            <span>{position+1} / {filtered.length}</span>
            <Button aria-label={tr('下一名强敌')} disabled={position+1===filtered.length} onClick={()=>update('target',filtered[position+1]!.id)}>›</Button>
          </nav>
        </div>
        {boss.desc && <p className="dim" style={{ marginTop: 10, fontSize: 13.5 }}>{tr(boss.desc)}</p>}
        {boss.key && <p className="note" style={{ marginTop: 6 }}>{tr('专属钥匙：')}<Link to={keyId ? `/dmz/map?key=${keyId}` : '/dmz/keys'}>{tr(boss.key)}</Link></p>}
        {boss.note && <p className="note" style={{ marginTop: 6, color: 'var(--amber)' }}>{tr(boss.note)}</p>}
        <div className="spread" style={{ marginTop: 12, flexWrap: 'wrap' }}>
          <div className="row intel-counter">
            <span className="note">{tr('击杀')}</span>
            <Counter value={record.kills} change={delta=>bump(boss.id, 'kills', delta)}
              minus={tr('{name} 击杀减一', {name:name(boss)})} plus={tr('{name} 击杀加一', {name:name(boss)})}/>
            {boss.kind === 'lieutenant' && (
              <>
                <span className="note" style={{ marginLeft: 8 }}>{tr('带出身份牌箱')}</span>
                <Counter value={record.tags} change={delta=>bump(boss.id, 'tags', delta)}
              minus={tr('{name} 身份牌箱减一', {name:name(boss)})} plus={tr('{name} 身份牌箱加一', {name:name(boss)})}/>
              </>
            )}
          </div>
          <ConfidenceBadge level={boss.confidence}/>
          <SourceLinks ids={boss.sources} />
        </div>
      </article>
    );
  };

  return (
    <>
      <PageHead cover="/img/official/DMZ_Hajin_POI_Citadel.sm.webp" eyebrow="DMZ · Boss Board" title={tr('军官与指挥官')} actions={<div className="boss-progress">
        <b className="mono">{tr('击杀强敌')}　{killed}/{BOSSES.length}</b>
        <Meter label={tr('击杀强敌')} value={killed} max={BOSSES.length}/>
      </div>} />
      <div className="intel-bar">
        <IntelTabs options={tabs} current={group} label="军官与指挥官" onChange={v=>update('group',v)}/>
        <SearchBox value={query} onChange={v=>update('q',v)} placeholder={tr('搜索强敌、钥匙或网格')}/>
      </div>
      {active ? <div className="intel-split">
        <div className="intel-index boss-index">
          {filtered.map(b=><Button variant="plain" key={b.id} aria-pressed={b===active} onClick={()=>update('target',b.id)}>
            <SymbolIcon name={b.kind === 'commander' ? 'target' : 'rank'}/>
            <span>{name(b)}<small>{tr(b.place)}</small></span>
            {dmz.bosses[b.id]?.kills ? <b>✓ {dmz.bosses[b.id]?.kills}</b> : null}
            {b.grid && <GridTag square={b.grid}/>}
          </Button>)}
        </div>
        {card(active)}
      </div> : <FilterEmpty message={tr('没有匹配的强敌')} reset={()=>setParams({}, {replace:true})}/>}
      <Disclosure className="ops-info" title={tr('强敌情报板')}>
        <ul className="list">{BOSS_RULES.map(rule => <li key={rule}>{tr(rule)}</li>)}</ul>
      </Disclosure>
    </>
  );
}
