import { Link } from 'react-router-dom';
import { SectionTitle } from '../components/PageHead';
import { useDmz } from '../data/dmz/useDmz';
import { STORY_MISSIONS } from '../data/dmz/missions';
import { KEYS } from '../data/dmz/keys';
import { OFFICIAL_MAP } from '../data/dmz/map';
import { ZOMBIES_MAPS, PUZZLES } from '../data/zombies/catalog';
import { readStored } from '../lib/storage';
import { CAMO_STORE } from '../data/mp/camo';
import { camoThumb, officialWeapon } from '../data/mp/arsenal';
import { useT } from '../lib/i18n';
import { useLang } from '../lib/lang';

const HERO_IMAGE = '/img/official/DMZ_Hajin_POI_Chang-San_Air_Base.webp';

export function Home() {
  const { value: dmz } = useDmz();
  const tr = useT();
  const { lang, t } = useLang();
  const missionsDone = STORY_MISSIONS.filter(m => dmz.missions[m.id]?.done).length;
  const camo = readStored<{ prog?: Record<string, { d?: boolean }> } | null>(CAMO_STORE, null);
  const camoDone = camo?.prog ? Object.values(camo.prog).filter(p => p?.d).length : 0;

  return (
    <>
      <section className="hero">
        <img className="hero-bg" src={HERO_IMAGE} alt="" fetchPriority="high" />
        <div className="hero-copy">
          <div className="eyebrow">{tr('Call of Duty · 现代战争4')}</div>
          <h1>{tr('计划、搜刮、')}<span>{tr('撤离')}</span>{tr('。')}</h1>
          <p>{tr('Hajin 交互地图与 DMZ 进度、多人迷彩追踪，以及黑色行动7 僵尸攻略和谜题求解器。官方资料优先，社区资料标注来源和可信度，进度只存在你的浏览器里。')}</p>
          <div className="row" style={{ marginTop: 24 }}>
            <Link className="btn primary" to="/dmz/map">{tr('打开 Hajin 地图')}</Link>
            <Link className="btn" to="/dmz">{tr('DMZ 进度')}</Link>
            <Link className="btn" to="/mp/camo">{tr('迷彩追踪')}</Link>
          </div>
        </div>
        <dl className="hero-readout">
          <div><dt>{tr('DMZ 等级')}</dt><dd className="mono">{dmz.level}<small>/70</small></dd></div>
          <div><dt>{tr('剧情任务')}</dt><dd className="mono">{missionsDone}<small>/{STORY_MISSIONS.length}</small></dd></div>
          <div><dt>{tr('钥匙')}</dt><dd className="mono">{KEYS.filter(k => dmz.keys[k.id]).length}<small>/{KEYS.length}</small></dd></div>
          <div><dt>{tr('迷彩挑战')}</dt><dd className="mono">{camoDone}<small> {tr('项')}</small></dd></div>
        </dl>
        <p className="hero-credit">{t('Chang-san Air Base')} · {tr('官方 Hajin 战术地图 · 标点 {n} 个，{date} 同步', { n: OFFICIAL_MAP.markers.length, date: OFFICIAL_MAP.fetched })}</p>
      </section>

      <SectionTitle meta="MW4 · DMZ">{tr('无人区')}</SectionTitle>
      <div className="grid grid-4">
        {[
          ['/dmz/map', 'MAP', 'Hajin 交互地图', '官方底图 + 官方标点，叠加钥匙门、军官、任务与自己的标记。'],
          ['/dmz/missions', 'OPS', '剧情任务', '6 个任务三梯队解锁，记录完成与备注。'],
          ['/dmz/keys', 'KEYS', '钥匙与密室', '40 多把钥匙的门、网格、获取方式与可信度。'],
          ['/dmz/crafting', 'CRAFT', '3D 打印计算器', '按库存算能做几个、还缺什么。'],
          ['/dmz/bosses', 'BOSS', '军官与指挥官', '刷新点、专属钥匙与击杀记录。'],
          ['/dmz/progression', 'PROG', '等级 · 巅峰', '设施解锁、兵牌 18 级、三档巅峰要求。'],
          ['/dmz/locations', 'POI', '地点与威胁', '13 个主要地点的方位与威胁等级。'],
          ['/dmz/traits', 'TRAIT', '特性与加点', '四套加点流派与三棵特性树。'],
          ['/dmz/world', 'INTEL', '载具 · 敌人 · 设施', '载具、AI 敌人类型与据点设施速查。'],
        ].map(([to, tag, title, desc], index) => (
          <Link key={to} className={`panel tile${index === 0 ? ' tile-feature' : ''}`} to={to!}>
            {index === 0 && <img src="/img/official/DMZ_Hajin_POI_Citadel.sm.webp" alt="" loading="lazy" />}
            <span className="tile-tag">{tag}</span>
            <h3>{tr(title!)}</h3>
            <p>{tr(desc!)}</p>
          </Link>
        ))}
      </div>

      <SectionTitle meta="MW4 · Multiplayer">{tr('多人')}</SectionTitle>
      <div className="grid grid-2">
        <Link className="panel tile tile-media" to="/mp/camo">
          <img src={camoThumb('Gold')} alt="" loading="lazy" />
          <div><span className="tile-tag">CAMO</span><h3>{tr('迷彩解锁追踪')}</h3><p>{tr('33 把武器的迷彩阶梯，勾选完成自动解锁下一步，附官方迷彩图，可导出图片 / Excel。')}</p></div>
        </Link>
        <Link className="panel tile tile-media" to="/mp/loadouts">
          <img src={officialWeapon('iso-nightshade')?.thumb ?? ''} alt="" loading="lazy" />
          <div><span className="tile-tag">META</span><h3>{tr('配装推荐')}</h3><p>{tr('首周主流配件、整套特长与装备，以及官方特长 / 装备速查。')}</p></div>
        </Link>
        <Link className="panel tile tile-media" to="/dmz/traits">
          <img src="/img/official/DMZ_Hajin_POI_Prison.sm.webp" alt="" loading="lazy" />
          <div><span className="tile-tag">TRAITS</span><h3>{tr('DMZ 加点流派')}</h3><p>{tr('搜刮、对抗、跑刀、辅助四套加点，附特性树分层。')}</p></div>
        </Link>
        <Link className="panel tile tile-media" to="/mp/weapons">
          <img src={officialWeapon('m4')?.thumb ?? ''} alt="" loading="lazy" />
          <div><span className="tile-tag">ARMS</span><h3>{tr('武器一览')}</h3><p>{tr('官方参数、Apex 配件、介绍与特殊迷彩条件。')}</p></div>
        </Link>
      </div>

      <SectionTitle meta="BO7 · Zombies">{tr('僵尸')}</SectionTitle>
      <div className="grid grid-3">
        {ZOMBIES_MAPS.map(map => (
          <Link key={map.slug} className="panel tile" to={`/zombies/${map.slug}`}>
            <span className="tile-tag">{tr(map.season)}</span>
            <h3>{lang === 'en' ? map.title : <>{map.docTitle} <span className="dim" style={{ fontWeight: 500, fontSize: 14 }}>{map.title}</span></>}</h3>
            <p>{map.meta.map(m => tr(m)).join(' · ')}</p>
          </Link>
        ))}
      </div>

      <SectionTitle meta="Solvers">{tr('求解器')}</SectionTitle>
      <div className="grid grid-4">
        {PUZZLES.map(tool => (
          <Link key={tool.slug} className="panel tile" to={`/puzzles/${tool.slug}`}>
            <span className="tile-tag">{tool.game ?? 'PUZZLE'}</span>
            <h3>{tr(tool.title)}</h3>
            <p>{tr(tool.summary)}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
