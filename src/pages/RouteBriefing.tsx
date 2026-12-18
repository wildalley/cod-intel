import { AsyncTool } from '../components/ui/async-tool';
import { ArrowRight, ListFilter, ChevronLeft, ChevronRight, Star, MapPinned } from 'lucide-react';
import { Button } from '../components/ui/button';
import '../styles/briefing.css';
import { lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { FIELD_PLANS, routeKeys } from '../data/dmz/field-plans';
import { routeStops, regionPhoto, startingRoute } from '../data/dmz/briefing';
import { hasKey, type DmzState } from '../data/dmz/state';
import { TRAIT_BUILDS } from '../data/dmz/traits';
import { KEYS } from '../data/dmz/keys';
import { X01_ORDER_PAGES } from '../data/dmz/season';
import { useLang } from '../lib/lang';
import { useT } from '../lib/i18n';

const warmup = () => { void loadPicker().catch(()=>{}); };
const loadPicker = () => import('./RoutePicker');
const RoutePicker = lazy(loadPicker);

export function RouteBriefing({dmz,last,onFavorite}: {dmz:DmzState;last:string;onFavorite:(id:string)=>void}) {
  const tr = useT();
  const {t} = useLang();
  const [plan, choose] = useState(()=>startingRoute(dmz,last));
  const stops = routeStops(plan,dmz);
  const start = stops[0];
  const image = start && regionPhoto(start);
  const build = TRAIT_BUILDS.find(b=>b.id===plan.build);
  const keys = routeKeys(plan);
  const fav = 'route:'+plan.id;
  const starred = dmz.favorites.includes(fav);
  const orders = X01_ORDER_PAGES.flat();
  const done = orders.filter(o=>dmz.missions['x01-order-'+o.id]?.done).length;
  const index = FIELD_PLANS.indexOf(plan);
  const move = (step: number) => choose(FIELD_PLANS[(index + step + FIELD_PLANS.length) % FIELD_PLANS.length]!);
  const [picking,setPicking] = useState(false);
  return <div className="briefing">
    <section className="sortie" aria-label={tr('推荐线路')}>
      <div className="sortie-cover">
        {image && <img alt="" src={image} fetchPriority="high"/>}
        <div className="sortie-heading">
          <Link to="/dmz/map"><MapPinned size={17} aria-hidden/>{tr('河津地图')} ↗</Link>
          <span>{tr(plan.team)}　{tr(plan.risk)}</span>
          <Button variant="plain" aria-pressed={starred} aria-label={tr('收藏线路')} title={tr('收藏线路')} onClick={()=>onFavorite(fav)}><Star size={20} fill={starred?'currentColor':'none'} aria-hidden/></Button>
        </div>
        <div className="sortie-title" aria-live="polite">
          <div>
            <span>{tr(plan.id===last?'继续线路':'推荐线路')}　/　{tr(plan.group)}</span>
            <h2>{tr(plan.label)}</h2>
          </div>
          {start && <Link className="start-grid" to={start.to}><small>{tr('首站网格')}</small>{start.grid}</Link>}
        </div>
        <div className="sortie-cta">
          <Button variant="primary" asChild>
            <Link to={'/dmz/map?route='+plan.id}>{tr('打开线路')}<ArrowRight size={18} aria-hidden/></Link>
          </Button>
          <Button className="route-browse" aria-haspopup="dialog" onClick={()=>setPicking(true)}
            onPointerEnter={warmup} onFocus={warmup}><ListFilter size={16}/>{tr('切换线路')}</Button>
          {picking && <AsyncTool onClose={()=>setPicking(false)}>
            <RoutePicker current={plan} favorites={dmz.favorites} choose={choose} onClose={()=>setPicking(false)}/>
          </AsyncTool>}
          <div className="route-pager">
            <Button size="icon" aria-label={tr('上一条线路')} onClick={()=>move(-1)}><ChevronLeft size={18}/></Button>
            <span><b>{String(index+1).padStart(2,'0')}</b> / {FIELD_PLANS.length}</span>
            <Button size="icon" aria-label={tr('下一条线路')} onClick={()=>move(1)}><ChevronRight size={18}/></Button>
          </div>
        </div>
      </div>
      <ol className="sortie-stops">
        {stops.map((stop,i)=><li key={i}>
          <Link to={stop.to}><small>{String(i+1).padStart(2,'0')}</small><b>{stop.grid}</b><span>{stop.param==='marker'?t(stop.label):tr(stop.label)}</span></Link>
        </li>)}
      </ol>
    </section>
    <aside className="sortie-side">
      <div className="sortie-info">
        <div className="spread"><h2>{tr('出战准备')}</h2><Link to="/dmz/map?routes=all">{tr('全部线路')} ↗</Link></div>
        <p>{tr(plan.note)}</p>
        {keys.length>0 && <div className="sortie-keys">{keys.map(id=>{
          const item = KEYS.find(k=>k.id===id);
          return item && <Link key={id} to={'/dmz/keys?item='+id}>
            <span>{tr(item.name)}</span><b className={hasKey(dmz,id)?'held':''}>{tr(hasKey(dmz,id)?'已持有':'未持有')}</b>
          </Link>;
        })}</div>}
        {build && <Link className="spread sortie-build" to={'/dmz/traits?build='+plan.build+'&route='+plan.id}>
          <span>{tr('推荐加点')}</span><strong>{tr(build.name)} →</strong>
        </Link>}
      </div>
      <div className="sortie-x01">
        <Link to="/dmz/x01"><b>X01</b> {tr('分层地图')} ↗</Link>
        <Link to="/dmz/missions#x01-orders">{tr('X01 指令')} <strong>{done}/{orders.length}</strong></Link>
      </div>
    </aside>
  </div>;
}
