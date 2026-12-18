import { DMZ_LOADOUTS, MP_LOADOUTS } from '../lib/loadoutMode';
import { Button } from './ui/button';
import { House, Map, Layers, Route, KeyRound, Crosshair, Network, Box, ClipboardCheck,
  ChartColumn, Flag, BookOpen, MapPin, Briefcase, ChevronsDown } from 'lucide-react';
import { PUZZLES, ZOMBIES_MAPS } from '../data/zombies/catalog';
import { useLang } from '../lib/lang';
import { useLocation, Link } from 'react-router-dom';
import { usePersistentState, STORAGE_PREFIX } from '../lib/storage';
import { useT } from '../lib/i18n';

const icons = {
  home: House, map: Map, layers: Layers, route: Route, key: KeyRound, target: Crosshair,
  traits: Network, box: Box, tasks: ClipboardCheck, stats: ChartColumn, flag: Flag,
  book: BookOpen, pin: MapPin, loadout: Briefcase, rank: ChevronsDown,
};
export type SymbolName = keyof typeof icons;
export function SymbolIcon({ name }: {name: SymbolName}) {
  const Icon = icons[name];
  return <Icon size={20} strokeWidth={1.7} aria-hidden/>;
}

const groups = [
  ['战术中心', [['/', '首页', 'home'], ['/dmz', '我的进度', 'stats']]],
  ['战场情报', [['/dmz/map','河津地图','map'], ['/dmz/x01','X01 分层地图','layers'], ['/dmz/map?routes=all','推荐线路','route'], ['/dmz/keys','钥匙与密室','key'], ['/dmz/bosses','军官与指挥官','target']]],
  ['出战准备', [['/dmz/traits','特性与加点','traits'], ['/dmz/crafting','3D 打印','box'], [DMZ_LOADOUTS,'DMZ 配装','loadout']]],
  ['任务与成长', [['/dmz/missions','剧情任务','tasks'], ['/dmz/progression','等级巅峰','rank'], ['/dmz/deployments','部署与赛季','flag'], ['/dmz/locations','地点威胁','pin'], ['/dmz/world','战场百科','book']]],
] as const;

// Both the top menu and the collapsible sidebar follow the same tool order.
export const dmzMenu = groups.flatMap(([,items]) =>
  items.filter(([to]) => to !== '/').map(([to,label]) => ({to,label})));

type Entry = readonly [string, string, SymbolName];
type Group = readonly [string, readonly Entry[]];
const home: Entry = ['/','首页','home'];
const multiplayer: Entry[] = [['/mp/camo','迷彩追踪','layers'],[MP_LOADOUTS,'配装推荐','loadout'],['/mp/weapons','武器一览','target']];
const tools: Entry[] = PUZZLES.map(t => ['/puzzles/'+t.slug,t.title,'traits']);
const hub: Entry = ['/zombies','全部地图','map'];
const dmzMobile: Entry[] = [home,['/dmz/map','战术地图','map'],['/dmz/keys','钥匙','key'],['/dmz/traits','特性加点','traits'],['/dmz/crafting','3D 打印','box']];

const loadoutMobile: Entry[] = [home,dmzMobile[1]!,dmzMobile[3]!,dmzMobile[4]!,[DMZ_LOADOUTS,'DMZ 配装','loadout']];

export function OperationsNav({section,current}: {section?: string; current:string}) {
  const tr = useT();
  const { lang } = useLang();
  const location = useLocation();
  const solving = section === 'puzzles' || new URLSearchParams(location.search).get('view') === 'solvers';
  const mp = section === 'mp';
  const bo = section === 'zombies' || section === 'puzzles';
  const maps: Entry[] = ZOMBIES_MAPS.map(m => ['/zombies/'+m.slug, lang === 'en' ? m.title : m.docTitle, 'pin']);
  const sections: readonly Group[] = mp
    ? [['战术中心',[home]],['多人',multiplayer],['DMZ',[['/dmz/map','战术地图','map'],['/dmz/traits','特性加点','traits']]],['僵尸',[hub]]]
    : bo ? [['战术中心',[home,hub]],['僵尸地图攻略',maps],['求解器',tools]] : groups;
  const archive = ['/dmz/bosses','/dmz/missions'].includes(location.pathname);
  const mobile: Entry[] = current===DMZ_LOADOUTS ? loadoutMobile : archive ? [home,dmzMobile[1]!,dmzMobile[2]!,['/dmz/bosses','强敌','target'],['/dmz/missions','任务','tasks']] : mp ? [home,...multiplayer] : bo ? [home,hub,['/zombies?view=solvers','求解器','traits'],['/mp/camo','多人','layers']] : dmzMobile;
  const {value: compact, set} = usePersistentState(STORAGE_PREFIX+'compact-nav', () => false, v => v === true);
  return <>
    <nav className={'ops-rail'+(compact?' compact':'')} aria-label={tr('战术中心')}>
      <Button variant="plain" className="rail-toggle" aria-expanded={!compact} onClick={()=>set(!compact)} aria-label={tr(compact ? '展开导航' : '折叠导航')}>
        <span>{mp ? 'MW4' : bo ? 'BO7' : 'DMZ'}</span><b>{compact?'»':'«'}</b>
      </Button>
      {sections.map(([title,items])=><div key={title}>
        <h2>{tr(title)}</h2>
        {items.map(([url,name,icon])=><Link key={url} to={url} title={tr(name)} aria-label={tr(name)}
          className={current===url?'active':undefined} aria-current={current===url?'page':undefined}>
          <SymbolIcon name={icon}/><span>{tr(name)}</span>
        </Link>)}
      </div>)}
    </nav>
    <nav className="ops-mobile" style={{gridTemplateColumns:'repeat('+mobile.length+', minmax(0,1fr))'}} aria-label={tr('战术中心')}>
      {mobile.map(([url,name,icon])=>{
        const active = bo && url.startsWith('/zombies') ? solving === url.includes('?') : current === url;
        return <Link key={url} to={url} className={active?'active':''} aria-current={active?'page':undefined}><SymbolIcon name={icon}/>{tr(name)}</Link>;
      })}
    </nav>
  </>;
}
