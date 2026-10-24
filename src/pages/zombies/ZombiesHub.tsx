import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { PUZZLES, ZOMBIES_MAPS } from '../../data/zombies/catalog';

export default function ZombiesHub() {
  return (
    <>
      <PageHead eyebrow="Black Ops 7 · Zombies" title="僵尸地图攻略">
        回合制地图的主线彩蛋、奇迹武器、遗物与支线。每篇攻略开头写明了资料来源与可信度，地图与谜题图均为重绘的导航图。
      </PageHead>
      <div className="grid grid-3">
        {ZOMBIES_MAPS.map(map => (
          <Link key={map.slug} className="panel zombie-card" to={`/zombies/${map.slug}`}>
            <img src={`/img/zombies/${map.file}-hero.webp`} alt="" loading="lazy" />
            <div className="spread" style={{ marginTop: 12 }}>
              <span className="badge plain">{map.season}</span>
              <span className="mono" style={{ color: 'var(--amber)', fontSize: 12 }}>{'★'.repeat(map.difficulty)}<span className="muted">{'★'.repeat(5 - map.difficulty)}</span></span>
            </div>
            <h3 style={{ marginTop: 8, fontSize: 18 }}>{map.docTitle} <span className="dim" style={{ fontWeight: 500, fontSize: 14 }}>{map.title}</span></h3>
            <p className="dim" style={{ marginTop: 6, fontSize: 13.5 }}>{map.summary}</p>
            <p className="note" style={{ marginTop: 8 }}>{map.meta.join(' · ')}</p>
          </Link>
        ))}
      </div>
      <SectionTitle>求解器</SectionTitle>
      <div className="grid grid-4">
        {PUZZLES.map(tool => (
          <Link key={tool.slug} className="panel tile" to={`/puzzles/${tool.slug}`}>
            <span className="tile-tag mono">{tool.game ?? 'PUZZLE'}</span>
            <h3>{tool.title}</h3>
            <p>{tool.summary}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
