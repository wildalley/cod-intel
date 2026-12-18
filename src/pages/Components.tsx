import { FilterEmpty } from '../components/ui/filter-empty';
import { useState } from 'react';
import { ArrowUpRight, CircleHelp, ListFilter, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IntelTabs } from '../components/IntelTabs';
import { PageHead } from '../components/PageHead';
import { SearchBox } from '../components/Search';
import { Counter } from '../components/ui/counter';
import { Disclosure } from '../components/ui/disclosure';
import { Button } from '../components/ui/button';
import { FilterMenu } from '../components/ui/filter-menu';
import { Meter } from '../components/ui/progress';
import { FilterSwitch } from '../components/ui/switch';
import { Tooltip, TooltipProvider } from '../components/ui/tooltip';
import { FIELD_PLANS } from '../data/dmz/field-catalog';
import { useT } from '../lib/i18n';
import RoutePicker from './RoutePicker';
import '../styles/preview.css';

export default function Components() {
  const tr = useT();
  const [selected,choose] = useState(FIELD_PLANS[0]!);
  const [open,show] = useState(false);
  const [done,setDone] = useState(4);
  const [group,change] = useState('all');
  const [risk,setRisk] = useState('');
  const [saved,setSaved] = useState(false);
  const [stars,setStars] = useState([FIELD_PLANS[0]!.id,FIELD_PLANS[1]!.id]);
  const [search,find] = useState('');
  const groups = [...new Set(FIELD_PLANS.map(p => p.group))];
  const risks = [...new Set(FIELD_PLANS.map(p => p.risk))];
  const rows = FIELD_PLANS.filter(p => (!saved || stars.includes(p.id)) &&
    (!risk || p.risk === risk) && (group === 'all' || p.group === group) &&
    tr(p.label).toLowerCase().includes(search.trim().toLowerCase()));
  function clear() { change('all'); setRisk(''); setSaved(false); find(''); }
  return <>
    <PageHead eyebrow="MW4 · UI" title={tr('组件预览')} cover="/img/official/DMZ_Hajin_POI_Citadel.sm.webp">
      {tr('这里的操作只影响示例，不会修改你的收藏或游戏进度。')}
    </PageHead>
    <div className="preview-grid">
      <section className="panel stack">
        <h2>{tr('线路选择')}<small>Dialog · Button</small></h2>
        <strong>{tr(selected.label)}</strong>
        <div className="row">
          <Button variant="primary" onClick={()=>show(true)} aria-haspopup="dialog"><ListFilter size={16}/>{tr('切换线路')}</Button>
          <Button asChild variant="ghost"><Link to="/">{tr('战术中心')} <ArrowUpRight size={16}/></Link></Button>
        </div>
      </section>
      <section className="panel stack">
        <h2>{tr('任务进度')}<small>Progress · Tooltip</small></h2>
        <Meter label={tr('剧情任务')} value={done} max={6}/>
        <div className="row">
          <Counter value={done} max={6} minus={tr('减少')} plus={tr('增加')} change={delta=>setDone(done+delta)}/>
          <Button variant="ghost" onClick={()=>setDone(0)}>{tr('重置')}</Button>
          <TooltipProvider delayDuration={150}>
            <Tooltip content={tr('这里的操作只影响示例，不会修改你的收藏或游戏进度。')}>
              <Button size="icon" variant="ghost" aria-label={tr('说明')}><CircleHelp size={18}/></Button>
            </Tooltip>
          </TooltipProvider>
        </div>
      </section>
      <section className="panel stack preview-list">
        <h2>{tr('线路筛选')}<small>Toggle Group · Dropdown Menu · Switch</small></h2>
        <IntelTabs current={group} label="推荐线路" onChange={change}
          options={[[ 'all','全部' ],...groups.map(id => [id,id] as const)]}/>
        <div className="row">
          <SearchBox placeholder={tr('搜索线路')} value={search} onChange={find}/>
          <FilterMenu label={tr('风险')} value={risk} onChange={setRisk}
            options={[[ '',tr('全部风险') ],...risks.map(r=>[r,tr(r)] as const)]}/>
          <FilterSwitch checked={saved} onChange={setSaved} label={tr('只看收藏')}/>
          <span className="mono" aria-live="polite">{rows.length} / {FIELD_PLANS.length}</span>
        </div>
        <div className="sample-rows">
          {rows.map(p=><div key={p.id}>
            <Button size="icon" aria-label={tr('收藏')+' '+tr(p.label)} aria-pressed={stars.includes(p.id)}
              onClick={()=>setStars(prev=>prev.includes(p.id)?prev.filter(id=>id!==p.id):[...prev,p.id])}>
              <Star size={16} fill={stars.includes(p.id)?'currentColor':'none'}/>
            </Button>
            <strong>{tr(p.label)}</strong><span>{tr(p.risk)}</span>
          </div>)}
          {!rows.length && <FilterEmpty message={tr('没有匹配的线路。')} reset={clear}/>}
        </div>
      </section>
    </div>
    <Disclosure className="preview-links" title={tr('战术中心')}>
      <div className="row">
        <Button asChild><Link to="/dmz/map?routes=all">{tr('推荐线路')}</Link></Button>
        <Button asChild><Link to="/dmz/x01">{tr('X01 分层地图')}</Link></Button>
        <Button asChild><Link to="/dmz/traits">{tr('特性与加点')}</Link></Button>
        <Button asChild><Link to="/dmz/bosses">{tr('军官与指挥官')}</Link></Button>
      </div>
    </Disclosure>
    {open && <RoutePicker favorites={stars.map(id=>'route:'+id)} current={selected} choose={choose} onClose={()=>show(false)}/>}
  </>;
}
