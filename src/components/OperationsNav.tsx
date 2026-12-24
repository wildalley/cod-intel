import { DMZ_LOADOUTS, MP_LOADOUTS } from '../lib/loadoutMode';
import {
  House, Map, Layers, Route, KeyRound, Crosshair, Network, Box, ClipboardCheck,
  ChartColumn, Flag, BookOpen, MapPin, Briefcase, ChevronsDown,
} from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { useT } from '../lib/i18n';
import { NavDropdown } from './ui/nav-dropdown';

const icons = {
  home: House, map: Map, layers: Layers, route: Route, key: KeyRound, target: Crosshair,
  traits: Network, box: Box, tasks: ClipboardCheck, stats: ChartColumn, flag: Flag,
  book: BookOpen, pin: MapPin, loadout: Briefcase, rank: ChevronsDown,
};

export type SymbolName = keyof typeof icons;

export function SymbolIcon({ name }: { name: SymbolName }) {
  const Icon = icons[name];
  return <Icon size={18} strokeWidth={1.75} aria-hidden />;
}

const groups = [
  ['战场情报', [
    ['/dmz/map', '河津地图', 'map'],
    ['/dmz/x01', 'X01 分层地图', 'layers'],
    ['/dmz/map?routes=all', '推荐线路', 'route'],
    ['/dmz/keys', '钥匙与密室', 'key'],
    ['/dmz/bosses', '军官与指挥官', 'target'],
  ]],
  ['出战准备', [
    ['/dmz/traits', '特性与加点', 'traits'],
    ['/dmz/crafting', '3D 打印', 'box'],
    [DMZ_LOADOUTS, 'DMZ 配装', 'loadout'],
  ]],
  ['任务与成长', [
    ['/dmz/missions', '剧情任务', 'tasks'],
    ['/dmz/progression', '等级巅峰', 'rank'],
    ['/dmz/deployments', '部署与赛季', 'flag'],
    ['/dmz/locations', '地点威胁', 'pin'],
    ['/dmz/world', '战场百科', 'book'],
  ]],
] as const;

export function OperationsNav({ section, current }: { section: string; current: string }) {
  const tr = useT();
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  const solving = pathname.startsWith('/puzzles') || params.get('view') === 'solvers';

  if (section === 'zombies') {
    return (
      <nav className="context-nav" aria-label={tr('僵尸')}>
        <Link to="/zombies" aria-current={!solving ? 'page' : undefined}>{tr('地图与攻略')}</Link>
        <Link to="/zombies?view=solvers" aria-current={solving ? 'page' : undefined}>{tr('求解器')}</Link>
      </nav>
    );
  }

  if (section === 'mp') {
    return (
      <nav className="context-nav" aria-label={tr('多人')}>
        {([
          ['/mp/camo', '迷彩追踪'],
          [MP_LOADOUTS, '配装推荐'],
          ['/mp/weapons', '武器一览'],
        ] as const).map(([to, label]) => (
          <Link key={to} to={to} aria-current={to === current ? 'page' : undefined}>{tr(label)}</Link>
        ))}
      </nav>
    );
  }

  if (section !== 'dmz' || pathname === '/dmz/map' || pathname === '/dmz/x01') return null;

  return (
    <nav className="context-nav" aria-label="DMZ">
      <Link to="/dmz" aria-current={current === '/dmz' ? 'page' : undefined}>{tr('我的进度')}</Link>
      {groups.map(([title, items], index) => (
        <NavDropdown
          key={title}
          label={tr(title)}
          align={index === groups.length - 1 ? 'end' : 'start'}
          active={items.some(([to]) => to === current)}
          items={items.map(([to, label, icon]) => ({
            to,
            label: tr(label),
            icon: <SymbolIcon name={icon} />,
            active: to === current,
          }))}
        />
      ))}
    </nav>
  );
}
