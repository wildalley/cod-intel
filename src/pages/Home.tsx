import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Meter } from '../components/ui/progress';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { GameChip, type GameId } from '../components/GameIcon';
import { SymbolIcon, type SymbolName } from '../components/OperationsNav';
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
import { useT } from '../lib/i18n';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MULTIPLAYER_TOOLS = [
  { to: '/mp/camo', tag: 'CAMO', title: '迷彩解锁追踪', desc: '覆盖 MW4、BO7、BO6、MW3 与 MW2 全世代迷彩图鉴与解锁追踪。', image: '/img/arsenal/camo-gold.webp' },
  { to: '/mp/loadouts', tag: 'META', title: '配装推荐', desc: '查看当前多人和 DMZ 配件、使用率与配装代码。', image: '/img/arsenal/weapon-axion.webp' },
  { to: '/mp/weapons', tag: 'ARMS', title: '武器一览', desc: '查阅基础参数、赛季武器与超限配件。', image: '/img/arsenal/weapon-cronen-osprey.webp' },
] as const;

const THEATERS: readonly {
  to: string;
  label: string;
  games: readonly GameId[];
  summary: string;
  img: string;
}[] = [
  {
    to: '/zombies',
    label: '僵尸',
    games: ['BO7', 'BO6', 'MW3'],
    summary: '回合制与开放世界彩蛋攻略及交互点位图',
    img: '/img/zombies/cod-ashes-hero.webp',
  },
  {
    to: '/?mode=dmz',
    label: 'DMZ',
    games: ['MW4'],
    summary: '河津与 X01 分层底图、钥匙、任务与打印计算器',
    img: '/img/official/MW4_DMZLP_Hanjin_XL.webp',
  },
  {
    to: '/?mode=mp',
    label: '多人',
    games: ['MW4', 'BO7', 'BO6', 'MW3', 'MW2'],
    summary: '多世代迷彩图鉴追踪、武器参数对比与主流配装方案',
    img: '/img/arsenal/camo-damascus-reforged.webp',
  },
];

function LandingView() {
  const tr = useT();
  const rootRef = useRef<HTMLDivElement>(null);
  const manifesto = tr('把零散的地图标注、钥匙坐标、彩蛋步骤与跨世代迷彩进度收拢成一套顺手的战术手册，所有记录直接保存在本地浏览器。');
  const manifestoTokens = manifesto.includes(' ') ? manifesto.split(' ') : manifesto.split('');
  const joinToken = manifesto.includes(' ') ? ' ' : '';

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-stagger', {
          y: 24,
          opacity: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.bento-card', {
          y: 26,
          opacity: 0,
          duration: 0.62,
          stagger: 0.09,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.bento-grid',
            start: 'top 84%',
            once: true,
          },
        });

        const words = gsap.utils.toArray<HTMLElement>('.scrub-word');
        if (words.length) {
          gsap.fromTo(
            words,
            { opacity: 0.18 },
            {
              opacity: 1,
              stagger: 0.025,
              ease: 'none',
              scrollTrigger: {
                trigger: '.desire-statement',
                start: 'top 82%',
                end: 'bottom 58%',
                scrub: 0.7,
              },
            },
          );
        }
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="landing-shell">
      <div className="landing-ambient" aria-hidden="true" />

      {/* Attention: Editorial Split Hero */}
      <section className="landing-section hero-stage">
        <div className="hero-split">
          <div className="hero-copy">
            <h1 className="hero-title hero-stagger">
              {tr('为每一局行动准备的')}
              <span>{tr('战术情报站')}</span>
            </h1>
            <p className="hero-lead hero-stagger">
              {tr('集合现代战争 4 DMZ 交互地图、BO7 / BO6 / MW3 僵尸彩蛋攻略，以及覆盖 MW2 至 MW4 的全世代迷彩追踪。')}
            </p>
            <div className="hero-actions hero-stagger">
              <Button asChild variant="primary" size="lg">
                <Link to="/?mode=dmz">
                  {tr('进入 DMZ')}
                  <ArrowRight size={17} aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/mp/camo">
                  {tr('迷彩解锁追踪')}
                  <ArrowUpRight size={17} aria-hidden />
                </Link>
              </Button>
            </div>
          </div>

          <Link to="/dmz/map" className="hero-visual hero-stagger" aria-label={tr('打开 Hajin 地图')}>
            <img src="/img/official/MW4_DMZLP_Hanjin_XL.webp" alt="" fetchPriority="high" />
            <div className="hero-visual-caption">
              <div>
                <strong>{tr('河津战术地图')}</strong>
                <span>{tr('撤离点 · 钥匙密室 · 推荐线路 · 保险箱')}</span>
              </div>
              <span className="bento-arrow" aria-hidden="true">
                <ArrowUpRight size={17} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Interest: Three-Theater Horizontal Accordion with Game Icons */}
      <section className="landing-section landing-compact">
        <div className="section-lead">
          <h2>{tr('三大战区，按作品一键切入')}</h2>
          <p>{tr('无论你在河津规划撤离路线、推进僵尸主线彩蛋，还是刷取历代大师迷彩，所有工具都在同一套交互体系下即时联动。')}</p>
        </div>

        <div className="theater-accordion" aria-label={tr('模式选择')}>
          {THEATERS.map(theater => (
            <Link key={theater.to} to={theater.to} className="theater-slice">
              <img src={theater.img} alt="" loading="lazy" />
              <div className="theater-games">
                {theater.games.map(g => <GameChip key={g} game={g} />)}
              </div>
              <div className="theater-slice-foot">
                <h3>
                  <span>{tr(theater.label)}</span>
                  <ArrowUpRight size={20} aria-hidden />
                </h3>
                <p>{tr(theater.summary)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interest 2: Gapless 12-Col Bento Grid of Core Tools */}
      <section className="landing-section landing-compact">
        <div className="bento-grid">
          <Link to="/dmz/map" className="bento-card bento-card-lg">
            <div className="bento-media">
              <img src="/img/official/DMZ_Hajin_POI_Citadel.sm.webp" alt="" loading="lazy" />
            </div>
            <div className="bento-body">
              <div className="bento-top">
                <div className="theater-games">
                  <GameChip game="MW4" suffix="DMZ" />
                </div>
                <span className="bento-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
              </div>
              <h3>{tr('河津与 X01 交互地图')}</h3>
              <p>{tr('规划河津与 X01 行动线路、管理持有钥匙与密室门位、模拟特性加点方案并计算 3D 打印材料库存。')}</p>
            </div>
          </Link>

          <Link to="/mp/camo" className="bento-card bento-card-sm">
            <div className="bento-media">
              <img src="/img/arsenal/camo-orion-reforged.webp" alt="" loading="lazy" />
            </div>
            <div className="bento-body">
              <div className="bento-top">
                <div className="theater-games">
                  <GameChip game="MW4" />
                  <GameChip game="BO7" />
                  <GameChip game="BO6" />
                  <GameChip game="MW3" />
                  <GameChip game="MW2" />
                </div>
                <span className="bento-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
              </div>
              <h3>{tr('全世代迷彩图鉴与追踪')}</h3>
              <p>{tr('覆盖猎户座、星际、极光、暗物质、星云、奇点与重铸猎户座完整解锁条件。')}</p>
            </div>
          </Link>

          <Link to="/zombies?view=solvers" className="bento-card bento-card-sm">
            <div className="bento-media">
              <img src="/img/zombies/cod-ashes-hero.webp" alt="" loading="lazy" />
            </div>
            <div className="bento-body">
              <div className="bento-top">
                <div className="theater-games">
                  <GameChip game="BO7" />
                  <GameChip game="BO6" />
                  <GameChip game="MW3" />
                </div>
                <span className="bento-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
              </div>
              <h3>{tr('僵尸彩蛋攻略与求解器')}</h3>
              <p>{tr('图文主线步骤、交互点位底图与石柱/抓娃娃机/九宫格解谜求解器。')}</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Desire: Inline Typography Statement + Scrubbing Reveal */}
      <section className="landing-section desire-statement">
        <h2 className="statement-headline">
          {tr('从地图坐标')}
          <span
            className="inline-pill-img"
            style={{ backgroundImage: 'url("/img/official/DMZ_Hajin_POI_Citadel.sm.webp")' }}
            aria-hidden="true"
          />
          {tr('到全代迷彩')}
          <span
            className="inline-pill-img"
            style={{ backgroundImage: 'url("/img/arsenal/camo-damascus-reforged.webp")' }}
            aria-hidden="true"
          />
          {tr('，一切信息触手可及。')}
        </h2>
        <p className="scrub-copy">
          {manifestoTokens.map((token, idx) => (
            <span key={idx} className="scrub-word">
              {token}{joinToken}
            </span>
          ))}
        </p>
      </section>

      {/* Action: Closing CTA */}
      <section className="landing-section cta-band">
        <div className="cta-panel">
          <div>
            <h2>{tr('准备好进入下一局部署了吗？')}</h2>
            <p>{tr('直接打开河津战术地图定位撤离点与钥匙门，或打开迷彩追踪器继续推进下一把武器。')}</p>
          </div>
          <div className="cta-actions">
            <Button asChild variant="primary" size="lg">
              <Link to="/dmz/map">
                {tr('打开 Hajin 地图')}
                <ArrowRight size={17} aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link to="/mp/camo">
                {tr('迷彩解锁追踪')}
                <ArrowUpRight size={17} aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function DmzHome() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { featured, current } = useSeasonEvents();
  const missionsDone = STORY_MISSIONS.filter(mission => dmz.missions[mission.id]?.done).length;
  const keysFound = KEYS.filter(key => dmz.keys[key.id]).length;
  const bossesKilled = BOSSES.filter(boss => (dmz.bosses[boss.id]?.kills ?? 0) > 0).length;

  const lastId = readStored(STORAGE_PREFIX + 'last-route', '');
  const buildId = readStored(STORAGE_PREFIX + 'last-build', '');
  const lastBuild = TRAIT_BUILDS.find(b => b.id === buildId);
  const held = KEYS.filter(k => hasKey(dmz, k.id)).length;
  const actions: [SymbolName, string, string, string][] = [
    ['key', '/dmz/keys', '钥匙与密室', tr('持有钥匙') + ' · ' + held],
    ['traits', '/dmz/traits', '特性与加点', lastBuild ? tr(lastBuild.name) : tr('推荐流派')],
    ['box', '/dmz/crafting', '3D 打印', tr('计划清单')],
    ['target', '/dmz/bosses', '军官与指挥官', tr('击杀强敌') + ' · ' + bossesKilled],
  ];

  return (
    <>
      <header className="ops-heading">
        <h2><GameChip game="MW4" surface="auto" /><span>DMZ</span></h2>
        <Button asChild variant="outline" size="sm">
          <Link to="/dmz/deployments">{tr(SEASON_LABEL)} <ArrowUpRight size={14} aria-hidden /></Link>
        </Button>
      </header>
      <RouteBriefing dmz={dmz} last={lastId} onFavorite={id => set(prev => toggleFavorite(prev, id))} />
      <nav className="ops-resume" aria-label={tr('我的作战面板')}>
        <Link to="/dmz/map"><SymbolIcon name="map" />{tr('打开 Hajin 地图')} →</Link>
        <Link to="/dmz/keys?stars=1">★ {tr('收藏钥匙')}</Link>
        <Link to={held ? '/dmz/map?routes=held' : '/dmz/keys'}>{tr('持有钥匙')} · {held}</Link>
        <Link to="/mp/loadouts?mode=dmz">{tr('DMZ 配装')}</Link>
      </nav>
      <div className="ops-actions">
        {actions.map(([icon, url, title, detail]) => (
          <Card key={url} asChild variant="interactive">
            <Link to={url}>
              <SymbolIcon name={icon} />
              <span><strong>{tr(title)}</strong><small>{detail}</small></span>
              <ArrowUpRight className="action-link" aria-hidden />
            </Link>
          </Card>
        ))}
      </div>
      <SectionTitle meta="DMZ">{tr('我的进度')}</SectionTitle>
      <div className="home-status">
        <Link to="/dmz">
          <span>{tr('DMZ 等级')}</span>
          <strong>{dmz.level}<small>/{DMZ_MAX_LEVEL}</small></strong>
          <Meter label={tr('DMZ 等级')} value={dmz.level} max={DMZ_MAX_LEVEL} />
        </Link>
        <Link to="/dmz/missions">
          <span>{tr('剧情任务')}</span>
          <strong>{missionsDone}<small>/{STORY_MISSIONS.length}</small></strong>
          <Meter label={tr('剧情任务')} value={missionsDone} max={STORY_MISSIONS.length} />
        </Link>
        <Link to="/dmz/keys">
          <span>{tr('已获得钥匙')}</span>
          <strong>{keysFound}<small>/{KEYS.length}</small></strong>
          <Meter label={tr('已获得钥匙')} value={keysFound} max={KEYS.length} />
        </Link>
        <Link to="/dmz/bosses">
          <span>{tr('击杀强敌')}</span>
          <strong>{bossesKilled}<small>/{BOSSES.length}</small></strong>
          <Meter label={tr('击杀强敌')} value={bossesKilled} max={BOSSES.length} />
        </Link>
        <Link className="home-status-link" to="/dmz">{tr('我的 DMZ 进度')} <span aria-hidden="true">→</span></Link>
      </div>

      <nav className="ops-resume">
        <Link to={featured ? '/dmz/deployments#events' : '/dmz/deployments'}>
          <SymbolIcon name="flag" />
          {featured ? <>{tr(current.length ? '进行中' : '即将开始')} · {tr(featured.name)} · {featured.start} — {featured.end}</> : tr('部署与赛季')}
        </Link>
        <Link to="/dmz/progression">{tr('等级巅峰')}</Link>
        <Link to="/dmz/locations">{tr('地点威胁')}</Link>
        <Link to="/dmz/world">{tr('战场百科')}</Link>
      </nav>
    </>
  );
}

function MpHome() {
  const tr = useT();
  return (
    <>
      <SectionTitle meta="MW4 · BO7 · BO6 · MW3 · MW2">{tr('多人')}</SectionTitle>
      <div className="grid grid-3 home-mp">
        {MULTIPLAYER_TOOLS.map(tool => (
          <Card key={tool.to} asChild variant="interactive" className="tile">
            <Link to={tool.to}>
              {tool.image && <img src={tool.image} alt="" loading="lazy" />}
              <div className="tile-head">
                <h3>{tr(tool.title)}</h3>
                <Badge variant="accent">{tr(tool.tag)}</Badge>
              </div>
              <p>{tr(tool.desc)}</p>
            </Link>
          </Card>
        ))}
      </div>
    </>
  );
}

export default function Home() {
  const [params] = useSearchParams();
  const mode = params.get('mode');
  if (mode === 'dmz') return <DmzHome />;
  if (mode === 'mp') return <MpHome />;
  return <LandingView />;
}
