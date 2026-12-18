import { Meter } from '../components/ui/progress';
import { ArrowUpRight } from 'lucide-react';
import { SymbolIcon, type SymbolName } from '../components/OperationsNav';
import { Link } from 'react-router-dom';
import { STORAGE_PREFIX, readStored } from '../lib/storage';
import { RouteBriefing } from './RouteBriefing';
import { TRAIT_BUILDS } from '../data/dmz/traits';
import { SectionTitle } from '../components/PageHead';
import { hasKey, toggleFavorite } from '../data/dmz/state';
import { useDmz } from '../data/dmz/useDmz';
import { STORY_MISSIONS } from '../data/dmz/missions';
import { KEYS } from '../data/dmz/keys';
import { BOSSES } from '../data/dmz/bosses';
import { DMZ_MAX_LEVEL } from '../data/dmz/limits';
import { useSeasonEvents } from '../data/dmz/useSeasonEvents';
import { SEASON_LABEL } from '../data/dmz/season';
import { PUZZLES } from '../data/zombies/catalog';
import { useT } from '../lib/i18n';

const MULTIPLAYER_TOOLS = [
  { to: '/mp/camo', tag: 'CAMO', title: '迷彩解锁追踪', desc: '跟踪军用、特殊、大师与武器巅峰迷彩。', image: '/img/arsenal/camo-gold.webp' },
  { to: '/mp/loadouts', tag: 'META', title: '配装推荐', desc: '查看当前多人和 DMZ 配件、使用率与配装代码。', image: '/img/arsenal/weapon-axion.webp' },
  { to: '/mp/weapons', tag: 'ARMS', title: '武器一览', desc: '查阅基础参数、赛季武器与超限配件。', image: '/img/arsenal/weapon-cronen-osprey.webp' },
] as const;

export default function Home() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const {featured,current} = useSeasonEvents();
  const missionsDone = STORY_MISSIONS.filter(mission => dmz.missions[mission.id]?.done).length;
  const keysFound = KEYS.filter(key => dmz.keys[key.id]).length;
  const bossesKilled = BOSSES.filter(boss => (dmz.bosses[boss.id]?.kills ?? 0) > 0).length;

  const lastId = readStored(STORAGE_PREFIX+'last-route','');
  const buildId = readStored(STORAGE_PREFIX+'last-build','');
  const lastBuild = TRAIT_BUILDS.find(b => b.id === buildId);
  const held = KEYS.filter(k => hasKey(dmz,k.id)).length;
  const actions: [SymbolName, string, string, string][] = [
    ['key', '/dmz/keys', '钥匙与密室', tr('持有钥匙')+' · '+held],
    ['traits', '/dmz/traits', '特性与加点', lastBuild ? tr(lastBuild.name) : tr('推荐流派')],
    ['box', '/dmz/crafting', '3D 打印', tr('计划清单')],
    ['target', '/dmz/bosses', '军官与指挥官', tr('击杀强敌')+' · '+bossesKilled],
  ];
  return (
    <>
      <header className="ops-heading">
        <h1><span aria-hidden="true">MW4</span>{tr('战术中心')}</h1>
        <Link to="/dmz/deployments">{tr(SEASON_LABEL)} ↗</Link>
      </header>
      <RouteBriefing dmz={dmz} last={lastId} onFavorite={id=>set(prev=>toggleFavorite(prev,id))}/>
      <nav className="ops-resume" aria-label={tr('我的作战面板')}>
        <Link to="/dmz/map"><SymbolIcon name="map"/>{tr('打开 Hajin 地图')} →</Link>
        <Link to="/dmz/keys?stars=1">★ {tr('收藏钥匙')}</Link>
        <Link to={held ? '/dmz/map?routes=held':'/dmz/keys'}>{tr('持有钥匙')} · {held}</Link>
        <Link to="/mp/loadouts?mode=dmz">{tr('DMZ 配装')}</Link>
      </nav>
      <div className="ops-actions">
        {actions.map(([icon,url,title,detail])=><Link key={url} to={url}>
          <SymbolIcon name={icon}/><span><strong>{tr(title)}</strong><small>{detail}</small></span><ArrowUpRight className="action-link" aria-hidden/>
        </Link>)}
      </div>
      <SectionTitle meta="DMZ">{tr('我的进度')}</SectionTitle>
      <div className="home-status">
        <Link to="/dmz">
          <span>{tr('DMZ 等级')}</span>
          <strong>{dmz.level}<small>/{DMZ_MAX_LEVEL}</small></strong>
          <Meter label={tr('DMZ 等级')} value={dmz.level} max={DMZ_MAX_LEVEL}/>
        </Link>
        <Link to="/dmz/missions">
          <span>{tr('剧情任务')}</span>
          <strong>{missionsDone}<small>/{STORY_MISSIONS.length}</small></strong>
          <Meter label={tr('剧情任务')} value={missionsDone} max={STORY_MISSIONS.length}/>
        </Link>
        <Link to="/dmz/keys">
          <span>{tr('已获得钥匙')}</span>
          <strong>{keysFound}<small>/{KEYS.length}</small></strong>
          <Meter label={tr('已获得钥匙')} value={keysFound} max={KEYS.length}/>
        </Link>
        <Link to="/dmz/bosses">
          <span>{tr('击杀强敌')}</span>
          <strong>{bossesKilled}<small>/{BOSSES.length}</small></strong>
          <Meter label={tr('击杀强敌')} value={bossesKilled} max={BOSSES.length}/>
        </Link>
        <Link className="home-status-link" to="/dmz">{tr('我的 DMZ 进度')} <span aria-hidden="true">→</span></Link>
      </div>

      <nav className="ops-resume">
        <Link to={featured?'/dmz/deployments#events':'/dmz/deployments'}><SymbolIcon name="flag"/>
          {featured ? <>{tr(current.length?'进行中':'即将开始')} · {tr(featured.name)} · {featured.start} — {featured.end}</> : tr('部署与赛季')}
        </Link>
        <Link to="/dmz/progression">{tr('等级巅峰')}</Link>
        <Link to="/dmz/locations">{tr('地点威胁')}</Link>
        <Link to="/dmz/world">{tr('战场百科')}</Link>
      </nav>

      <SectionTitle meta="MODERN WARFARE 4">{tr('多人')}</SectionTitle>
      <div className="grid grid-3 home-mp">
        {MULTIPLAYER_TOOLS.map(tool => (
          <Link key={tool.to} className="panel tile" to={tool.to}>
            {tool.image && <img src={tool.image} alt="" loading="lazy" />}
            <div className="tile-head">
              <h3>{tr(tool.title)}</h3>
              <span className="tile-badge">{tr(tool.tag)}</span>
            </div>
            <p>{tr(tool.desc)}</p>
          </Link>
        ))}
      </div>

      <SectionTitle meta="BLACK OPS 7">{tr('僵尸与求解器')}</SectionTitle>
      <div className="grid grid-4">
        <Link className="panel tile" to="/zombies">
          <div className="tile-head">
            <h3>{tr('僵尸地图攻略')}</h3>
            <span className="tile-badge">BO7</span>
          </div>
          <p>{tr('查看主线彩蛋、奇迹武器与遗物。')}</p>
        </Link>
        {PUZZLES.map(tool => (
          <Link key={tool.slug} className="panel tile" to={`/puzzles/${tool.slug}`}>
            <div className="tile-head">
              <h3>{tr(tool.title)}</h3>
              <span className="tile-badge">{tr('TOOL')}</span>
            </div>
            <p>{tr(tool.summary)}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
