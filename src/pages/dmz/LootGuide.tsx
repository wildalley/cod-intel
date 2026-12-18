import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Modal } from '../../components/ui/dialog';
import { SearchBox } from '../../components/Search';
import { SourceLinks, GridTag } from '../../components/Badges';
import { LOOT, type LootItem } from '../../data/dmz/loot';
import { materialImage, RESOURCES } from '../../data/dmz/materials';
import { nameFor, useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';
import './loot.css';

export function LootDetails({item,close,index}:{item:LootItem;close:()=>void;index?:number}) {
  const {lang,t} = useLang();
  const tr = useT();
  const [params] = useSearchParams();
  const route = params.get('route');
  const basic = RESOURCES.some(n=>n===item.name);
  return <div className="loot-detail">
    <div className="loot-title">
      <img src={materialImage(item.name)} alt="" width="64" height="64"/>
      <div><span className="note">{tr(basic?'基础资源':'打印材料')}</span>
        <h2>{nameFor(lang,item.zh,item.name)}</h2></div>
    </div>
    <p>{tr(item.hint)}</p>
    {basic && <p className="note">{tr('拾取时自动分解，不占背包格子。')}</p>}
    {item.spots.length>0 && <>
      <span className="note">{tr('地名表示推荐区域，容器为社区记录，内容随机。')}</span>
      {item.spots.map((s,i)=><Button asChild key={i} variant="ghost" className="loot-spot" aria-current={i===index?'location':undefined}>
        <Link to={'/dmz/map?loot='+item.id+'&spot='+i+(route?'&route='+encodeURIComponent(route):'')} onClick={close}>
          <GridTag square={s.grid}/><span>{t(s.area)}{s.container && <small>{tr(s.container)}</small>}</span>→
        </Link>
      </Button>)}
    </>}
    {item.target && item.target!=='orders' && <Button asChild><Link onClick={close} to={'/dmz/bosses?target='+item.target}>{tr('查看强敌档案')} →</Link></Button>}
    {item.target && <Button asChild><Link onClick={close} to={item.target==='orders'?'/dmz/x01':'/dmz/x01?pin=x01-1-printer-01'}>{tr(item.target==='orders'?'X01 分层地图':'X01 场内打印机')} →</Link></Button>}
    <SourceLinks ids={item.target==='orders' ? ['lootIcons',item.id==='specter-fabric-sample'?'lootSpecter':'lootSample'] : ['lootIcons','lootHints','lootTracker',...(item.spots.some(s=>s.container)?['codcentralMap' as const]:[])]}/>
  </div>;
}

export default function LootGuide({initial,close}:{initial:string;close:()=>void}) {
  const tr = useT();
  const {lang,t} = useLang();
  const [query,search] = useState('');
  const [active,select] = useState(initial);
  const list = useRef<HTMLDivElement>(null);
  const q = query.toLowerCase().trim();
  const matches = LOOT.filter(m=>[m.name,m.zh,tr(m.hint),nameFor(lang,m.zh,m.name),...m.spots.flatMap(s=>[s.area,t(s.area),s.grid])].some(s=>s.toLowerCase().includes(q)));
  const item = matches.find(m=>m.id===active) ?? matches[0];
  useEffect(()=>{
    list.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  },[item,q]);
  return <Modal title={tr('物资图鉴')} overlay="loot-overlay" className="loot-modal" onClose={close}>
    <div className="spread"><strong>{tr('物资图鉴')} · {matches.length}</strong><Button size="sm" onClick={close}>{tr('关闭')}</Button></div>
    <SearchBox value={query} onChange={search} placeholder={tr('搜索材料、地点或网格')}/>
    {item ? <div className="loot-columns">
      <div className="loot-list" ref={list}>
        {matches.map(m=><Button variant="plain" key={m.id} aria-pressed={m===item} onClick={()=>select(m.id)}>
          <img src={materialImage(m.name)} alt="" width="36" height="36" loading="lazy"/>
          <span>{nameFor(lang,m.zh,m.name)}</span>
        </Button>)}
      </div>
      <LootDetails key={item.id} item={item} close={close}/>
    </div> : <p>{tr('没有匹配的物资')}</p>}
  </Modal>;
}
