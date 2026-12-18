import { Quantity } from '../../components/ui/fields';
import { Disclosure } from '../../components/ui/disclosure';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { FilterSwitch } from '../../components/ui/switch';
import { FilterMenu } from '../../components/ui/filter-menu';
import { Button } from '../../components/ui/button';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../components/PageHead';
import { ConfidenceBadge, GridTag, SourceLinks } from '../../components/Badges';
import { SearchBox } from '../../components/Search';
import { useDmz } from '../../data/dmz/useDmz';
import { HAJIN_KEYS_CHECKED, KEYS, doorArea, keyDoors } from '../../data/dmz/keys';
import { FIELD_PLANS, routeKeys } from '../../data/dmz/field-plans';
import { MAJOR_POIS } from '../../data/dmz/map';
import { hasKey, toggleFavorite, type KeyStatus } from '../../data/dmz/state';
import { CONFIDENCE, type Confidence } from '../../data/sources';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';
import { biliDoor, biliLabel, keyVideo, keyVideoLabel } from './keyLinks';

const STATUS_LABEL: Record<KeyStatus | 'none', string> = { none: '未获得', have: '已获得', used: '已开过' };
const NEXT: Record<KeyStatus | 'none', KeyStatus | undefined> = { none: 'have', have: 'used', used: undefined };

const poiName = (slug?: string) => MAJOR_POIS.find(p => p.slug === slug);

export default function Keys() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const stars = params.has('stars');
  const poi = params.get('poi') ?? '';
  const confidence = params.get('confidence') ?? '';
  const mine = params.has('mine');
  const change = (field: string, value: string, replace = true) => {
    const next = new URLSearchParams(params);
    if (field !== 'door') next.delete('door');
    if (field !== 'door' && field !== 'item') next.delete('item');
    if (value) next.set(field,value); else next.delete(field);
    setParams(next,{replace});
    if (field === 'item' && window.matchMedia('(max-width: 860px)').matches) window.scrollTo(0,0);
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KEYS.filter(key => {
      if (stars && !dmz.favorites.includes(key.id)) return false;
      const doors = keyDoors(key, dmz.fixes);
      if (poi && !(doors.length ? doors.some(d => doorArea(key, d.index) === poi) : key.poi === poi)) return false;
      if (confidence && key.confidence !== confidence) return false;
      if (mine && !hasKey(dmz,key.id)) return false;
      if (!q) return true;
      const areas = doors.flatMap(d => {
        const area = poiName(doorArea(key, d.index));
        return [d.item.grid, d.item.place, area?.name, area && t(area.name)];
      });
      return [key.name,key.room,key.place,key.obtain,key.grid,...areas]
        .some(field => field && [field,tr(field)].some(v => v.toLowerCase().includes(q)));
    });
  }, [query, poi, confidence, mine, stars, dmz.favorites, dmz.keys, dmz.uses, dmz.fixes, tr, t]);

  const cycle = (id: string) => set(prev => {
    const keys = { ...prev.keys };
    const next = NEXT[keys[id] ?? 'none'];
    if (next) keys[id] = next; else delete keys[id];
    const keyStock = { ...prev.keyStock };
    delete keyStock[id];
    const uses = { ...prev.uses }; delete uses[id];
    return { ...prev, keys, keyStock, uses };
  });



  const selected = list.find(k => k.id === params.get('item'));
  const key = selected ?? list[0];
  const doors = key ? keyDoors(key,dmz.fixes).filter(d => !poi || doorArea(key,d.index) === poi) : [];
  const door = doors.find(d => String(d.index) === params.get('door')) ?? doors[0];
  const display = door?.item ?? key;
  const place = key && poiName(door ? doorArea(key,door.index) : key.poi);
  const status = key ? dmz.keys[key.id] ?? 'none' : 'none';
  const routes = key ? FIELD_PLANS.filter(plan=>routeKeys(plan).includes(key.id)) : [];
  const mapLink = key && door && '/dmz/map?key='+key.id+'&door='+door.index;

  return (
    <>
      <PageHead cover="/img/official/DMZ_Hajin_POI_The_Grid.sm.webp" eyebrow="DMZ · Keys" title={tr('钥匙与密室')} actions={<span className="note mono">{list.length} / {KEYS.length}　{HAJIN_KEYS_CHECKED}</span>} />
      <div className="row intel-filters">
        <SearchBox value={query} onChange={v=>change('q',v)} placeholder={tr('搜索钥匙、房间、地点、网格')} />
        <FilterMenu value={poi} label={tr('按地点筛选')} onChange={value => change('poi',value)}
          options={[[ '',tr('全部地点') ], ...MAJOR_POIS.map(p => [p.slug,t(p.name)] as const)]}/>
        <FilterMenu value={confidence} label={tr('按可信度筛选')} onChange={value => change('confidence',value)}
          options={[[ '',tr('全部可信度') ], ...(Object.keys(CONFIDENCE) as Confidence[])
            .filter(c => c !== 'official').map(c => [c,tr(CONFIDENCE[c].label)] as const)]}/>
        <FilterSwitch checked={stars} onChange={value=>change('stars',value?'1':'')} label={tr('收藏')}/>
        <FilterSwitch checked={mine} onChange={value=>change('mine',value?'1':'')} label={tr('只看我有的')}/>
        <Button asChild size="sm"><Link to="/dmz/map?routes=held">{tr('按持有钥匙找线路')} ›</Link></Button>
      </div>

      <div className={'key-browser'+(selected?' inspecting':'')}>
        <div className="key-index">
          {list.map(item => {
            const pins = keyDoors(item,dmz.fixes);
            const square = pins.find(d => !poi || doorArea(item,d.index) === poi)?.item.grid ?? item.grid;
            return <div key={item.id} className="key-line">
              <Button variant="plain" aria-label={tr('收藏')+' '+tr(item.name)} aria-pressed={dmz.favorites.includes(item.id)}
                onClick={() => set(prev => toggleFavorite(prev,item.id))}>{dmz.favorites.includes(item.id)?'★':'☆'}</Button>
              <Button variant="plain" aria-current={key === item} onClick={() => change('item',item.id,!!selected)}>
                <span>{tr(item.name)}<small>{tr(STATUS_LABEL[dmz.keys[item.id] ?? 'none'])}</small></span>
                <GridTag square={square}/>
              </Button>
            </div>;
          })}
          {!list.length && <FilterEmpty message={tr('没有匹配的钥匙。')} reset={()=>setParams({}, {replace:true})}/>}
        </div>
        {key && display && <article className="panel key-file" key={key.id}>
          <div className="key-tools">
            <Button size="sm" className="key-back" onClick={()=>change('item','')}>← {tr('返回列表')}</Button>
            <Button size="sm" aria-pressed={dmz.favorites.includes(key.id)} onClick={()=>set(prev=>toggleFavorite(prev,key.id))}>{dmz.favorites.includes(key.id)?'★':'☆'} {tr('收藏')}</Button>
          </div>
          <header className="door-head">
            <div><div className="row">
              {place && <Link to={'/dmz/map?focus='+place.slug}>{t(place.name)}</Link>}
              <ConfidenceBadge level={key.confidence}/>
            </div>
            <h2>{tr(key.name)}</h2></div>
            {mapLink ? <Link className="door-grid" to={mapLink}>
              {display.grid}<small>{tr('在地图上看')} ↗</small>
            </Link> : <GridTag square={display.grid}/>}
          </header>
          {doors.length>1 && <div className="row">
            {doors.map(d=><Button size="sm" key={d.pin} aria-pressed={door===d} onClick={()=>change('door',String(d.index))}>{tr('入口')} {d.index+1} · {d.item.grid}</Button>)}
          </div>}
          <div className="door-directions"><strong>{tr(key.room)}</strong><p>{tr(display.place)}</p></div>
          {display.media?.photo && <a href={display.media.photo} target="_blank" rel="noreferrer">
            <img src={display.media.photo} alt={tr(display.media.caption ?? '钥匙门实拍')}/></a>}

          <div className="row">
            <a href={keyVideo(display)} target="_blank" rel="noreferrer">{keyVideoLabel(display,tr)} ↗</a>
            <a href={biliDoor(display)} target="_blank" rel="noreferrer">{biliLabel(display,tr)} ↗</a>
          </div>
          {routes.length>0 && <div className="row door-routes">
            <span>{tr('相关线路')}</span>
            {routes.map(plan=><Link key={plan.id} to={'/dmz/map?route='+plan.id}>{tr(plan.label)} ↗</Link>)}
          </div>}
          <div className="row key-stock">
            {status === 'have' && <>
              <div className="field">{tr('持有数量')}
                <Quantity key={key.id+'-stock'} label={tr('持有数量')} min={1} max={999} value={dmz.keyStock[key.id] ?? 1}
                  onChange={n=>set(prev=>({...prev,keyStock:{...prev.keyStock,[key.id]:n}}))}/>
              </div>
              <div className="field">{tr('剩余次数')}
                <Quantity key={key.id+'-uses'} label={tr('剩余次数')} max={999} value={dmz.uses[key.id]}
                  onChange={n=>set(prev=>({...prev,uses:{...prev.uses,[key.id]:n}}))}
                  onClear={()=>set(prev=>{
                    const uses = {...prev.uses};
                    delete uses[key.id];
                    return {...prev,uses};
                  })}/>
              </div>
            </>}
            <Button size="sm" variant={status === 'have' ? 'primary' : 'default'} onClick={() => cycle(key.id)} style={status === 'used' ? { background: 'var(--panel-3)', color: 'var(--accent)', borderColor: 'var(--accent)' } : undefined}>
              {tr(STATUS_LABEL[status])}
            </Button>
          </div>
          <div><strong>{tr('获取')}</strong><p>{key.obtain ? tr(key.obtain) : tr('未知')}</p></div>
          {key.contents && <p>{tr('见过：{items}', {items:tr(key.contents)})}</p>}
          {key.note && <p style={{color:'var(--amber)'}}>{tr(key.note)}</p>}
          <SourceLinks ids={key.sources}/>
        </article>}
      </div>
      <Disclosure className="note ops-info" title={<>{tr('使用说明')}</>}>
        {tr('官方只说明了规则：每把钥匙的说明里写着门所在的网格。具体门和刷新点来自社区整理，同一把钥匙在不同站点的网格可能不一样，以游戏内卡面为准。点状态按钮循环切换 未获得 → 已获得 → 已开过。')}
        <p>{tr('剩余次数按同种钥匙合计，未知可留空。填 0 或标成已开过后，不计入可用钥匙。')}</p>
      </Disclosure>
    </>
  );
}
